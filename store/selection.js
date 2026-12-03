import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

// Seat and ticket choices per schedule. Kept for the session so they survive the sign-in redirect.
export const useSelection = create(
  persist(
    (set) => ({
      seats: {},
      tiers: {},
      toggleSeat: (scheduleId, seatId) =>
        set((s) => {
          const current = s.seats[scheduleId] || []
          const next = current.includes(seatId) ? current.filter((id) => id !== seatId) : [...current, seatId]
          return { seats: { ...s.seats, [scheduleId]: next } }
        }),
      setTier: (scheduleId, tierId, quantity) =>
        set((s) => ({ tiers: { ...s.tiers, [scheduleId]: { ...s.tiers[scheduleId], [tierId]: quantity } } })),
      dropSeats: (scheduleId, ids) =>
        set((s) => ({ seats: { ...s.seats, [scheduleId]: (s.seats[scheduleId] || []).filter((id) => !ids.includes(id)) } })),
      clear: (scheduleId) =>
        set((s) => ({ seats: { ...s.seats, [scheduleId]: [] }, tiers: { ...s.tiers, [scheduleId]: {} } })),
    }),
    { name: 'ticketly-selection', storage: createJSONStorage(() => sessionStorage) },
  ),
)
