import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

// Tipografia: pilha de fontes do sistema (sem pedidos externos).
// Para usar Inter, ver README: next/font/google ou next/font/local.
export const metadata: Metadata = {
  title: "SUA CASA BRILHANDO - A limpeza que a sua casa merece",
  description: "Contrate serviços de limpeza profissionais com um simples clique.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans"><StoreProvider>{children}</StoreProvider></body>
    </html>
  );
}
