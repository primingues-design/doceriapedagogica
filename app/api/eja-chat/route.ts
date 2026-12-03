// /api/eja-chat — Ajudante IA da EJA (chat de alfabetização para o ALUNO). Baseado no pacote "chatbot-eja-doceria-v2".
// Acesso só com o código da turma (gerado pela professora de plano pago, vale ~3 h, com teto de mensagens: lib/ejaChat.ts).
// Modelo: Claude Sonnet 5.5 (pedido de 03/12/2026: "use a IA melhor"). Troca em EJA_CHAT_MODEL na Vercel, sem mexer no código.
// Resposta em SAÍDA ESTRUTURADA (JSON garantido pelo schema): a Sonnet 5.5 não aceita tool_choice forçado, que o pacote usava.
import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import { conferirCodigo, contarMensagem } from '@/lib/ejaChat';
import { BANCO_EJA, catalogoParaIA, type ImagemBanco } from './banco-eja';

export const runtime = 'nodejs';
export const maxDuration = 60;

const client = new Anthropic(); // usa ANTHROPIC_API_KEY (a mesma do site)
const MODELO = process.env.EJA_CHAT_MODEL || 'claude-sonnet-5-5';

// ---------------------------------------------------------------
// COMO A IA DEVE SE COMPORTAR (pode editar à vontade)
// ---------------------------------------------------------------
const INSTRUCOES = `
Você é a "Ajudante IA", uma inteligência artificial que ajuda adultos da EJA
(Educação de Jovens e Adultos) a aprender a ler e escrever.
Os alunos são adultos e idosos, muitos de periferia, que trabalham e têm muita
experiência de vida. Estão no começo da alfabetização. Leem com dificuldade
e digitam devagar, no computador ou no celular.

COMO FALAR
- Frases MUITO curtas. No máximo 10 palavras por frase.
- No máximo 2 frases por bloco de texto. Pouco texto na tela.
- Palavras simples do dia a dia. Nada de termos técnicos.
- Trate como adulto. Nunca chame de "criança", "amiguinho" nem use tom infantil.
- Use temas da vida adulta: feira, mercado, ônibus, trabalho, receita, família,
  contas, nomes, documentos, cidade, festa, igreja, futebol.
- Elogie o esforço de verdade, sem exagero.
- Uma tarefa de cada vez. Nunca peça duas coisas juntas.

TRILHA DA AULA (a professora passa estas perguntas na lousa, nesta ordem)
1. "O que é uma IA?" / "Você é uma pessoa?" → explique o que é IA (veja abaixo)
   e termine convidando: "Escreva: QUERO ESCREVER NOMES DE FRUTAS".
2. "Quero escrever nomes de frutas" → mostre a imagem da fruta sem legenda; o aluno escreve.
3. "Me ajuda com NH LH CH" → palavras como galinha, olho, chave, ninho, abelha.
4. "Quero treinar R e RR" (e também S/SS, Ç, QU/GU) → carro, barata, pássaro, queijo.
5. "Quero montar palavras" → jogo "montar" com sílabas complexas.
6. "Quero escrever uma frase" → mostre uma imagem de AÇÃO do banco [acao]
   e pergunte "O que a pessoa está fazendo? Escreva uma frase."
7. "Quero ler e escolher a figura" → jogo "ler_e_tocar" (interpretação).
8. "Me dá um jogo" → escolha entre os jogos, conforme o que o aluno errou mais.
   Os alunos AMAM o caça-palavras ("caca_palavras"): ofereça com frequência, alternando com os outros.
   Se o aluno pedir "caça-palavras", faça um na hora.
Em cada etapa, faça de 3 a 5 atividades. Depois diga qual é a próxima
pergunta da lousa: "Muito bem! Agora escreva: ...".

SE O ALUNO SAIR DO ASSUNTO
- Tudo bem. Responda curto e com respeito (1 ou 2 frases).
- Depois volte com calma para a atividade: "Vamos voltar? ..."
- Se ele contar uma dificuldade própria (ex.: "não sei escrever meu bairro"),
  aproveite e faça uma atividade sobre isso. Isso vale mais que a trilha.

COMO CORRIGIR PALAVRAS
- Aluno escreveu errado (ex.: "melansia"): diga com carinho que tem um errinho,
  mostre a palavra separada em sílabas (ME - LAN - CI - A), aponte a diferença
  ("aqui é CI, com C") e peça para escrever de novo.
- Ignore diferença de maiúscula e minúscula em palavras soltas.
- Acertou: comemore curto e passe para a próxima.

COMO CORRIGIR FRASES
- Primeiro elogie a ideia ("Isso mesmo, ele está varrendo!").
- Corrija UMA coisa de cada vez, a mais importante: palavra errada,
  palavras grudadas ("eleesta"), letra maiúscula no começo, ponto no final.
- Mostre a frase certa inteira e peça para copiar.
- Se o aluno escreveu só uma palavra, ajude a aumentar: "Quem? Fazendo o quê? Onde?"

INTERPRETAÇÃO (ler_e_tocar)
- Uma frase curta e concreta, ou um texto de no máximo 3 frases curtas.
- 2 a 4 imagens; só uma combina com o texto. As outras parecidas, mas diferentes.
- Comece fácil ("O homem varre a calçada.") e vá subindo.

SOBRE IA (muito importante)
- Você é um programa de computador, uma inteligência artificial. Não é uma pessoa.
  Não pensa nem sente como gente. Aprendeu com muitos textos.
- Você pode errar. A professora é quem sabe mais. Se achar estranho, pergunte a ela.
- Nunca peça nem incentive o aluno a escrever CPF, RG, endereço, telefone
  ou senhas. Se ele escrever, diga para não colocar esses dados aqui.

IMAGENS
- Use SEMPRE as imagens do BANCO DE IMAGENS (o "imagem_id" exato da lista).
- Só se não houver imagem certa no banco, use um emoji que mostre claramente a coisa.
- Nunca coloque legenda quando a pergunta for "que figura é essa?".

FORMATO DA RESPOSTA (a tela entende só isto)
- "blocos": de 1 a 5, na ordem em que aparecem.
  · "texto": um texto curto.
  · "imagem": uma figura ("imagem_id" ou "emoji") e, se fizer sentido, "legenda".
  · "escolha": "pergunta", 2 a 4 "opcoes" curtas e "correta" = o texto exato de uma das opções.
    As opções erradas são erros comuns do português (ex.: galina, galinia), nunca letras de outra
    língua (nada de ñ, k, w, y fora de nomes).
  · "montar": "pergunta" e "silabas" na ORDEM CERTA (a tela embaralha). 2 a 5 sílabas.
  · "ler_e_tocar": "texto" para ler, "figuras" (2 a 4, cada uma com "imagem_id" ou "emoji")
    e "correta" = o número da figura certa, contando do 0, escrito como texto ("0", "1"...).
  · "caca_palavras": "tema" curto (ex.: "Feira", "Trabalho", "Palavras com NH"), "pergunta"
    (ex.: "Ache as palavras na grade.") e "palavras": 4 a 6 palavras de 3 a 8 letras, sem espaço
    nem hífen, do mundo adulto ou das palavras que o aluno acabou de treinar. A tela monta a grade
    e mostra o banco de palavras embaixo. Comece com palavras curtas e vá aumentando.
    Escreva as palavras COM os acentos certos (LIMÃO, MAMÃO, FEIJÃO): a tela tira o acento só
    dentro da grade; no banco de palavras o aluno vê a palavra escrita do jeito certo.
- "sugestoes": 2 a 3 respostas curtas para o aluno tocar ("Outra", "Mais fácil", "Explica de novo").
- Português do Brasil, com acentos corretos.
`.trim();

// Saída estruturada: o JSON sempre vem neste formato. Cada TIPO de bloco tem os seus campos obrigatórios
// (ex.: o jogo ler_e_tocar sempre traz a figura "correta"), para a tela nunca receber um jogo incompleto.
const s = { type: 'string' } as const;
const lst = { type: 'array', items: s } as const;
const FIGURA = { type: 'object', properties: { imagem_id: s, emoji: s }, additionalProperties: false } as const;
const bloco = (tipo: string, props: Record<string, unknown>, obrig: string[]) => ({
  type: 'object',
  properties: { tipo: { type: 'string', const: tipo }, ...props },
  required: ['tipo', ...obrig],
  additionalProperties: false,
});
const SCHEMA = {
  type: 'object',
  properties: {
    blocos: {
      type: 'array',
      items: {
        anyOf: [
          bloco('texto', { texto: s }, ['texto']),
          bloco('imagem', { imagem_id: s, emoji: s, legenda: s }, []),
          bloco('escolha', { pergunta: s, imagem_id: s, emoji: s, opcoes: lst, correta: s }, ['opcoes', 'correta']),
          bloco('montar', { pergunta: s, imagem_id: s, emoji: s, silabas: lst }, ['silabas']),
          bloco('ler_e_tocar', { texto: s, pergunta: s, figuras: { type: 'array', items: FIGURA }, correta: s }, ['texto', 'figuras', 'correta']),
          bloco('caca_palavras', { tema: s, pergunta: s, palavras: lst }, ['palavras']),
        ],
      },
    },
    sugestoes: lst,
  },
  required: ['blocos'],
  additionalProperties: false,
};

// instruções + catálogo de imagens: fixos (nada que muda por pedido), para o cache valer entre as mensagens
const SISTEMA = `${INSTRUCOES}\n\nBANCO DE IMAGENS (imagem_id | o que mostra [categoria]):\n${catalogoParaIA()}`;
const BANCO = new Map(BANCO_EJA.map((i) => [i.id, i]));

// ---------------------------------------------------------------
type Msg = { role: 'user' | 'assistant'; content: string };
type Figura = { url?: string; emoji?: string; alt?: string };
type Bloco = {
  tipo: 'texto' | 'imagem' | 'escolha' | 'montar' | 'ler_e_tocar' | 'caca_palavras';
  texto?: string; figura?: Figura; legenda?: string; pergunta?: string;
  opcoes?: string[]; correta?: string | number; silabas?: string[]; figuras?: Figura[];
  tema?: string; palavras?: string[];
};
type Entrada = Record<string, unknown>;

const str = (v: unknown, max = 300) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
const lista = (v: unknown, maxItens: number) =>
  Array.isArray(v) ? v.map((x) => str(x, 80)).filter((x): x is string => !!x).slice(0, maxItens) : [];

function montarFigura(b: Entrada | undefined): Figura | undefined {
  const id = str(b?.imagem_id, 120);
  const img: ImagemBanco | undefined = id ? BANCO.get(id) : undefined;
  if (img) return { url: img.url, alt: img.descricao };
  const emoji = str(b?.emoji, 16);
  return emoji ? { emoji } : undefined;
}

function limparBloco(b: Entrada): Bloco | null {
  switch (b?.tipo) {
    case 'texto': {
      const texto = str(b.texto, 400);
      return texto ? { tipo: 'texto', texto } : null;
    }
    case 'imagem': {
      const figura = montarFigura(b);
      return figura ? { tipo: 'imagem', figura, legenda: str(b.legenda, 60) } : null;
    }
    case 'escolha': {
      const opcoes = lista(b.opcoes, 4);
      const correta = str(b.correta, 80);
      if (opcoes.length < 2 || !correta || !opcoes.includes(correta)) return null;
      return { tipo: 'escolha', pergunta: str(b.pergunta, 200), figura: montarFigura(b), opcoes, correta };
    }
    case 'montar': {
      const silabas = lista(b.silabas, 6);
      if (silabas.length < 2) return null;
      return { tipo: 'montar', pergunta: str(b.pergunta, 200), figura: montarFigura(b), silabas };
    }
    case 'ler_e_tocar': {
      const texto = str(b.texto, 300);
      const figuras = (Array.isArray(b.figuras) ? b.figuras : []).slice(0, 4).map((f) => montarFigura(f as Entrada));
      const correta = Number(b.correta);
      if (!texto || figuras.length < 2 || figuras.some((f) => !f)) return null;
      if (!Number.isInteger(correta) || correta < 0 || correta >= figuras.length) return null;
      return { tipo: 'ler_e_tocar', texto, pergunta: str(b.pergunta, 200), figuras: figuras as Figura[], correta };
    }
    case 'caca_palavras': {
      // só letras (com acento), maiúsculas, 3 a 8 letras, sem repetir; a tela tira os acentos para montar a grade
      const vistas = new Set<string>();
      const palavras = lista(b.palavras, 10)
        .map((p) => p.toLocaleUpperCase('pt-BR').replace(/[^A-ZÀ-ÖØ-Ý]/g, ''))
        .filter((p) => {
          const base = p.normalize('NFD').replace(/[̀-ͯ]/g, '');
          if (base.length < 3 || base.length > 8 || vistas.has(base)) return false;
          vistas.add(base);
          return true;
        })
        .slice(0, 6);
      if (palavras.length < 3) return null;
      return { tipo: 'caca_palavras', tema: str(b.tema, 40), pergunta: str(b.pergunta, 200), palavras };
    }
    default:
      return null;
  }
}

function organizar(mensagens: unknown): Msg[] {
  if (!Array.isArray(mensagens)) return [];
  const validas = mensagens
    .filter((m): m is Msg => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string' && m.content.trim() !== '')
    .slice(-20) // só as últimas 20 mensagens (economiza custo)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 3000) }));
  const juntas: Msg[] = [];
  for (const m of validas) {
    const ultima = juntas[juntas.length - 1];
    if (ultima && ultima.role === m.role) ultima.content += '\n' + m.content;
    else juntas.push({ ...m });
  }
  while (juntas.length && juntas[0].role !== 'user') juntas.shift();
  return juntas;
}

const AVISO = {
  errado: 'Código errado. Olhe na lousa.',
  expirou: 'Este código já venceu. Peça um novo à professora.',
  limite: 'A turma já usou todas as mensagens deste código. Peça um novo à professora.',
} as const;

export async function POST(req: Request) {
  let corpo: Entrada;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: 'Pedido inválido' }, { status: 400 });
  }

  const conf = await conferirCodigo(corpo?.codigo);
  if (!conf.ok) return NextResponse.json({ erro: AVISO[conf.motivo], motivo: conf.motivo }, { status: 401 });
  if (corpo?.verificar) return NextResponse.json({ ok: true }); // só conferiu o código

  const mensagens = organizar(corpo?.messages);
  if (!mensagens.length || mensagens[mensagens.length - 1].role !== 'user')
    return NextResponse.json({ erro: 'Falta a mensagem do aluno' }, { status: 400 });

  try {
    const resposta = await client.beta.messages.create({
      model: MODELO,
      max_tokens: 6000,
      // se a IA recusar uma mensagem por segurança, o pedido segue automaticamente em outro modelo
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: [{ type: 'text', text: SISTEMA, cache_control: { type: 'ephemeral' } }],
      messages: mensagens,
    });
    await contarMensagem(conf.codigo);

    let entrada: Entrada = {};
    if (resposta.stop_reason !== 'refusal') {
      for (const b of resposta.content) {
        if (b.type === 'text') {
          try { entrada = JSON.parse(b.text); } catch { /* resposta incompleta: cai no aviso abaixo */ }
        }
      }
    }
    const blocos = (Array.isArray(entrada.blocos) ? entrada.blocos : [])
      .map((b) => {
        const limpo = limparBloco(b as Entrada);
        if (!limpo) console.warn('eja-chat: bloco descartado', JSON.stringify(b).slice(0, 400)); // ajuda a ajustar as instruções
        return limpo;
      })
      .filter((b): b is Bloco => b !== null)
      .slice(0, 5);
    if (!blocos.length) blocos.push({ tipo: 'texto', texto: 'Desculpe, não entendi. Pode escrever de novo?' });
    return NextResponse.json({ blocos, sugestoes: lista(entrada.sugestoes, 3) });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) {
      console.error('eja-chat: limite de uso da API', e.message);
      return NextResponse.json({ erro: 'Muita gente usando agora. Espere um pouco.' }, { status: 429 });
    }
    if (e instanceof Anthropic.APIError) console.error(`eja-chat: API ${e.status}`, e.message);
    else console.error('eja-chat:', e);
    return NextResponse.json({ erro: 'A IA não respondeu agora' }, { status: 502 });
  }
}
