import { useCallback, useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { slides } from '../data/slides.js'
import { isLive, isValidPin, publishSlide, useHostSlide } from '../lib/sync.js'
import HostBlocks from './HostBlocks.jsx'

const LAST = slides.length - 1

function BarButton({ onClick, active, children, title, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-30 ${
        active ? 'bg-accent text-white' : 'bg-white/10 text-white hover:bg-white/20'
      }`}
    >
      {children}
    </button>
  )
}

const PIN_KEY = 'lecture-host-pin'

/** 강사 비밀번호 입력 화면. 비밀번호는 이 탭을 닫을 때까지만 기억한다. */
function HostGate({ slideIndex, onPass }) {
  const [pin, setPin] = useState('')
  const [state, setState] = useState('idle') // idle | checking | wrong | invalid

  const submit = async (e) => {
    e.preventDefault()
    if (!isValidPin(pin)) {
      setState('invalid')
      return
    }
    setState('checking')
    try {
      // 지금 저장된 번호를 그대로 다시 써 보는 것으로 비밀번호를 확인한다.
      const { locked } = await publishSlide(slideIndex, pin)
      onPass(pin, locked)
    } catch {
      setState('wrong')
    }
  }

  return (
    <div className="grid h-dvh place-items-center bg-night px-6 text-white">
      <form onSubmit={submit} className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-extrabold">선생님용 화면</h1>
        <p className="mt-2 text-sm text-white/70">슬라이드를 넘기려면 비밀번호가 필요해요.</p>
        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
          autoComplete="off"
          aria-label="비밀번호"
          placeholder="비밀번호"
          className="mt-5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-lg outline-none focus:border-accent"
        />
        {state === 'wrong' && <p className="mt-2 text-sm text-red-300">비밀번호가 맞지 않아요.</p>}
        {state === 'invalid' && (
          <p className="mt-2 text-sm text-red-300">4자 이상이어야 하고, 공백과 . $ # [ ] / 는 쓸 수 없어요.</p>
        )}
        <button
          type="submit"
          disabled={state === 'checking'}
          className="mt-4 w-full rounded-xl bg-accent py-3 font-semibold disabled:opacity-50"
        >
          {state === 'checking' ? '확인 중' : '들어가기'}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-white/50">학생들은 이 주소가 아니라 QR로 안내하는 주소를 써요.</p>
      </form>
    </div>
  )
}

export default function HostView() {
  const { index: saved, connected } = useHostSlide(LAST)
  const [current, setCurrent] = useState(null)
  const [showNote, setShowNote] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [writeError, setWriteError] = useState(false)
  // 데모 모드에는 지킬 DB 가 없으므로 비밀번호를 묻지 않는다.
  const [pin, setPin] = useState(() => (isLive ? sessionStorage.getItem(PIN_KEY) : ''))
  const [locked, setLocked] = useState(true)

  // 새로 고침해도 마지막으로 보던 슬라이드에서 이어간다.
  useEffect(() => {
    if (current === null && saved !== null) setCurrent(saved)
  }, [saved, current])

  const go = useCallback(
    (next) => {
      const target = Math.min(Math.max(next, 0), LAST)
      setCurrent(target)
      publishSlide(target, pin)
        .then((result) => {
          setWriteError(false)
          setLocked(result.locked)
        })
        .catch(() => setWriteError(true))
    },
    [pin],
  )

  useEffect(() => {
    const onKey = (e) => {
      // 비밀번호 입력 화면에서는 단축키를 받지 않는다
      if (current === null || (isLive && !pin) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        go(current + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        go(current - 1)
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'ㅜ') {
        setShowNote((v) => !v)
      } else if (e.key === 'q' || e.key === 'Q' || e.key === 'ㅂ') {
        setShowQr((v) => !v)
      } else if (e.key === 'f' || e.key === 'F' || e.key === 'ㄹ') {
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen?.()
      } else if (e.key === 'Escape') {
        setShowQr(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, go, pin])

  if (current === null) {
    return <div className="grid h-full place-items-center bg-night text-white/70">슬라이드를 불러오고 있어요</div>
  }

  if (isLive && !pin) {
    return (
      <HostGate
        slideIndex={current}
        onPass={(value, isLocked) => {
          sessionStorage.setItem(PIN_KEY, value)
          setPin(value)
          setLocked(isLocked)
        }}
      />
    )
  }

  const slide = slides[current]
  const studentUrl = window.location.origin + window.location.pathname

  return (
    <div className="flex h-dvh flex-col bg-night">
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 items-center justify-center p-3">
          <section className="stage relative overflow-hidden rounded-xl bg-paper shadow-2xl" aria-label={`슬라이드 ${current + 1}`}>
            <div className="stage-pad flex h-full flex-col">
              {slide.kicker && <p className="s-kicker shrink-0 font-semibold text-accent">{slide.kicker}</p>}
              <h1 className="s-title mt-[0.8cqw] mb-[2.4cqw] shrink-0 whitespace-pre-line font-display font-extrabold">{slide.title}</h1>
              <HostBlocks key={slide.id} blocks={slide.hostContent} />
              {slide.source && <p className="s-src mt-[1.2cqw] shrink-0 pr-[8cqw] text-sub/80">출처: {slide.source}</p>}
            </div>
            <span className="s-sm absolute right-[2.4cqw] bottom-[1.6cqw] font-display font-semibold text-sub/60">
              {current + 1} / {slides.length}
            </span>

            {showQr && (
              <div className="absolute inset-0 flex items-center justify-center gap-[5cqw] bg-paper">
                <QRCodeSVG value={studentUrl} level="M" marginSize={2} style={{ width: '30cqw', height: '30cqw' }} />
                <div className="max-w-[42cqw]">
                  <p className="s-kicker font-semibold text-accent">내 폰으로 따라오기</p>
                  <p className="s-title mt-[0.8cqw] font-display font-extrabold">카메라로 QR을 찍으세요</p>
                  <p className="s-md mt-[1.6cqw] text-sub">[화면 동기화]를 켜 두면 선생님 화면을 그대로 따라가요.</p>
                  <p className="s-sm mt-[1.6cqw] font-mono text-sub">{studentUrl}</p>
                </div>
              </div>
            )}
          </section>
        </main>

        {showNote && (
          <aside className="flex w-[340px] shrink-0 flex-col border-l border-white/10 bg-night text-white">
            <h2 className="px-5 pt-5 pb-2 font-display text-sm font-bold text-white/60">발표 대본 (선생님만 보여요)</h2>
            <p className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap px-5 pb-6 text-[17px] leading-[1.75]">
              {slide.hostNote}
            </p>
          </aside>
        )}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-white/10 px-3 py-2 text-white">
        <BarButton onClick={() => go(current - 1)} disabled={current === 0} title="이전 (←)">
          ← 이전
        </BarButton>
        <BarButton onClick={() => go(current + 1)} disabled={current === LAST} title="다음 (→)">
          다음 →
        </BarButton>
        <span className="px-2 font-display text-sm font-semibold tabular-nums">
          {current + 1} / {slides.length}
        </span>

        <span className="ml-1 flex items-center gap-1.5 text-xs text-white/70">
          <span className={`size-2 rounded-full ${writeError ? 'bg-red-400' : isLive && connected && locked ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          {writeError
            ? '저장에 실패했어요. 비밀번호가 바뀌었거나 연결에 문제가 있어요. 새로 고침 후 다시 입력해 주세요'
            : isLive && !locked
              ? '주의: DB 규칙에 비밀번호가 아직 적용되지 않았어요 (누구나 넘길 수 있어요)'
              : !isLive
              ? '데모 모드예요. 이 브라우저의 다른 탭만 따라와요'
              : connected
                ? '학생 화면과 동기화하고 있어요'
                : '연결이 끊겼어요. 다시 연결하고 있어요'}
        </span>

        <span className="ml-auto flex gap-2">
          <BarButton onClick={() => setShowQr((v) => !v)} active={showQr} title="접속 QR (Q)">
            접속 QR
          </BarButton>
          <BarButton onClick={() => setShowNote((v) => !v)} active={showNote} title="발표 대본 (N)">
            대본
          </BarButton>
        </span>
      </footer>
    </div>
  )
}
