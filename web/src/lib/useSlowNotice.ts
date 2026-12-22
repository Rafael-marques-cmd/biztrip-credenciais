import { useEffect, useState } from 'react'

export const SLOW_SERVER_MESSAGE = 'O servidor gratuito está acordando. Isso pode levar até um minuto.'
const DELAY = 4_000

/** Fica verdadeiro quando `pending` dura mais de 4 s. */
export function useSlowNotice(pending: boolean) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => setSlow(true), DELAY)
    return () => {
      clearTimeout(timer)
      setSlow(false)
    }
  }, [pending])

  return slow
}
