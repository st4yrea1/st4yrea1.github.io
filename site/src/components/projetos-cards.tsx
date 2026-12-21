import { ArrowUpRight } from "lucide-react"
import { Revela } from "@/components/revela"

export interface Projeto {
  nome: string
  descricao: string
  /** Ex.: "Aplicativo", "Plataforma web". Aparece em mono no pé do cartão. */
  status?: string
  tecnologias?: string[]
  /** Com link, o cartão inteiro abre o projeto em nova aba. Sem link, é só informação. */
  href?: string
}

const caixa =
  "group relative flex h-full min-h-[240px] flex-col justify-between gap-10 px-5 pb-6 pt-6 text-osso no-underline transition-colors duration-300 hover:bg-osso/[.03] motion-reduce:transition-none"

/**
 * Projetos como colunas da grade do site: sem caixa, só uma linha no topo de cada um.
 * No hover a linha ganha um traço âmbar que se desenha da esquerda para a direita.
 */
export function ProjetosCards({ projetos }: { projetos: Projeto[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 p-0 md:grid-cols-3">
      {projetos.map((p, i) => {
        const conteudo = (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-ambar transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
            />
            <span className="block">
              <span className="flex items-start justify-between gap-4">
                <span className="font-mono text-[.75rem] tracking-[.14em] text-ambar">{`0${i + 1}`}</span>
                {p.href && (
                  <ArrowUpRight
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-5 shrink-0 text-osso-60 transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ambar motion-reduce:transition-none"
                  />
                )}
              </span>
              <h3 className="mt-6 font-display text-[clamp(1.75rem,3vw,2.25rem)] font-normal leading-tight tracking-[-.01em]">
                {p.nome}
              </h3>
              <span className="mt-3 block max-w-[32ch] text-[1.0625rem] leading-snug text-osso-75">{p.descricao}</span>
            </span>

            {(p.status || p.tecnologias?.length) && (
              <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[.75rem] uppercase tracking-[.14em] text-osso-60">
                <span>{p.status}</span>
                <span>{p.tecnologias?.join(", ")}</span>
              </span>
            )}
          </>
        )

        return (
          <Revela as="li" key={p.nome} atraso={i * 110} className="border-t border-linha">
            {p.href ? (
              <a href={p.href} target="_blank" rel="noopener" className={caixa}>
                {conteudo}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              <div className={caixa}>{conteudo}</div>
            )}
          </Revela>
        )
      })}
    </ul>
  )
}
