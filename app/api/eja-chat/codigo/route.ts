// /api/eja-chat/codigo — a professora (logada, plano pago) gera o código da turma (vale ~3 h) e vê os códigos ativos.
import { NextRequest, NextResponse } from 'next/server';
import { tokenFrom, verifyUser } from '@/lib/verifyUser';
import { podeGerarCodigo, gerarCodigo, codigosAtivos, VALIDADE_HORAS } from '@/lib/ejaChat';

async function usuario(req: NextRequest) {
  const token = tokenFrom(req.headers.get('authorization'));
  return token ? verifyUser(token) : null;
}

export async function GET(req: NextRequest) {
  const user = await usuario(req);
  if (!user || user.isAnonymous) return NextResponse.json({ erro: 'Entre na sua conta' }, { status: 401 });
  const pode = await podeGerarCodigo(user);
  return NextResponse.json({ pode, codigos: pode ? await codigosAtivos(user) : [], horas: VALIDADE_HORAS });
}

export async function POST(req: NextRequest) {
  const user = await usuario(req);
  if (!user || user.isAnonymous) return NextResponse.json({ erro: 'Entre na sua conta' }, { status: 401 });
  if (!(await podeGerarCodigo(user)))
    return NextResponse.json({ erro: 'O Ajudante IA é um recurso dos planos Pro e Escola.' }, { status: 402 });
  const c = await gerarCodigo(user);
  if (!c) return NextResponse.json({ erro: 'Não consegui criar o código agora. Tente de novo.' }, { status: 500 });
  return NextResponse.json({ ...c, horas: VALIDADE_HORAS });
}
