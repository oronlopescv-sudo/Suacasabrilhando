import SiteHeader from "@/components/SiteHeader";
import HeroCarousel from "@/components/HeroCarousel";
import CategoriasCards from "@/components/CategoriasCards";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HeroCarousel />
        <CategoriasCards />
      </main>
    </>
  );
}
