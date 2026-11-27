// 강사용 16:9 화면에 그리는 도식 블록. 크기는 모두 무대 너비 기준(cqw)이다.
import { useEffect, useState } from 'react'
import { IconBadge } from '../lib/icons.jsx'

const columns = (n) => ({ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` })

function Arrow({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`w-[2.2cqw] shrink-0 ${className}`}>
      <path d="M4 12h14m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 아이콘과 작은 태그를 한 줄에 놓는다. 카드 안 단계를 아이콘·제목·설명 셋으로 줄이기 위해서다 */
function TagRow({ icon, tag, iconTone = 'soft' }) {
  if (!icon && !tag) return null
  return (
    <span className="flex items-center gap-[1cqw]">
      {icon && <IconBadge name={icon} size={3.8} tone={iconTone} />}
      {tag && <span className="s-sm font-display font-bold text-accent">{tag}</span>}
    </span>
  )
}

/** 대등한 항목을 나란히 놓는 카드 */
function Cards({ items, cols }) {
  return (
    <div className="s-gap grid flex-1" style={columns(cols ?? items.length)}>
      {items.map((item) => (
        <div key={item.title} className="s-card flex flex-col justify-center border border-line bg-card">
          <TagRow icon={item.icon} tag={item.tag} />
          <strong className="s-head mt-[1.2cqw] font-display font-bold">{item.title}</strong>
          {item.desc && <p className="s-desc mt-[0.8cqw]">{item.desc}</p>}
        </div>
      ))}
    </div>
  )
}

/** 화살표(또는 +)로 이어지는 순서 */
function Steps({ items, joiner }) {
  return (
    <ol className="flex flex-1 items-stretch">
      {items.map((item, i) => (
        <li key={item.label} className="flex min-w-0 flex-1 items-center">
          <div className="s-card flex h-full min-w-0 flex-1 flex-col justify-center border border-line bg-card">
            <span className="flex items-center justify-between gap-[1cqw]">
              <span className="s-sm font-display font-bold text-accent">{String(i + 1).padStart(2, '0')}</span>
              {item.icon && <IconBadge name={item.icon} size={3.4} />}
            </span>
            <strong className="s-head mt-[0.6cqw] font-display font-bold">{item.label}</strong>
            {item.desc && <span className="s-desc mt-[0.5cqw]">{item.desc}</span>}
          </div>
          {i < items.length - 1 &&
            (joiner === '+' ? (
              <span className="s-lg mx-[0.6cqw] font-display font-bold text-accent">+</span>
            ) : (
              <Arrow className="mx-[0.5cqw] text-accent" />
            ))}
        </li>
      ))}
    </ol>
  )
}

/** 좌우 대비. 오른쪽이 강조된다 */
function Compare({ left, right }) {
  return (
    <div className="s-gap grid flex-1 grid-cols-[1fr_1.6fr]">
      <div className="s-card flex flex-col justify-center border border-dashed border-line text-sub">
        <span className="s-sm font-semibold">{left.title}</span>
        {left.lines.map((line) => (
          <p key={line} className="s-md mt-[0.6cqw]">
            {line}
          </p>
        ))}
      </div>
      <div className="s-card flex flex-col justify-center bg-accent text-white">
        <span className="s-sm font-semibold text-white/80">{right.title}</span>
        {right.lines.map((line) => (
          <p key={line} className="s-md mt-[0.6cqw] font-medium">
            {line}
          </p>
        ))}
      </div>
    </div>
  )
}

/** 큰 숫자 카드 */
function Stats({ items }) {
  return (
    <div className="s-gap grid flex-1" style={columns(items.length)}>
      {items.map((item) => (
        <div key={item.label} className="s-card flex flex-col justify-between border border-line bg-card">
          <span className="flex items-start gap-[1cqw]">
            {item.icon && <IconBadge name={item.icon} size={3.8} />}
            <span className="s-head font-display font-bold">{item.label}</span>
          </span>
          <span className="mt-[1.4cqw] block">
            <strong className="s-num block font-display font-extrabold text-accent">{item.value}</strong>
            {item.note && <span className="s-desc mt-[0.8cqw] block">{item.note}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

/** 열 명 중 몇 명인지 칸으로 보여준다 (filled 는 소수도 된다) */
function Dots({ total = 10, filled, value, label }) {
  return (
    <div className="flex flex-1 items-center gap-[3cqw]">
      <div className="shrink-0">
        <strong className="s-num font-display font-extrabold text-accent">{value}</strong>
        <p className="s-md mt-[0.8cqw] max-w-[22cqw] font-semibold">{label}</p>
      </div>
      <div className="flex flex-1 gap-[0.8cqw]">
        {Array.from({ length: total }).map((_, i) => {
          const part = Math.min(Math.max(filled - i, 0), 1)
          return (
            <span key={i} className="relative h-[9cqw] flex-1 overflow-hidden rounded-[1cqw] bg-line">
              <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${part * 100}%` }} />
            </span>
          )
        })}
      </div>
    </div>
  )
}

/** 수준 단계. on 인 단계를 묶어 강조한다 */
function Levels({ items, note }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="s-gap grid" style={columns(items.length)}>
        {items.map((item) => (
          <div
            key={item.label}
            className={`s-card flex flex-col justify-center border ${item.on ? 'border-accent bg-accent-soft' : 'border-line bg-card text-sub'}`}
          >
            <TagRow icon={item.icon} tag={item.tag} iconTone={item.on ? 'solid' : 'muted'} />
            <strong className="s-head mt-[1.2cqw] font-display font-bold">{item.label}</strong>
            {item.desc && <span className="s-desc mt-[0.6cqw]">{item.desc}</span>}
          </div>
        ))}
      </div>
      {note && (
        <div className="mt-[1cqw] flex items-center gap-[1cqw]">
          <span className="h-[0.25cqw] flex-1 rounded bg-accent" />
          <span className="s-md font-semibold text-accent">{note}</span>
          <span className="h-[0.25cqw] flex-1 rounded bg-accent" />
        </div>
      )}
    </div>
  )
}

/** 왼쪽과 오른쪽을 말로 이어 보게 하는 짝 맞추기 판 */
function Match({ left, right, hint }) {
  const column = (title, items, strong) => (
    <div className="flex min-w-0 flex-1 flex-col gap-[0.8cqw]">
      <span className="s-sm font-semibold text-sub">{title}</span>
      {items.map((item) => (
        <span
          key={item}
          className={`s-md rounded-[1cqw] px-[1.4cqw] py-[0.7cqw] font-semibold ${strong ? 'bg-accent-soft text-ink' : 'border border-line bg-card'}`}
        >
          {item}
        </span>
      ))}
    </div>
  )
  return (
    <div className="flex flex-1 items-center gap-[2cqw]">
      {column(left.title, left.items, false)}
      <div className="flex w-[16cqw] shrink-0 flex-col items-center text-center">
        <span className="w-full border-t-[0.3cqw] border-dashed border-accent" />
        <span className="s-sm mt-[0.8cqw] font-semibold text-accent">{hint}</span>
      </div>
      {column(right.title, right.items, true)}
    </div>
  )
}

export function Timer({ minutes, big = false, onDark = false }) {
  const [left, setLeft] = useState(minutes * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [running])

  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  const label = left === 0 ? '시간 끝 · 눌러서 다시' : running ? '진행 중 · 눌러서 멈춤' : '눌러서 시작'
  return (
    <button
      type="button"
      onClick={() => (left === 0 ? setLeft(minutes * 60) : setRunning((v) => !v))}
      title="눌러서 시작·멈춤"
      className={big ? 'flex flex-col items-center' : 'shrink-0 text-left'}
    >
      <span
        className={`font-display font-extrabold tabular-nums leading-none tracking-[-0.03em] ${big ? 'text-[8.4cqw]' : 's-num'} ${
          onDark ? (left === 0 ? 'text-warm' : 'text-white') : left === 0 ? 'text-warm' : 'text-accent'
        }`}
      >
        {mm}:{ss}
      </span>
      <span className={`s-sm mt-[0.8cqw] block ${onDark ? 'text-white/70' : 'text-sub'}`}>{label}</span>
    </button>
  )
}

/** 실습 안내: 왼쪽에 큰 타이머, 오른쪽에 지금 할 일 한 문장과 시간 배분 */
function Timebox({ goal, parts }) {
  const total = parts.reduce((sum, p) => sum + p.min, 0)
  return (
    <div className="flex min-h-0 flex-1 items-stretch gap-[2.4cqw]">
      <div className="grid w-[31cqw] shrink-0 place-items-center rounded-[1.6cqw] bg-[#2448e0] py-[1.6cqw]">
        <Timer minutes={total} big onDark />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="s-sm font-display font-bold text-accent">지금 할 일</span>
        <p className="mt-[0.6cqw] font-display text-[3cqw] leading-[1.3] font-extrabold">{goal}</p>
        <div className="mt-[2cqw] flex gap-[0.6cqw]">
          {parts.map((part, i) => (
            <div key={part.label} style={{ flexGrow: part.min, flexBasis: 0 }} className="min-w-0">
              <span className={`block h-[0.9cqw] rounded-full ${i === 0 ? 'bg-accent' : 'bg-accent/30'}`} />
              <span className="s-desc mt-[0.6cqw] block font-semibold text-ink">{part.label}</span>
              <span className="s-sm block text-sub">{part.min}분</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** 두 갈래 길. tone 이 'good' 인 길이 강조된다 */
function Paths({ items }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-[3.2cqw]">
      {items.map((path) => {
        const good = path.tone === 'good'
        return (
          <div key={path.label} className="flex items-center gap-[1.2cqw]">
            <span className={`s-md w-[10cqw] shrink-0 font-display font-bold ${good ? 'text-accent' : 'text-sub'}`}>{path.label}</span>
            <div className="flex min-w-0 flex-1 items-center">
              {path.nodes.map((node, i) => (
                <div key={node} className="flex min-w-0 items-center">
                  <span
                    className={`rounded-[1.2cqw] px-[1.7cqw] py-[1.7cqw] text-[2cqw] leading-tight font-semibold whitespace-nowrap ${
                      good ? (i === path.nodes.length - 1 ? 'bg-accent text-white' : 'bg-accent-soft') : 'border border-dashed border-line text-sub'
                    }`}
                  >
                    {node}
                  </span>
                  {i < path.nodes.length - 1 && <Arrow className={`mx-[0.4cqw] ${good ? 'text-accent' : 'text-line'}`} />}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** AI와 주고받는 화면 모형 */
function Chat({ ask, answers, hint }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-[1.2cqw]">
      <p className="s-md ml-auto max-w-[60cqw] rounded-[1.4cqw] rounded-br-[0.3cqw] bg-accent px-[1.8cqw] py-[1.2cqw] font-medium text-white">
        {ask}
      </p>
      <ol className="s-md mr-auto max-w-[66cqw] rounded-[1.4cqw] rounded-bl-[0.3cqw] border border-line bg-card px-[1.8cqw] py-[1.2cqw]">
        {answers.map((answer, i) => (
          <li key={answer} className="flex gap-[0.8cqw] py-[0.15cqw]">
            <span className="font-display font-bold text-accent">{i + 1}</span>
            <span>{answer}</span>
          </li>
        ))}
      </ol>
      {hint && <p className="s-sm text-sub">{hint}</p>}
    </div>
  )
}

/** 끝이 처음으로 돌아가는 순환. 원형으로 그린다 */
function Cycle({ items, caution }) {
  const R = 36
  const point = (deg, r = R) => {
    const rad = (deg * Math.PI) / 180
    return [50 + r * Math.cos(rad), 50 + r * Math.sin(rad)]
  }
  const step = 360 / items.length
  const gap = 26
  return (
    <div className="flex min-h-0 flex-1 items-center gap-[3cqw]">
      <div className="relative aspect-square h-full shrink-0">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-accent" aria-hidden="true">
          <defs>
            <marker id="cycle-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill="currentColor" />
            </marker>
          </defs>
          {items.map((item, i) => {
            const from = -90 + i * step + gap
            const to = -90 + (i + 1) * step - gap
            const [x1, y1] = point(from)
            const [x2, y2] = point(to)
            return <path key={item.label} d={`M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`} fill="none" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#cycle-head)" />
          })}
        </svg>
        {items.map((item, i) => {
          const [x, y] = point(-90 + i * step)
          return (
            <div
              key={item.label}
              className="absolute w-[15cqw] -translate-x-1/2 -translate-y-1/2 rounded-[1.2cqw] border border-line bg-card px-[1cqw] py-[0.8cqw] text-center"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {item.icon ? (
                <IconBadge name={item.icon} size={3.2} className="mx-auto mb-[0.4cqw]" />
              ) : (
                <span className="s-sm font-display font-bold text-accent">{String(i + 1).padStart(2, '0')}</span>
              )}
              <strong className="s-md block font-display font-bold">{item.label}</strong>
            </div>
          )
        })}
      </div>
      {caution && (
        <div className="s-card min-w-0 flex-1 bg-accent text-white">
          <span className="s-sm font-semibold text-white/80">{caution.title}</span>
          <p className="s-lg mt-[0.6cqw] font-display font-bold">{caution.text}</p>
        </div>
      )}
    </div>
  )
}

/** 가로 일정표. weight 로 기간 길이를 다르게 그린다. blank 면 빈칸으로 둔다 */
function Timeline({ items, blank }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="flex">
        {items.map((item, i) => (
          <div key={item.label} style={{ flexGrow: item.weight ?? 1, flexBasis: 0 }} className="min-w-0 pr-[1cqw]">
            <div className="flex items-center">
              <span className={`size-[1.6cqw] shrink-0 rounded-full ${i === 0 ? 'bg-warm' : 'bg-accent'}`} />
              <span className={`h-[0.3cqw] flex-1 ${i === items.length - 1 ? 'bg-transparent' : 'bg-accent/40'}`} />
            </div>
            {i === 0 && <span className="s-sm mt-[0.5cqw] block font-display font-bold text-warm">지금 여기</span>}
            {item.icon && <IconBadge name={item.icon} size={3.2} className={i === 0 ? 'mt-[0.6cqw]' : 'mt-[2.6cqw]'} />}
            <strong className={`s-md block font-display font-bold ${item.icon ? 'mt-[0.8cqw]' : i === 0 ? '' : 'mt-[2.6cqw]'}`}>{item.label}</strong>
            {blank ? (
              <span className="mt-[3.2cqw] block border-b-[0.25cqw] border-dashed border-sub/50" />
            ) : (
              <span className="s-sm mt-[0.5cqw] block text-sub">{item.desc}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** 빈칸을 채우게 하는 한 문장 */
function Fill({ prefix, examples }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <p className="s-title font-display font-extrabold">
        {prefix} <span className="inline-block w-[30cqw] border-b-[0.4cqw] border-accent align-baseline">&nbsp;</span>
      </p>
      {examples && (
        <div className="mt-[2.4cqw] flex flex-wrap gap-[1cqw]">
          {examples.map((example) => (
            <span key={example} className="s-md rounded-full border border-line bg-card px-[1.6cqw] py-[0.7cqw] text-sub">
              {example}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/** 한 줄을 크게 보여주는 강조 문장 */
function Quote({ text, sub }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <p className="s-title max-w-[70cqw] font-display font-extrabold text-accent">{text}</p>
      {sub && <p className="s-md mt-[1.6cqw] text-sub">{sub}</p>}
    </div>
  )
}

/** 완료 표시가 붙은 결과물 목록 */
function Checks({ items }) {
  return (
    <div className="s-gap grid flex-1" style={columns(items.length)}>
      {items.map((item) => (
        <div key={item} className="s-card flex items-center gap-[1.2cqw] border border-line bg-card">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[3.4cqw] shrink-0 text-accent">
            <circle cx="12" cy="12" r="11" fill="currentColor" />
            <path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <strong className="s-lg font-display font-bold">{item}</strong>
        </div>
      ))}
    </div>
  )
}

/** 한 줄 안내 문장. tone 이 'warn' 이면 주의 상자로 그린다 */
function Lead({ text, tone }) {
  if (tone === 'warn') {
    return <p className="s-md shrink-0 rounded-[1cqw] bg-warm-soft px-[1.6cqw] py-[1cqw] font-semibold">{text}</p>
  }
  return <p className="s-md shrink-0 text-sub">{text}</p>
}

const RENDERERS = {
  cards: Cards,
  steps: Steps,
  compare: Compare,
  stats: Stats,
  dots: Dots,
  levels: Levels,
  match: Match,
  timebox: Timebox,
  paths: Paths,
  chat: Chat,
  cycle: Cycle,
  timeline: Timeline,
  fill: Fill,
  quote: Quote,
  checks: Checks,
  lead: Lead,
}

export default function HostBlocks({ blocks }) {
  return (
    <div className="s-gap flex min-h-0 flex-1 flex-col">
      {blocks.map((block, i) => {
        const Renderer = RENDERERS[block.type]
        return Renderer ? <Renderer key={i} {...block} /> : null
      })}
    </div>
  )
}
