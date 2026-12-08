import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { pode, ESTADO_LABEL, type Estado } from "@/lib/estados";
import { reservaPorRef, mudarEstado, avaliar, recusar, historicoDe, db, notificarPara, notificarAdministracao } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

// Ações sobre uma reserva: a máquina de estados é validada AQUI no servidor.
export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return erro("Sessão expirada. Entre novamente.", 401);
  if (!db()) return erro("Base de dados não ligada.", 503);
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const acao = String(corpo.acao ?? "");
  const ref = String(corpo.ref ?? "");
  const r = await reservaPorRef(ref);
  if (!r) return erro("Reserva inexistente.", 404);

  if (acao === "estado" || acao === "cancelar" || acao === "confirmar" || acao === "concluir") {
    const para = acao === "cancelar" ? "cancelado" : String(corpo.para ?? "");
    const de = r.estado;
    if (!pode(de as Estado, para as Estado)) return erro("Transição não permitida.", 400);
    // permissões: cliente dono só cancela; profissional responsável muda os seus; admin tudo
    if (sess.papel === "cliente" && (r.clienteEmail !== sess.email || para !== "cancelado")) return erro("O cliente só pode cancelar uma reserva própria.", 403);
    if (sess.papel === "profissional" && (!(r.profissionalId === sess.workerId) || para !== "em_execucao" && para !== "concluido")) return erro("O profissional responsável só evolui as suas reservas atribuídas.", 403);
    const ok = await mudarEstado(ref, de, para, sess.email);
    if (!ok) return erro("A reserva já mudou de estado — atualiza e tenta de novo.", 409);
    // Avisos: o cliente fica a saber cada passo do seu pedido; a administração sabe de cancelamentos.
    if (sess.papel === "profissional") {
      if (para === "em_execucao") await notificarPara(r.clienteEmail, `${r.servicoNome} (${ref}) começou — a profissional já está a trabalhar.`);
      if (para === "concluido") await notificarPara(r.clienteEmail, `${r.servicoNome} (${ref}) concluído. Pode deixar a sua avaliação.`);
      if (para === "cancelado") await notificarAdministracao(sess.email, `Reserva ${ref} cancelada pela profissional.`);
    }
    if (sess.papel === "admin") await notificarPara(r.clienteEmail, `Reserva ${ref}: ${ESTADO_LABEL[para as Estado] ?? para}`);
    if (sess.papel === "cliente") await notificarAdministracao(sess.email, `Reserva ${ref} cancelada pelo cliente.`);
    return NextResponse.json({ ok: true, estado: para });
  }
  if (acao === "aceitar") {
    if (sess.papel !== "profissional") return erro("Só uma profissional aceita serviços.", 403);
    if (r.estado !== "por_atribuir") return erro("Esta reserva já não está por atribuir.", 409);
    const ok = await mudarEstado(ref, "por_atribuir", "aceite", sess.email);
    if (!ok) return erro("Reserva alterada entretanto.", 409);
    await historicoDe(ref);
    await notificarPara(r.clienteEmail, `${r.servicoNome} (${ref}) aceite pela profissional.`);
    return NextResponse.json({ ok: true, estado: "aceite" });
  }
  if (acao === "recusar") {
    if (sess.papel !== "profissional") return erro("Só uma profissional recusa serviços.", 403);
    await recusar(ref, sess.workerId ?? "");
    return NextResponse.json({ ok: true });
  }
  if (acao === "libertar") {
    if (sess.papel !== "profissional" || r.profissionalId !== sess.workerId) return erro("Só a profissional responsável liberta.", 403);
    if (r.estado !== "aceite") return erro("Só reservas aceites podem ser libertadas.", 409);
    await mudarEstado(ref, "aceite", "por_atribuir", sess.email, "Libertada pela profissional");
    await recusar(ref, sess.workerId ?? "");
    await notificarAdministracao(sess.email, `Reserva ${ref} libertada pela profissional — voltou a por atribuir.`);
    return NextResponse.json({ ok: true });
  }
  if (acao === "atribuir") {
    if (sess.papel !== "admin") return erro("Só a administração atribui reservas.", 403);
    const profissionalId = String(corpo.profissionalId ?? "");
    if (!profissionalId) return erro("Escolhe a profissional.", 400);
    const de = r.estado;
    const ok = await mudarEstado(ref, de, de === "por_atribuir" ? "aceite" : de, "administração", "Atribuída por " + sess.email);
    if (!ok) return erro("Reserva alterada entretanto.", 409);
    await notificarPara(r.clienteEmail, `${r.servicoNome} (${ref}) tem profissional atribuída.`);
    return NextResponse.json({ ok: true });
  }
  if (acao === "avaliar") {
    if (r.clienteEmail !== sess.email && sess.papel !== "admin") return erro("Só o cliente avalia a reserva.", 403);
    const nota = Number(corpo.nota);
    const comentario = String(corpo.comentario ?? "").trim().slice(0, 600);
    if (!(nota >= 1 && nota <= 5)) return erro("A nota vai de 1 a 5.", 400);
    const ok = await avaliar(ref, nota, comentario, sess.email);
    if (!ok) return erro("A reserva não está concluída ou já foi avaliada.", 409);
    return NextResponse.json({ ok: true });
  }
  return erro("Ação desconhecida.");
}
