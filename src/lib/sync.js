import { useEffect, useState } from 'react'
import { onValue, ref, serverTimestamp, set, update } from 'firebase/database'
import { db } from '../firebase.js'

const PATH = 'lecture/currentSlide'
const DEMO_KEY = 'lecture/currentSlide'
const DEMO_CHANNEL = 'lecture-sync'

export const isLive = db !== null

function clamp(value, lastIndex) {
  const n = Number(value)
  if (!Number.isInteger(n)) return 0
  return Math.min(Math.max(n, 0), lastIndex)
}

/** 강사가 보고 있는 슬라이드 번호를 실시간으로 구독한다. 아직 못 받았으면 index 는 null. */
export function useHostSlide(lastIndex) {
  const [index, setIndex] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (db) {
      const offSlide = onValue(
        ref(db, PATH),
        (snap) => setIndex(clamp(snap.val() ?? 0, lastIndex)),
        () => setIndex((prev) => prev ?? 0),
      )
      const offConn = onValue(ref(db, '.info/connected'), (snap) => setConnected(snap.val() === true))
      return () => {
        offSlide()
        offConn()
      }
    }

    // 데모 모드: 같은 브라우저의 다른 탭끼리만 맞춘다.
    const read = () => setIndex(clamp(localStorage.getItem(DEMO_KEY) ?? 0, lastIndex))
    read()
    setConnected(true)
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(DEMO_CHANNEL) : null
    if (channel) channel.onmessage = read
    window.addEventListener('storage', read)
    return () => {
      channel?.close()
      window.removeEventListener('storage', read)
    }
  }, [lastIndex])

  return { index, connected }
}

/** 비밀번호로 쓸 수 없는 글자(Firebase 경로에 못 쓰는 글자)가 들어 있는지 본다. */
export function isValidPin(pin) {
  return typeof pin === 'string' && pin.length >= 4 && !/[.$#[\]/\s]/.test(pin)
}

/**
 * 강사 화면의 현재 슬라이드 번호를 저장한다.
 *
 * 비밀번호는 앱에 들어 있지 않고 Firebase DB 규칙에만 있다. 강사가 입력한 비밀번호로
 * lecture/auth/<비밀번호> 에 "지금 시각"을 함께 써야만 규칙이 currentSlide 쓰기를 허용한다.
 * 비밀번호를 모르면 그 경로를 맞힐 수 없으므로 수강생은 슬라이드를 넘길 수 없다.
 *
 * 반환값 locked: true 면 비밀번호 규칙이 적용된 상태, false 면 아직 누구나 쓸 수 있는 옛 규칙이다.
 */
export async function publishSlide(index, pin) {
  if (!db) {
    localStorage.setItem(DEMO_KEY, String(index))
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel(DEMO_CHANNEL)
      channel.postMessage(index)
      channel.close()
    }
    return { locked: false }
  }

  try {
    await update(ref(db), { [PATH]: index, [`lecture/auth/${pin}`]: serverTimestamp() })
    return { locked: true }
  } catch (tokenError) {
    // 옛 규칙(비밀번호 없음)에서는 위 쓰기가 거부되고 아래 쓰기가 통과한다.
    // 새 규칙에서 비밀번호가 틀리면 둘 다 거부되어 오류가 올라간다.
    await set(ref(db, PATH), index)
    return { locked: false }
  }
}
