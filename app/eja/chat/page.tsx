"use client";
// app/eja/chat/page.tsx  →  doceriapedagogica.com/eja/chat  (tela do ALUNO)
// Ajudante IA da EJA — Doceria Pedagógica. Baseado no pacote "chatbot-eja-doceria-v2".
// O aluno entra com o código da turma (a professora gera em /ajudante-ia.html; vale ~3 h).

import { useEffect, useRef, useState } from "react";
import s from "./chat.module.css";

// ---------------------------------------------------------------
// CONFIGURAÇÃO (edite à vontade)
// ---------------------------------------------------------------
// As perguntas ficam na LOUSA para o aluno copiar e digitar.
// Se quiser que apareçam também como botões na tela inicial, troque para true.
const MOSTRAR_PERGUNTAS_NA_TELA = false;
const PERGUNTAS_PRONTAS = [
  "O que é uma IA?",
  "Quero escrever nomes de frutas",
  "Me ajuda com NH LH CH",
  "Quero treinar R e RR",
  "Quero montar palavras",
  "Quero escrever uma frase",
  "Quero ler e escolher a figura",
  "Me dá um jogo",
];

const BOAS_VINDAS: Resposta = {
  blocos: [
    { tipo: "imagem", figura: { emoji: "👋" } },
    { tipo: "texto", texto: "Olá! Eu sou uma inteligência artificial." },
    { tipo: "texto", texto: "Copie a pergunta da lousa e escreva lá embaixo." },
  ],
  sugestoes: MOSTRAR_PERGUNTAS_NA_TELA ? PERGUNTAS_PRONTAS : [],
};
// ---------------------------------------------------------------

type Figura = { url?: string; emoji?: string; alt?: string };
type Bloco = {
  tipo: "texto" | "imagem" | "escolha" | "montar" | "ler_e_tocar" | "caca_palavras";
  texto?: string;
  figura?: Figura;
  legenda?: string;
  pergunta?: string;
  opcoes?: string[];
  correta?: string | number;
  silabas?: string[];
  figuras?: Figura[];
  tema?: string;
  palavras?: string[];
};
type Resposta = { blocos: Bloco[]; sugestoes?: string[] };
type Turno = { id: number; autor: "aluno"; texto: string } | { id: number; autor: "bot"; resp: Resposta };
type MsgApi = { role: "user" | "assistant"; content: string };

const CHAVE_CODIGO = "eja-chat-codigo";

// ---------- utilidades ----------
function falar(t?: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !t) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "pt-BR";
  u.rate = 0.85;
  const voz = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith("pt"));
  if (voz) u.voice = voz;
  window.speechSynthesis.speak(u);
}
function textoDaResposta(r: Resposta) {
  return r.blocos
    // o texto do "ler_e_tocar" NÃO é lido sozinho: o aluno precisa ler (tem botão 🔊 se precisar)
    .map((b) => (b.tipo === "texto" ? b.texto : b.tipo === "imagem" ? b.legenda : b.pergunta))
    .filter(Boolean)
    .join(". ");
}
const igual = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
function embaralhar<T>(arr: T[]): T[] {
  if (arr.length < 2) return arr;
  for (let t = 0; t < 10; t++) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    if (c.some((x, i) => x !== arr[i])) return c;
  }
  return [...arr].reverse();
}
function lerCodigo() {
  try {
    return localStorage.getItem(CHAVE_CODIGO) ?? "";
  } catch {
    return "";
  }
}
function salvarCodigo(c: string) {
  try {
    if (c) localStorage.setItem(CHAVE_CODIGO, c);
    else localStorage.removeItem(CHAVE_CODIGO);
  } catch {}
}

// ---------- página ----------
export default function ChatEJA() {
  const [codigo, setCodigo] = useState<string | null>(null); // null = ainda carregando

  useEffect(() => {
    setCodigo(lerCodigo());
  }, []);

  if (codigo === null) return <main className={s.tela} />;
  if (!codigo)
    return (
      <TelaCodigo
        onEntrar={(c) => {
          salvarCodigo(c);
          setCodigo(c);
        }}
      />
    );
  return (
    <Chat
      codigo={codigo}
      onSair={() => {
        salvarCodigo("");
        setCodigo("");
      }}
    />
  );
}

function TelaCodigo({ onEntrar }: { onEntrar: (c: string) => void }) {
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    const c = valor.trim().toUpperCase();
    if (!c) return;
    setCarregando(true);
    setErro("");
    try {
      const r = await fetch("/api/eja-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: c, verificar: true }),
      });
      if (r.ok) onEntrar(c);
      else setErro((await r.json().catch(() => null))?.erro || "Código errado. Olhe na lousa.");
    } catch {
      setErro("Sem internet. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className={`${s.tela} ${s.maiusculas}`}>
      <form className={s.telaCodigo} onSubmit={entrar}>
        <span className={s.emoji}>🔑</span>
        <p className={s.texto}>Digite o código da turma</p>
        <input
          className={`${s.campo} ${s.campoCodigo}`}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          autoFocus
        />
        <button className={s.botaoEnviar} disabled={carregando || !valor.trim()}>
          {carregando ? "..." : "ENTRAR"}
        </button>
        {erro && <p className={s.erro}>{erro}</p>}
      </form>
    </main>
  );
}

function Chat({ codigo, onSair }: { codigo: string; onSair: () => void }) {
  const [turnos, setTurnos] = useState<Turno[]>([{ id: 0, autor: "bot", resp: BOAS_VINDAS }]);
  const [historico, setHistorico] = useState<MsgApi[]>([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [maiusculas, setMaiusculas] = useState(true);
  const [lerSozinho, setLerSozinho] = useState(true);
  const [erro, setErro] = useState("");
  const [ouvindo, setOuvindo] = useState(false);
  const [temMicrofone, setTemMicrofone] = useState(false);
  const fim = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const proximoId = useRef(1);

  useEffect(() => {
    setTemMicrofone("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  }, []);
  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turnos, carregando]);

  async function enviar(msg: string) {
    const limpo = msg.trim();
    if (!limpo || carregando) return;
    setErro("");
    setTexto("");
    const idAluno = proximoId.current++;
    const novoHistorico: MsgApi[] = [...historico, { role: "user", content: limpo }];
    setTurnos((t) => [...t, { id: idAluno, autor: "aluno", texto: limpo }]);
    setCarregando(true);
    try {
      const r = await fetch("/api/eja-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, messages: novoHistorico }),
      });
      if (r.status === 401) {
        // código venceu ou acabou o limite: avisa e volta para a tela do código
        const aviso = (await r.json().catch(() => null))?.erro;
        if (aviso) alert(aviso);
        return onSair();
      }
      if (r.status === 429) {
        setTurnos((t) => t.filter((x) => x.id !== idAluno));
        setTexto(limpo);
        setErro("Muita gente usando agora. Espere um pouco e aperte ENVIAR.");
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      const resp: Resposta = await r.json();
      setHistorico([...novoHistorico, { role: "assistant", content: JSON.stringify(resp) }]);
      setTurnos((t) => [...t, { id: proximoId.current++, autor: "bot", resp }]);
      if (lerSozinho) falar(textoDaResposta(resp));
    } catch {
      setTurnos((t) => t.filter((x) => x.id !== idAluno));
      setTexto(limpo);
      setErro("Não consegui responder agora. Aperte ENVIAR de novo.");
    } finally {
      setCarregando(false);
      setTimeout(() => campo.current?.focus(), 50);
    }
  }

  function ouvirMicrofone() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "pt-BR";
    rec.interimResults = false;
    rec.onresult = (e: any) => setTexto(e.results[0][0].transcript);
    rec.onend = () => setOuvindo(false);
    rec.onerror = () => setOuvindo(false);
    setOuvindo(true);
    rec.start();
  }

  const ultimoBot = [...turnos].reverse().find((t) => t.autor === "bot");

  return (
    <main className={`${s.tela} ${maiusculas ? s.maiusculas : ""}`}>
      <header className={s.topo}>
        <span className={s.titulo}>🤖 Ajudante IA · Doceria</span>
        <div className={s.chaves}>
          <button className={s.chave} onClick={() => setMaiusculas((v) => !v)} title="Tipo de letra">
            {maiusculas ? "Aa" : "AA"}
          </button>
          <button className={s.chave} onClick={() => setLerSozinho((v) => !v)} title="Ler em voz alta">
            {lerSozinho ? "🔊" : "🔇"}
          </button>
          <button className={s.chave} onClick={onSair} title="Sair">
            🚪
          </button>
        </div>
      </header>

      <section className={s.conversa}>
        {turnos.map((t) =>
          t.autor === "aluno" ? (
            <div key={t.id} className={s.balaoAluno}>
              {t.texto}
            </div>
          ) : (
            <div key={t.id} className={s.balaoBot}>
              {t.resp.blocos.map((b, i) => (
                <BlocoView key={i} b={b} onFim={enviar} ativo={t === ultimoBot && !carregando} />
              ))}
              <button className={s.ouvir} onClick={() => falar(textoDaResposta(t.resp))}>
                🔊 Ouvir
              </button>
            </div>
          )
        )}

        {carregando && (
          <div className={s.balaoBot}>
            <div className={s.pensando}>
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        {!carregando && ultimoBot?.autor === "bot" && !!ultimoBot.resp.sugestoes?.length && (
          <div className={s.sugestoes}>
            {ultimoBot.resp.sugestoes.map((sug) => (
              <button key={sug} className={s.sugestao} onClick={() => enviar(sug)}>
                {sug}
              </button>
            ))}
          </div>
        )}

        {erro && <p className={s.erro}>{erro}</p>}
        <div ref={fim} />
      </section>

      <form
        className={s.rodape}
        onSubmit={(e) => {
          e.preventDefault();
          enviar(texto);
        }}
      >
        <input
          ref={campo}
          className={s.campo}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva aqui..."
          // desliga o corretor: o aluno precisa ver o próprio erro
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={300}
          autoFocus
        />
        {temMicrofone && (
          <button type="button" className={s.botaoMic} onClick={ouvirMicrofone} aria-label="Falar">
            {ouvindo ? "👂" : "🎤"}
          </button>
        )}
        <button type="submit" className={s.botaoEnviar} disabled={carregando || !texto.trim()}>
          ENVIAR
        </button>
      </form>
      <p className={s.aviso}>Não escreva CPF, endereço, telefone ou senha aqui.</p>
    </main>
  );
}

// ---------- blocos ----------
function FiguraView({ f, grande = true }: { f?: Figura; grande?: boolean }) {
  if (!f) return null;
  if (f.url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={f.url} alt={f.alt ?? "figura"} className={grande ? s.foto : s.fotoPequena} />;
  return (
    <span className={grande ? s.emoji : s.emojiPequeno} role="img" aria-label={f.alt ?? "figura"}>
      {f.emoji}
    </span>
  );
}

function BlocoView({ b, onFim, ativo }: { b: Bloco; onFim: (m: string) => void; ativo: boolean }) {
  if (b.tipo === "texto") return <p className={s.texto}>{b.texto}</p>;
  if (b.tipo === "imagem")
    return (
      <figure className={s.figura}>
        <FiguraView f={b.figura} />
        {b.legenda && <figcaption className={s.legenda}>{b.legenda}</figcaption>}
      </figure>
    );
  if (b.tipo === "escolha") return <Escolha b={b} onFim={onFim} ativo={ativo} />;
  if (b.tipo === "montar") return <Montar b={b} onFim={onFim} ativo={ativo} />;
  if (b.tipo === "ler_e_tocar") return <LerETocar b={b} onFim={onFim} ativo={ativo} />;
  if (b.tipo === "caca_palavras") return <CacaPalavras b={b} onFim={onFim} ativo={ativo} />;
  return null;
}

// ---------- caça-palavras ----------
// A IA manda só as palavras; a grade é montada aqui (palavras na horizontal → e na vertical ↓,
// mais fácil para quem está começando). O aluno toca na PRIMEIRA e na ÚLTIMA letra da palavra.
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const LETRAS_SORTEIO = "AAAEEEIIOOOUUBCDFGLMNPRRSSTTVCHLMNRS";
type Lugar = { palavra: string; celulas: number[] };

function montarGrade(palavras: string[]): { n: number; letras: string[]; lugares: Lugar[] } {
  const maior = Math.max(...palavras.map((p) => p.length));
  for (let n = Math.max(7, maior + 1); n <= 11; n++) {
    for (let tentativa = 0; tentativa < 30; tentativa++) {
      const grade: (string | null)[] = Array(n * n).fill(null);
      const lugares: Lugar[] = [];
      let ok = true;
      for (const p of [...palavras].sort((a, b) => b.length - a.length)) {
        let colocou = false;
        for (let t = 0; t < 120 && !colocou; t++) {
          const vertical = Math.random() < 0.5;
          const lin = Math.floor(Math.random() * (vertical ? n - p.length + 1 : n));
          const col = Math.floor(Math.random() * (vertical ? n : n - p.length + 1));
          const celulas = [...p].map((_, i) => (vertical ? (lin + i) * n + col : lin * n + col + i));
          if (celulas.every((c, i) => grade[c] === null || grade[c] === p[i])) {
            celulas.forEach((c, i) => (grade[c] = p[i]));
            lugares.push({ palavra: p, celulas });
            colocou = true;
          }
        }
        if (!colocou) { ok = false; break; }
      }
      if (ok) {
        const letras = grade.map((l) => l ?? LETRAS_SORTEIO[Math.floor(Math.random() * LETRAS_SORTEIO.length)]);
        return { n, letras, lugares };
      }
    }
  }
  return { n: 0, letras: [], lugares: [] };
}

function CacaPalavras({ b, onFim, ativo }: { b: Bloco; onFim: (m: string) => void; ativo: boolean }) {
  const banco = b.palavras ?? []; // como a IA escreveu (com acento) — é o que aparece no banco
  const [jogo] = useState(() => montarGrade(banco.map(semAcento)));
  const [achadas, setAchadas] = useState<string[]>([]);
  const [inicio, setInicio] = useState<number | null>(null);
  const [erro, setErro] = useState<number[]>([]);
  const [dica, setDica] = useState<number | null>(null);
  const [mostrou, setMostrou] = useState(false);
  const { n, letras, lugares } = jogo;
  const fim = achadas.length === lugares.length || mostrou;
  const travado = !ativo || fim;
  const celulasAchadas = new Set(lugares.filter((l) => achadas.includes(l.palavra)).flatMap((l) => l.celulas));
  const comAcento = (p: string) => banco.find((x) => semAcento(x) === p) ?? p;

  if (!n) return <p className={s.texto}>Não consegui montar o caça-palavras. Peça outro.</p>;

  function tocar(c: number) {
    if (travado) return;
    setDica(null);
    if (inicio === null) { setInicio(c); return; }
    if (inicio === c) { setInicio(null); return; }
    const [a, z] = [Math.min(inicio, c), Math.max(inicio, c)];
    const mesmaLinha = Math.floor(a / n) === Math.floor(z / n);
    const mesmaColuna = a % n === z % n;
    const passo = mesmaLinha ? 1 : mesmaColuna ? n : 0;
    const achou = passo
      ? lugares.find((l) => !achadas.includes(l.palavra) && l.celulas[0] === a && l.celulas[l.celulas.length - 1] === z)
      : undefined;
    setInicio(null);
    if (achou) {
      const novas = [...achadas, achou.palavra];
      setAchadas(novas);
      falar(comAcento(achou.palavra));
      if (novas.length === lugares.length) {
        setTimeout(() => falar("Muito bem! Você achou todas!"), 900);
        setTimeout(() => onFim(`Achei todas as palavras do caça-palavras: ${banco.join(", ")}.`), 2600);
      }
    } else {
      const caminho = passo ? Array.from({ length: (z - a) / passo + 1 }, (_, i) => a + i * passo) : [a, z];
      setErro(caminho);
      setTimeout(() => setErro([]), 700);
    }
  }

  function ajudar() {
    const falta = lugares.find((l) => !achadas.includes(l.palavra));
    if (falta) { setDica(falta.celulas[0]); falar(`Procure a palavra ${comAcento(falta.palavra)}`); }
  }

  return (
    <div className={s.jogo}>
      {b.tema && <p className={s.temaCaca}>{b.tema}</p>}
      <p className={s.texto}>{b.pergunta || "Ache as palavras na grade."}</p>
      <p className={s.ajudaCaca}>Toque na primeira e na última letra da palavra.</p>
      <div className={s.gradeCaca} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {letras.map((l, c) => {
          let classe = s.letraCaca;
          if (celulasAchadas.has(c) || (mostrou && lugares.some((x) => x.celulas.includes(c)))) classe += " " + s.letraAchada;
          if (inicio === c) classe += " " + s.letraInicio;
          if (erro.includes(c)) classe += " " + s.letraErro;
          if (dica === c) classe += " " + s.letraDica;
          return (
            <button key={c} className={classe} onClick={() => tocar(c)} disabled={travado} aria-label={`letra ${l}`}>
              {l}
            </button>
          );
        })}
      </div>
      <div className={s.bancoCaca}>
        {banco.map((p) => (
          <span key={p} className={achadas.includes(semAcento(p)) ? s.palavraAchada : s.palavraBanco}>{p}</span>
        ))}
      </div>
      {!travado && (
        <div className={s.acoesJogo}>
          <button className={s.botaoSecundario} onClick={ajudar}>💡 Me ajuda</button>
          <button
            className={s.botaoSecundario}
            onClick={() => {
              setMostrou(true);
              const faltam = lugares.filter((l) => !achadas.includes(l.palavra)).map((l) => comAcento(l.palavra));
              onFim(`Fiz o caça-palavras. Achei ${achadas.length} de ${lugares.length}. Não achei: ${faltam.join(", ")}.`);
            }}
          >
            Me mostra
          </button>
        </div>
      )}
    </div>
  );
}

function Escolha({ b, onFim, ativo }: { b: Bloco; onFim: (m: string) => void; ativo: boolean }) {
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const correta = String(b.correta ?? "");

  function tocar(op: string) {
    if (escolhida || !ativo) return;
    setEscolhida(op);
    const acertou = igual(op, correta);
    falar(acertou ? "Muito bem!" : `Quase! A certa é ${correta}`);
    setTimeout(
      () => onFim(acertou ? `Escolhi "${op}". Acertei!` : `Escolhi "${op}". Errei, a certa era "${correta}".`),
      1600
    );
  }

  return (
    <div className={s.jogo}>
      <FiguraView f={b.figura} />
      {b.pergunta && <p className={s.texto}>{b.pergunta}</p>}
      <div className={s.opcoes}>
        {b.opcoes?.map((op) => {
          let classe = s.opcao;
          if (escolhida) {
            if (igual(op, correta)) classe += " " + s.certo;
            else if (op === escolhida) classe += " " + s.errado;
          }
          return (
            <button key={op} className={classe} onClick={() => tocar(op)} disabled={!!escolhida || !ativo}>
              {op}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Montar({ b, onFim, ativo }: { b: Bloco; onFim: (m: string) => void; ativo: boolean }) {
  const silabas = b.silabas ?? [];
  const palavra = silabas.join("");
  const [pecas] = useState(() => embaralhar(silabas.map((sil, i) => ({ sil, i }))));
  const [usadas, setUsadas] = useState<number[]>([]);
  const [status, setStatus] = useState<"jogando" | "certo" | "errado" | "fim">("jogando");
  const [erros, setErros] = useState(0);
  const montada = usadas.map((i) => pecas[i].sil).join("");
  const travado = !ativo || status === "certo" || status === "fim";

  function tocar(i: number) {
    if (travado || usadas.includes(i)) return;
    const novas = [...usadas, i];
    setUsadas(novas);
    falar(pecas[i].sil);
    if (novas.length === pecas.length) {
      const m = novas.map((k) => pecas[k].sil).join("");
      if (igual(m, palavra)) {
        setStatus("certo");
        setTimeout(() => falar(`Muito bem! ${palavra}`), 600);
        setTimeout(() => onFim(`Montei a palavra ${palavra}. Acertei!`), 2000);
      } else {
        setStatus("errado");
        setErros((e) => e + 1);
        setTimeout(() => falar("Ainda não. Tente de novo."), 600);
      }
    }
  }

  return (
    <div className={s.jogo}>
      <FiguraView f={b.figura} />
      <p className={s.texto}>{b.pergunta || "Toque nas sílabas e monte a palavra."}</p>
      <div className={`${s.montagem} ${status === "certo" ? s.certo : ""} ${status === "errado" ? s.errado : ""}`}>
        {montada || "  "}
      </div>
      <div className={s.opcoes}>
        {pecas.map((p, i) => (
          <button key={i} className={s.silaba} onClick={() => tocar(i)} disabled={usadas.includes(i) || travado}>
            {p.sil}
          </button>
        ))}
      </div>
      {!travado && (
        <div className={s.acoesJogo}>
          <button
            className={s.botaoSecundario}
            onClick={() => {
              setUsadas([]);
              setStatus("jogando");
            }}
          >
            ↩ Apagar
          </button>
          {erros >= 2 && (
            <button
              className={s.botaoSecundario}
              onClick={() => {
                setStatus("fim");
                onFim(`Tentei montar a palavra, mas não consegui. A palavra era ${palavra}.`);
              }}
            >
              Me mostra
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function LerETocar({ b, onFim, ativo }: { b: Bloco; onFim: (m: string) => void; ativo: boolean }) {
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const correta = Number(b.correta);
  const figuras = b.figuras ?? [];

  function tocar(i: number) {
    if (escolhida !== null || !ativo) return;
    setEscolhida(i);
    const acertou = i === correta;
    falar(acertou ? "Muito bem!" : "Quase! Veja a figura certa.");
    const desc = (f?: Figura) => f?.alt || f?.emoji || "outra figura";
    setTimeout(
      () =>
        onFim(
          acertou
            ? `Li "${b.texto}" e toquei na figura certa: ${desc(figuras[i])}.`
            : `Li "${b.texto}" e toquei em ${desc(figuras[i])}. Errei, a certa era ${desc(figuras[correta])}.`
        ),
      1800
    );
  }

  return (
    <div className={s.jogo}>
      <div className={s.textoLeitura}>
        {b.texto}
        <button className={s.ouvirPequeno} onClick={() => falar(b.texto)} aria-label="Ouvir o texto">
          🔊
        </button>
      </div>
      <p className={s.texto}>{b.pergunta || "Toque na figura certa."}</p>
      <div className={s.gradeFiguras}>
        {figuras.map((f, i) => {
          let classe = s.cartaoFigura;
          if (escolhida !== null) {
            if (i === correta) classe += " " + s.certo;
            else if (i === escolhida) classe += " " + s.errado;
          }
          return (
            <button key={i} className={classe} onClick={() => tocar(i)} disabled={escolhida !== null || !ativo}>
              <FiguraView f={f} grande={false} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
