/* Central de Férias — Desafios de Raciocínio (geradores determinísticos, sem IA).
   Cada gerador recebe (rng, opções) e devolve:
     { tela: html interativo, folha: html para impressão, gab: html da resposta, dica: texto, explica: texto para o responsável, montar?(raiz) }
   Todo desafio é VALIDADO ao ser gerado (solução existe; e é única quando a atividade exige resposta única).
   Se a validação falhar, o gerador tenta de novo com outra semente (até 50 vezes). */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const OM = h => `/assets/ferias/om/${h}.svg`; // OpenMoji 15.1.0 (CC BY-SA 4.0), cópia local só das figuras usadas
  const ic = (h, cls, alt) => `<img class="${cls || 'ic'}" src="${OM(h)}" alt="${alt || ''}" draggable="false">`;
  F.OM = OM; F.ic = ic;

  // ── sorteio reprodutível (mesma semente = mesmo desafio)
  function rngDe(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const int = (r, n) => Math.floor(r() * n);
  const emb = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pega = (r, a) => a[int(r, a.length)];
  F.rngDe = rngDe;

  // ── figuras (OpenMoji 15.1.0, CC BY-SA 4.0)
  const GRUPOS = {
    frutas: { n: 'frutas', itens: [['1F34E', 'maçã'], ['1F34C', 'banana'], ['1F347', 'uva'], ['1F353', 'morango'], ['1F34A', 'laranja'], ['1F349', 'melancia'], ['1F350', 'pera'], ['1F352', 'cereja'], ['1F34D', 'abacaxi']] },
    veiculos: { n: 'veículos', itens: [['1F697', 'carro'], ['1F68C', 'ônibus'], ['1F682', 'trem'], ['2708', 'avião'], ['1F6B2', 'bicicleta'], ['1F681', 'helicóptero'], ['1F69C', 'trator'], ['26F5', 'barco']] },
    animais: { n: 'animais', itens: [['1F436', 'cachorro'], ['1F431', 'gato'], ['1F42E', 'vaca'], ['1F437', 'porco'], ['1F438', 'sapo'], ['1F981', 'leão'], ['1F418', 'elefante'], ['1F422', 'tartaruga'], ['1F98A', 'raposa']] },
    roupas: { n: 'roupas', itens: [['1F455', 'camiseta'], ['1F456', 'calça'], ['1F457', 'vestido'], ['1F9E3', 'cachecol'], ['1F9E2', 'boné'], ['1F45F', 'tênis'], ['1F9E6', 'meias']] },
    musica: { n: 'instrumentos musicais', itens: [['1F3B8', 'guitarra'], ['1F941', 'tambor'], ['1F3B9', 'teclado'], ['1F3BA', 'trompete'], ['1F3BB', 'violino'], ['1FA97', 'sanfona']] },
  };
  F.GRUPOS = GRUPOS;

  // ── formas desenhadas em SVG (para sequências: imprimem sem internet)
  const CORES = { verm: ['#E5484D', 'vermelho'], azul: ['#3E7BFA', 'azul'], amar: ['#F5B800', 'amarelo'], verde: ['#2FA36B', 'verde'], roxo: ['#8E5CD9', 'roxo'], lara: ['#F27A1A', 'laranja'] };
  const FORMAS = {
    circ: c => `<circle cx="20" cy="20" r="15" fill="${c}"/>`,
    quad: c => `<rect x="6" y="6" width="28" height="28" rx="3" fill="${c}"/>`,
    tri: c => `<polygon points="20,4 36,34 4,34" fill="${c}"/>`,
    estr: c => `<polygon points="20,3 24.7,14.5 37,15.3 27.5,23.2 30.5,35.3 20,28.6 9.5,35.3 12.5,23.2 3,15.3 15.3,14.5" fill="${c}"/>`,
    cor: c => `<path d="M20 35 C6 25 3 17 8 11 C12 6 18 8 20 13 C22 8 28 6 32 11 C37 17 34 25 20 35Z" fill="${c}"/>`,
  };
  const NFORMA = { circ: 'círculo', quad: 'quadrado', tri: 'triângulo', estr: 'estrela', cor: 'coração' };
  const forma = (f, c, cls) => `<svg class="${cls || 'fm'}" viewBox="0 0 40 40" aria-label="${NFORMA[f]} ${CORES[c][1]}"><g stroke="#1d1d1d" stroke-width="1.6">${FORMAS[f](CORES[c][0])}</g></svg>`;
  const formaVazia = cls => `<svg class="${cls || 'fm'}" viewBox="0 0 40 40" aria-label="espaço vazio"><rect x="3" y="3" width="34" height="34" rx="7" fill="#fff" stroke="#9aa" stroke-width="1.6" stroke-dasharray="4 3"/></svg>`;

  /* ═════════ 1. LABIRINTO ═════════
     "labirinto perfeito" (busca em profundidade): entre duas casas existe exatamente UM caminho → solução única. */
  const TEMAS_LAB = {
    astronauta: ['1F9D1-200D-1F680', '1F680', 'Ajude o astronauta a chegar até a nave.'],
    dino: ['1F995', '1F95A', 'Leve o dinossauro até o ovo.'],
    abelha: ['1F41D', '1F33B', 'Ajude a abelha a chegar à flor.'],
    cachorro: ['1F436', '1F9B4', 'Leve o cachorro até o osso.'],
    barco: ['26F5', '1F3DD', 'Navegue o barco até a ilha.'],
    rato: ['1F42D', '1F9C0', 'Ajude o ratinho a encontrar o queijo.'],
  };
  function labirinto(r, o) {
    const W = o.w, H = o.h; const N = W * H;
    // paredes: p[c] = {n,s,l,o} true = parede
    const p = Array.from({ length: N }, () => ({ n: 1, s: 1, l: 1, o: 1 }));
    const vis = new Array(N).fill(false); const pilha = [0]; vis[0] = true; let arestas = 0;
    while (pilha.length) {
      const c = pilha[pilha.length - 1], x = c % W, y = (c / W) | 0; const viz = [];
      if (y > 0 && !vis[c - W]) viz.push(['n', c - W, 's']); if (y < H - 1 && !vis[c + W]) viz.push(['s', c + W, 'n']);
      if (x > 0 && !vis[c - 1]) viz.push(['o', c - 1, 'l']); if (x < W - 1 && !vis[c + 1]) viz.push(['l', c + 1, 'o']);
      if (!viz.length) { pilha.pop(); continue; }
      const [d, nc, dv] = pega(r, viz); p[c][d] = 0; p[nc][dv] = 0; vis[nc] = true; arestas++; pilha.push(nc);
    }
    // validação: árvore (arestas = casas-1) e todos alcançáveis; caminho do início ao fim por BFS
    const viz = c => { const x = c % W, y = (c / W) | 0, v = []; if (!p[c].n) v.push(c - W); if (!p[c].s) v.push(c + W); if (!p[c].o) v.push(c - 1); if (!p[c].l) v.push(c + 1); return v; };
    const pai = new Array(N).fill(-2); pai[0] = -1; const fila = [0];
    while (fila.length) { const c = fila.shift(); for (const v of viz(c)) if (pai[v] === -2) { pai[v] = c; fila.push(v); } }
    if (arestas !== N - 1 || pai.includes(-2)) return null;
    const fim = N - 1; const cam = []; for (let c = fim; c !== -1; c = pai[c]) cam.unshift(c);
    const tema = TEMAS_LAB[o.tema] || TEMAS_LAB.astronauta;
    const svg = (sol, cls) => {
      const s = 30, m = 4, w = W * s + m * 2, h = H * s + m * 2; let d = '';
      for (let c = 0; c < N; c++) { const x = (c % W) * s + m, y = ((c / W) | 0) * s + m;
        if (p[c].n) d += `M${x} ${y}h${s}`; if (p[c].o) d += `M${x} ${y}v${s}`;
        if ((c % W) === W - 1 && p[c].l) d += `M${x + s} ${y}v${s}`; if (((c / W) | 0) === H - 1 && p[c].s) d += `M${x} ${y + s}h${s}`; }
      const cx = c => (c % W) * s + m + s / 2, cy = c => ((c / W) | 0) * s + m + s / 2;
      const linha = sol ? `<polyline points="${cam.map(c => cx(c) + ',' + cy(c)).join(' ')}" fill="none" stroke="#F27A1A" stroke-width="${s * .28}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` : '';
      return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" data-s="${s}" data-m="${m}"><rect width="${w}" height="${h}" fill="#fff"/>${linha}<g class="trilha"></g><path d="${d}" stroke="#1d1d1d" stroke-width="${W > 12 ? 2.2 : 3}" stroke-linecap="round" fill="none"/>
        <image href="${OM(tema[0])}" x="${m + 1}" y="${m + 1}" width="${s - 2}" height="${s - 2}" class="lab-eu"/><image href="${OM(tema[1])}" x="${(W - 1) * s + m + 1}" y="${(H - 1) * s + m + 1}" width="${s - 2}" height="${s - 2}"/></svg>`;
    };
    return {
      instr: tema[2],
      tela: `<p class="dz-dica-uso">Toque numa casa vizinha (ou use as setas do teclado) para andar.</p><div class="lab-wrap">${svg(false, 'lab lab-jogo')}</div><p class="dz-ok" hidden>Chegou! Que caminho esperto. 🎉</p>`,
      folha: `<div class="lab-print">${svg(false, 'lab')}</div>`,
      gab: `<div class="lab-print">${svg(true, 'lab')}</div>`,
      dica: 'Comece pelo final: às vezes é mais fácil achar o caminho voltando da chegada até a largada.',
      explica: `Labirinto de ${W}×${H} casas com um único caminho possível. A linha laranja mostra a solução. Se a criança se perder, peça que passe o dedo devagar e volte até a última "encruzilhada".`,
      montar(raiz) {
        const el = raiz.querySelector('.lab-jogo'); if (!el) return; const s = 30, m = 4; let pos = 0; const trilha = [0];
        const eu = el.querySelector('.lab-eu'); const g = el.querySelector('.trilha');
        const desenha = () => { eu.setAttribute('x', (pos % W) * s + m + 1); eu.setAttribute('y', ((pos / W) | 0) * s + m + 1);
          g.innerHTML = `<polyline points="${trilha.map(c => ((c % W) * s + m + s / 2) + ',' + (((c / W) | 0) * s + m + s / 2)).join(' ')}" fill="none" stroke="#3E7BFA" stroke-width="${s * .22}" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>`;
          if (pos === N - 1) raiz.querySelector('.dz-ok').hidden = false; };
        const ir = alvo => { if (!viz(pos).includes(alvo)) return; if (trilha.length > 1 && trilha[trilha.length - 2] === alvo) trilha.pop(); else trilha.push(alvo); pos = alvo; desenha(); };
        el.addEventListener('click', e => { const b = el.getBoundingClientRect(); const k = (W * s + m * 2) / b.width; const x = ((e.clientX - b.left) * k - m) / s | 0, y = ((e.clientY - b.top) * k - m) / s | 0; if (x >= 0 && x < W && y >= 0 && y < H) ir(y * W + x); });
        raiz._tecla = e => { const mapa = { ArrowUp: -W, ArrowDown: W, ArrowLeft: -1, ArrowRight: 1 }; if (mapa[e.key] === undefined) return; e.preventDefault(); const a = pos + mapa[e.key]; if ((e.key === 'ArrowLeft' && pos % W === 0) || (e.key === 'ArrowRight' && pos % W === W - 1)) return; ir(a); };
        document.addEventListener('keydown', raiz._tecla); desenha();
      },
    };
  }

  /* ═════════ 2. SUDOKU (figuras 4×4, números 4×4 e 6×6) ═════════
     Remove casas uma a uma e só aceita a remoção se o solucionador continuar achando UMA única solução. */
  function resolveConta(g, n, bw, bh, lim) {
    let cont = 0; const a = g.slice();
    const pode = (i, v) => { const x = i % n, y = (i / n) | 0; for (let k = 0; k < n; k++) { if (a[y * n + k] === v || a[k * n + x] === v) return false; }
      const bx = x - x % bw, by = y - y % bh; for (let yy = by; yy < by + bh; yy++) for (let xx = bx; xx < bx + bw; xx++) if (a[yy * n + xx] === v) return false; return true; };
    (function rec() { if (cont >= lim) return; const i = a.indexOf(0); if (i < 0) { cont++; return; } for (let v = 1; v <= n; v++) if (pode(i, v)) { a[i] = v; rec(); a[i] = 0; if (cont >= lim) return; } })();
    return cont;
  }
  function sudokuCheio(r, n, bw, bh) {
    const a = new Array(n * n).fill(0);
    const pode = (i, v) => { const x = i % n, y = (i / n) | 0; for (let k = 0; k < n; k++) if (a[y * n + k] === v || a[k * n + x] === v) return false; const bx = x - x % bw, by = y - y % bh; for (let yy = by; yy < by + bh; yy++) for (let xx = bx; xx < bx + bw; xx++) if (a[yy * n + xx] === v) return false; return true; };
    const rec = i => { if (i === n * n) return true; for (const v of emb(r, Array.from({ length: n }, (_, k) => k + 1))) if (pode(i, v)) { a[i] = v; if (rec(i + 1)) return true; a[i] = 0; } return false; };
    return rec(0) ? a : null;
  }
  const FIG_SUDOKU = [['1F34E', 'maçã'], ['1F34C', 'banana'], ['1F347', 'uva'], ['1F353', 'morango'], ['1F431', 'gato'], ['1F436', 'cachorro']];
  function sudoku(r, o) {
    const n = o.n, bw = n === 6 ? 3 : 2, bh = 2; const cheio = sudokuCheio(r, n, bw, bh); if (!cheio) return null;
    const g = cheio.slice(); const alvo = o.dadas;
    for (const i of emb(r, Array.from({ length: n * n }, (_, k) => k))) { if (g.filter(Boolean).length <= alvo) break; const v = g[i]; g[i] = 0; if (resolveConta(g, n, bw, bh, 2) !== 1) g[i] = v; }
    if (resolveConta(g, n, bw, bh, 2) !== 1) return null; // validação final: solução única
    const figs = o.figuras ? emb(r, FIG_SUDOKU).slice(0, n) : null;
    const val = v => v ? (figs ? ic(figs[v - 1][0], 'sd-ic', figs[v - 1][1]) : `<b>${v}</b>`) : '';
    const grade = (arr, jogo) => `<div class="sd ${jogo ? 'sd-jogo' : ''}" style="--n:${n}">${arr.map((v, i) => { const x = i % n, y = (i / n) | 0;
      const cls = ['sd-c', x % bw === bw - 1 && x < n - 1 ? 'bd-r' : '', y % bh === bh - 1 && y < n - 1 ? 'bd-b' : '', g[i] ? 'dada' : 'vaga'].join(' ');
      return `<div class="${cls}" data-i="${i}">${val(v)}</div>`; }).join('')}</div>`;
    const legenda = figs ? `<div class="sd-leg">Use: ${figs.map(f => ic(f[0], 'sd-ic-s', f[1])).join('')}</div>` : `<div class="sd-leg">Use os números de 1 a ${n}.</div>`;
    const regra = `Cada linha, cada coluna e cada quadrado de borda grossa precisa ter ${figs ? 'todas as figuras' : 'todos os números'}, sem repetir.`;
    return {
      instr: regra,
      tela: `${legenda}${grade(g, true)}<div class="sd-pal">${Array.from({ length: n }, (_, k) => `<button class="sd-b" data-v="${k + 1}">${val(k + 1)}</button>`).join('')}<button class="sd-b" data-v="0" aria-label="apagar">⌫</button></div><p class="dz-ok" hidden>Completou! Tudo certinho. 🎉</p>`,
      folha: `${legenda}${grade(g)}`,
      gab: grade(cheio),
      dica: 'Procure a linha (ou coluna) que já tem mais casas preenchidas: falta pouco para descobrir o que entra ali.',
      explica: `Sudoku ${n}×${n} com ${alvo} casas dadas. Conferido pelo computador: tem uma única solução. Ajude perguntando "o que ainda falta nesta linha?"`,
      montar(raiz) {
        const vagas = [...raiz.querySelectorAll('.sd-jogo .vaga')]; let sel = vagas[0]; const atual = g.slice();
        const marca = c => { vagas.forEach(v => v.classList.toggle('sel', v === c)); sel = c; }; marca(sel);
        vagas.forEach(c => c.addEventListener('click', () => marca(c)));
        raiz.querySelectorAll('.sd-b').forEach(b => b.addEventListener('click', () => { if (!sel) return; const v = +b.dataset.v; const i = +sel.dataset.i; atual[i] = v; sel.innerHTML = val(v);
          raiz.querySelectorAll('.sd-jogo .sd-c').forEach(c => c.classList.remove('rep'));
          if (atual.every(Boolean)) { if (atual.every((v, i) => v === cheio[i])) raiz.querySelector('.dz-ok').hidden = false; else vagas.forEach(c => { if (atual[+c.dataset.i] !== cheio[+c.dataset.i]) c.classList.add('rep'); }); }
          const prox = vagas.find(c => !atual[+c.dataset.i]); if (prox) marca(prox); }));
      },
    };
  }

  /* ═════════ 3. SEQUÊNCIAS E PADRÕES ═════════ */
  const UNIDADES = { 1: ['AB', 'AAB', 'ABB'], 2: ['ABC', 'AABB', 'ABAC'], 3: ['ABCD', 'AABC', 'ABCB', 'ABBC'] };
  const periodoMin = s => { for (let p = 1; p <= s.length; p++) { let ok = true; for (let i = p; i < s.length; i++) if (s[i] !== s[i - p]) { ok = false; break; } if (ok) return p; } return s.length; };
  function sequencias(r, o) {
    const linhas = []; const nl = o.linhas || 4;
    for (let k = 0; k < nl; k++) {
      const u = pega(r, UNIDADES[o.nivel]); const letras = [...new Set(u)];
      const modo = pega(r, ['forma', 'cor', 'ambos']);
      const fs = emb(r, Object.keys(FORMAS)), cs = emb(r, Object.keys(CORES));
      const fixoF = pega(r, Object.keys(FORMAS)), fixoC = pega(r, Object.keys(CORES));
      const el = {}; letras.forEach((L, i) => el[L] = modo === 'forma' ? [fs[i], fixoC] : modo === 'cor' ? [fixoF, cs[i]] : [fs[i], cs[i]]);
      const mostra = Math.max(u.length * 2 + 1, 7); const seq = Array.from({ length: mostra + 2 }, (_, i) => u[i % u.length]);
      // validação: o trecho visível precisa deixar a regra sem dúvida (período mínimo = tamanho da unidade, pelo menos 2 repetições inteiras)
      if (periodoMin(seq.slice(0, mostra).join('')) !== u.length || mostra < 2 * u.length) return null;
      const resp = seq.slice(mostra);
      const opcoes = emb(r, letras); // todas as figuras da regra (a resposta sempre está entre as opções)
      linhas.push({ seq, mostra, el, resp, opcoes });
    }
    const desenha = (L, el, cls) => forma(el[L][0], el[L][1], cls);
    const linhaHtml = (ln, i, jogo, sol) => `<div class="sq-l" data-l="${i}"><span class="sq-n">${i + 1}</span>${ln.seq.map((L, j) => j < ln.mostra ? desenha(L, ln.el) : (sol ? desenha(L, ln.el, 'fm sol') : `<span class="sq-vaga" data-j="${j - ln.mostra}">${formaVazia()}</span>`)).join('')}
      ${jogo ? `<span class="sq-op">${ln.opcoes.map(L => `<button class="sq-b" data-L="${L}">${desenha(L, ln.el)}</button>`).join('')}</span>` : ''}</div>`;
    return {
      instr: o.nivel === 1 ? 'Observe o padrão e descubra quais figuras vêm depois.' : 'Descubra a regra de cada fila e complete as duas próximas figuras.',
      tela: `<p class="dz-dica-uso">Toque na figura que completa o próximo espaço.</p>${linhas.map((l, i) => linhaHtml(l, i, true)).join('')}<p class="dz-ok" hidden>Todas as sequências completas! 🎉</p>`,
      folha: `<p class="pf-sub">Desenhe ou pinte as duas figuras que continuam cada fila.</p>${linhas.map((l, i) => linhaHtml(l, i, false)).join('')}`,
      gab: linhas.map((l, i) => linhaHtml(l, i, false, true)).join(''),
      dica: 'Fale em voz alta: "vermelho, azul, vermelho, azul…" — a voz ajuda a perceber o que se repete.',
      explica: 'Cada fila repete um "pedaço" (a unidade do padrão), mostrado pelo menos duas vezes inteiras. Pergunte à criança qual pedaço se repete e peça que marque com o dedo onde ele começa de novo.',
      montar(raiz) {
        const prog = linhas.map(() => 0); let feitas = 0;
        raiz.querySelectorAll('.sq-l').forEach(div => { const i = +div.dataset.l, ln = linhas[i];
          div.querySelectorAll('.sq-b').forEach(b => b.addEventListener('click', () => { if (prog[i] >= 2) return; const certo = ln.resp[prog[i]];
            if (b.dataset.L === certo) { const v = div.querySelector(`.sq-vaga[data-j="${prog[i]}"]`); v.innerHTML = desenha(certo, ln.el, 'fm sol'); prog[i]++; if (prog[i] === 2) { div.classList.add('feita'); if (++feitas === linhas.length) raiz.querySelector('.dz-ok').hidden = false; } }
            else { b.classList.add('tente'); setTimeout(() => b.classList.remove('tente'), 700); } })); });
      },
    };
  }

  /* ═════════ 4. DESCUBRA O INTRUSO ═════════  (grupos sem sobreposição → um único intruso por fila) */
  function intruso(r, o) {
    const chaves = Object.keys(GRUPOS); const filas = [];
    for (let k = 0; k < (o.filas || 5); k++) {
      const gA = pega(r, chaves); let gB = pega(r, chaves); while (gB === gA) gB = pega(r, chaves);
      const certos = emb(r, GRUPOS[gA].itens).slice(0, o.itens - 1); const intr = pega(r, GRUPOS[gB].itens);
      const fila = emb(r, [...certos.map(x => [x, false]), [intr, true]]);
      if (fila.filter(x => x[1]).length !== 1) return null;
      filas.push({ fila, gA, gB });
    }
    const filaHtml = (f, i, jogo, sol) => `<div class="in-l" data-l="${i}"><span class="sq-n">${i + 1}</span>${f.fila.map(([x, e]) => `<${jogo ? 'button' : 'span'} class="in-c${sol && e ? ' circ' : ''}" data-e="${e ? 1 : 0}">${ic(x[0], 'in-ic', x[1])}</${jogo ? 'button' : 'span'}>`).join('')}${sol ? `<span class="in-por">não é ${GRUPOS[f.gA].n}</span>` : ''}</div>`;
    return {
      instr: 'Em cada fila, uma figura não combina com as outras. Qual é?',
      tela: `${filas.map((f, i) => filaHtml(f, i, true)).join('')}<p class="dz-ok" hidden>Encontrou todos os intrusos! 🎉</p>`,
      folha: `<p class="pf-sub">Circule a figura que não combina e conte para alguém por quê.</p>${filas.map((f, i) => filaHtml(f, i)).join('')}`,
      gab: filas.map((f, i) => filaHtml(f, i, false, true)).join(''),
      dica: 'Dê um nome para o grupo: "todos são…". Quem não cabe nesse nome é o intruso.',
      explica: 'Em cada fila há figuras de um mesmo grupo (frutas, veículos, animais, roupas ou instrumentos) e uma de outro grupo. O mais importante é a criança explicar o critério que usou.',
      montar(raiz) { let ok = 0; raiz.querySelectorAll('.in-l').forEach(l => l.querySelectorAll('.in-c').forEach(b => b.addEventListener('click', () => { if (l.classList.contains('feita')) return;
        if (b.dataset.e === '1') { b.classList.add('circ'); l.classList.add('feita'); if (++ok === filas.length) raiz.querySelector('.dz-ok').hidden = false; } else { b.classList.add('tente'); setTimeout(() => b.classList.remove('tente'), 700); } }))); },
    };
  }

  /* ═════════ 5. CÓDIGO SECRETO ═════════ */
  const PALAVRAS = { 1: ['BOLA', 'PIPA', 'SOL', 'MAR', 'GATO', 'PATO', 'SAPO', 'BOLO', 'LUA'], 2: ['FÉRIAS', 'PRAIA', 'SORVETE', 'AMIGO', 'BRINCAR', 'TESOURO', 'PARQUE', 'CAMELO'], 3: ['VAMOS BRINCAR', 'O TESOURO ESTÁ AQUI', 'HOJE TEM PIQUENIQUE', 'VIVA AS FÉRIAS', 'VOCÊ É DETETIVE'] };
  const SIMB = ['1F34E', '1F34C', '1F347', '1F353', '1F436', '1F431', '1F438', '1F981', '1F418', '1F422', '2B50', '1F319', '2600', '1F308', '1F33B', '1F344', '1F41F', '1F98B', '1F697', '1F680', '1F3C0', '26BD', '1F3B8', '1F381'];
  function codigo(r, o) {
    const msg = pega(r, PALAVRAS[o.nivel]); const letras = [...new Set(msg.replace(/ /g, '').split(''))];
    const extras = emb(r, 'ABCDEFGHIJLMNOPRSTUVZ'.split('').filter(L => !letras.includes(L))).slice(0, Math.max(0, Math.min(14, letras.length + 4) - letras.length));
    const chave = emb(r, [...letras, ...extras]); const sim = emb(r, SIMB).slice(0, chave.length); const mapa = {}; chave.forEach((L, i) => mapa[L] = sim[i]);
    if (new Set(sim).size !== chave.length) return null; // cada símbolo representa uma só letra → leitura única
    const tabela = `<div class="cd-chave">${chave.map(L => `<span>${ic(mapa[L], 'cd-ic')}<b>${L}</b></span>`).join('')}</div>`;
    const msgHtml = sol => `<div class="cd-msg">${msg.split(' ').map(p => `<span class="cd-p">${p.split('').map(L => `<span class="cd-l">${ic(mapa[L], 'cd-ic')}<i>${sol ? L : ''}</i></span>`).join('')}</span>`).join('')}</div>`;
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
    return {
      instr: 'Use a tabela para descobrir a mensagem secreta. Cada figura vale uma letra.',
      tela: `${tabela}${msgHtml(false)}<div class="cd-resp"><input class="cd-in" placeholder="Escreva a mensagem" autocomplete="off"><button class="bt bt-p cd-ok">Conferir</button></div><p class="dz-ok" hidden>Mensagem decifrada! 🕵️</p><p class="dz-quase" hidden>Quase! Confira letra por letra com a tabela.</p>`,
      folha: `${tabela}<p class="pf-sub">Escreva a letra embaixo de cada figura:</p>${msgHtml(false)}`,
      gab: msgHtml(true),
      dica: `A mensagem começa com a letra ${msg[0]}.`,
      explica: `A mensagem é "${msg}". Cada figura da tabela corresponde a uma única letra. Depois, a criança pode criar o próprio código e mandar uma mensagem para a família.`,
      montar(raiz) { raiz.querySelector('.cd-ok').addEventListener('click', () => { const v = norm(raiz.querySelector('.cd-in').value); const ok = v === norm(msg);
        raiz.querySelector('.dz-ok').hidden = !ok; raiz.querySelector('.dz-quase').hidden = ok; if (ok) raiz.querySelectorAll('.cd-l i').forEach((el, i) => el.textContent = msg.replace(/ /g, '')[i]); }); },
    };
  }

  /* ═════════ 6. PINTURA POR COORDENADAS (pixel art) ═════════ */
  const PAL = { r: ['#E5484D', 'vermelho'], y: ['#F5B800', 'amarelo'], b: ['#3E7BFA', 'azul'], g: ['#2FA36B', 'verde'], m: ['#8A5A3B', 'marrom'], p: ['#F28AB2', 'rosa'], c: ['#F2C38B', 'bege'], o: ['#F27A1A', 'laranja'], k: ['#222', 'preto'] };
  const PIXELS = {
    coracao: ['Coração', ['..........', '.rrr..rrr.', 'rrrrrrrrrr', 'rrrrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....', '..........']],
    casa: ['Casinha', ['....rr....', '...rrrr...', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', '.yyyyyyyy.', '.ybbyymmy.', '.ybbyymmy.', '.yyyyymmy.', 'gggggggggg']],
    sorvete: ['Sorvete', ['...pppp...', '..pppppp..', '.pppppppp.', '.pppppppp.', '..cccccc..', '..cccccc..', '...cccc...', '...cccc...', '....cc....', '....cc....']],
    arvore: ['Árvore com maçãs', ['...gggg...', '..gggggg..', '.gggggggg.', '.gggrgggg.', '.gggggrgg.', '..grgggg..', '....mm....', '....mm....', '....mm....', '..gggggg..']],
    barco: ['Barquinho', ['....r.....', '....rr....', '....rrr...', '....rrrr..', '....m.....', 'mmmmmmmmmm', '.mmmmmmmm.', '..mmmmmm..', 'bbbbbbbbbb', 'bbbbbbbbbb']],
    peixe: ['Peixinho', ['..........', '...ooo....', '..ooooo..o', '.okoooooooo'.slice(0, 10), 'oooooooooo', '.oooooooo.', '..ooooo..o', '...ooo....', '..........', '..........']],
    sol: ['Sol', ['....y.....', '.y..y..y..', '..yyyyy...', '..yyyyy...', 'yyyyyyyyy.', '..yyyyy...', '..yyyyy...', '.y..y..y..', '....y.....', '..........']],
    flor: ['Flor', ['...pp.....', '..pyyp....', '...pp.....', '....g.....', '..g.g.....', '...gg..pp.', '....g.pyyp', '....g..pp.', '....g...g.', 'gggggggggg']],
  };
  const COLS = 'ABCDEFGHIJKL';
  function coordenadas(r, o) {
    const nome = o.desenho || pega(r, Object.keys(PIXELS)); const [titulo, mat] = PIXELS[nome]; const H = mat.length, W = mat[0].length;
    if (mat.some(l => l.length !== W)) return null; // validação do desenho
    const por = {}; mat.forEach((l, y) => l.split('').forEach((ch, x) => { if (ch !== '.') (por[ch] = por[ch] || []).push(COLS[x] + (y + 1)); }));
    const lista = Object.entries(por).map(([ch, cs]) => `<div class="px-li"><span class="px-cor" style="background:${PAL[ch][0]}"></span><b>${PAL[ch][1]}:</b> ${cs.join(', ')}</div>`).join('');
    const grade = (sol, jogo) => `<div class="px ${jogo ? 'px-jogo' : ''}" style="--w:${W}"><span></span>${COLS.slice(0, W).split('').map(c => `<span class="px-h">${c}</span>`).join('')}${mat.map((l, y) => `<span class="px-h">${y + 1}</span>` + l.split('').map((ch, x) => `<span class="px-c" data-x="${x}" data-y="${y}" ${sol && ch !== '.' ? `style="background:${PAL[ch][0]}"` : ''}></span>`).join('')).join('')}</div>`;
    return {
      instr: 'Pinte cada quadradinho da lista com a cor indicada e descubra o desenho escondido. A letra é a coluna e o número é a linha.',
      tela: `<div class="px-tela"><div>${grade(false, true)}<div class="px-pal">${Object.keys(por).map((ch, i) => `<button class="px-b${i ? '' : ' on'}" data-ch="${ch}" style="background:${PAL[ch][0]}" aria-label="${PAL[ch][1]}"></button>`).join('')}<button class="px-b px-borr" data-ch="." aria-label="borracha">⌫</button></div></div><div class="px-lista">${lista}</div></div><p class="dz-ok" hidden>Apareceu: ${titulo.toLowerCase()}! 🎨</p>`,
      folha: `<div class="px-folha">${grade(false)}<div class="px-lista">${lista}</div></div>`,
      gab: `<p><b>${titulo}</b></p>${grade(true)}`,
      dica: 'Encontre a coluna pela letra de cima e desça até o número da linha. Os dedos podem se encontrar no quadradinho!',
      explica: `O desenho escondido é: ${titulo.toLowerCase()}. A atividade trabalha localização em malha (coluna e linha), a mesma ideia dos mapas e da batalha naval.`,
      montar(raiz) { let ch = Object.keys(por)[0]; const pint = {};
        raiz.querySelectorAll('.px-b').forEach(b => b.addEventListener('click', () => { ch = b.dataset.ch; raiz.querySelectorAll('.px-b').forEach(x => x.classList.toggle('on', x === b)); }));
        raiz.querySelectorAll('.px-jogo .px-c').forEach(c => c.addEventListener('click', () => { const k = c.dataset.x + ',' + c.dataset.y; if (ch === '.') { delete pint[k]; c.style.background = ''; } else { pint[k] = ch; c.style.background = PAL[ch][0]; }
          const ok = mat.every((l, y) => l.split('').every((v, x) => (v === '.' ? !pint[x + ',' + y] : pint[x + ',' + y] === v))); raiz.querySelector('.dz-ok').hidden = !ok; })); },
    };
  }

  /* ═════════ 7. SIMETRIA ═════════  (metade esquerda sorteada e conectada ao eixo; resposta = espelho) */
  function simetria(r, o) {
    const H = o.h, M = o.meia; const cel = new Set(); const k = (x, y) => x + ',' + y;
    let x = M - 1, y = int(r, H); cel.add(k(x, y)); const alvo = o.cel;
    let t = 0; while (cel.size < alvo && t++ < 500) { const arr = [...cel]; const [cx, cy] = pega(r, arr).split(',').map(Number); const [dx, dy] = pega(r, [[1, 0], [-1, 0], [0, 1], [0, -1]]); const nx = cx + dx, ny = cy + dy; if (nx >= 0 && nx < M && ny >= 0 && ny < H) cel.add(k(nx, ny)); }
    if (![...cel].some(s => +s.split(',')[0] === M - 1) || cel.size < alvo) return null; // precisa tocar o eixo
    const cor = '#3E7BFA';
    const grade = (sol, jogo) => `<div class="sm ${jogo ? 'sm-jogo' : ''}" style="--w:${M * 2}">${Array.from({ length: H }, (_, y) => Array.from({ length: M * 2 }, (_, x) => { const esq = x < M; const on = esq ? cel.has(k(x, y)) : cel.has(k(M * 2 - 1 - x, y));
      return `<span class="sm-c${x === M - 1 ? ' eixo' : ''}${!esq ? ' dir' : ''}" data-x="${x}" data-y="${y}" ${(esq && on) || (sol && on) ? `style="background:${esq ? cor : '#F27A1A'}"` : ''}></span>`; }).join('')).join('')}</div>`;
    return {
      instr: 'A linha vermelha é um espelho. Pinte o outro lado para o desenho ficar igualzinho, como no reflexo.',
      tela: `${grade(false, true)}<p class="dz-ok" hidden>Espelhou certinho! 🪞</p>`,
      folha: grade(false), gab: grade(true),
      dica: 'Conte quantos quadradinhos cada parte está longe da linha do espelho. Do outro lado, conte a mesma distância.',
      explica: 'A parte pintada do lado direito deve ser o reflexo exato da esquerda, como num espelho apoiado na linha vermelha. Um espelhinho de verdade sobre a linha ajuda a conferir!',
      montar(raiz) { const pint = new Set();
        raiz.querySelectorAll('.sm-jogo .sm-c.dir').forEach(c => c.addEventListener('click', () => { const x = +c.dataset.x, y = +c.dataset.y; const kk = k(x, y); if (pint.has(kk)) { pint.delete(kk); c.style.background = ''; } else { pint.add(kk); c.style.background = '#F27A1A'; }
          let ok = true; for (let yy = 0; yy < H; yy++) for (let xx = M; xx < M * 2; xx++) if (cel.has(k(M * 2 - 1 - xx, yy)) !== pint.has(k(xx, yy))) ok = false; raiz.querySelector('.dz-ok').hidden = !ok; })); },
    };
  }

  /* ═════════ 8. QUEM GANHOU O QUÊ? (dedução lógica) ═════════
     Testa todas as combinações possíveis e só aceita o conjunto de pistas que deixa UMA resposta. */
  const NOMES = ['Ana', 'Léo', 'Bia', 'Davi', 'Lua', 'Caio', 'Nina', 'Theo'];
  const PRESENTES = [['26BD', 'a bola'], ['1F4DA', 'o livro'], ['1F9F8', 'o ursinho'], ['1FA81', 'a pipa'], ['1F6F9', 'o skate'], ['1F3A8', 'as tintas']];
  const perms = n => { const r = []; const a = Array.from({ length: n }, (_, i) => i); (function p(k) { if (k === n) { r.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; p(k + 1); [a[k], a[i]] = [a[i], a[k]]; } })(0); return r; };
  function deducao(r, o) {
    const n = o.n; const nomes = emb(r, NOMES).slice(0, n), pres = emb(r, PRESENTES).slice(0, n); const sol = emb(r, Array.from({ length: n }, (_, i) => i));
    const todas = perms(n);
    const cand = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cand.push(sol[i] === j ? { t: 'sim', i, j } : { t: 'nao', i, j });
    const okCom = (pistas, p) => pistas.every(c => c.t === 'sim' ? p[c.i] === c.j : p[c.i] !== c.j);
    const restam = pistas => todas.filter(p => okCom(pistas, p)).length;
    let pistas = []; const ordem = emb(r, cand.filter(c => c.t === 'nao')).concat(emb(r, cand.filter(c => c.t === 'sim')).slice(0, o.sim));
    for (const c of ordem) { if (restam(pistas) === 1) break; const antes = restam(pistas); if (restam([...pistas, c]) < antes) pistas.push(c); }
    if (restam(pistas) !== 1) return null;
    for (const c of pistas.slice()) { const sem = pistas.filter(x => x !== c); if (restam(sem) === 1) pistas = sem; } // tira pistas desnecessárias
    if (restam(pistas) !== 1) return null;
    pistas = emb(r, pistas);
    const txt = c => `${nomes[c.i]} ${c.t === 'sim' ? 'ganhou' : 'não ganhou'} ${pres[c.j][1]}.`;
    const tabela = sol2 => `<table class="dd-t"><tr><th></th>${pres.map(p => `<th>${ic(p[0], 'dd-ic', p[1])}</th>`).join('')}</tr>${nomes.map((nm, i) => `<tr><th>${nm}</th>${pres.map((p, j) => `<td>${sol2 ? (sol[i] === j ? '✔' : '') : ''}</td>`).join('')}</tr>`).join('')}</table>`;
    return {
      instr: `${n} crianças ganharam presentes diferentes. Use as pistas para descobrir quem ganhou cada um.`,
      tela: `<ol class="dd-p">${pistas.map(c => `<li>${txt(c)}</li>`).join('')}</ol><div class="dd-esc">${nomes.map((nm, i) => `<label><b>${nm}</b><select data-i="${i}"><option value="">ganhou…</option>${pres.map((p, j) => `<option value="${j}">${p[1]}</option>`).join('')}</select></label>`).join('')}</div><button class="bt bt-p dd-ok">Conferir</button><p class="dz-ok" hidden>Dedução perfeita, detetive! 🕵️</p><p class="dz-quase" hidden>Ainda não. Releia as pistas: alguma resposta contradiz uma delas?</p>`,
      folha: `<ol class="dd-p">${pistas.map(c => `<li>${txt(c)}</li>`).join('')}</ol><p class="pf-sub">Marque ✗ quando tiver certeza que não é, e ✔ quando descobrir.</p>${tabela(false)}`,
      gab: tabela(true),
      dica: 'Na tabela, marque um X em tudo o que as pistas dizem que NÃO aconteceu. Quando sobrar só um espaço numa linha, é ali!',
      explica: `Testamos todas as ${todas.length} combinações possíveis: só uma respeita as ${pistas.length} pistas. Resposta: ${nomes.map((nm, i) => `${nm} ganhou ${pres[sol[i]][1]}`).join('; ')}.`,
      montar(raiz) { raiz.querySelector('.dd-ok').addEventListener('click', () => { const v = [...raiz.querySelectorAll('.dd-esc select')].map(s => s.value === '' ? -1 : +s.value); const ok = v.every((x, i) => x === sol[i]);
        raiz.querySelector('.dz-ok').hidden = !ok; raiz.querySelector('.dz-quase').hidden = ok; }); },
    };
  }

  /* ═════════ 9. DO MENOR PARA O MAIOR ═════════ */
  function ordenar(r, o) {
    const filas = [];
    for (let k = 0; k < 3; k++) {
      if (o.tipo === 'tamanho') { const fig = pega(r, [...GRUPOS.animais.itens, ...GRUPOS.frutas.itens]); const tams = emb(r, [34, 50, 66, 82, 98].slice(0, o.qtd)); filas.push({ fig, vals: tams }); }
      else { const base = o.max; const s = new Set(); while (s.size < o.qtd) s.add(1 + int(r, base)); filas.push({ vals: emb(r, [...s]) }); }
    }
    const filaHtml = (f, i, jogo, sol) => { const ord = f.vals.slice().sort((a, b) => a - b);
      return `<div class="or-l" data-l="${i}"><span class="sq-n">${i + 1}</span>${f.vals.map((v, j) => `<${jogo ? 'button' : 'span'} class="or-c" data-j="${j}">${f.fig ? `<img class="or-ic" src="${OM(f.fig[0])}" style="width:${v}px;height:${v}px" alt="">` : `<b class="or-num">${v}</b>`}<span class="or-q">${sol ? ord.indexOf(v) + 1 : ''}</span></${jogo ? 'button' : 'span'}>`).join('')}</div>`; };
    return {
      instr: o.tipo === 'tamanho' ? 'Numere as figuras do MENOR para o MAIOR: 1 para a menor.' : 'Numere do MENOR para o MAIOR: 1 para o menor número.',
      tela: `<p class="dz-dica-uso">Toque na ordem: primeiro o menor.</p>${filas.map((f, i) => filaHtml(f, i, true)).join('')}<p class="dz-ok" hidden>Tudo em ordem! 🎉</p>`,
      folha: `<p class="pf-sub">Escreva o número da ordem no quadradinho.</p>${filas.map((f, i) => filaHtml(f, i)).join('')}`,
      gab: filas.map((f, i) => filaHtml(f, i, false, true)).join(''),
      dica: 'Procure primeiro o menor de todos. Depois, o menor dos que sobraram.',
      explica: 'Cada fila tem valores diferentes entre si, então só existe uma ordem correta. Para os pequenos, comparar tamanhos de figuras; para os maiores, números.',
      montar(raiz) { let feitas = 0; raiz.querySelectorAll('.or-l').forEach(l => { const f = filas[+l.dataset.l]; const ord = f.vals.slice().sort((a, b) => a - b); let pos = 0;
        l.querySelectorAll('.or-c').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('feito')) return; const v = f.vals[+b.dataset.j];
          if (v === ord[pos]) { b.classList.add('feito'); b.querySelector('.or-q').textContent = ++pos; if (pos === ord.length && ++feitas === filas.length) raiz.querySelector('.dz-ok').hidden = false; }
          else { b.classList.add('tente'); setTimeout(() => b.classList.remove('tente'), 700); } })); }); },
    };
  }

  /* ═════════ 10. CAMINHO CORRETO ═════════
     Caminho da esquerda para a direita só por figuras de um grupo. As casas do grupo formam UMA fila (cada uma toca no máximo 2 outras) → caminho único. */
  const TEMAS_CAM = [['1F995', 'Ajude o dinossauro a atravessar a floresta passando só por figuras de'], ['1F407', 'Ajude o coelho a atravessar o campo passando só por figuras de'], ['1F9D1-200D-1F680', 'Ajude o astronauta a cruzar a estação passando só por figuras de']];
  function caminho(r, o) {
    const W = o.w, H = o.h; const k = (x, y) => y * W + x;
    let y = int(r, H); const cam = [k(0, y)]; let x = 0;
    while (x < W - 1) { const mov = pega(r, ['d', 'd', 'v']); if (mov === 'v' && x > 0 && x < W - 1) { const dy = pega(r, [-1, 1]); const ny = y + dy; if (ny >= 0 && ny < H && !cam.includes(k(x, ny))) { y = ny; cam.push(k(x, y)); continue; } } x++; cam.push(k(x, y)); }
    const on = new Set(cam);
    // validação: cada casa do caminho toca só a anterior e a seguinte; só uma casa na 1ª e na última coluna
    for (let i = 0; i < cam.length; i++) { const c = cam[i], cx = c % W, cy = (c / W) | 0; const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy]).filter(([a, b]) => a >= 0 && a < W && b >= 0 && b < H && on.has(k(a, b))).length; if (v > (i === 0 || i === cam.length - 1 ? 1 : 2)) return null; }
    if (cam.filter(c => c % W === 0).length !== 1 || cam.filter(c => c % W === W - 1).length !== 1) return null;
    const ks = Object.keys(GRUPOS); const gA = pega(r, ks); const outros = ks.filter(g => g !== gA);
    const cel = Array.from({ length: W * H }, (_, i) => on.has(i) ? pega(r, GRUPOS[gA].itens) : pega(r, GRUPOS[pega(r, outros)].itens));
    const tema = pega(r, TEMAS_CAM); const ini = cam[0];
    const grade = (sol, jogo) => `<div class="cm-w"><div class="cm-ent">${ic(tema[0], 'cm-eu')}</div><div class="cm ${jogo ? 'cm-jogo' : ''}" style="--w:${W}">${cel.map((it, i) => `<${jogo ? 'button' : 'span'} class="cm-c${sol && on.has(i) ? ' circ' : ''}" data-i="${i}">${ic(it[0], 'cm-ic', it[1])}</${jogo ? 'button' : 'span'}>`).join('')}</div><div class="cm-ent">${ic('1F3C1', 'cm-eu')}</div></div>`;
    return {
      instr: `${tema[1]} ${GRUPOS[gA].n}. Pode andar para os lados, para cima e para baixo, nunca na diagonal.`,
      tela: `<p class="dz-dica-uso">Toque nas figuras do caminho, começando pela primeira coluna.</p>${grade(false, true)}<p class="dz-ok" hidden>Chegou do outro lado! 🎉</p>`,
      folha: `<p class="pf-sub">Pinte ou circule as casas do caminho.</p>${grade(false)}`, gab: grade(true),
      dica: `Na primeira coluna, só uma figura é do grupo de ${GRUPOS[gA].n}. O caminho começa ali.`,
      explica: `Só existe um caminho que passa apenas por ${GRUPOS[gA].n}: o computador conferiu que as casas certas formam uma única fila, sem atalhos. O caminho começa na 1ª coluna, linha ${((ini / W) | 0) + 1} (contando de cima).`,
      montar(raiz) { let pos = -1; raiz.querySelectorAll('.cm-jogo .cm-c').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; const esperado = cam[pos + 1];
        if (i === esperado) { b.classList.add('circ'); pos++; if (pos === cam.length - 1) raiz.querySelector('.dz-ok').hidden = false; } else if (!b.classList.contains('circ')) { b.classList.add('tente'); setTimeout(() => b.classList.remove('tente'), 700); } })); },
    };
  }

  /* ═════════ 11. FORMAS E SOMBRAS ═════════ */
  function sombras(r, o) {
    const semBichos = Object.entries(GRUPOS).filter(([k]) => k !== 'animais').flatMap(([, g]) => g.itens); const its = emb(r, [...emb(r, semBichos).slice(0, o.qtd - 1), pega(r, GRUPOS.animais.itens)]); /* rostos de bichos têm contornos parecidos: só um por desafio */ const somb = emb(r, its.map((_, i) => i));
    if (new Set(its.map(x => x[0])).size !== its.length) return null;
    const letra = i => 'ABCDEF'[i];
    const html = (jogo, sol) => `<div class="sb"><div class="sb-col">${its.map((it, i) => `<${jogo ? 'button' : 'div'} class="sb-c sb-a" data-i="${i}"><span class="sb-n">${i + 1}</span>${ic(it[0], 'sb-ic', it[1])}</${jogo ? 'button' : 'div'}>`).join('')}</div>
      <div class="sb-col">${somb.map((i, j) => `<${jogo ? 'button' : 'div'} class="sb-c sb-s" data-i="${i}">${ic(its[i][0], 'sb-ic sombra')}<span class="sb-n">${sol ? i + 1 : letra(j)}</span></${jogo ? 'button' : 'div'}>`).join('')}</div></div>`;
    return {
      instr: 'Ligue cada figura à sua sombra.',
      tela: `<p class="dz-dica-uso">Toque numa figura e depois na sombra dela.</p>${html(true)}<p class="dz-ok" hidden>Todas as sombras encontradas! 🎉</p>`,
      folha: `<p class="pf-sub">Ligue com uma linha (ou escreva o número da figura ao lado da sombra).</p>${html(false)}`,
      gab: html(false, true),
      dica: 'Repare no contorno: orelhas, rabos, rodas e pontas ajudam a reconhecer a sombra.',
      explica: 'Cada sombra é exatamente o contorno de uma das figuras. O número ao lado de cada sombra, no gabarito, indica a figura correspondente.',
      montar(raiz) { let sel = null, ok = 0; raiz.querySelectorAll('.sb-a').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('feito')) return; sel = b; raiz.querySelectorAll('.sb-a').forEach(x => x.classList.toggle('sel', x === b)); }));
        raiz.querySelectorAll('.sb-s').forEach(b => b.addEventListener('click', () => { if (!sel || b.classList.contains('feito')) return;
          if (b.dataset.i === sel.dataset.i) { b.classList.add('feito'); sel.classList.add('feito'); sel.classList.remove('sel'); b.querySelector('.sombra').classList.remove('sombra'); sel = null; if (++ok === its.length) raiz.querySelector('.dz-ok').hidden = false; }
          else { b.classList.add('tente'); setTimeout(() => b.classList.remove('tente'), 700); } })); },
    };
  }

  F.GERADORES = { labirinto, sudoku, sequencias, intruso, codigo, coordenadas, simetria, deducao, ordenar, caminho, sombras };

  /* gera com validação: tenta várias sementes até o desafio passar em todas as checagens */
  F.gerarDesafio = function (d, seed) {
    for (let t = 0; t < 50; t++) { const s = (seed + t * 7919) >>> 0; const res = F.GERADORES[d.gen](rngDe(s), d.o); if (res) { res.seed = s; return res; } }
    throw new Error('Não consegui gerar um desafio válido para ' + d.id);
  };

  /* ───────── CATÁLOGO (32 desafios) ─────────
     dif: 1 fácil, 2 médio, 3 desafiador. Todos: mat imprimir ou tela. */
  const base = { mat: ['imp', 'tela', 'papel'], part: ['so', 'adulto'] };
  const D = (id, gen, t, r, idade, tempo, dif, tipo, o) => Object.assign({ id, gen, t, r, idade, tempo, dif, tipo, o, amb: 'racioc' }, base);
  F.desafios = [
    D('lab-astro-1', 'labirinto', 'Rumo à nave', 'Labirinto pequeno para começar.', ['3-5', '6-7'], 10, 1, ['racioc', 'conc'], { w: 6, h: 6, tema: 'astronauta' }),
    D('lab-dino-2', 'labirinto', 'O ovo perdido', 'Labirinto médio com o dinossauro.', ['6-7', '8-9'], 10, 2, ['racioc', 'conc'], { w: 10, h: 10, tema: 'dino' }),
    D('lab-abelha-1', 'labirinto', 'A abelha e a flor', 'Labirinto pequeno com a abelha.', ['3-5', '6-7'], 10, 1, ['racioc', 'conc'], { w: 7, h: 7, tema: 'abelha' }),
    D('lab-cao-2', 'labirinto', 'Cadê o osso?', 'Labirinto médio com o cachorro.', ['6-7', '8-9'], 15, 2, ['racioc', 'conc'], { w: 11, h: 11, tema: 'cachorro' }),
    D('lab-barco-3', 'labirinto', 'Navegando até a ilha', 'Labirinto grande e desafiador.', ['8-9', '10-12'], 15, 3, ['racioc', 'conc'], { w: 16, h: 18, tema: 'barco' }),
    D('lab-rato-3', 'labirinto', 'O queijo do ratinho', 'Labirinto grande.', ['10-12'], 15, 3, ['racioc', 'conc'], { w: 18, h: 20, tema: 'rato' }),
    D('sd-fig-1', 'sudoku', 'Sudoku das frutas', 'Sudoku 4×4 com figuras: ótimo para começar.', ['6-7', '8-9'], 10, 1, ['racioc', 'conc'], { n: 4, dadas: 9, figuras: true }),
    D('sd-fig-2', 'sudoku', 'Sudoku das figuras: nível 2', 'Sudoku 4×4 com menos pistas.', ['6-7', '8-9'], 15, 2, ['racioc', 'conc'], { n: 4, dadas: 6, figuras: true }),
    D('sd-num-1', 'sudoku', 'Sudoku 4×4', 'Números de 1 a 4.', ['8-9', '10-12'], 10, 1, ['racioc', 'conc'], { n: 4, dadas: 6 }),
    D('sd-num-2', 'sudoku', 'Sudoku 6×6', 'Números de 1 a 6, para quem já pegou o jeito.', ['8-9', '10-12'], 30, 2, ['racioc', 'conc'], { n: 6, dadas: 16 }),
    D('sd-num-3', 'sudoku', 'Sudoku 6×6 desafiador', 'Menos pistas, mais pensamento.', ['10-12'], 30, 3, ['racioc', 'conc'], { n: 6, dadas: 12 }),
    D('sq-1', 'sequencias', 'A festa das bandeirinhas', 'Observe o padrão e descubra como continua.', ['3-5', '6-7'], 10, 1, ['racioc'], { nivel: 1, linhas: 4 }),
    D('sq-2', 'sequencias', 'Qual é a regra?', 'Padrões de 3 ou 4 elementos.', ['6-7', '8-9'], 10, 2, ['racioc'], { nivel: 2, linhas: 5 }),
    D('sq-3', 'sequencias', 'Padrões de mestre', 'Padrões longos e enganosos.', ['8-9', '10-12'], 15, 3, ['racioc', 'conc'], { nivel: 3, linhas: 6 }),
    D('in-1', 'intruso', 'Quem não combina?', 'Filas de 4 figuras com um intruso.', ['3-5', '6-7'], 10, 1, ['racioc'], { itens: 4, filas: 5 }),
    D('in-2', 'intruso', 'Caça ao intruso', 'Filas de 6 figuras com um intruso.', ['6-7', '8-9'], 10, 2, ['racioc', 'conc'], { itens: 6, filas: 6 }),
    D('cd-1', 'codigo', 'Mensagem secreta curta', 'Decifre uma palavra com a tabela de figuras.', ['6-7', '8-9'], 10, 1, ['racioc', 'leit', 'invest'], { nivel: 1 }),
    D('cd-2', 'codigo', 'O código do tesouro', 'Uma palavra maior para decifrar.', ['8-9', '10-12'], 15, 2, ['racioc', 'leit', 'invest'], { nivel: 2 }),
    D('cd-3', 'codigo', 'Frase secreta', 'Uma frase inteira em código.', ['10-12', 'fam'], 15, 3, ['racioc', 'leit', 'invest'], { nivel: 3 }),
    D('px-1', 'coordenadas', 'Desenho escondido', 'Pinte pelas coordenadas e descubra o desenho.', ['6-7', '8-9', '10-12'], 30, 2, ['racioc', 'conc', 'criat'], {}),
    D('px-coracao', 'coordenadas', 'Pixel art: coração', 'Pintura por coordenadas.', ['6-7', '8-9'], 15, 1, ['racioc', 'conc', 'criat'], { desenho: 'coracao' }),
    D('px-casa', 'coordenadas', 'Pixel art: casinha', 'Pintura por coordenadas com 5 cores.', ['8-9', '10-12'], 30, 2, ['racioc', 'conc', 'criat'], { desenho: 'casa' }),
    D('sm-1', 'simetria', 'Espelho mágico', 'Complete a outra metade do desenho.', ['6-7', '8-9'], 10, 1, ['racioc', 'conc'], { h: 6, meia: 4, cel: 7 }),
    D('sm-2', 'simetria', 'Espelho mágico: nível 2', 'Malha maior, desenho maior.', ['8-9', '10-12'], 15, 2, ['racioc', 'conc'], { h: 9, meia: 6, cel: 16 }),
    D('sm-3', 'simetria', 'Simetria de mestre', 'Malha quadriculada grande.', ['10-12'], 15, 3, ['racioc', 'conc'], { h: 12, meia: 8, cel: 28 }),
    D('dd-1', 'deducao', 'De quem é o presente?', '3 crianças, 3 presentes e algumas pistas.', ['8-9', '10-12'], 15, 2, ['racioc', 'invest', 'leit'], { n: 3, sim: 0 }),
    D('dd-2', 'deducao', 'O mistério dos 4 presentes', 'Dedução lógica com tabela.', ['10-12', 'fam'], 30, 3, ['racioc', 'invest', 'leit'], { n: 4, sim: 1 }),
    D('or-1', 'ordenar', 'Do menor para o maior', 'Compare o tamanho das figuras.', ['3-5', '6-7'], 10, 1, ['racioc'], { tipo: 'tamanho', qtd: 4 }),
    D('or-2', 'ordenar', 'Fila dos números', 'Coloque os números em ordem.', ['6-7', '8-9'], 10, 2, ['racioc'], { tipo: 'num', qtd: 5, max: 50 }),
    D('or-3', 'ordenar', 'Números grandes em ordem', 'Até 1000.', ['8-9', '10-12'], 10, 3, ['racioc'], { tipo: 'num', qtd: 5, max: 999 }),
    D('cm-1', 'caminho', 'Atravessando a floresta', 'Ache o único caminho pelas figuras certas.', ['6-7', '8-9'], 10, 2, ['racioc', 'conc'], { w: 6, h: 5 }),
    D('cm-2', 'caminho', 'O grande caminho', 'Malha maior, mais figuras.', ['8-9', '10-12'], 15, 3, ['racioc', 'conc'], { w: 8, h: 6 }),
    D('sb-1', 'sombras', 'Cadê minha sombra?', 'Ligue cada figura à sua sombra.', ['3-5', '6-7'], 10, 1, ['racioc', 'conc'], { qtd: 4 }),
    D('sb-2', 'sombras', 'Sombras misturadas', '6 figuras e 6 sombras.', ['6-7', '8-9'], 10, 2, ['racioc', 'conc'], { qtd: 6 }),
  ];
})();
