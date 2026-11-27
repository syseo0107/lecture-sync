import { useEffect, useState } from 'react'
import { slides } from '../data/slides.js'
import { isLive, useHostSlide } from '../lib/sync.js'
import StudentBlocks from './StudentBlocks.jsx'

const LAST = slides.length - 1

function SyncSwitch({ on, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="화면 동기화"
      onClick={() => onChange(!on)}
      className="flex items-center gap-2 rounded-full py-1 pl-1 text-[13px] font-semibold"
    >
      <span>화면 동기화</span>
      <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-line'}`}>
        <span
          className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`}
        />
      </span>
      <span className={`w-7 text-left ${on ? 'text-accent' : 'text-sub'}`}>{on ? 'ON' : 'OFF'}</span>
    </button>
  )
}

export default function StudentView() {
  const { index: hostIndex, connected } = useHostSlide(LAST)
  const [syncOn, setSyncOn] = useState(true)
  const [localIndex, setLocalIndex] = useState(0)

  const shown = syncOn ? (hostIndex ?? 0) : localIndex

  // 슬라이드가 바뀌면 맨 위부터 읽게 한다.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [shown])

  const toggleSync = (next) => {
    if (!next) setLocalIndex(shown) // 끄는 순간 보던 자리에서 멈춘다
    setSyncOn(next) // 켜면 곧바로 선생님 위치로 돌아간다
  }

  // 이전·다음을 누르면 동기화를 끄고 혼자 탐색한다.
  const browse = (target) => {
    setLocalIndex(Math.min(Math.max(target, 0), LAST))
    setSyncOn(false)
  }

  if (hostIndex === null) {
    return <div className="grid h-full place-items-center text-sub">선생님 화면에 연결하고 있어요</div>
  }

  const slide = slides[shown]
  const behind = !syncOn && hostIndex !== localIndex

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-paper">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[13px] font-bold tabular-nums text-sub">
            {shown + 1} / {slides.length}
          </span>
          <SyncSwitch on={syncOn} onChange={toggleSync} />
        </div>
        {(!isLive || !connected) && (
          <p className="mt-1 text-[12px] text-warm">
            {!isLive ? '데모 모드예요. 같은 브라우저의 선생님 탭만 따라가요.' : '연결이 끊겼어요. 다시 연결하고 있어요.'}
          </p>
        )}
      </header>

      {behind && (
        <button
          type="button"
          onClick={() => toggleSync(true)}
          className="sticky top-[3.25rem] z-10 mx-4 mt-3 flex items-center justify-between rounded-xl bg-accent px-4 py-3 text-left text-[14px] font-semibold text-white shadow-lg"
        >
          <span>선생님이 {hostIndex + 1}번 슬라이드를 보고 있어요.</span>
          <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-1 text-[13px]">따라가기</span>
        </button>
      )}

      <main className="flex-1 px-4 pt-5 pb-8">
        {slide.kicker && <p className="text-[13px] font-semibold text-accent">{slide.kicker}</p>}
        <h1 className="mt-1 mb-5 font-display text-[24px] leading-[1.3] font-extrabold tracking-tight">{slide.title.replace(/\n/g, ' ')}</h1>
        <StudentBlocks blocks={slide.studentContent} />
      </main>

      <nav className="sticky bottom-0 grid grid-cols-2 gap-2 border-t border-line bg-paper/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur">
        <button
          type="button"
          onClick={() => browse(shown - 1)}
          disabled={shown === 0}
          className="rounded-xl border border-line bg-card py-3 text-[15px] font-semibold disabled:opacity-35"
        >
          ← 이전 내용
        </button>
        <button
          type="button"
          onClick={() => browse(shown + 1)}
          disabled={shown === LAST}
          className="rounded-xl border border-line bg-card py-3 text-[15px] font-semibold disabled:opacity-35"
        >
          다음 내용 →
        </button>
      </nav>
    </div>
  )
}
