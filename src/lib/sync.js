import { useEffect, useState } from 'react'
import { onValue, ref, set } from 'firebase/database'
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

/** 강사 화면의 현재 슬라이드 번호를 저장한다. */
export function publishSlide(index) {
  if (db) return set(ref(db, PATH), index)
  localStorage.setItem(DEMO_KEY, String(index))
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel(DEMO_CHANNEL)
    channel.postMessage(index)
    channel.close()
  }
  return Promise.resolve()
}
