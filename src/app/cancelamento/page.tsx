import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Cartao } from "@/components/ui";

export default function Cancelamento() {
  return (
    <PaginaPublica titulo="Política de cancelamento">
      <Cartao>
        <Aviso>Regras de demonstração (DEMO). Os prazos definitivos estão por confirmar pelo cliente.</Aviso>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#1d2b3a]">
          <li>Reservas por atribuir ou ainda não aceites podem ser canceladas, com reembolso total.</li>
          <li>Reservas já confirmadas podem ser canceladas, com reembolso total ou parcial conforme o prazo a definir.</li>
          <li>Reservas em execução ou concluídas não podem ser canceladas.</li>
        </ul>
      </Cartao>
    </PaginaPublica>
  );
}
