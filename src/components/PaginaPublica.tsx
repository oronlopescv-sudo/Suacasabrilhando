import SiteHeader from "@/components/SiteHeader";
import type { ReactNode } from "react";

export default function PaginaPublica({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#f2f8ff] px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-3xl font-extrabold text-marinho">{titulo}</h1>
          {children}
        </div>
      </main>
    </>
  );
}
