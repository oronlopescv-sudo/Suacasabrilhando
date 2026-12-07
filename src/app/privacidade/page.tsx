import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Cartao } from "@/components/ui";

export default function Privacidade() {
  return (
    <PaginaPublica titulo="Política de privacidade">
      <Cartao>
        <Aviso>Texto modelo (DEMO). Deve ser revisto para o RGPD antes da publicação.</Aviso>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#1d2b3a]">
          <p>Os dados pessoais são usados para criar a conta, gerir reservas e cumprir obrigações legais.</p>
          <p>Os documentos dos profissionais são guardados de forma privada e só são acedidos pela administração.</p>
          <p>Pode pedir o acesso, a correção ou a eliminação dos seus dados através da sua área pessoal.</p>
        </div>
      </Cartao>
    </PaginaPublica>
  );
}
