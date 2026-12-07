// Formatação pura (serve components e browser).
export function formatarEuros(cents: number): string {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format((cents || 0) / 100);
}
export function formatarData(iso: string): string {
  const [a, m, d] = String(iso || "").split("-");
  if (!a || !m || !d) return iso;
  return `${d}/${m}/${a}`;
}
