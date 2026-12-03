'use client'
import { useSyncExternalStore } from 'react'

const listeners = new Set()
let now = 0
let timer = null

function subscribe(fn) {
  listeners.add(fn)
  if (!timer) {
    timer = setInterval(() => {
      now = Date.now()
      listeners.forEach((l) => l())
    }, 1000)
  }
  return () => {
    listeners.delete(fn)
    if (!listeners.size) {
      clearInterval(timer)
      timer = null
      now = 0
    }
  }
}

// Current time, ticking once per second and shared by every subscriber. Zero during server rendering.
export const useNow = () => useSyncExternalStore(subscribe, () => (now ||= Date.now()), () => 0)
