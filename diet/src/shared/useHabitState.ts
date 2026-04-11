import { useEffect, useState } from 'react'

import { habitRepository } from './repository'
import type { HabitState } from './types'

export function useHabitState(): HabitState {
  const [state, setState] = useState<HabitState>(() => habitRepository.getState())

  useEffect(() => {
    return habitRepository.subscribe((nextState) => {
      setState(nextState)
    })
  }, [])

  return state
}
