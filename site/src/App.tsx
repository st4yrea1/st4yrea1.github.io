import { useEffect, useState, type CSSProperties } from "react"
import { ArrowUpRight } from "lucide-react"
import { ProjetosCards, type Projeto } from "@/components/projetos-cards"
import { TextoDecodifica } from "@/components/texto-decodifica"
import { HexScanner } from "@/components/hex-scanner"
import { Revela } from "@/components/revela"
import { EnderecoMemoria } from "@/components/endereco-memoria"
import { cn } from "@/lib/utils"

const GITHUB = "https://github.com/st4yrea1"

const areas = [
  { nome: "Programação", texto: "Desenvolvimento web, automações e bots.", tecnologias: "TypeScript, Next.js, Python, Go" },
  { nome: "Engenharia reversa", texto: "Análise de binários e depuração.", tecnologias: "C, C++, Assembly, x64dbg", hex: true },
]

// Quando um projeto tiver página pública: coloque o link em `href` (o cartão inteiro vira um link).
const projetos: Projeto[] = [
  {
    nome: "Aura AI",
    descricao: "Assistente pessoal de IA para Windows, controlada por voz, com modo J.A.R.V.I.S. 3D.",
    status: "Aplicativo",
  },
  {
    nome: "Agenda Flow",
    descricao: "Aplicativo de agendamento de serviços para barbeiros.",
    status: "Aplicativo",
  },
  {
    nome: "Pratyo",
    descricao: "Plataforma para restaurantes criarem o site, montarem o cardápio e receberem pedidos por Pix.",
    status: "Plataforma web",
  },
]

const SECOES = ["inicio", "areas", "projetos", "contato"]
const rotuloMono = "font-mono text-[.75rem] uppercase tracking-[.14em]"
const displayFino = { fontOpticalSizing: "none", fontVariationSettings: '"opsz" 24' } as CSSProperties

/** Atraso da animação de entrada (ver .entra em index.css). */
const atraso = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

/** Linha fina que se desenha da esquerda para a direita quando entra na tela. */
function Linha({ atrasoMs = 0 }: { atrasoMs?: number }) {
  return <Revela atraso={atrasoMs} className="linha h-px w-full bg-linha" />
}

/** Cabeçalho de seção: número e nome em mono, uma linha, e o título em Bodoni que se decodifica. */
function Titulo({ n, rotulo, children }: { n: string; rotulo: string; children: string }) {
  return (
    <header className="mb-12 md:mb-16">
      <Linha />
      <p className={cn(rotuloMono, "flex gap-3 py-4 text-osso/60")}>
        <span className="text-ambar">{n}</span>
        <span>{rotulo}</span>
      </p>
      <h2
        style={displayFino}
        className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[1.02] tracking-[-.02em] text-osso"
      >
        <TextoDecodifica texto={children} aoEntrar />
      </h2>
    </header>
  )
}

/** true depois que a página rolou um pouco: o menu ganha fundo e uma linha. */
function useRolou(limite = 40) {
  const [rolou, setRolou] = useState(false)
  useEffect(() => {
    const atualizar = () => setRolou(window.scrollY > limite)
    atualizar()
    window.addEventListener("scroll", atualizar, { passive: true })
    return () => window.removeEventListener("scroll", atualizar)
  }, [limite])
  return rolou
}

/** Id da seção que está no meio da tela, para destacar no menu. */
function useSecaoAtiva(ids: string[]) {
  const [ativa, setAtiva] = useState("")
  useEffect(() => {
    const elementos = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setAtiva(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    )
    elementos.forEach((el) => observador.observe(el))
    return () => observador.disconnect()
  }, [ids])
  return ativa
}

/**
 * true quando a fonte Bodoni carregou (ou depois de 1,5 s, se não carregar).
 * A capa espera isso para entrar, senão o nome gigante aparece numa fonte de reserva e troca.
 */
function useFonteCarregada() {
  const [pronta, setPronta] = useState(false)
  useEffect(() => {
    let vivo = true
    const liberar = () => vivo && setPronta(true)
    const limite = window.setTimeout(liberar, 1500)
    document.fonts.load('400 100px "Bodoni Moda"').then(liberar, liberar)
    return () => {
      vivo = false
      window.clearTimeout(limite)
    }
  }, [])
  return pronta
}

/** As colunas da grade do site: linhas finas. `desenha` faz cada uma crescer de cima para baixo ao carregar. */
function Colunas({ desenha = false, className }: { desenha?: boolean; className?: string }) {
  return (
    <div className={cn("mx-auto grid h-full max-w-[1680px] grid-cols-2 px-gutter md:grid-cols-6", className)}>
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          style={{ "--i": i } as CSSProperties}
          className={cn(
            "border-l",
            desenha ? "coluna border-linha" : "border-osso/40",
            i >= 2 && "hidden md:block",
            i === 5 && "md:border-r"
          )}
        />
      ))}
    </div>
  )
}

/**
 * Fundo fixo, só CSS: grão fino, colunas em linha fina que marcam a grade do site,
 * um brilho âmbar que desce devagar conforme a página rola e, com mouse, uma luz
 * que acende as linhas da grade perto do cursor.
 */
function Fundo() {
  useEffect(() => {
    const raiz = document.documentElement
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const comMouse = window.matchMedia("(pointer: fine)").matches
    let quadro = 0
    let mx = -999
    let my = -999

    const atualizar = () => {
      quadro = 0
      const maximo = raiz.scrollHeight - window.innerHeight
      const p = maximo > 0 ? Math.min(Math.max(window.scrollY / maximo, 0), 1) : 0
      raiz.style.setProperty("--p", p.toFixed(3))
      raiz.style.setProperty("--mx", `${mx}px`)
      raiz.style.setProperty("--my", `${my}px`)
    }
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar)
    }
    const mover = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      agendar()
    }
    const sair = () => {
      mx = -999
      my = -999
      agendar()
    }

    atualizar()
    window.addEventListener("scroll", agendar, { passive: true })
    window.addEventListener("resize", agendar)
    if (comMouse && !reduzido) {
      window.addEventListener("pointermove", mover, { passive: true })
      raiz.addEventListener("pointerleave", sair)
    }
    return () => {
      window.removeEventListener("scroll", agendar)
      window.removeEventListener("resize", agendar)
      window.removeEventListener("pointermove", mover)
      raiz.removeEventListener("pointerleave", sair)
      cancelAnimationFrame(quadro)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-tinta">
      <div className="brilho absolute inset-0" />
      <Colunas desenha className="absolute inset-0" />
      <Colunas className="luz-grade absolute inset-0" />
      <div className="grao absolute inset-0" />
    </div>
  )
}

const itensMenu = [
  { id: "areas", rotulo: <>Áreas<span className="hidden sm:inline"> de atuação</span></> },
  { id: "projetos", rotulo: "Projetos" },
  { id: "contato", rotulo: "Contato" },
]

/** Menu fixo: transparente sobre a capa, com fundo e linha depois que a página rola. */
function Header({ rolou, ativa }: { rolou: boolean; ativa: string }) {
  return (
    <header
      style={atraso(100)}
      className={cn(
        "entra fixed inset-x-0 top-0 z-20 border-b transition-colors duration-300 motion-reduce:transition-none",
        rolou ? "border-linha bg-tinta/85 backdrop-blur-md" : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-4 px-gutter py-3 leading-tight">
        <a
          href="#inicio"
          translate="no"
          style={displayFino}
          className="py-2 font-display text-[1.5rem] text-osso no-underline"
        >
          aur4
        </a>
        <nav aria-label="Principal" className="flex gap-5 sm:gap-8">
          {itensMenu.map(({ id, rotulo }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={ativa === id ? "location" : undefined}
              className={cn(
                rotuloMono,
                "group relative py-2.5 no-underline transition-colors duration-200",
                ativa === id ? "text-ambar" : "text-osso/65 hover:text-osso"
              )}
            >
              {rotulo}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 bottom-1 h-px origin-left bg-current transition-transform duration-300",
                  ativa === id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                )}
              />
            </a>
          ))}
        </nav>
      </div>
      {/* progresso de leitura: uma linha âmbar que cresce conforme a página rola */}
      <span
        aria-hidden="true"
        style={{ transform: "scaleX(var(--p, 0))" }}
        className={cn(
          "absolute -bottom-px left-0 h-px w-full origin-left bg-ambar transition-opacity duration-300",
          rolou ? "opacity-100" : "opacity-0"
        )}
      />
    </header>
  )
}

function Capa({ pronta }: { pronta: boolean }) {
  // enquanto a fonte não chega, a capa fica invisível; ao chegar, entra com a animação
  const entra = pronta ? "entra" : "opacity-0"
  return (
    <section id="inicio" className="flex min-h-svh flex-col justify-between pb-gutter pt-[96px]">
      <div className="relative">
        <h1
          translate="no"
          className={cn(entra, "-ml-[.04em] font-display text-[clamp(6.5rem,38vw,32rem)] font-normal leading-[.84] tracking-[-.03em] text-osso")}
          style={{ ...displayFino, ...atraso(200) }}
        >
          <TextoDecodifica texto="aur4" atrasoMs={300} ativo={pronta} />
        </h1>
        {/* as duas áreas, no canto da grade: só em telas largas, onde sobra espaço ao lado do nome */}
        <ul
          style={atraso(900)}
          className={cn(entra, rotuloMono, "absolute bottom-[10%] right-0 m-0 hidden list-none p-0 text-right text-osso/70 xl:block")}
        >
          {areas.map((a, i) => (
            <li key={a.nome} className="py-1">
              <span className="mr-3 text-ambar">{`0${i + 1}`}</span>
              {a.nome}
            </li>
          ))}
        </ul>
      </div>

      <div className={cn(entra, "mt-16")} style={atraso(550)}>
        <div className="h-px w-full bg-linha" />
        <div className="grid grid-cols-1 gap-y-6 pt-6 md:grid-cols-6 md:gap-y-0">
          <p
            style={displayFino}
            className="font-display text-[1.875rem] leading-tight text-osso md:col-span-2 md:pl-5"
          >
            Software Developer
          </p>
          <p className="max-w-[34ch] text-pretty text-[1.0625rem] leading-relaxed text-osso/75 md:col-span-3 md:pl-5">
            Escrevo código, construo ferramentas e transformo ideias em projetos reais.
          </p>
          <p className={cn(rotuloMono, "flex gap-6 md:col-span-1 md:flex-col md:gap-1 md:pl-5")}>
            <a href="#areas" className="inline-flex items-center gap-1.5 py-2 text-ambar no-underline hover:text-osso">
              Trabalho
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
            </a>
            <a href="#contato" className="py-2 text-osso/75 no-underline hover:text-osso">
              Contato
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}

function Areas() {
  return (
    <section id="areas" className="pt-[clamp(80px,12vw,140px)]">
      <Titulo n="01" rotulo="Áreas">Áreas de atuação</Titulo>
      {areas.map((a, i) => (
        <article key={a.nome}>
          <Linha atrasoMs={i * 80} />
          <Revela
            atraso={i * 120}
            className="linha-area grid grid-cols-1 gap-y-3 py-8 transition-colors duration-300 md:grid-cols-6 md:gap-y-0 md:py-10"
          >
            <p className={cn(rotuloMono, "text-ambar md:col-span-1 md:pl-5")}>{`0${i + 1}`}</p>
            <h3
              style={displayFino}
              className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-normal leading-tight tracking-[-.01em] text-osso md:col-span-2 md:pl-5"
            >
              {a.nome}
            </h3>
            <div className="md:col-span-3 md:pl-5">
              <p className="max-w-[60ch] text-pretty text-osso/80">{a.texto}</p>
              <p className={cn(rotuloMono, "mt-3 text-osso/60")}>{a.tecnologias}</p>
              {a.hex && <HexScanner className="mt-8" />}
            </div>
          </Revela>
        </article>
      ))}
      <Linha />
    </section>
  )
}

function Projetos() {
  return (
    <section id="projetos" className="pt-[clamp(80px,12vw,140px)]">
      <Titulo n="02" rotulo="Projetos">Projetos</Titulo>
      <ProjetosCards projetos={projetos} />
    </section>
  )
}

function Rodape() {
  return (
    <footer id="contato" className="mx-auto flex min-h-[90svh] max-w-[1680px] flex-col justify-end px-gutter pb-gutter pt-[clamp(80px,12vw,140px)]">
      <Titulo n="03" rotulo="Contato">Contato</Titulo>
      <Revela atraso={150}>
        <p className="mb-8 max-w-[40ch] text-osso/80">Me chame para falar sobre o seu projeto.</p>
        <a
          href={GITHUB}
          target="_blank"
          rel="noopener"
          style={displayFino}
          className="group inline-flex w-fit max-w-full items-start gap-3 font-display text-[clamp(1.75rem,6.5vw,4.5rem)] leading-[1.1] tracking-[-.02em] text-osso no-underline"
        >
          <span className="break-words border-b border-osso/30 transition-colors duration-300 group-hover:border-ambar group-hover:text-ambar">
            github.com/st4yrea1
          </span>
          <ArrowUpRight
            aria-hidden="true"
            strokeWidth={1.25}
            className="mt-[.15em] size-[.7em] shrink-0 text-ambar transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none"
          />
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </Revela>
      <div className="mt-16 h-px w-full bg-linha" />
      <p className={cn(rotuloMono, "flex justify-between pt-5 text-osso/60")}>
        <span>© {new Date().getFullYear()} aur4</span>
        <span>Software Developer</span>
      </p>
    </footer>
  )
}

export default function App() {
  const rolou = useRolou()
  const ativa = useSecaoAtiva(SECOES)
  const fontePronta = useFonteCarregada()

  return (
    <div className="relative isolate min-h-svh text-osso">
      <Fundo />
      <EnderecoMemoria />
      <a
        href="#conteudo"
        className="absolute left-[-999px] z-30 bg-bone px-3.5 py-2 text-ink focus:left-gutter focus:top-3"
      >
        Pular para o conteúdo
      </a>
      <Header rolou={rolou} ativa={ativa} />
      <main id="conteudo" className="mx-auto max-w-[1680px] px-gutter">
        <Capa pronta={fontePronta} />
        <Areas />
        <Projetos />
      </main>
      <Rodape />
    </div>
  )
}
