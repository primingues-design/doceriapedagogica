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

  function tocar(id, mult, semente) {
    if (!ESTILOS[id] || !preparar()) return false;
    parar(0); est = ESTILOS[id]; atualId = id; bpm = est.bpm * (mult || 1);
    rng = rngDe(semente == null ? (Math.random() * 1e9) >>> 0 : semente); motivos = [criaMotivo(est.ritmo), criaMotivo(est.ritmo)];
    master = ctx.createGain(); master.gain.value = 1; master.connect(saida);
    passo = 0; proxT = ctx.currentTime + .06; ligado = true; agenda(); timer = setInterval(agenda, 25); return true;
  }
  function parar(fade) {
    ligado = false; atualId = null; clearInterval(timer); timer = null;
    if (master && ctx) { const g = master; const f = fade == null ? .25 : fade; try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + f + .01); } catch (e) {} setTimeout(() => { try { g.disconnect(); } catch (e) {} }, (f + .5) * 1000); }
  }
  function abaixa(seg) { if (!ligado || !master) return; const g = master.gain, t = ctx.currentTime; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.35, t + .08); g.setValueAtTime(.35, t + seg); g.linearRampToValueAtTime(1, t + seg + .4); } catch (e) {} }
  function volume(v) { vol = v; if (saida) saida.gain.value = v; }
  function vitoria() { if (!preparar()) return; master = ctx.createGain(); master.gain.value = 1; master.connect(saida); const t = ctx.currentTime + .05; [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([n, d], k) => osc(t + d, 'square', mf(n), k === 5 ? .8 : .14, .1, 3000)); kick(t + .36); prato(t + .72); }

  window.addEventListener('hashchange', () => { if (!document.querySelector('.tv-palco')) parar(.2); });
  F.musica = { ESTILOS, preparar, tocar, parar, abaixa, volume, vitoria, tocando: () => ligado, atual: () => atualId,
    // botões de escolha (usados na Corrida e no Circuito)
    chips: (sel, attr, calmos) => Object.entries(ESTILOS).filter(([, e]) => calmos || !e.calmo).map(([k, e]) => `<button class="chip${sel === k ? ' on' : ''}" ${attr}="${k}">${e.ico} ${e.n}</button>`).join('') + `<button class="chip${sel === 'sem' ? ' on' : ''}" ${attr}="sem">🔇 Sem música</button>` };
})();
