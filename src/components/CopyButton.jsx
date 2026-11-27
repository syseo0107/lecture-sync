import { useState } from 'react'

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 일부 인앱 브라우저는 clipboard API 를 막는다. 임시 입력창으로 대신 복사한다.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export default function CopyButton({ text }) {
  const [state, setState] = useState('idle')

  const onClick = async () => {
    const ok = await copyText(text)
    setState(ok ? 'done' : 'fail')
    setTimeout(() => setState('idle'), 1800)
  }

  const label = state === 'done' ? '복사됨' : state === 'fail' ? '길게 눌러 복사' : '복사하기'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-live="polite"
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
        state === 'done' ? 'bg-emerald-500 text-white' : 'bg-white text-night active:bg-white/80'
      }`}
    >
      {label}
    </button>
  )
}
