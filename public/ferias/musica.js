/* Central de Férias — músicas animadas ORIGINAIS, compostas e tocadas pelo próprio navegador (Web Audio).
   Nenhum arquivo de áudio, nenhuma música de terceiros: bateria, baixo, acordes e melodia são sintetizados na hora.
   A melodia é criada a partir de uma "semente", então cada partida tem um tema próprio que se repete (fica na cabeça),
   no formato A A B A. Sem custo e sem direito autoral de terceiros. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const M = (r) => [r, r + 4, r + 7], m = (r) => [r, r + 3, r + 7];

  // Padrões de 16 passos por compasso. x = toca, X = toca forte.
  const ESTILOS = {
    festa: { n: 'Festa', ico: '🎉', bpm: 122, prog: [M(60), M(67), m(69), M(65)], kick: 'x...x...x...x...', snare: '....x.......x...', clap: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..xx..xx..xx..x', ritmo: 'x.x.x..x..x.x...', lead: 'square', pad: 'sawtooth' },
    eletronica: { n: 'Eletrônica', ico: '⚡', bpm: 128, prog: [m(57), M(65), M(60), M(67)], kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', open: '..x...x...x...x.', bass: '.x.x.x.x.x.x.x.x', ritmo: 'x..x..x...x.x...', lead: 'sawtooth', pad: 'sawtooth', arp: true },
    batucada: { n: 'Batucada', ico: '🥁', bpm: 102, prog: [M(62), M(67), M(69), M(62)], surdo: '....X.......X...', surdo2: 'x.......x.......', caixa: 'xxXxxxXxxxXxxxXx', tamb: 'x.xx.x.x.xx.x.x.', agogo: 'x..x..x...x.x...', cav: '..x..x.x..x..x.x', bass: 'x......xx.......', ritmo: 'x..x.x..x.x.x...', lead: 'triangle' },
    aventura: { n: 'Aventura', ico: '🗺️', bpm: 112, prog: [m(62), M(58), M(65), M(60)], kick: 'x.....x.x.......', snare: '....x.......x...', tom: '..x..x.....x..x.', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.xx.xx.x.xx.xx.', ritmo: 'x...x.x.x...x.x.', lead: 'sawtooth', pad: 'sawtooth', brass: true },
    calma: { n: 'Calminha', ico: '🌙', bpm: 72, calmo: true, prog: [M(60), m(57), M(65), M(67)], bass: 'x.......x.......', ritmo: 'x.......x...x...', lead: 'sine', pad: 'triangle', arp: true },
    fliperama: { n: 'Fliperama', ico: '👾', bpm: 140, prog: [M(60), m(57), M(65), M(67)], kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.x.x.x.x.x.x.x.', ritmo: 'x.xx.x.xx.x.x.x.', lead: 'square', arp: true, chip: true },
  };

  let atualId = null, ctx = null, master = null, saida = null, ruido = null, timer = null, est = null, passo = 0, proxT = 0, bpm = 120, vol = .45, rng = null, motivos = null, ligado = false;
  const rngDe = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function preparar() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = .003; comp.release.value = .2; comp.connect(ctx.destination);
        const reforco = ctx.createGain(); reforco.gain.value = 2.6; reforco.connect(comp);
        saida = ctx.createGain(); saida.gain.value = vol; saida.connect(reforco);
        master = ctx.createGain(); master.gain.value = 1; master.connect(saida);
        ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== 'running') ctx.resume();
    } catch (e) { ctx = null; }
    return ctx;
  }

  /* ── instrumentos ── */
  function env(t, a, dec, pico) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(master); return g; }
  function osc(t, tipo, f, dur, pico, filtro) {
    const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); const g = env(t, .008, dur, pico);
    if (filtro) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = filtro; o.connect(lp); lp.connect(g); } else o.connect(g);
    o.start(t); o.stop(t + dur + .05); return o;
  }
  function barulho(t, tipo, f, q, dur, pico) { const s = ctx.createBufferSource(); s.buffer = ruido; const fl = ctx.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 1; s.connect(fl); fl.connect(env(t, .002, dur, pico)); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  const kick = (t, p) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); o.connect(env(t, .003, .28, p || .9)); o.start(t); o.stop(t + .35); };
  const snare = (t, p) => { barulho(t, 'highpass', 1200, .7, .14, p || .35); osc(t, 'triangle', 190, .08, .2); };
  const clap = t => { [0, .012, .024].forEach(d => barulho(t + d, 'bandpass', 1500, 1.2, .07, .25)); };
  const hat = (t, aberto) => barulho(t, 'highpass', 7500, .8, aberto ? .18 : .035, aberto ? .09 : .1);
  const surdo = (t, forte) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(forte ? 95 : 120, t); o.frequency.exponentialRampToValueAtTime(forte ? 62 : 80, t + .2); o.connect(env(t, .004, forte ? .5 : .2, forte ? .85 : .45)); o.start(t); o.stop(t + .6); };
  const tamb = t => { barulho(t, 'bandpass', 4200, 4, .05, .22); osc(t, 'sine', 920, .04, .06); };
  const agogo = (t, alto) => { const f = alto ? 1180 : 880; osc(t, 'sine', f, .16, .1); osc(t, 'sine', f * 2.7, .06, .03); };
  const tom = (t, f) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .1); o.connect(env(t, .004, .3, .45)); o.start(t); o.stop(t + .4); };
  const prato = t => barulho(t, 'highpass', 5000, .5, 1.1, .08);

  /* ── melodia: motivo de 2 compassos em "degraus" do acorde, para seguir a harmonia ── */
  function criaMotivo(ritmo) {
    const out = new Array(32).fill(null); let deg = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < 32; i++) {
      const r = ritmo[i % 16]; let toca = r === 'x'; if (rng() < .15) toca = !toca; if (i % 16 === 0) toca = true;
      if (!toca) continue;
      const passoD = [-2, -1, -1, 0, 1, 1, 2][Math.floor(rng() * 7)]; deg = Math.max(0, Math.min(6, deg + passoD));
      if (deg <= 0 || deg >= 6) deg = deg <= 0 ? 1 : 5;
      out[i] = deg;
    }
    out[31] = null; out[30] = null; out[28] = 0; // termina "em casa"
    return out;
  }
  const escada = acorde => { const b = acorde.map(n => n + 12); return [b[0], b[1], b[2], b[0] + 12, b[1] + 12, b[2] + 12, b[0] + 24]; };

  function tocaPasso(t, s) {
    const E = est, i = s % 16, comp = Math.floor(s / 16), sd = 60 / bpm / 4;
    const ac = E.prog[comp % E.prog.length]; const secao = Math.floor(comp / 4) % 4; const intro = comp < 2;
    const tem = (p, k) => p && p[i] !== '.' ? (p[i] === 'X' ? 2 : 1) : 0;
    const virada = comp % 4 === 3 && i >= 12;
    if (i === 0 && comp % 8 === 0 && comp > 0 && !E.calmo) prato(t);
    // percussão
    if (E.kick && tem(E.kick)) kick(t);
    if (!intro) {
      if (E.snare && tem(E.snare) && !virada) snare(t);
      if (virada && !E.surdo && !E.calmo) snare(t, .22 + (i - 12) * .05);
      if (E.clap && tem(E.clap)) clap(t);
      if (E.tom && tem(E.tom)) tom(t, [110, 147, 165][i % 3]);
    }
    if (E.hat && tem(E.hat)) hat(t, false); if (E.open && tem(E.open)) hat(t, true);
    if (E.surdo) { const s1 = tem(E.surdo); if (s1) surdo(t, true); else if (tem(E.surdo2)) surdo(t, false); const c = tem(E.caixa); if (c && !intro) barulho(t, 'highpass', 2500, .9, .05, c === 2 ? .16 : .06); if (tem(E.tamb) && !intro) tamb(t); if (tem(E.agogo) && !intro) agogo(t, i % 8 < 4); }
    if (intro && i === 0 && comp === 0 && !E.calmo) prato(t);
    // baixo
    if (tem(E.bass)) { const r = ac[0] - 24 + (E.chip && i % 4 === 2 ? 12 : 0); osc(t, E.chip ? 'square' : 'sawtooth', mf(r), sd * 1.6, E.chip ? .12 : .2, E.chip ? 2000 : 700); }
    // acordes
    if (E.pad && i === 0 && !intro) ac.forEach(n => osc(t, E.pad, mf(n), sd * 15, E.brass ? .05 : .035, E.brass ? 1800 : 1300));
    if (E.cav && tem(E.cav) && !intro) ac.forEach(n => osc(t, 'triangle', mf(n + 12), sd * .9, .06));
    if (E.arp && !intro) { const esc = escada(ac); if (E.calmo) { if (s % 2 === 0) osc(t, 'sine', mf(esc[[0, 1, 2, 3, 2, 1][(s / 2) % 6]]), sd * 3, .05); } else osc(t, 'square', mf(esc[[0, 1, 2, 3, 2, 1][s % 6]]), sd * .8, .035, 3000); }
    // melodia (A A B A), começa no 3º compasso
    if (!intro) {
      const mot = motivos[secao === 2 ? 1 : 0]; const k = (comp % 2) * 16 + i; const deg = mot[k];
      if (deg !== null) { let dur = 1; while (dur < 4 && k + dur < 32 && mot[k + dur] === null) dur++; osc(t, E.lead, mf(escada(ac)[deg]), sd * dur * .9, E.lead === 'triangle' ? .16 : .085, E.lead === 'triangle' ? null : 2600); }
    }
  }

  function agenda() {
    if (!ligado) return; const sd = 60 / bpm / 4;
    while (proxT < ctx.currentTime + .15) { tocaPasso(proxT, passo); passo++; proxT += sd; }
  }

  /* ── MÚSICAS DA DOCERIA (arquivos da Priscila) ──
     Batida medida na música inteira (desvio < 25 ms) e conferida pelo bumbo (graves). t0 = 1ª batida; loopFim = fim do último bloco de 16 batidas antes do final que some.
     A volta (loop) vai de t0 a loopFim: como o trecho tem um número inteiro de batidas, a grade de batidas continua certinha. */
  const MUSICAS = {
    'jump-new': { n: 'Jump', ico: '🦘', arq: 'jump-new.mp3', bpm: 126, t0: .458, loopFim: 129.982, dur: 136.08 },
    'fase-do-bem': { n: 'Fase do Bem', ico: '🌈', arq: 'fase-do-bem.mp3', bpm: 160, t0: .086, loopFim: 126.086, dur: 129.93 },
    'baleia': { n: 'Baleia', ico: '🐳', arq: 'baleia.mp3', bpm: 160, t0: .134, loopFim: 36.134, dur: 41.44 },
    'play-all-day': { n: 'Play All Day', ico: '🚂', arq: 'play-all-day.mp3', bpm: 134, t0: .206, loopFim: 136.325, dur: 139.48, exclusiva: true },
    'floor-is-lava': { n: 'The Floor Is Lava', ico: '🌋', arq: 'floor-is-lava.mp3', bpm: 146, t0: .5955, loopFim: 158.404, dur: 164.88, exclusiva: true },
    'dance-superstar': { n: 'Dance Like a Superstar', ico: '🕺', arq: 'dance-superstar.mp3', bpm: 136.8, t0: .0014, loopFim: 182.4576, dur: 187.2, exclusiva: true },
    'jump': { n: 'Jump (curtinha)', ico: '⭐', arq: 'jump.mp3', bpm: 128, t0: .476, loopFim: 45.476, dur: 48.73, soCores: true },
  };
  const BASE = '/assets/ferias/musica/';
  const cache = new Map(); // guarda no máximo 2 músicas decodificadas (economiza memória)
  let saidaArq = null, fonte = null, inicio = 0, grade = null, pausada = false, vigia = null;
  let elem = null, elemUlt = 0; const wavCache = new Map(); // modo "acelerando": a música toca num <audio> que muda a velocidade sem mudar o tom
  // duração (em segundos) de tocar a música n vezes: (n-1) voltas + a música inteira
  const duracao = (id, n) => { const M = MUSICAS[id]; return M ? (n - 1) * (M.loopFim - M.t0) + M.dur : 0; };
  function carregar(id) {
    const M = MUSICAS[id]; if (!M || !preparar()) return Promise.reject(new Error('sem música'));
    if (cache.has(id)) { const v = cache.get(id); cache.delete(id); cache.set(id, v); return v; }
    const p = fetch(BASE + M.arq).then(r => { if (!r.ok) throw new Error('não baixou'); return r.arrayBuffer(); }).then(b => new Promise((ok, erro) => ctx.decodeAudioData(b, ok, erro)));
    cache.set(id, p); p.catch(() => cache.delete(id)); while (cache.size > 2) cache.delete(cache.keys().next().value); return p;
  }
  function volArq() { return Math.min(1, vol / .45 * .8); }
  function pararTudo(fade) {
    clearInterval(vigia); ligado = false; atualId = null; grade = null; clearInterval(timer); timer = null;
    if (pausada && ctx) { pausada = false; ctx.resume(); }
    const f = fade == null ? .25 : fade;
    if (master && ctx) { const g = master; try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + f + .01); } catch (e) {} setTimeout(() => { try { g.disconnect(); } catch (e) {} }, (f + .5) * 1000); }
    if (fonte) { const s = fonte; fonte = null; try { s.stop(ctx.currentTime + f + .05); } catch (e) {} }
    if (elem) { const a = elem; elem = null; setTimeout(() => { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }, (f + .1) * 1000); }
  }
  function tocar(id, mult, semente, desde, vezes) {
    if (MUSICAS[id]) return tocarArquivo(id, desde, vezes);
    if (!ESTILOS[id] || !preparar()) return false;
    pararTudo(0); est = ESTILOS[id]; atualId = id; bpm = est.bpm * (mult || 1);
    rng = rngDe(semente == null ? (Math.random() * 1e9) >>> 0 : semente); motivos = [criaMotivo(est.ritmo), criaMotivo(est.ritmo)];
    master = ctx.createGain(); master.gain.value = 1; master.connect(saida);
    passo = 0; proxT = ctx.currentTime + .06; inicio = proxT; grade = { p: 60 / bpm, b0: 0, fim: Infinity };
    ligado = true; agenda(); timer = setInterval(agenda, 25); return Promise.resolve(true);
  }
  // desde = começar de um ponto da música (para a prévia); o relógio continua sendo "posição na música"
  async function tocarArquivo(id, desde, vezes) {
    const M = MUSICAS[id]; const buf = await carregar(id);
    pararTudo(0); preparar();
    if (!saidaArq) { saidaArq = ctx.createGain(); saidaArq.connect(ctx.destination); }
    saidaArq.gain.value = volArq();
    master = ctx.createGain(); master.gain.value = 1; master.connect(saidaArq);
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = M.t0; s.loopEnd = Math.min(M.loopFim, buf.duration); s.connect(master);
    const off = desde || 0; const quando = ctx.currentTime + .08; s.start(quando, off); fonte = s;
    inicio = quando - off; atualId = id; ligado = true; const L = s.loopEnd - M.t0;
    // fimJogo = fim do último bloco de 16 batidas da última vez (o final da música toca depois, por cima da tela final)
    grade = { p: 60 / M.bpm, b0: M.t0, fim: s.loopEnd, vezes: vezes || 0, fimJogo: vezes ? s.loopEnd + (vezes - 1) * L : Infinity, fimMusica: vezes ? duracao(id, vezes) : Infinity };
    clearInterval(vigia); if (vezes) { const ultimaVolta = s.loopEnd + (vezes - 2) * L; vigia = setInterval(() => { if (fonte !== s) return clearInterval(vigia); const r = relogio(); if (vezes === 1 || (r != null && r > ultimaVolta + .5)) { s.loop = false; clearInterval(vigia); } }, 100); }
    s.onended = () => { if (fonte === s) { ligado = false; fonte = null; } };
    return true;
  }
  /* ── tocar acelerando (Pula nas cores) ──
     Monta a música "n vezes" emendada numa faixa só (as voltas caem certinho na batida) e toca num <audio>
     com preservesPitch: dá para acelerar sem a voz ficar fina. O relógio continua sendo "posição na música". */
  function faixaWav(id, buf, vezes) {
    const chave = id + ':' + vezes; if (wavCache.has(chave)) return wavCache.get(chave);
    const M = MUSICAS[id], sr = buf.sampleRate, nc = Math.min(2, buf.numberOfChannels);
    const a = Math.round(M.t0 * sr), b = Math.round(Math.min(M.loopFim, buf.duration) * sr), e = buf.length;
    const seg = [[0, b]]; for (let i = 0; i < vezes - 2; i++) seg.push([a, b]); if (vezes > 1) seg.push([a, e]); else seg[0] = [0, e];
    const n = seg.reduce((t, [x, y]) => t + y - x, 0), ab = new ArrayBuffer(44 + n * nc * 2), v = new DataView(ab);
    const str = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n * nc * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * nc * 2, true);
    const ch = [0, 1].slice(0, nc).map(c => buf.getChannelData(c)); let o = 44;
    for (const [x, y] of seg) for (let i = x; i < y; i++) for (let c = 0; c < nc; c++) { const q = Math.max(-1, Math.min(1, ch[c][i])); v.setInt16(o, q < 0 ? q * 32768 : q * 32767, true); o += 2; }
    const url = URL.createObjectURL(new Blob([ab], { type: 'audio/wav' })); wavCache.forEach(u => URL.revokeObjectURL(u)); wavCache.clear(); wavCache.set(chave, url); return url;
  }
  async function tocarAcelerando(id, vezes, vel) {
    const M = MUSICAS[id]; const buf = await carregar(id); const url = faixaWav(id, buf, vezes);
    pararTudo(0); preparar();
    if (!saidaArq) { saidaArq = ctx.createGain(); saidaArq.connect(ctx.destination); }
    saidaArq.gain.value = volArq(); master = ctx.createGain(); master.gain.value = 1; master.connect(saidaArq);
    const a = new Audio(); a.src = url; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true; a.playbackRate = vel || 1;
    ctx.createMediaElementSource(a).connect(master); if (ctx.state !== 'running') await ctx.resume();
    await a.play(); elem = a; elemUlt = 0; atualId = id; ligado = true; pausada = false;
    const L = Math.min(M.loopFim, buf.duration) - M.t0;
    grade = { p: 60 / M.bpm, b0: M.t0, fim: Infinity, vezes, fimJogo: M.loopFim + (vezes - 1) * L, fimMusica: duracao(id, vezes) };
    a.onended = () => { if (elem === a) { ligado = false; elem = null; } };
    return true;
  }
  function velocidade(r) { if (elem) elem.playbackRate = r; }
  function parar(fade) { pararTudo(fade); }
  // relógio da música em segundos (contínuo, mesmo depois de dar a volta), descontando o atraso da saída de som
  function relogio() { if (!ligado || !ctx) return null; const lat = (ctx.outputLatency || 0) + (ctx.baseLatency || 0);
    if (elem) { const r = elem.currentTime - lat * elem.playbackRate; if (!elem.paused) elemUlt = Math.max(elemUlt, r); return elem.paused ? r : elemUlt; } // nunca anda para trás
    return ctx.currentTime - inicio - lat; }
  // próxima batida (no relógio) >= t, contando de m em m batidas a partir da 1ª
  function proxBatida(t, m) { if (!grade) return t; const q = grade.p * (m || 1); return grade.b0 + Math.ceil((t - grade.b0 - 1e-6) / q) * q; }
  // pausa de verdade (o relógio congela junto) — usada no "Pausar" e na estátua
  function pausar(v) {
    if (!ctx || !ligado) return;
    if (elem) { if (v && !pausada) { pausada = true; elem.pause(); } else if (!v && pausada) { pausada = false; elem.play().catch(() => {}); } return; }
    if (v && !pausada) { pausada = true; const g = master && master.gain; try { g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(g.value, ctx.currentTime); g.linearRampToValueAtTime(0, ctx.currentTime + .04); } catch (e) {} setTimeout(() => { if (pausada) ctx.suspend(); }, 60); }
    else if (!v && pausada) { pausada = false; ctx.resume().then(() => { const g = master && master.gain; try { g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(0, ctx.currentTime); g.linearRampToValueAtTime(1, ctx.currentTime + .03); } catch (e) {} }); }
  }
  function abaixa(seg) { if (!ligado || !master) return; const g = master.gain, t = ctx.currentTime; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.35, t + .08); g.setValueAtTime(.35, t + seg); g.linearRampToValueAtTime(1, t + seg + .4); } catch (e) {} }
  function volume(v) { vol = v; if (saida) saida.gain.value = v; if (saidaArq) saidaArq.gain.value = volArq(); }
  function vitoria() { if (!preparar()) return; if (pausada) { pausada = false; ctx.resume(); } master = ctx.createGain(); master.gain.value = 1; master.connect(saida); const t = ctx.currentTime + .05; [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([n, d], k) => osc(t + d, 'square', mf(n), k === 5 ? .8 : .14, .1, 3000)); kick(t + .36); prato(t + .72); }

  window.addEventListener('hashchange', () => { if (!document.querySelector('.tv-palco')) parar(.2); });
  const chip = (sel, attr, k, e) => `<button class="chip${sel === k ? ' on' : ''}" ${attr}="${k}">${e.ico} ${e.n}</button>`;
  F.musica = { ESTILOS, MUSICAS, duracao, preparar, tocarAcelerando, velocidade, velocidadeAtual: () => elem ? elem.playbackRate : 1, carregar, tocar, parar, pausar, abaixa, volume, vitoria, relogio, proxBatida,
    tocando: () => ligado, atual: () => atualId, grade: () => grade, ehArquivo: id => !!MUSICAS[id], pausada: () => pausada,
    // botões de escolha: primeiro as músicas da Doceria, depois as do site
    chips: (sel, attr, calmos, semCores) => `<span class="mus-gr">Músicas da Doceria</span>` + Object.entries(MUSICAS).filter(([, e]) => !e.exclusiva && !(semCores && e.soCores)).map(([k, e]) => chip(sel, attr, k, e)).join('')
      + `<span class="mus-gr">Músicas do site</span>` + Object.entries(ESTILOS).filter(([, e]) => calmos || !e.calmo).map(([k, e]) => chip(sel, attr, k, e)).join('')
      + `<button class="chip${sel === 'sem' ? ' on' : ''}" ${attr}="sem">🔇 Sem música</button>` };
})();
