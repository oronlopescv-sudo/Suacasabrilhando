import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Cartao } from "@/components/ui";

export default function Termos() {
  return (
    <PaginaPublica titulo="Termos e condições">
      <Cartao>
        <Aviso>Texto modelo (DEMO). Deve ser revisto por um advogado antes da publicação.</Aviso>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#1d2b3a]">
          <p>A SUA CASA BRILHANDO é uma plataforma de intermediação entre clientes e profissionais de limpeza.</p>
          <p>Os preços são apresentados antes da confirmação e incluem as opções escolhidas. A comissão da plataforma é indicada na área de administração.</p>
          <p>Os profissionais só recebem pedidos depois de aprovados pela administração.</p>
          <p>As condições de cancelamento e reembolso estão descritas na página de cancelamento.</p>
        </div>
      </Cartao>
    </PaginaPublica>
  );
}
