import "server-only";
import Stripe from "stripe";

// Chave secreta lida só no servidor (variável de ambiente STRIPE_SECRET_KEY).
let cache: Stripe | null = null;

export function stripeServidor(): Stripe | null {
  const chave = process.env.STRIPE_SECRET_KEY;
  if (!chave) return null;
  if (!cache) cache = new Stripe(chave);
  return cache;
}
