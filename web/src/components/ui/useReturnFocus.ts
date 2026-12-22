import { useRef } from 'react'

/** Sem `Trigger`, o Radix não devolve o foco ao fechar: guardamos quem o tinha antes de abrir. */
export function useReturnFocus() {
  const previous = useRef<Element | null>(null)

  return {
    onOpenAutoFocus: () => {
      previous.current = document.activeElement
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault()
      if (previous.current instanceof HTMLElement) previous.current.focus()
    },
  }
}
