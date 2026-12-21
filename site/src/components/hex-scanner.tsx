import { useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

const BASE = 0x00401a00
const COLUNAS = 8
const LINHAS = 7
const PADRAO = [0x48, 0x8b, 0x05] // início de um `mov rax, [rip+...]`
const TAMANHO_PADRAO = 7 // 48 8B 05 ?? ?? ?? ??
const POSICAO = 19 // onde o padrão está escondido

/** Bytes sempre iguais (gerador determinístico), com o padrão plantado em POSICAO. */
function gerarBytes() {
  let semente = 0x9e3779b1
  const bytes: number[] = []
  for (let i = 0; i < COLUNAS * LINHAS; i++) {
    semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0
    bytes.push((semente >>> 24) & 255)
  }
  PADRAO.forEach((b, k) => (bytes[POSICAO + k] = b))
  return bytes
}

const BYTES = gerarBytes()
const hex = (n: number, largura = 2) => n.toString(16).toUpperCase().padStart(largura, "0")

/**
 * Mini visualizador de memória: uma janela varre os bytes até achar um padrão,
 * como faz um pattern scanner. Roda uma vez ao entrar na tela e de novo ao passar o mouse.
 * É só ilustração: fica escondido de leitores de tela.
 */
export function HexScanner({ className }: { className?: string }) {
  const raiz = useRef<HTMLDivElement>(null)
  const timer = useRef<number | null>(null)
  const [janela, setJanela] = useState(-1)
  const [achou, setAchou] = useState(false)

  const varrer = useCallback(() => {
    if (timer.current !== null) return // já está varrendo
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setJanela(-1)
      setAchou(true)
      return
    }
    setAchou(false)
    let p = 0
    setJanela(0)
    timer.current = window.setInterval(() => {
      p += 1
      if (p >= POSICAO) {
        window.clearInterval(timer.current!)
        timer.current = null
        setJanela(-1)
        setAchou(true)
      } else {
        setJanela(p)
      }
    }, 90)
  }, [])

  // começa quando o painel aparece na tela, uma vez só
  useEffect(() => {
    const el = raiz.current
    if (!el) return
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas[0].isIntersecting) {
          varrer()
          observador.disconnect()
        }
      },
      { threshold: 0.5 }
    )
    observador.observe(el)
    return () => {
      observador.disconnect()
      if (timer.current !== null) window.clearInterval(timer.current)
    }
  }, [varrer])

  return (
    <div
      ref={raiz}
      aria-hidden="true"
      onPointerEnter={varrer}
      className={cn(
        "w-fit max-w-full border border-linha bg-osso/[.02] p-4 font-mono text-[.8rem] leading-relaxed text-osso/75",
        className
      )}
    >
      {Array.from({ length: LINHAS }, (_, linha) => (
        <div key={linha} className="flex gap-4 whitespace-nowrap">
          <span className="text-osso/60">0x{hex(BASE + linha * COLUNAS, 8)}</span>
          <span>
            {BYTES.slice(linha * COLUNAS, linha * COLUNAS + COLUNAS).map((byte, coluna) => {
              const i = linha * COLUNAS + coluna
              const naJanela = janela >= 0 && i >= janela && i < janela + TAMANHO_PADRAO
              const noPadrao = achou && i >= POSICAO && i < POSICAO + TAMANHO_PADRAO
              return (
                <span
                  key={coluna}
                  className={cn(
                    "inline-block px-[.5ch] transition-colors duration-100",
                    naJanela && "bg-ambar/25",
                    noPadrao && "bg-ambar text-tinta"
                  )}
                >
                  {hex(byte)}
                </span>
              )
            })}
          </span>
        </div>
      ))}
      <p className="mt-3 min-h-5 text-xs text-osso/70">
        {achou ? `padrão 48 8B 05 ?? ?? ?? ?? em 0x${hex(BASE + POSICAO, 8)}` : "procurando padrão…"}
      </p>
    </div>
  )
}
