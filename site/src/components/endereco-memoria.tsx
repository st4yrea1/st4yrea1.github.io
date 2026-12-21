import { useEffect, useRef } from "react"

const BASE = 0x00401000
const FAIXA = 0xfff

/**
 * Leitura vertical fixa na lateral: um endereço de memória que muda conforme você rola,
 * como o contador de um depurador. Só decoração (escondido de leitores de tela) e só em telas largas.
 */
export function EnderecoMemoria() {
  const texto = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let quadro = 0

    const atualizar = () => {
      quadro = 0
      const maximo = document.documentElement.scrollHeight - window.innerHeight
      const progresso = maximo > 0 ? Math.min(Math.max(window.scrollY / maximo, 0), 1) : 0
      const endereco = BASE + Math.round(progresso * FAIXA)
      if (texto.current) texto.current.textContent = "0x" + endereco.toString(16).toUpperCase().padStart(8, "0")
    }
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar)
    }

    atualizar()
    window.addEventListener("scroll", agendar, { passive: true })
    window.addEventListener("resize", agendar)
    return () => {
      window.removeEventListener("scroll", agendar)
      window.removeEventListener("resize", agendar)
      cancelAnimationFrame(quadro)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed right-2 top-1/2 z-10 hidden -translate-y-1/2 font-mono text-[.7rem] text-osso/60 [writing-mode:vertical-rl] md:block"
    >
      <span ref={texto}>0x00401000</span>
    </div>
  )
}
