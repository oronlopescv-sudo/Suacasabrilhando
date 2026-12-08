import SiteHeader from "@/components/SiteHeader";
import HeroCarousel from "@/components/HeroCarousel";
import CategoriasCards from "@/components/CategoriasCards";
import GaleriaDestaque from "@/components/GaleriaDestaque";
import { Beneficios, ComoFunciona, Contactos, Faq, RodapePublico } from "@/components/SecoesSite";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HeroCarousel />
        <div className="bg-white pb-2">
          <CategoriasCards />
        </div>
        <ComoFunciona />
        <Beneficios />
        <GaleriaDestaque />
        <Faq />
        <Contactos />
      </main>
      <RodapePublico />
    </>
  );
}
