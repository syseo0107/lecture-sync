import { useCallback, useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { slides } from '../data/slides.js'
import { isLive, publishSlide, useHostSlide } from '../lib/sync.js'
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

export default function HostView() {
  const { index: saved, connected } = useHostSlide(LAST)
  const [current, setCurrent] = useState(null)
  const [showNote, setShowNote] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [writeError, setWriteError] = useState(false)

  // 새로 고침해도 마지막으로 보던 슬라이드에서 이어간다.
  useEffect(() => {
    if (current === null && saved !== null) setCurrent(saved)
  }, [saved, current])

  const go = useCallback((next) => {
    const target = Math.min(Math.max(next, 0), LAST)
    setCurrent(target)
    publishSlide(target)
      .then(() => setWriteError(false))
      .catch(() => setWriteError(true))
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (current === null || e.metaKey || e.ctrlKey || e.altKey) return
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
  }, [current, go])

  if (current === null) {
    return <div className="grid h-full place-items-center bg-night text-white/70">슬라이드를 불러오는 중입니다</div>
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
                  <p className="s-md mt-[1.6cqw] text-sub">강사 화면이 넘어가면 내 폰 화면도 같이 넘어갑니다.</p>
                  <p className="s-sm mt-[1.6cqw] font-mono text-sub">{studentUrl}</p>
                </div>
              </div>
            )}
          </section>
        </main>

        {showNote && (
          <aside className="flex w-[340px] shrink-0 flex-col border-l border-white/10 bg-night text-white">
            <h2 className="px-5 pt-5 pb-2 font-display text-sm font-bold text-white/60">발표 대본 (강사만 보임)</h2>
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
          <span className={`size-2 rounded-full ${writeError ? 'bg-red-400' : isLive && connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          {writeError
            ? '저장 실패: 수강생 화면이 따라오지 않습니다 (DB 규칙 확인)'
            : !isLive
              ? '데모 모드: 이 브라우저의 다른 탭만 따라옵니다'
              : connected
                ? '수강생 화면과 동기화 중'
                : '연결 끊김: 다시 연결하는 중'}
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
