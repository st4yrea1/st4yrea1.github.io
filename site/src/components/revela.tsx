import { createElement, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface Props {
  /** tag HTML que será renderizada (div, li, article...) */
  as?: ElementType
  /** atraso em ms, para escalonar blocos vizinhos */
  atraso?: number
  className?: string
  children?: ReactNode
}

/**
 * O bloco sobe de leve e aparece quando entra na tela, uma vez só.
 * Quem pediu menos movimento no sistema vê tudo já no lugar (ver .revela em index.css).
 */
export function Revela({ as = "div", atraso = 0, className, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!("IntersectionObserver" in window)) {
      setVisivel(true)
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true)
          observador.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    )
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  return createElement(
    as,
    {
      ref,
      className: cn("revela", visivel && "visivel", className),
      style: { "--d": `${atraso}ms` } as CSSProperties,
    },
    children
  )
}
