import { useEffect, useState } from 'react'

import { dietRepository } from './repository'
import type { DietAppState } from './types'

export function useDietState(): DietAppState {
  const [state, setState] = useState<DietAppState>(() => dietRepository.getState())

  useEffect(() => {
    return dietRepository.subscribe((nextState) => {
      setState(nextState)
    })
  }, [])

  return state
}
