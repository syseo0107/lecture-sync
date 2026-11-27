// 강사용 16:9 화면에 그리는 도식 블록. 크기는 모두 무대 너비 기준(cqw)이다.

function Cards({ items }) {
  return (
    <div className="s-gap grid flex-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((item) => (
        <div key={item.title} className="s-card flex flex-col justify-center border border-line bg-card">
          {item.tag && <span className="s-sm font-semibold text-accent">{item.tag}</span>}
          <strong className="s-lg mt-[0.6cqw] font-display font-bold">{item.title}</strong>
          {item.desc && <p className="s-md mt-[0.8cqw] text-sub">{item.desc}</p>}
        </div>
      ))}
    </div>
  )
}

function Steps({ items }) {
  return (
    <ol className="flex flex-1 items-stretch">
      {items.map((item, i) => (
        <li key={item.label} className="flex min-w-0 flex-1 items-center">
          <div className="s-card flex h-full min-w-0 flex-1 flex-col justify-center border border-line bg-card">
            <span className="s-sm font-display font-bold text-accent">{String(i + 1).padStart(2, '0')}</span>
            <strong className="s-lg mt-[0.4cqw] font-display font-bold">{item.label}</strong>
            {item.desc && <span className="s-md mt-[0.4cqw] text-sub">{item.desc}</span>}
          </div>
          {i < items.length - 1 && (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-[0.5cqw] w-[2.4cqw] shrink-0 text-accent">
              <path d="M4 12h14m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  )
}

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

function Stats({ items }) {
  return (
    <div className="s-gap grid flex-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((item) => (
        <div key={item.label} className="s-card flex flex-col justify-center border border-line bg-card">
          <strong className="s-num font-display font-extrabold text-accent">{item.value}</strong>
          <span className="s-md mt-[1cqw] font-semibold">{item.label}</span>
          {item.note && <span className="s-sm mt-[0.3cqw] text-sub">{item.note}</span>}
        </div>
      ))}
    </div>
  )
}

function Lead({ text }) {
  return <p className="s-md shrink-0 text-sub">{text}</p>
}

const RENDERERS = { cards: Cards, steps: Steps, compare: Compare, stats: Stats, lead: Lead }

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
