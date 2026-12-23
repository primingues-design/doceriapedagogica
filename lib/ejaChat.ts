// Códigos de turma do Ajudante IA da EJA (tabela public.eja_chat_codigos — ver supabase-migration-eja-chat.sql).
// Só professoras com plano pago (Pro/Escola) ou contas-criadoras geram código. O código vale ~3 h e tem teto de mensagens.
import { SUPA_KEY, supaFetch, isCreatorEmail, planoVencido } from '@/lib/creditos';
import type { VerifiedUser } from '@/lib/verifyUser';

export const VALIDADE_HORAS = 3;
export const LIMITE_MENSAGENS = 1500; // por código (uma turma inteira numa aula cabe com folga)
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem O/0, I/1, L: fácil de copiar da lousa
const PLANOS_PAGOS = ['Pro', 'Escola'];

export type Codigo = { codigo: string; expira_em: string; mensagens: number; limite: number };

// Sem banco configurado (só no computador, em teste): aceita o código TESTE.
const modoTeste = () => !SUPA_KEY() && process.env.NODE_ENV !== 'production';

export async function podeGerarCodigo(user: VerifiedUser): Promise<boolean> {
  if (user.isAnonymous) return false;
  if (isCreatorEmail(user.email)) return true;
  if (!SUPA_KEY()) return false;
  const r = await supaFetch(`/profiles?id=eq.${user.id}&select=plan,is_creator,plan_expires_at`);
  const p = (await r.json().catch(() => []))?.[0];
  return !!p && (p.is_creator === true || (PLANOS_PAGOS.includes(String(p.plan)) && !planoVencido(p)));
}

function sortear(n = 5) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => LETRAS[x % LETRAS.length]).join('');
}

export async function gerarCodigo(user: VerifiedUser): Promise<Codigo | null> {
  const expira_em = new Date(Date.now() + VALIDADE_HORAS * 3600_000).toISOString();
  if (modoTeste()) return { codigo: 'TESTE', expira_em, mensagens: 0, limite: LIMITE_MENSAGENS };
  for (let t = 0; t < 5; t++) {
    const codigo = sortear();
    const r = await supaFetch('/eja_chat_codigos', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ codigo, user_id: user.id, expira_em, limite: LIMITE_MENSAGENS }),
    });
    if (r.ok) return ((await r.json())?.[0] as Codigo) ?? { codigo, expira_em, mensagens: 0, limite: LIMITE_MENSAGENS };
    if (r.status !== 409) return null; // 409 = código repetido: sorteia outro
  }
  return null;
}

export async function codigosAtivos(user: VerifiedUser): Promise<Codigo[]> {
  if (modoTeste() || !SUPA_KEY()) return [];
  const agora = new Date().toISOString();
  const r = await supaFetch(
    `/eja_chat_codigos?user_id=eq.${user.id}&expira_em=gt.${agora}&select=codigo,expira_em,mensagens,limite&order=criado_em.desc&limit=5`
  );
  return r.ok ? ((await r.json()) as Codigo[]) : [];
}

export type Conferencia = { ok: true; codigo: Codigo } | { ok: false; motivo: 'errado' | 'expirou' | 'limite' };

export async function conferirCodigo(entrada: unknown): Promise<Conferencia> {
  const codigo = typeof entrada === 'string' ? entrada.trim().toUpperCase().slice(0, 12) : '';
  if (!/^[A-Z0-9]{4,12}$/.test(codigo)) return { ok: false, motivo: 'errado' };
  if (modoTeste()) return codigo === 'TESTE'
    ? { ok: true, codigo: { codigo, expira_em: '', mensagens: 0, limite: LIMITE_MENSAGENS } }
    : { ok: false, motivo: 'errado' };
  const r = await supaFetch(`/eja_chat_codigos?codigo=eq.${codigo}&select=codigo,expira_em,mensagens,limite`);
  const c = (await r.json().catch(() => []))?.[0] as Codigo | undefined;
  if (!c) return { ok: false, motivo: 'errado' };
  if (new Date(c.expira_em).getTime() <= Date.now()) return { ok: false, motivo: 'expirou' };
  if (c.mensagens >= c.limite) return { ok: false, motivo: 'limite' };
  return { ok: true, codigo: c };
}

export async function contarMensagem(c: Codigo) {
  if (modoTeste()) return;
  await supaFetch(`/eja_chat_codigos?codigo=eq.${c.codigo}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ mensagens: c.mensagens + 1 }),
  }).catch(() => {});
}
