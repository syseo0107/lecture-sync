import { useCallback, useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { slides } from '../data/slides.js'
import { isLive, isValidPin, publishSlide, useHostSlide } from '../lib/sync.js'
import HostBlocks, { Timer } from './HostBlocks.jsx'

const LAST = slides.length - 1

/** 표지: 왼쪽에 강의 제목과 선생님 이름, 오른쪽에 학생 접속 QR 을 크게 둔다. */
function CoverSlide({ slide, studentUrl }) {
  return (
    <div className="stage-pad flex h-full items-center gap-[5cqw]">
      <div className="min-w-0 flex-1">
        <p className="s-kicker font-semibold text-accent">{slide.kicker}</p>
        <h1 className="mt-[1.2cqw] font-display text-[7.2cqw] leading-[1.1] font-extrabold tracking-[-0.03em]">{slide.title}</h1>
        {slide.subtitle && <p className="s-lg mt-[1.6cqw] font-semibold text-sub">{slide.subtitle}</p>}
        {slide.teacher && (
          <p className="mt-[4.4cqw] border-t border-line pt-[2cqw] font-display text-[2.4cqw] font-bold">{slide.teacher}</p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-center rounded-[1.6cqw] bg-card p-[1.8cqw] shadow-sm">
        <QRCodeSVG value={studentUrl} level="M" marginSize={2} style={{ width: '26cqw', height: '26cqw' }} />
        <p className="s-md mt-[1.2cqw] font-bold">QR을 찍고 따라와요</p>
        <p className="s-src mt-[0.4cqw] text-sub">폰 카메라로 찍으면 수업 화면이 열려요</p>
      </div>
    </div>
  )
}

/** 구간 표지: 어두운 바탕에 큰 글씨로 수업의 흐름이 바뀌는 것을 보여준다. timer 가 있으면 큰 카운트다운을 둔다. */
function SectionSlide({ slide }) {
  const { label, sub, timer } = slide.section
  return (
    <div className="stage-pad flex h-full items-center justify-between gap-[4cqw] bg-[#2448e0] text-white">
      <div className="min-w-0">
        <p className="inline-block rounded-full bg-white/15 px-[1.6cqw] py-[0.6cqw] font-display text-[1.8cqw] font-bold">{label}</p>
        <h1 className="mt-[2.4cqw] whitespace-pre-line font-display text-[6.4cqw] leading-[1.15] font-extrabold tracking-[-0.03em]">{slide.title}</h1>
        {sub && <p className="s-lg mt-[2.4cqw] text-white/70">{sub}</p>}
      </div>
      {timer && (
        <div className="shrink-0 rounded-[1.6cqw] bg-white/10 px-[3cqw] py-[2.4cqw]">
          <Timer minutes={timer} big onDark />
        </div>
      )}
    </div>
  )
}

/** 마지막 인사: 큰 인사말과 연락처, 소개 페이지로 가는 QR 을 보여준다. */
function ThanksSlide({ slide }) {
  const { label, sub, name, site, email } = slide.thanks
  return (
    <div className="stage-pad flex h-full items-center justify-between gap-[4cqw] bg-[#2448e0] text-white">
      <div className="min-w-0">
        <p className="inline-block rounded-full bg-white/15 px-[1.6cqw] py-[0.6cqw] font-display text-[1.8cqw] font-bold">{label}</p>
        <h1 className="mt-[2.4cqw] font-display text-[8cqw] leading-[1.1] font-extrabold tracking-[-0.03em]">{slide.title}</h1>
        {sub && <p className="s-lg mt-[2cqw] text-white/75">{sub}</p>}
        <dl className="mt-[3.2cqw] space-y-[1cqw]">
          <div className="flex items-baseline gap-[1.6cqw]">
            <dt className="s-md w-[9cqw] shrink-0 font-semibold text-white/60">소개 페이지</dt>
            <dd className="font-display text-[2.4cqw] font-bold">{site.replace(/^https?:\/\//, '').replace(/\/$/, '')}</dd>
          </div>
          <div className="flex items-baseline gap-[1.6cqw]">
            <dt className="s-md w-[9cqw] shrink-0 font-semibold text-white/60">이메일</dt>
            <dd className="font-display text-[2.4cqw] font-bold">{email}</dd>
          </div>
        </dl>
      </div>
      <div className="flex shrink-0 flex-col items-center rounded-[1.6cqw] bg-white p-[1.6cqw] text-[#15171c]">
        <QRCodeSVG value={site} level="M" marginSize={1} style={{ width: '20cqw', height: '20cqw' }} />
        <p className="mt-[1cqw] font-display text-[1.7cqw] font-bold">{name}</p>
        <p className="text-[1.25cqw] font-semibold text-[#5a606b]">카메라로 찍으면 소개 페이지가 열려요</p>
      </div>
    </div>
  )
}

/** 일반 슬라이드 오른쪽 위에 늘 떠 있는 작은 학생 접속 QR. */
function CornerQr({ studentUrl }) {
  return (
    <div className="absolute top-[2cqw] right-[2cqw] flex flex-col items-center rounded-[0.8cqw] bg-card p-[0.6cqw]">
      <QRCodeSVG value={studentUrl} level="M" marginSize={2} style={{ width: '8cqw', height: '8cqw' }} />
      <p className="mt-[0.3cqw] text-[0.95cqw] font-semibold text-sub">학생용 화면</p>
    </div>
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
    <div className="flex h-dvh flex-col bg-night" style={{ '--stage-chrome': '1.5rem' }}>
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 items-center justify-center p-3">
          <section className="stage relative overflow-hidden rounded-xl bg-paper shadow-2xl" aria-label={`슬라이드 ${current + 1}`}>
            {slide.cover ? (
              <CoverSlide slide={slide} studentUrl={studentUrl} />
            ) : slide.section ? (
              <SectionSlide slide={slide} />
            ) : slide.thanks ? (
              <ThanksSlide slide={slide} />
            ) : (
              <>
                {/* 오른쪽 위 QR 자리만큼 제목 줄의 오른쪽을 비워 둔다 */}
                <div className="stage-pad flex h-full flex-col">
                  {slide.kicker && <p className="s-kicker shrink-0 pr-[11cqw] font-semibold text-accent">{slide.kicker}</p>}
                  <h1 className="s-title mt-[0.8cqw] mb-[2.4cqw] shrink-0 whitespace-pre-line pr-[11cqw] font-display font-extrabold">{slide.title}</h1>
                  {slide.photo ? (
                    <div className="flex min-h-0 flex-1 gap-[2.4cqw]">
                      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                        <HostBlocks key={slide.id} blocks={slide.hostContent} />
                      </div>
                      <img
                        src={slide.photo.src}
                        alt={slide.photo.alt}
                        className="w-[30cqw] shrink-0 rounded-[1.4cqw] object-cover"
                        style={{ objectPosition: slide.photo.position ?? 'center' }}
                      />
                    </div>
                  ) : (
                    <HostBlocks key={slide.id} blocks={slide.hostContent} />
                  )}
                  {slide.source && <p className="s-src mt-[1.2cqw] shrink-0 pr-[8cqw] text-sub/80">출처: {slide.source}</p>}
                </div>
                <CornerQr studentUrl={studentUrl} />
              </>
            )}
            <span className={`s-sm absolute right-[2.4cqw] bottom-[1.6cqw] font-display font-semibold ${slide.section || slide.thanks ? 'text-white/50' : 'text-sub/60'}`}>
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

      {/* 하단 막대는 없앴다. 넘기기는 키보드(→ ←)나 발표용 리모컨으로 한다.
          문제가 있을 때만 왼쪽 아래에 작은 알림을 띄운다. */}
      {(writeError || !isLive || !connected || !locked) && (
        <p className="pointer-events-none fixed bottom-2 left-3 z-20 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs text-white/85">
          <span className={`size-2 rounded-full ${writeError ? 'bg-red-400' : 'bg-amber-400'}`} />
          {writeError
            ? '저장에 실패했어요. 새로 고침 후 비밀번호를 다시 입력해 주세요'
            : !isLive
              ? '데모 모드예요. 이 브라우저의 다른 탭만 따라와요'
              : !connected
                ? '연결이 끊겼어요. 다시 연결하고 있어요'
                : '주의: DB 규칙에 비밀번호가 아직 적용되지 않았어요'}
        </p>
      )}
    </div>
  )
}
