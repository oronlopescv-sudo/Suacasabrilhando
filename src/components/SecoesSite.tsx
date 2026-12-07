import Link from "next/link";
import Icone, { type IconeNome } from "@/components/Icones";
import Logotipo from "@/components/Logotipo";
import { beneficios, contactos, DEMO_LABEL, faq, passos, testemunhos } from "@/lib/demo";

function Titulo({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-center text-3xl font-extrabold text-marinho">
      {children}
    </h2>
  );
}

export function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="titulo-como-funciona" className="bg-white px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-como-funciona">Como funciona</Titulo>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {passos.map((p, i) => (
            <li key={p.titulo} className="relative rounded-2xl bg-fundo p-6 text-center shadow-sm">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-azul text-lg font-bold text-white">{i + 1}</span>
              <Icone nome={p.icone as IconeNome} size={34} className="mx-auto mb-2 text-azul" />
              <h3 className="text-lg font-bold text-marinho">{p.titulo}</h3>
              <p className="mt-1 text-sm text-[#3d5168]">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Beneficios() {
  return (
    <section aria-labelledby="titulo-beneficios" className="bg-fundo px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-beneficios">Porque escolher a Sua Casa Brilhando</Titulo>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {beneficios.map((b) => (
            <li key={b.titulo} className="rounded-2xl bg-white p-5 shadow-sm">
              <Icone nome={b.icone as IconeNome} size={30} className="mb-3 text-turquesa" />
              <h3 className="font-bold text-marinho">{b.titulo}</h3>
              <p className="mt-1 text-sm text-[#3d5168]">{b.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testemunhos() {
  return (
    <section id="testemunhos" aria-labelledby="titulo-testemunhos" className="bg-white px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-testemunhos">Testemunhos</Titulo>
        <p className="mt-2 text-center text-sm text-[#5b6b7d]">
          <span className="rounded bg-amarelo px-1.5 py-0.5 text-xs font-bold text-marinho">{DEMO_LABEL}</span> Textos de demonstração, não são avaliações reais.
        </p>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {testemunhos.map((t) => (
            <li key={t.nome} className="rounded-2xl border border-[#e3ecf7] bg-white p-6 shadow-sm">
              <p className="text-[#8654E8]" aria-hidden="true">★★★★★</p>
              <p className="mt-2 text-sm text-[#243a52]">{t.texto}</p>
              <p className="mt-3 text-sm font-bold text-marinho">{t.nome}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="titulo-faq" className="bg-fundo px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Titulo id="titulo-faq">Perguntas frequentes</Titulo>
        <div className="mt-8 space-y-3">
          {faq.map((f) => (
            <details key={f.pergunta} className="group rounded-xl bg-white p-4 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-marinho">
                {f.pergunta}
                <span className="text-azul transition group-open:rotate-180" aria-hidden="true">
                  <Icone nome="chevronBaixo" size={20} />
                </span>
              </summary>
              <p className="mt-3 text-sm text-[#3d5168]">{f.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contactos() {
  const itens = [
    { icone: "email", titulo: "Email", valor: contactos.email },
    { icone: "telefone", titulo: "Telefone", valor: contactos.telefone },
    { icone: "localizacao", titulo: "Morada", valor: contactos.morada },
  ] as const;
  return (
    <section id="contactos" aria-labelledby="titulo-contactos" className="bg-white px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-contactos">Contactos</Titulo>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {itens.map((i) => (
            <li key={i.titulo} className="flex items-center gap-4 rounded-2xl bg-fundo p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-azul text-white">
                <Icone nome={i.icone} size={22} />
              </span>
              <div>
                <p className="text-sm font-bold text-marinho">{i.titulo}</p>
                <p className="text-sm text-[#5b6b7d]">{i.valor}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RodapePublico() {
  return (
    <footer className="bg-marinho px-5 py-10 text-white lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="rounded-xl bg-white/95 p-3 w-fit">
            <Logotipo ligacao={false} />
          </div>
          <p className="mt-3 text-sm text-[#c9d9ea]">Redes sociais: [a definir pelo cliente]</p>
        </div>
        <nav aria-label="Informação legal" className="flex flex-col gap-2 text-sm">
          <p className="font-bold">Informação legal</p>
          <Link href="/termos" className="hover:underline">Termos e condições</Link>
          <Link href="/privacidade" className="hover:underline">Política de privacidade</Link>
          <Link href="/cancelamento" className="hover:underline">Cancelamento</Link>
        </nav>
        <nav aria-label="Atalhos" className="flex flex-col gap-2 text-sm">
          <p className="font-bold">Atalhos</p>
          <Link href="/servicos" className="hover:underline">Serviços</Link>
          <Link href="/entrar" className="hover:underline">Entrar</Link>
          <Link href="/registar" className="hover:underline">Registar</Link>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-6xl border-t border-white/15 pt-5 text-xs text-[#9fb6cf]">
        © SUA CASA BRILHANDO. Conteúdo de demonstração marcado como {DEMO_LABEL}.
      </p>
    </footer>
  );
}
