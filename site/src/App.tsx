import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowDown } from "lucide-react"
import { GlassFold } from "@/components/ui/glass-fold"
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

// Projetos por vir. Quando um ficar pronto: troque o nome e a descrição, tire o `status`,
// e coloque o link em `href` (aí o cartão inteiro vira um link para o projeto).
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

const gap = "mt-[clamp(80px,12vw,120px)]"
const link = "texto-sobre-shader py-2.5 text-white"
const displayFino = { fontOpticalSizing: "none", fontVariationSettings: '"opsz" 24' } as CSSProperties

const SECOES = ["inicio", "areas", "projetos", "contato"]

/** Atraso da animação de entrada (ver .entra em index.css). */
const atraso = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

/** Título de seção: Bodoni, e se decodifica quando entra na tela. */
function Titulo({ children }: { children: string }) {
  return (
    <h2
      style={displayFino}
      className="texto-sobre-shader mb-[30px] font-display text-[clamp(2rem,4.5vw,3rem)] font-normal leading-tight tracking-[-.01em] text-white"
    >
      <TextoDecodifica texto={children} aoEntrar />
    </h2>
  )
}

/** true depois que a página rolou um pouco: o menu ganha fundo e o "role" some. */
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

const VELOCIDADE_BASE = 0.45
/** Escala das dobras de vidro em cada seção: o fundo muda de "textura" ao longo da página. */
const ESCALA_POR_SECAO: Record<string, number> = { inicio: 1, areas: 1.3, projetos: 0.8, contato: 1.15 }

/**
 * Um único shader fixo atrás da página inteira, com um véu escuro para o texto ler bem.
 * - acelera enquanto você rola e volta devagar ao ritmo normal;
 * - muda de escala a cada seção;
 * - as dobras se curvam perto do mouse (só com mouse, não em telas de toque).
 */
function Fundo({ secao }: { secao: string }) {
  const [velocidade, setVelocidade] = useState(VELOCIDADE_BASE)
  const [escala, setEscala] = useState(1)
  const ponteiro = useRef({ x: 0.5, y: 0.5, active: false })
  const alvoEscala = useRef(1)
  const acordar = useRef<() => void>(() => {})

  useEffect(() => {
    alvoEscala.current = ESCALA_POR_SECAO[secao] ?? 1
    acordar.current()
  }, [secao])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let ultimoY = window.scrollY
    let ultimoT = performance.now()
    let impulso = 0
    let atual = VELOCIDADE_BASE
    let escalaAtual = 1
    let quadro = 0
    let rodando = false

    const passo = () => {
      impulso *= 0.94 // o impulso some aos poucos
      atual += (VELOCIDADE_BASE + impulso - atual) * 0.15
      escalaAtual += (alvoEscala.current - escalaAtual) * 0.04
      setVelocidade(Math.round(atual * 100) / 100)
      setEscala(Math.round(escalaAtual * 1000) / 1000)
      const ocupado =
        impulso > 0.01 ||
        Math.abs(atual - VELOCIDADE_BASE) > 0.01 ||
        Math.abs(escalaAtual - alvoEscala.current) > 0.003
      if (ocupado) {
        quadro = requestAnimationFrame(passo)
      } else {
        rodando = false
        setVelocidade(VELOCIDADE_BASE)
        setEscala(alvoEscala.current)
      }
    }

    const despertar = () => {
      if (!rodando) {
        rodando = true
        quadro = requestAnimationFrame(passo)
      }
    }
    acordar.current = despertar

    const aoRolar = () => {
      const agora = performance.now()
      const pixelsPorMs = Math.abs(window.scrollY - ultimoY) / Math.max(agora - ultimoT, 1)
      ultimoY = window.scrollY
      ultimoT = agora
      impulso = Math.min(Math.max(impulso, pixelsPorMs * 0.5), 1.8)
      despertar()
    }

    const mover = (e: PointerEvent) => {
      ponteiro.current = { x: e.clientX / window.innerWidth, y: 1 - e.clientY / window.innerHeight, active: true }
    }
    const sair = () => {
      ponteiro.current.active = false
    }

    window.addEventListener("scroll", aoRolar, { passive: true })
    const comMouse = window.matchMedia("(pointer: fine)").matches
    if (comMouse) {
      window.addEventListener("pointermove", mover, { passive: true })
      document.documentElement.addEventListener("pointerleave", sair)
    }
    despertar() // já começa indo para a escala da seção atual

    return () => {
      window.removeEventListener("scroll", aoRolar)
      window.removeEventListener("pointermove", mover)
      document.documentElement.removeEventListener("pointerleave", sair)
      cancelAnimationFrame(quadro)
    }
  }, [])

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 -z-10 h-lvh bg-[#08080b]">
      <GlassFold
        color1="#4a4d5c"
        color2="#08080b"
        color3="#ece7d9"
        speed={velocidade}
        scale={escala}
        noise={0.12}
        pointer={ponteiro}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-black/50" />
    </div>
  )
}

const itensMenu = [
  { id: "areas", rotulo: <>Áreas<span className="hidden sm:inline"> de atuação</span></> },
  { id: "projetos", rotulo: "Projetos" },
  { id: "contato", rotulo: "Contato" },
]

/** Menu fixo: transparente sobre a capa, com fundo depois que a página rola. */
function Header({ rolou, ativa }: { rolou: boolean; ativa: string }) {
  return (
    <header
      style={atraso(100)}
      className={cn(
        "entra fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-gutter py-2 leading-tight text-white transition-colors duration-300 motion-reduce:transition-none",
        rolou ? "bg-black/70 backdrop-blur-sm" : "bg-transparent"
      )}
    >
      <a
        href="#inicio"
        translate="no"
        style={displayFino}
        className={link + " font-display text-[1.375rem] no-underline hover:underline"}
      >
        aur4
      </a>
      <nav aria-label="Principal" className="flex gap-5 sm:gap-[30px]">
        {itensMenu.map(({ id, rotulo }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={ativa === id ? "location" : undefined}
            className={cn(link, ativa === id ? "underline" : "text-white/70 no-underline hover:text-white hover:underline")}
          >
            {rotulo}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Capa({ rolou, pronta }: { rolou: boolean; pronta: boolean }) {
  // enquanto a fonte não chega, a capa fica invisível; ao chegar, entra com a animação
  const entra = pronta ? "entra" : "opacity-0"
  return (
    <section id="inicio" className="relative flex min-h-svh flex-col justify-end pb-gutter pt-[90px]">
      <h1
        translate="no"
        className={cn(entra, "-ml-[.04em] font-display text-[clamp(7rem,34vw,28rem)] font-normal leading-[.86] tracking-[-.02em] text-white")}
        style={{ ...displayFino, ...atraso(200) }}
      >
        <TextoDecodifica texto="aur4" atrasoMs={300} ativo={pronta} />
      </h1>
      <p style={atraso(450)} className={cn(entra, "texto-sobre-shader mt-[30px] text-[1.875rem] leading-tight")}>
        Software Developer
      </p>
      <p style={atraso(600)} className={cn(entra, "texto-sobre-shader mt-5 max-w-[34ch] text-pretty text-white/85")}>
        Escrevo código, construo ferramentas e transformo ideias em projetos reais.
      </p>
      <p style={atraso(750)} className={cn(entra, "mt-5 flex flex-wrap gap-[30px]")}>
        <a href="#areas" className={link}>Conheça meu trabalho</a>
        <a href="#contato" className={link}>Falar comigo</a>
      </p>

      {/* some quando a pessoa já rolou; no celular fica escondido (não há espaço ao lado dos botões) */}
      <a
        href="#areas"
        aria-label="Rolar para as áreas de atuação"
        aria-hidden={rolou}
        tabIndex={rolou ? -1 : 0}
        style={atraso(1400)}
        className={cn(
          entra,
          "texto-sobre-shader absolute bottom-gutter right-0 hidden items-center gap-2 py-2.5 text-sm text-white/80 no-underline transition-opacity duration-500 hover:text-white sm:flex",
          rolou && "pointer-events-none opacity-0"
        )}
      >
        Role
        <ArrowDown aria-hidden="true" strokeWidth={1.5} className="seta-balanca size-4" />
      </a>
    </section>
  )
}

function Areas() {
  return (
    <section id="areas" className={gap}>
      <Titulo>Áreas de atuação</Titulo>
      {areas.map((a, i) => (
        <Revela
          as="article"
          key={a.nome}
          atraso={i * 120}
          className="mt-[60px] grid grid-cols-1 gap-x-[30px] gap-y-1.5 first-of-type:mt-0 md:grid-cols-[1fr_2fr]"
        >
          <h3
            style={displayFino}
            className="texto-sobre-shader font-display text-[1.75rem] font-normal leading-tight tracking-[-.01em] text-white"
          >
            {a.nome}
          </h3>
          <div>
            <p className="texto-sobre-shader max-w-[60ch] text-pretty text-white/85">{a.texto}</p>
            <p className="texto-sobre-shader mt-1.5 text-white">{a.tecnologias}</p>
            {a.hex && <HexScanner className="mt-6" />}
          </div>
        </Revela>
      ))}
    </section>
  )
}

function Projetos() {
  return (
    <section id="projetos" className={gap}>
      <Titulo>Projetos</Titulo>
      <ProjetosCards projetos={projetos} />
    </section>
  )
}

function Rodape() {
  return (
    <footer id="contato" className="mt-[clamp(80px,12vw,120px)] flex min-h-[90svh] flex-col justify-end px-gutter pb-gutter pt-[90px]">
      <Titulo>Contato</Titulo>
      <Revela atraso={150}>
        <p className="texto-sobre-shader mb-[30px] max-w-[40ch] text-white/85">Me chame para falar sobre o seu projeto.</p>
        <a
          href={GITHUB}
          target="_blank"
          rel="noopener"
          style={displayFino}
          className="texto-sobre-shader w-fit font-display text-[clamp(2rem,7vw,4.5rem)] leading-[1.1] tracking-[-.02em] text-white"
        >
          github.com/st4yrea1<span className="sr-only"> (abre em nova aba)</span>
        </a>
      </Revela>
      <p className="texto-sobre-shader mt-[60px] text-[.9rem] text-white/80">© {new Date().getFullYear()} aur4</p>
    </footer>
  )
}

export default function App() {
  const rolou = useRolou()
  const ativa = useSecaoAtiva(SECOES)
  const fontePronta = useFonteCarregada()

  return (
    <div className="relative isolate min-h-svh text-white">
      <Fundo secao={ativa} />
      <EnderecoMemoria />
      <a
        href="#conteudo"
        className="absolute left-[-999px] z-30 bg-bone px-3.5 py-2 text-ink focus:left-gutter focus:top-3"
      >
        Pular para o conteúdo
      </a>
      <Header rolou={rolou} ativa={ativa} />
      <main id="conteudo" className="px-gutter">
        <Capa rolou={rolou} pronta={fontePronta} />
        <Areas />
        <Projetos />
      </main>
      <Rodape />
    </div>
  )
}
