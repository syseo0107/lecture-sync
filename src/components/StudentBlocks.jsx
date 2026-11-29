import CopyButton from './CopyButton.jsx'

function Copyable({ label, text, mono }) {
  return (
    <figure className="overflow-hidden rounded-2xl bg-night text-white">
      <figcaption className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="text-[13px] font-semibold text-white/70">{label}</span>
        <CopyButton text={text} />
      </figcaption>
      <pre
        className={`whitespace-pre-wrap px-4 pb-4 text-[15px] leading-relaxed ${mono ? 'font-mono text-[13.5px]' : 'font-sans'}`}
      >
        {text}
      </pre>
    </figure>
  )
}

const TONES = {
  info: 'bg-accent-soft text-ink',
  warn: 'bg-warm-soft text-ink',
}

function Block({ block }) {
  switch (block.type) {
    case 'p':
      return <p className="text-[16.5px] leading-[1.7]">{block.text}</p>
    case 'h':
      return <h2 className="pt-2 font-display text-[19px] font-bold">{block.text}</h2>
    case 'list':
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-2.5 text-[16px] leading-[1.6]">
              <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="space-y-2">
          {block.items.map((item, i) => (
            <li key={item} className="flex items-start gap-3 rounded-xl border border-line bg-card px-3.5 py-3 text-[16px] leading-[1.5]">
              <span className="font-display text-[15px] font-bold text-accent">{i + 1}</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'callout':
      return (
        <aside className={`rounded-2xl px-4 py-3.5 ${TONES[block.tone] ?? TONES.info}`}>
          {block.title && <strong className="block text-[15px] font-bold">{block.title}</strong>}
          <p className="mt-1 text-[15.5px] leading-[1.6]">{block.text}</p>
        </aside>
      )
    case 'links':
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl bg-accent px-4 py-3.5 text-white active:opacity-80"
              >
                <span className="min-w-0">
                  <strong className="block font-display text-[17px] font-bold">{item.label}</strong>
                  {item.desc && <span className="mt-0.5 block text-[13.5px] leading-[1.45] text-white/85">{item.desc}</span>}
                </span>
                <span aria-hidden="true" className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-[13px] font-semibold">
                  열기 ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      )
    case 'source':
      return <p className="text-[12.5px] leading-[1.5] text-sub">출처: {block.text}</p>
    case 'prompt':
      return <Copyable label={block.label ?? '프롬프트'} text={block.text} />
    case 'code':
      return <Copyable label={block.label ?? '코드'} text={block.text} mono />
    default:
      return null
  }
}

export default function StudentBlocks({ blocks }) {
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  )
}
