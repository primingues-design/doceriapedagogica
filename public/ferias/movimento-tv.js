/* Central de Férias — Jogos de movimento para TV e projetor.
   A criança joga com o CORPO: pula, abaixa, muda de lado, dança e congela. Nada de teclado.
   Duas visões: "parede/TV" (a pista vem de frente) e "chão/projetor" (a pista vista de cima, os obstáculos chegam aos pés).
   Sem câmera: o jogo guia por voz, som e contagem (não confere).
   Com câmera (opcional): reconhecimento do corpo feito SÓ no aparelho (MediaPipe, gratuito). Nenhuma imagem é gravada, guardada ou enviada;
   na tela aparece só um bonequinho de palitos, nunca o vídeo. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const U = () => F.ui;
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODELO = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  const JOGOS = {
    'tv-obstaculos': { t: 'Pista de obstáculos', ico: '1F3C3', r: 'Os obstáculos vêm chegando: pule as barreiras, abaixe embaixo das pontes e mude de lado para fugir dos blocos.', motor: 'obst', tipos: ['pula', 'abaixa', 'desvia'] },
    'tv-trem': { t: 'Pula o trem', ico: '1F682', r: 'Um trem colorido vem pelos trilhos. Pule cada vagão no ritmo!', motor: 'obst', tipos: ['trem', 'pula'] },
    'tv-cores': { t: 'Pise na cor', ico: '1F308', r: 'Três cores aparecem. Quando ouvir o nome de uma, corra para o lado dela!', motor: 'zonas', tema: 'cores' },
    'tv-lava': { t: 'O chão é lava', ico: '1F30B', r: 'O chão virou lava! Pule para a pedra que brilha antes que o tempo acabe.', motor: 'zonas', tema: 'lava' },
    'tv-pulacor': { t: 'Pula nas cores', ico: '1F3B5', r: 'No ritmo da música, uma cor é chamada: conte junto com a batida e PULE em cima dela!', motor: 'pulacor', mus: 'jump' },
    'tv-estatua': { t: 'Dança e estátua', ico: '1F57A', r: 'Dance enquanto a música toca. Quando ela parar: ESTÁTUA!', motor: 'estatua' },
  };
  const NIVEL = { facil: ['Fácil (3 a 5 anos)', 1.35], medio: ['Médio (6 a 8 anos)', 1], rapido: ['Rápido (9 a 12 anos)', .72] };
  const cfg = { vista: 'tv', nivel: 'medio', dur: 120, cam: false, voz: true, musica: 'jump-new', vol: .45, vezes: 1 };
  const musJogo = {}; // cada jogo lembra a sua música
  const ehArq = () => !!(F.musica && F.musica.MUSICAS[cfg.musica]);
  const fmtT = s => { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : ''); };
  const VOLS = [[.25, 'Baixo'], [.45, 'Médio'], [.7, 'Alto']];
  const MULT = { facil: .92, medio: 1, rapido: 1.07 };
  const estiloAtual = () => cfg.musica === 'sem' ? (G && G.J.motor === 'estatua' ? 'jump-new' : null) : cfg.musica;
  // alinha um tempo do jogo à próxima batida (de m em m batidas). Sem música: não mexe.
  const al = (t, m) => G && G.sinc ? Math.ceil((t - 1e-6) / (G.sinc.p * m)) * (G.sinc.p * m) : t;
  const pulso = () => G && G.sinc && G.fase === 'jogo' ? Math.max(0, 1 - ((G.t / G.sinc.p) % 1 + 1) % 1 * 4) : 0;

  F.extras = (F.extras || []).concat(Object.entries(JOGOS).map(([id, j]) => ({ id, amb: 'mov', t: j.t + ' (TV ou projetor)', r: j.r, href: '#/movimento/' + id, ico: j.ico,
    idade: ['3-5', '6-7', '8-9', '10-12', 'fam'], tempo: 15, part: ['so', 'irmaos', 'amigos', 'familia'], mat: ['tela'], tipo: ['mov', 'coop'], busca: 'jogo movimento tv projetor corpo pular dançar camera ' + j.t,
    materiais: ['TV, projetor ou tela grande', 'Espaço livre de uns 2 metros', 'Câmera (opcional)'], comeco: ['Espelhe a tela na TV ou ligue o projetor.', 'Afaste os móveis e fique na frente da tela.', 'Toque em "Começar em tela cheia" e mexa o corpo!'] })));

  /* ═════════ tela de configuração ═════════ */
  function telaConfig(id) {
    const u = U(), esc = u.esc; const J = JOGOS[id]; u.marcaUlt(id);
    if (cfg._jogo !== id) { cfg._jogo = id; cfg.musica = musJogo[id] || J.mus || 'jump-new'; }
    if (J.motor === 'obst' && F.musica && F.musica.MUSICAS[cfg.musica] && F.musica.MUSICAS[cfg.musica].soCores) cfg.musica = 'jump-new';
    const chips = (k, ops) => ops.map(([v, t]) => `<button class="chip${String(cfg[k]) === String(v) ? ' on' : ''}" data-tk="${k}" data-tv="${v}">${t}</button>`).join('');
    const vistas = J.motor === 'estatua' ? '' : `<div class="fg"><span class="fg-n">Onde vai aparecer</span><div class="tv-vistas">${[['tv', 'Na TV ou na parede', J.motor === 'pulacor' ? 'As cores aparecem grandes na frente da criança.' : 'A pista vem de frente, na direção da criança.'], ['chao', 'No chão, com projetor', J.motor === 'pulacor' ? 'As cores aparecem no chão, para pular em cima de verdade.' : 'A pista aparece vista de cima e os obstáculos chegam até os pés.']].map(([v, t, d]) => `<button class="tv-vista${cfg.vista === v ? ' on' : ''}" data-tk="vista" data-tv="${v}">${miniVista(v)}<b>${t}</b><span>${d}</span></button>`).join('')}</div></div>`;
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#1F9E8A">Jogo de movimento · TV ou projetor</span><h2>${esc(J.t)}</h2><p class="dz-instr">${esc(J.r)}</p></div><div class="dz-cab-bts">${u.botaoFav(id)}</div></div>
      ${vistas}
      <div class="fg"><span class="fg-n">Velocidade</span><div class="chips">${chips('nivel', Object.entries(NIVEL).map(([k, v]) => [k, v[0]]))}</div></div>
      <div class="fg"><span class="fg-n">Duração</span><div class="chips">${ehArq() ? chips('vezes', [1, 2, 3].map(n => [n, `${n === 1 ? 'Música 1 vez' : `Música ${n} vezes`} (${fmtT(F.musica.duracao(cfg.musica, n))})`])) : chips('dur', [[60, '1 minuto'], [120, '2 minutos'], [180, '3 minutos']])}</div>${ehArq() ? '<p class="peq">A música toca inteira; nas repetições ela emenda sem perder o ritmo e, na última vez, vai até o final.</p>' : ''}</div>
      <div class="fg"><span class="fg-n">Câmera</span><div class="chips">${chips('cam', [[false, 'Sem câmera (o jogo guia)'], [true, 'Com câmera (o jogo confere)']])}</div>
        <p class="peq tv-priv">${cfg.cam ? '🔒 A câmera só serve para o jogo entender os movimentos. Tudo acontece neste aparelho: nenhuma imagem é gravada, guardada ou enviada, e na tela aparece só um bonequinho de palitos. Coloque o notebook ou celular perto da TV, virado para a criança, a uns 2 a 3 metros.' : 'Sem câmera, o jogo avisa por voz e contagem a hora de pular, abaixar ou mudar de lado. Ninguém perde: vale a diversão.'}</p></div>
      <div class="fg"><span class="fg-n">Música</span><div class="chips">${F.musica ? F.musica.chips(cfg.musica, 'data-tk="musica" data-tv', false, J.motor === 'obst') : ''}</div>
        ${cfg.musica !== 'sem' ? `<div class="tv-mus"><button class="bt bt-s" id="tvOuvir">${F.musica && F.musica.tocando() ? '■ Parar' : '▶ Ouvir um pedacinho'}</button><span class="peq">Volume:</span>${VOLS.map(([v, t]) => `<button class="chip${cfg.vol === v ? ' on' : ''}" data-tk="vol" data-tv="${v}">${t}</button>`).join('')}</div>` : ''}
        <p class="peq">${J.motor === 'estatua' ? 'Neste jogo a música é a brincadeira: quando ela para, é estátua! Ela para sempre no começo de um compasso.' : cfg.musica === 'sem' ? 'Sem música, o jogo segue o próprio ritmo.' : `O jogo segue a batida da música${F.musica && F.musica.MUSICAS[cfg.musica] ? ` (${F.musica.MUSICAS[cfg.musica].bpm} batidas por minuto)` : ''}: a contagem, os obstáculos e as cores chegam certinho no tempo.`}</p></div>
      <div class="fg"><span class="fg-n">Voz</span><div class="chips">${chips('voz', [[true, 'Ligada'], [false, 'Desligada']])}</div></div>
      <div class="seg"><b>Como montar</b><ul><li>Espelhe a tela na TV (cabo HDMI, Chromecast ou "espelhar tela") ou ligue o projetor.</li><li>${cfg.vista === 'chao' && J.motor !== 'estatua' ? 'Aponte o projetor para o chão. A criança fica na faixa de baixo, a "zona do jogador".' : 'A criança fica de frente para a TV, a uns 2 metros.'}</li><li>Afaste móveis com quinas e tire tapetes que escorregam. Descalço ou de tênis.</li><li>Um adulto por perto. Beba água no fim.</li></ul></div>
      <div class="dz-bts"><button class="bt bt-p tv-ir" id="tvIr">▶ Começar em tela cheia</button></div></div></div>`;
    u.$$('[data-tk]').forEach(b => b.onclick = () => { const k = b.dataset.tk; let v = b.dataset.tv; if (v === 'true' || v === 'false') v = v === 'true'; else if (k === 'dur' || k === 'vol' || k === 'vezes') v = +v; cfg[k] = v; if (k === 'musica') musJogo[id] = v; if (F.musica) { F.musica.volume(cfg.vol); if (k === 'musica' && F.musica.tocando()) { if (v === 'sem') F.musica.parar(); else ouvir(); } } telaConfig(id); });
    const ouvir = () => { const mu = F.musica; mu.preparar(); mu.volume(cfg.vol); const M = mu.MUSICAS[cfg.musica]; const pr = mu.tocar(cfg.musica, MULT[cfg.nivel], null, M ? M.loopFim * .3 : 0); if (pr && pr.catch) pr.catch(() => { const b = document.getElementById('tvOuvir'); if (b) b.textContent = 'Não consegui tocar. Tente de novo.'; }); clearTimeout(F._ouvirT); F._ouvirT = setTimeout(() => { mu.parar(); const b = document.getElementById('tvOuvir'); if (b) b.textContent = '▶ Ouvir um pedacinho'; }, 12000); };
    const bo = u.$('#tvOuvir'); if (bo) bo.onclick = () => { if (F.musica.tocando()) { F.musica.parar(); bo.textContent = '▶ Ouvir um pedacinho'; } else { ouvir(); bo.textContent = '■ Parar'; } };
    u.$('#tvIr').onclick = () => { clearTimeout(F._ouvirT); if (F.musica) F.musica.parar(0); abrirPalco(id); };
  }
  const miniVista = v => v === 'tv' ? `<svg viewBox="0 0 120 70"><rect x="20" y="4" width="80" height="48" rx="4" fill="#111827"/><path d="M50 52h20l6 10H44z" fill="#9CA3AF"/><path d="M60 14L36 48h48z" fill="#312E81"/><path d="M60 14L36 48M60 14l24 34" stroke="#22D3EE" stroke-width="2"/><rect x="54" y="26" width="12" height="7" fill="#F472B6"/></svg>`
    : `<svg viewBox="0 0 120 70"><path d="M10 60l20-40h60l20 40z" fill="#111827"/><path d="M40 20l-8 40M80 20l8 40" stroke="#22D3EE" stroke-width="2"/><rect x="46" y="26" width="28" height="8" fill="#FACC15"/><rect x="44" y="38" width="32" height="9" fill="#F472B6"/><rect x="50" y="2" width="20" height="10" rx="3" fill="#6B7280"/><path d="M55 12l-10 12M65 12l10 12" stroke="#FDE68A" stroke-width="1.5" stroke-dasharray="2 2"/></svg>`;

  /* ═════════ câmera + reconhecimento do corpo (só no aparelho) ═════════ */
  let pose = null, video = null, stream = null;
  async function ligarCamera() {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    video = document.createElement('video'); video.playsInline = true; video.muted = true; video.srcObject = stream; await video.play();
    if (!pose) {
      const v = await import(MP + '/vision_bundle.mjs'); const fs = await v.FilesetResolver.forVisionTasks(MP + '/wasm');
      const opc = d => ({ baseOptions: { modelAssetPath: MODELO, delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
      try { pose = await v.PoseLandmarker.createFromOptions(fs, opc('GPU')); } catch (e) { pose = await v.PoseLandmarker.createFromOptions(fs, opc('CPU')); }
    }
  }
  function desligarCamera() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video = null; }
  // S = o que o jogo sabe do corpo agora
  const S = { lm: null, base: null, faixa: 0, pulando: false, abaixado: false, ultPulo: -99, ultAbaixa: -99, mov: 0, amostras: [] };
  const med = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  function lerCorpo(t) {
    if (!pose || !video || video.readyState < 2) return;
    let r; try { r = pose.detectForVideo(video, performance.now()); } catch (e) { return; }
    const lm = r && r.landmarks && r.landmarks[0];
    if (!lm || lm[11].visibility < .5 || lm[23].visibility < .5) { S.lm = null; return; }
    const sp = lm.map(p => ({ x: 1 - p.x, y: p.y, v: p.visibility })); // espelhado: a criança vê como num espelho
    if (S.lm) { const ids = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26]; const m = ids.reduce((s, i) => s + Math.hypot(sp[i].x - S.lm[i].x, sp[i].y - S.lm[i].y), 0) / ids.length; S.mov = S.mov * .75 + m * .25; }
    S.lm = sp; const q = med(sp[23], sp[24]), o = med(sp[11], sp[12]); const asp = video.videoWidth / video.videoHeight || 4 / 3;
    if (!S.base) return;
    const d = S.base.d;
    S.pulando = q.y < S.base.qy - .22 * d; if (S.pulando) S.ultPulo = t;
    S.abaixado = o.y > S.base.oy + .45 * d; if (S.abaixado) S.ultAbaixa = t;
    const dx = (q.x - S.base.qx) * asp; S.faixa = dx < -.7 * d ? -1 : dx > .7 * d ? 1 : 0;
  }
  function calibra() { // espera a criança parada, de corpo inteiro, por ~1,5 s
    if (!S.lm) { S.amostras = []; return false; }
    S.amostras.push({ q: med(S.lm[23], S.lm[24]), o: med(S.lm[11], S.lm[12]) }); if (S.mov > .02) S.amostras = [];
    if (S.amostras.length < 45) return false;
    const n = S.amostras.length, a = S.amostras.reduce((s, x) => ({ qx: s.qx + x.q.x / n, qy: s.qy + x.q.y / n, oy: s.oy + x.o.y / n }), { qx: 0, qy: 0, oy: 0 });
    S.base = Object.assign(a, { d: Math.max(.08, a.qy - a.oy) }); return true;
  }

  /* ═════════ som e voz ═════════ */
  let ac = null; const som = (f, d, tipo, vol) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol || .15, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); };
  const fala = t => { if (!cfg.voz || !window.speechSynthesis) return; if (F.musica) F.musica.abaixa(Math.min(2, .35 + t.length * .06)); try { speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(t); m.lang = 'pt-BR'; m.rate = 1.1; speechSynthesis.speak(m); } catch (e) {} };
  const musica = on => { const mu = F.musica; if (!mu) return; if (!on) return mu.parar(G && G.J.motor === 'estatua' ? .04 : .3); const e = estiloAtual(); if (e) { mu.volume(cfg.vol); const pr = mu.tocar(e, MULT[cfg.nivel], null, 0, mu.MUSICAS[e] ? cfg.vezes : 0); if (pr && pr.catch) pr.catch(() => {}); } };

  /* ═════════ palco em tela cheia ═════════ */
  let G = null;
  async function abrirPalco(id) {
    const J = JOGOS[id]; if (F.musica) { F.musica.preparar(); const e0 = cfg.musica === 'sem' ? (J.motor === 'estatua' ? 'jump-new' : null) : cfg.musica; if (e0 && F.musica.ehArquivo(e0)) F.musica.carregar(e0).catch(() => {}); }
    const p = document.createElement('div'); p.className = 'tv-palco'; p.innerHTML = `<canvas></canvas><div class="tv-ui"><button class="tv-b" data-a="pausa">Pausar</button><button class="tv-b" data-a="sair">Sair</button></div><div class="tv-msg" hidden></div>`;
    document.body.appendChild(p); try { const fp = p.requestFullscreen && p.requestFullscreen(); if (fp && fp.catch) fp.catch(() => {}); } catch (e) {}
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
    const cv = p.querySelector('canvas'), cx = cv.getContext('2d'); const msg = p.querySelector('.tv-msg');
    const ajusta = () => { const r = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * r; cv.height = innerHeight * r; }; ajusta(); addEventListener('resize', ajusta);
    G = { id, J, p, cv, cx, t: 0, fase: 'prep', pontos: 0, total: 0, objs: [], prox: 2, pausa: false, fim: false, efeito: null, cam: cfg.cam, vista: J.motor === 'estatua' ? 'tv' : cfg.vista, k: NIVEL[cfg.nivel][1], r: F.rngDe((Math.random() * 1e9) >>> 0) };
    S.base = null; S.lm = null; S.amostras = [];
    const sair = () => { G && (G.fim = true); musica(false); desligarCamera(); removeEventListener('resize', ajusta); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} p.remove(); G = null; };
    p.querySelector('[data-a=sair]').onclick = sair; const pausar = v => { if (!G || G.fim) return; G.pausa = v; const b = p.querySelector('[data-a=pausa]'); if (b) b.textContent = v ? 'Continuar' : 'Pausar'; if (F.musica && F.musica.tocando()) F.musica.pausar(!(!v && (G.J.motor !== 'estatua' || (G.est && G.est.fase === 'danca')))); };
    p.querySelector('[data-a=pausa]').onclick = () => G && pausar(!G.pausa);
    document.addEventListener('fullscreenchange', function fc() { if (!document.fullscreenElement && G && !G.fim) pausar(true); if (!G) document.removeEventListener('fullscreenchange', fc); });
    if (G.cam) {
      msg.hidden = false; msg.innerHTML = '<b>Ligando a câmera…</b><span>Na primeira vez pode levar alguns segundos.</span>';
      try { await ligarCamera(); msg.hidden = true; G.fase = 'calib'; }
      catch (e) { G.cam = false; msg.innerHTML = '<b>Não consegui usar a câmera.</b><span>Vamos jogar sem ela: o jogo guia por voz.</span>'; setTimeout(() => { msg.hidden = true; }, 2600); }
    }
    if (!G) return;
    if (G.fase === 'prep') iniciaPrep();
    let ant = performance.now();
    const passo = agora => {
      if (!G || !document.body.contains(cv)) return;
      const dt = Math.min(.05, (agora - ant) / 1000); ant = agora;
      if (G.cam) lerCorpo(G.t);
      if (!G.pausa && !G.fim) atualiza(dt);
      desenha(); requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    G.sair = sair;
  }

  function atualiza(dt) {
    if (G.fase === 'calib') { if (calibra()) { som(880, .2); fala('Pronto! Vamos começar.'); iniciaPrep(); } return; }
    if (G.fase === 'prep' && G.sinc) { const r = F.musica.relogio(); if (r == null) return; const b = (G.sinc.T0 - r) / G.sinc.p; const a = Math.ceil(G.conta); G.conta = b; if (Math.ceil(b) !== a && b > 0 && b <= 3) som(660, .15); if (b <= 0) { G.fase = 'jogo'; G.t = r - G.sinc.T0; som(990, .3); comeca(); } return; }
    if (G.fase === 'prep') { const a = Math.ceil(G.conta); G.conta -= dt; if (Math.ceil(G.conta) !== a && G.conta > 0) som(660, .15); if (G.conta <= 0) { G.fase = 'jogo'; som(990, .3); comeca(); } return; }
    if (G.fase !== 'jogo') return;
    if (G.sinc) { const r = F.musica.relogio(); if (r != null) { const nt = r - G.sinc.T0; dt = Math.max(0, nt - G.t); G.t = nt; } } else G.t += dt;
    if (G.efeito) { G.efeito.t -= dt; if (G.efeito.t <= 0) G.efeito = null; }
    ({ obst: atuObst, zonas: atuZonas, estatua: atuEstatua, pulacor: atuPulacor })[G.J.motor](dt);
    if (G.t >= G.fimT && G.J.motor !== 'zonas' && G.J.motor !== 'pulacor' || G.J.motor === 'pulacor' && G.pc && G.pc.acabou || G.t >= G.fimT && G.zona && G.zona.fase === 'intervalo') terminar();
  }
  // começa a música junto com a contagem e marca o início do jogo numa batida forte (começo de compasso)
  async function iniciaPrep() {
    G.fase = 'espera'; const e = estiloAtual(), mu = F.musica; G.sinc = null;
    if (mu && e && G.J.motor !== 'estatua') {
      const msg = G.p.querySelector('.tv-msg'); const tm = setTimeout(() => { msg.hidden = false; msg.innerHTML = '<b>Carregando a música…</b><span>Só um instante.</span>'; }, 250);
      try { mu.volume(cfg.vol); await mu.tocar(e, MULT[cfg.nivel], null, 0, ehArq() ? cfg.vezes : 0); const g = mu.grade(); const r = mu.relogio() || 0; if (g) G.sinc = { p: g.p, T0: mu.proxBatida(Math.max(0, r) + 3.4, 4) }; }
      catch (err) { msg.hidden = false; msg.innerHTML = '<b>Não consegui tocar a música.</b><span>Vamos jogar sem ela.</span>'; await new Promise(ok => setTimeout(ok, 1800)); }
      clearTimeout(tm); msg.hidden = true;
    }
    if (!G || G.fim) return; G.fase = 'prep'; G.conta = G.sinc ? 99 : 3.99; fala('Prepare-se!');
  }
  function comeca() { const gr = F.musica && F.musica.grade(); G.fimT = G.sinc && gr && gr.vezes ? gr.fimJogo - G.sinc.T0 : (G.J.motor === 'estatua' && F.musica && F.musica.MUSICAS[estiloAtual()] ? Infinity : al(cfg.dur, 4)); if (G.J.motor !== 'estatua' && !G.sinc) musica(true); if (G.J.motor === 'estatua') { G.est = { fase: 'danca', ate: 6 + G.r() * 4, prompt: PROMPTS[0] }; musica(true); fala('Dance!'); } if (G.J.motor === 'pulacor') { G.pc = null; }
    if (G.J.motor === 'zonas') { G.zona = { fase: 'intervalo', quando: al(.4, 2), ate: .5, alvo: 1, cores: [] }; } }
  function efeito(ok, txt) { G.total++; if (ok) G.pontos++; G.efeito = { ok, txt: txt || (ok ? 'Boa!' : 'Quase!'), t: .9 }; som(ok ? 1046 : 220, ok ? .18 : .3, ok ? 'sine' : 'square', ok ? .15 : .07); }
  function terminar() {
    G.fim = true; const gr = F.musica && F.musica.tocando() && F.musica.grade(); const natural = !!(gr && gr.vezes); if (!natural) musica(false); else F.musica.pausar(false); const pct = G.total ? G.pontos / G.total : 1; setTimeout(() => { if (natural) return; if (F.musica) F.musica.vitoria(); else { som(784, .2); setTimeout(() => som(1046, .4), 200); } }, 350);
    fala(G.cam ? `Muito bem! Você acertou ${G.pontos} de ${G.total}.` : 'Muito bem! Agora beba água e respire fundo.');
    const msg = G.p.querySelector('.tv-msg'); msg.hidden = false;
    msg.innerHTML = `<b>${pct >= .7 ? 'Arrasou!' : 'Muito bem!'}</b><span>${G.cam ? `Você acertou ${G.pontos} de ${G.total}.` : `Você enfrentou ${G.total} desafios!`}</span><span class="tv-pausa">Pausa ativa: beba água e respire fundo 3 vezes.</span><div class="tv-fim-b"><button class="tv-b tv-b-p" data-f="de-novo">Jogar de novo</button><button class="tv-b" data-f="sair">Sair</button></div>`;
    msg.querySelector('[data-f=sair]').onclick = () => G && G.sair(); msg.querySelector('[data-f=de-novo]').onclick = () => { const id = G.id; G.sair(); abrirPalco(id); };
    desligarCamera();
  }

  /* ── motor 1: obstáculos (e trem) ── cada objeto tem a hora de chegada (tc) na zona do jogador */
  const AVISO = { pula: 'PULE!', abaixa: 'ABAIXE!', desvia: 'MUDE DE LADO!', trem: 'PULE!' };
  function atuObst() {
    const k = G.k; const tipos = G.J.tipos.filter(t => !(t === 'abaixa' && G.vista === 'chao'));
    if (G.t >= G.prox && G.t < G.fimT - 3) {
      const tipo = tipos[Math.floor(G.r() * tipos.length)]; const tc = al(G.t + 3.2 * k, 2); if (tc > G.fimT - .3) { G.prox = Infinity; return; }
      if (tipo === 'trem') { const q = passoTrem(); const n = Math.max(1, Math.min(3 + Math.floor(G.r() * 3), Math.floor((G.fimT - .3 - tc) / q) + 1)); for (let i = 0; i < n; i++) G.objs.push({ tipo: 'trem', tc: tc + i * q, i, n }); G.prox = tc - 3.2 * k + n * q + 1.6 * k; }
      else if (tipo === 'desvia') { const livre = Math.floor(G.r() * 3) - 1; G.objs.push({ tipo, tc, livre, bloq: [-1, 0, 1].filter(f => f !== livre) }); G.prox = G.t + 2.6 * k; }
      else { G.objs.push({ tipo, tc }); G.prox = G.t + 2.4 * k; }
    }
    for (const o of G.objs) {
      const falta = o.tc - G.t;
      if (!o.avisado && falta <= (o.tipo === 'desvia' ? 1.6 : .95) * Math.max(.8, k)) { o.avisado = true; if (o.tipo === 'desvia') { const lado = ['esquerda', 'meio', 'direita'][o.livre + 1]; fala(o.livre === 0 ? 'Vai para o meio!' : 'Vai para a ' + lado + '!'); } else if (!(o.tipo === 'trem' && o.i > 0)) fala(o.tipo === 'abaixa' ? 'Abaixa!' : 'Pula!'); som(o.tipo === 'abaixa' ? 330 : 523, .12); }
      if (!o.feito && falta <= 0) {
        o.feito = true; let ok = true;
        if (G.cam && S.base) ok = o.tipo === 'abaixa' ? (S.abaixado || G.t - S.ultAbaixa < .5) : o.tipo === 'desvia' ? !o.bloq.includes(S.faixa) : (S.pulando || G.t - S.ultPulo < .45);
        efeito(ok);
      }
    }
    G.objs = G.objs.filter(o => o.tc - G.t > -1.2);
  }

  // distância entre vagões: 1, 2 ou 4 batidas, nunca menos de 0,7 s entre pulos
  function passoTrem() { const alvo = 1.05 * G.k; if (!G.sinc) return alvo; const p = G.sinc.p; let m = Math.pow(2, Math.ceil(Math.log2(Math.max(1, alvo / p - .3)))); while (m * p < .7) m *= 2; return m * p; }

  /* ── motor 2: zonas (pise na cor / chão é lava) ── */
  const CORES = [['Vermelho', '#EF4444'], ['Azul', '#3B82F6'], ['Amarelo', '#FACC15'], ['Verde', '#22C55E'], ['Roxo', '#A855F7'], ['Laranja', '#F97316'], ['Rosa', '#EC4899']];
  function atuZonas() {
    const z = G.zona;
    if (z.fase === 'intervalo' && G.t >= z.quando && al(G.t + 2.9 * G.k, 2) > G.fimT) z.quando = Infinity;
    if (z.fase === 'intervalo' && G.t >= z.quando) {
      let alvo; do { alvo = Math.floor(G.r() * 3) - 1; } while (alvo === z.alvo && G.r() < .7);
      z.alvo = alvo; z.fase = 'vai'; z.fim = al(G.t + 2.9 * G.k, 2); z.janela = z.fim - G.t;
      if (G.J.tema === 'cores') { const c = CORES.slice().sort(() => G.r() - .5).slice(0, 3); z.cores = c; fala(c[alvo + 1][0] + '!'); } else fala(['Pedra da esquerda!', 'Pedra do meio!', 'Pedra da direita!'][alvo + 1]);
      som(700, .12);
    } else if (z.fase === 'vai' && G.t >= z.fim) {
      efeito(!G.cam || !S.base || S.faixa === z.alvo); z.fase = 'intervalo'; z.quando = al(G.t + .8, 2);
    }
    z.ate = z.fase === 'vai' ? z.fim - G.t : z.quando - G.t;
  }

  /* ── motor 4: pula nas cores ── a cada n batidas a criança pula na cor chamada; o pouso cai em cima da batida */
  function atuPulacor() {
    const p = G.sinc ? G.sinc.p : .5;
    if (!G.pc) {
      let n = { facil: 8, medio: 4, rapido: 2 }[cfg.nivel]; while (n * p < .8) n *= 2;
      const cores = CORES.slice().sort(() => G.r() - .5).slice(0, 3);
      G.pc = { n, p, cores, alvo: null, chamada: 0, pouso: Math.max(n, 4) * p, conta: 0, acabou: false, ultB: -1 };
      chamaCor(); return;
    }
    const pc = G.pc; const b = Math.floor((G.t + 1e-3) / p);
    if (b !== pc.ultB) { pc.ultB = b; const falta = Math.round((pc.pouso - b * p) / p); if (falta > 0 && falta <= 3 && pc.n >= 4) som(660 + (3 - falta) * 110, .08, 'sine', .08); }
    if (G.t >= pc.pouso - 1e-3 && !pc.acabou) {
      efeito(!G.cam || !S.base || S.faixa === pc.alvo, null);
      pc.conta++; const prox = pc.pouso + pc.n * p;
      if (prox > G.fimT + 1e-3) { pc.acabou = true; return; }
      if (pc.conta % 4 === 0) pc.cores = pc.cores.slice().sort(() => G.r() - .5); // troca as cores de lugar de vez em quando
      pc.chamada = pc.pouso; pc.pouso = prox; chamaCor();
    }
  }
  function chamaCor() { const pc = G.pc; let a; do { a = Math.floor(G.r() * 3) - 1; } while (a === pc.alvo); pc.alvo = a; pc.chamada = G.t; fala(pc.cores[a + 1][0] + '!'); som(880, .1, 'triangle', .1); }

  /* ── motor 3: dança e estátua ── */
  const PROMPTS = ['Dance do seu jeito!', 'Dance como um robô!', 'Pule como um canguru!', 'Gire como um pião!', 'Bata asas como um passarinho!', 'Rebole como uma gelatina!', 'Marche como um soldado!', 'Nade no ar como um peixe!'];
  function atuEstatua(dt) {
    const e = G.est; e.ate -= dt;
    if (e.fase === 'estatua') { e.desde += dt; if (e.desde > .6 && G.cam && S.lm) e.maxMov = Math.max(e.maxMov, S.mov); }
    if (e.ate > 0) return;
    const mu = F.musica, r = mu && mu.tocando() && !mu.pausada() ? mu.relogio() : null;
    const grE = mu && mu.grade(); if (e.fase === 'danca' && r != null && grE && grE.vezes && r >= grE.fimJogo - .05) return terminar();
    if (e.fase === 'danca' && r != null && !e.esperou) { const w = mu.proxBatida(r, 4) - r; if (w > .05) { e.ate = w; e.esperou = true; return; } }
    if (e.fase === 'danca') { e.esperou = false; e.fase = 'estatua'; e.ate = 3 + G.r() * 1.5; e.desde = 0; e.maxMov = 0; if (mu && mu.tocando()) mu.pausar(true); else musica(false); fala('Estátua!'); som(200, .25, 'square', .08); }
    else { efeito(!G.cam || !S.lm || e.maxMov < .006, e.maxMov < .006 || !G.cam ? 'Que estátua!' : 'Mexeu!'); e.fase = 'danca'; e.ate = 5 + G.r() * 5; e.prompt = PROMPTS[Math.floor(G.r() * PROMPTS.length)]; if (mu && mu.tocando()) mu.pausar(false); else musica(true); fala(e.prompt); }
  }

  /* ═════════ desenho ═════════ */
  const NEON = ['#F472B6', '#FACC15', '#22D3EE', '#A3E635', '#FB923C', '#C084FC'];
  function desenha() {
    const { cx, cv } = G; const W = cv.width, H = cv.height, u = Math.min(W, H) / 100;
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#050816'); g.addColorStop(1, '#111A3A'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (G.fase === 'jogo' || G.fim) ({ obst: G.vista === 'chao' ? obstChao : obstTV, zonas: zonasDes, estatua: estatuaDes, pulacor: pulacorDes })[G.J.motor](W, H, u);
    // textos grandes
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    if (G.fase === 'calib') { txt('Fique de frente para a câmera', W / 2, H * .18, 6 * u, '#fff'); txt('com o corpo inteiro aparecendo, paradinho', W / 2, H * .27, 3.6 * u, '#A5B4FC'); boneco(W / 2 - 18 * u, H * .34, 36 * u, 52 * u, true); }
    if (G.fase === 'prep' && G.conta > 0) { txt(G.J.t, W / 2, H * .3, 6 * u, '#fff'); if (G.conta > 3) txt('Prepare-se…', W / 2, H * .55, 9 * u, '#A5B4FC'); else txt(String(Math.ceil(G.conta)), W / 2, H * .55, 22 * u, NEON[Math.ceil(G.conta) % 6]); if (G.vista === 'chao' && G.J.motor === 'obst') txt('Fique na zona do jogador, embaixo', W / 2, H * .78, 3.6 * u, '#A5B4FC'); }
    if (G.efeito) { cx.globalAlpha = Math.min(1, G.efeito.t * 2); txt(G.efeito.txt, W / 2, H * .3, 10 * u, G.efeito.ok ? '#A3E635' : '#FB923C'); cx.globalAlpha = 1; }
    if (G.fase === 'jogo') { cx.textAlign = 'left'; txt(`⭐ ${G.pontos}`, 3 * u, 6 * u, 5 * u, '#FACC15', 'left'); cx.textAlign = 'right'; txt(`${restante()} s`, W - 3 * u, 6 * u, 5 * u, '#fff', 'right'); }
    if (G.cam && S.lm && G.fase !== 'calib') boneco(W - 22 * u, H - 30 * u, 18 * u, 26 * u, false);
    if (G.pausa && !G.fim) { cx.fillStyle = 'rgba(5,8,22,.7)'; cx.fillRect(0, 0, W, H); txt('Pausa', W / 2, H / 2, 10 * u, '#fff'); }
  }
  // tempo que falta: pelo fim combinado do jogo (música n vezes) ou pelos minutos escolhidos
  function restante() { if (isFinite(G.fimT)) return Math.max(0, Math.ceil(G.fimT - G.t)); const mu = F.musica, gr = mu && mu.grade(), r = mu && mu.relogio(); if (gr && gr.vezes && r != null) return Math.max(0, Math.ceil(gr.fimJogo - r)); return Math.max(0, Math.ceil(cfg.dur - G.t)); }
  function txt(s, x, y, t, cor, al) { const cx = G.cx; cx.textAlign = al || 'center'; cx.font = `800 ${t}px "Bricolage Grotesque", Nunito, sans-serif`; cx.shadowColor = cor; cx.shadowBlur = t * .35; cx.fillStyle = cor; cx.fillText(s, x, y); cx.shadowBlur = 0; }
  function brilho(cor, b) { G.cx.shadowColor = cor; G.cx.shadowBlur = b; }
  // bonequinho de palitos (só desenho, nunca o vídeo)
  function boneco(x, y, w, h, grande) {
    const cx = G.cx; cx.strokeStyle = 'rgba(255,255,255,.25)'; cx.lineWidth = 2; cx.strokeRect(x, y, w, h);
    if (!S.lm) { txt('?', x + w / 2, y + h / 2, h * .4, '#64748B'); return; }
    const P = i => [x + S.lm[i].x * w, y + S.lm[i].y * h]; const L = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
    cx.strokeStyle = '#22D3EE'; cx.lineWidth = Math.max(3, w / 30); cx.lineCap = 'round'; brilho('#22D3EE', 12);
    L.forEach(([a, b]) => { if (S.lm[a].v < .4 || S.lm[b].v < .4) return; cx.beginPath(); cx.moveTo(...P(a)); cx.lineTo(...P(b)); cx.stroke(); });
    const n = P(0); cx.fillStyle = '#22D3EE'; cx.beginPath(); cx.arc(n[0], n[1], w / 14, 0, 7); cx.fill(); cx.shadowBlur = 0;
    if (!grande && S.base) { txt(S.pulando ? 'pulando' : S.abaixado ? 'abaixado' : ['esquerda', 'meio', 'direita'][S.faixa + 1], x + w / 2, y - 2.5 * Math.min(G.cv.width, G.cv.height) / 100, w / 7, '#A5B4FC'); }
  }
  // visão de frente (TV/parede): perspectiva
  function obstTV(W, H, u) {
    const cx = G.cx; const HY = H * .3, YB = H * .96, P = 2.2; const pr = (s, f) => { const k = P / (s + P); return { k, y: HY + (YB - HY) * k, x: W / 2 + f * W * .17 * k }; };
    cx.lineWidth = 3; const pu = pulso(); cx.lineWidth = 3 + 4 * pu; ['#22D3EE', '#F472B6', '#F472B6', '#22D3EE'].forEach((c, i) => { const f = [-1.5, -.5, .5, 1.5][i]; const a = pr(30, f), b = pr(0, f); brilho(c, 18 + 40 * pu); cx.strokeStyle = c; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y + H * .1); cx.stroke(); });
    for (let s = (G.t * 2) % 1; s < 30; s += 1) { const a = pr(s, -1.5), b = pr(s, 1.5); cx.strokeStyle = 'rgba(165,180,252,.18)'; cx.lineWidth = 2 * a.k; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
    cx.shadowBlur = 0;
    const zona = pr(0, 0); cx.fillStyle = 'rgba(34,211,238,.10)'; cx.fillRect(pr(0, -1.5).x, zona.y - 2 * u, pr(0, 1.5).x - pr(0, -1.5).x, H - zona.y + 2 * u);
    G.objs.slice().sort((a, b) => b.tc - a.tc).forEach(o => { const s = (o.tc - G.t) * 1.6; if (s < -.6) return; const fs = o.tipo === 'desvia' ? o.bloq : [-1, 0, 1]; const a = pr(Math.max(s, -.5), 0); const k = a.k;
      fs.forEach(f => { const c = pr(Math.max(s, -.5), f); const w = W * .17 * k * .94;
        if (o.tipo === 'pula') { brilho('#FB923C', 20 * k); cx.fillStyle = '#FB923C'; cx.fillRect(c.x - w / 2, c.y - 9 * u * k, w, 6 * u * k); cx.fillStyle = '#FDBA74'; cx.fillRect(c.x - w / 2, c.y - 9 * u * k, w, 2 * u * k); }
        if (o.tipo === 'trem' && f === 0) vagao(c.x, c.y, W * .5 * k, 26 * u * k, o.i);
        if (o.tipo === 'abaixa') { brilho('#C084FC', 20 * k); cx.fillStyle = '#C084FC'; cx.fillRect(c.x - w / 2, c.y - 70 * u * k, w, 7 * u * k); cx.fillRect(c.x - w / 2, c.y - 70 * u * k, 2 * u * k, 70 * u * k); cx.fillRect(c.x + w / 2 - 2 * u * k, c.y - 70 * u * k, 2 * u * k, 70 * u * k); }
        if (o.tipo === 'desvia') { brilho('#F472B6', 22 * k); cx.fillStyle = 'rgba(244,114,182,.85)'; cx.fillRect(c.x - w / 2, c.y - 34 * u * k, w, 34 * u * k); cx.strokeStyle = '#FBCFE8'; cx.lineWidth = 3 * k; cx.strokeRect(c.x - w / 2, c.y - 34 * u * k, w, 34 * u * k); }
        cx.shadowBlur = 0; });
      if (o.tipo === 'desvia' && s > 0 && s < 4) { const c = pr(Math.max(s, 0), o.livre); txt('▼', c.x, c.y - 8 * u * k, 10 * u * k, '#A3E635'); }
      if (!o.feito && s > 0 && s < 2.2 && !(o.tipo === 'trem' && o.i > 0)) txt(AVISO[o.tipo], W / 2, H * .13, 8 * u, o.tipo === 'desvia' ? '#F472B6' : o.tipo === 'abaixa' ? '#C084FC' : '#FB923C'); });
    if (G.cam && S.base) { const c = pr(0, S.faixa); brilho('#22D3EE', 25); cx.fillStyle = '#22D3EE'; cx.beginPath(); cx.ellipse(c.x, c.y + 3 * u - (S.pulando ? 6 * u : 0), 6 * u, 2 * u, 0, 0, 7); cx.fill(); cx.shadowBlur = 0; }
  }
  function vagao(x, y, w, h, i) { const cx = G.cx; const c1 = NEON[i % 6], c2 = NEON[(i + 2) % 6]; brilho(c1, 30); cx.fillStyle = c1; cx.fillRect(x - w / 2, y - h, w, h); cx.shadowBlur = 0; cx.fillStyle = c2; cx.fillRect(x - w / 2, y - h, w, h * .22); cx.fillStyle = '#1E3A8A'; cx.fillRect(x - w * .28, y - h * .7, w * .56, h * .38); if (i === 0) { cx.fillStyle = '#FEF9C3'; brilho('#FEF9C3', 20); cx.beginPath(); cx.arc(x - w * .32, y - h * .18, h * .08, 0, 7); cx.arc(x + w * .32, y - h * .18, h * .08, 0, 7); cx.fill(); cx.shadowBlur = 0; } }
  // visão de cima (projetor no chão): obstáculos descem até a zona do jogador
  function obstChao(W, H, u) {
    const cx = G.cx; const ZY = H * .8, VEL = H * .25; const L = W * .2; const xs = f => W / 2 + f * L;
    const pu = pulso(); cx.lineWidth = 4 + 5 * pu; [-1.5, -.5, .5, 1.5].forEach((f, i) => { brilho(i % 3 ? '#F472B6' : '#22D3EE', 20 + 40 * pu); cx.strokeStyle = i % 3 ? '#F472B6' : '#22D3EE'; cx.beginPath(); cx.moveTo(xs(f), 0); cx.lineTo(xs(f), H); cx.stroke(); });
    cx.shadowBlur = 0; for (let y = (G.t * VEL) % (H / 10); y < H; y += H / 10) { cx.fillStyle = 'rgba(165,180,252,.15)'; cx.fillRect(xs(-1.5), y, L * 3, 2); }
    brilho('#A3E635', 25); cx.strokeStyle = '#A3E635'; cx.lineWidth = 5; cx.strokeRect(xs(-1.5), ZY, L * 3, H * .17); cx.shadowBlur = 0; txt('ZONA DO JOGADOR', W / 2, ZY + H * .085, 3.2 * u, 'rgba(163,230,53,.55)');
    G.objs.forEach(o => { const y = ZY - (o.tc - G.t) * VEL; if (y < -H * .3 || y > H + 40) return; const fs = o.tipo === 'desvia' ? o.bloq : null;
      if (o.tipo === 'trem') { const c = NEON[o.i % 6]; brilho(c, 35); cx.fillStyle = c; cx.fillRect(xs(-1.3), y - H * .09, L * 2.6, H * .09); cx.shadowBlur = 0; cx.fillStyle = NEON[(o.i + 2) % 6]; cx.fillRect(xs(-1.3), y - H * .09, L * 2.6, H * .02); cx.fillStyle = '#1E3A8A'; [-0.8, 0, .8].forEach(f => cx.fillRect(xs(f) - L * .28, y - H * .065, L * .56, H * .035)); if (o.i === 0) { brilho('#FEF9C3', 30); cx.fillStyle = '#FEF9C3'; cx.beginPath(); cx.arc(xs(-.9), y - 4, H * .012, 0, 7); cx.arc(xs(.9), y - 4, H * .012, 0, 7); cx.fill(); cx.shadowBlur = 0; } }
      else if (fs) fs.forEach(f => { brilho('#F472B6', 25); cx.fillStyle = 'rgba(244,114,182,.9)'; cx.fillRect(xs(f) - L * .45, y - H * .07, L * .9, H * .07); cx.shadowBlur = 0; });
      else { brilho('#FB923C', 30); cx.fillStyle = '#FB923C'; cx.fillRect(xs(-1.45), y - H * .025, L * 2.9, H * .025); cx.shadowBlur = 0; }
      if (o.tipo === 'desvia' && y < ZY) txt('▼', xs(o.livre), Math.max(H * .08, y - H * .02), 7 * u, '#A3E635');
      if (!o.feito && o.tc - G.t < 1.6 && o.tc - G.t > 0 && !(o.tipo === 'trem' && o.i > 0)) txt(AVISO[o.tipo], W / 2, H * .1, 8 * u, o.tipo === 'desvia' ? '#F472B6' : '#FB923C'); });
    if (G.cam && S.base) { brilho('#22D3EE', 25); cx.fillStyle = '#22D3EE'; cx.beginPath(); cx.arc(xs(S.faixa), ZY + H * .085, H * .03 * (S.pulando ? 1.5 : 1), 0, 7); cx.fill(); cx.shadowBlur = 0; }
  }
  function pulacorDes(W, H, u) {
    const cx = G.cx, pc = G.pc; if (!pc) return; const chao = G.vista === 'chao'; const pu = pulso();
    const falta = Math.max(0, pc.pouso - G.t), bat = Math.ceil(falta / pc.p - 1e-3);
    const L = Math.min(W / 3.6, H * (chao ? .5 : .42)), y = chao ? H * .58 : H * .62, gap = L * .12;
    pc.cores.forEach((c, i) => { const f = i - 1; const x = W / 2 + f * (L + gap); const alvo = f === pc.alvo; const esc = alvo ? 1 + .06 * pu : .92;
      const w = L * esc, h = L * esc * (chao ? 1 : .62); cx.globalAlpha = alvo ? 1 : .35; brilho(c[1], alvo ? 50 + 50 * pu : 8); cx.fillStyle = c[1];
      cx.beginPath(); cx.roundRect ? cx.roundRect(x - w / 2, y - h / 2, w, h, L * .08) : cx.rect(x - w / 2, y - h / 2, w, h); cx.fill(); cx.shadowBlur = 0; cx.globalAlpha = 1;
      if (alvo) { cx.strokeStyle = '#fff'; cx.lineWidth = 6 + 6 * pu; cx.stroke(); if (bat <= 3 && bat >= 1 && pc.n >= 4) txt(String(bat), x, y, h * .55, '#fff'); }
      txt(c[0], x, y + h / 2 + 5 * u, 4.2 * u, alvo ? '#fff' : 'rgba(255,255,255,.5)');
      if (G.cam && S.base && S.faixa === f) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y - h / 2 - 3 * u, 1.8 * u, 0, 7); cx.fill(); } });
    const a = pc.cores[pc.alvo + 1]; if (a) txt(falta < pc.p * .6 ? 'PULA!' : a[0].toUpperCase() + '!', W / 2, H * .17, 11 * u, a[1]);
    // bolinhas das batidas até o pulo
    const n = pc.n, feitas = n - bat; for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * 5 * u; cx.fillStyle = i < feitas ? (a ? a[1] : '#fff') : 'rgba(255,255,255,.2)'; cx.beginPath(); cx.arc(x, H * .93, (i === n - 1 ? 1.6 : 1.1) * u, 0, 7); cx.fill(); }
  }
  function zonasDes(W, H, u) {
    const cx = G.cx, z = G.zona; const lava = G.J.tema === 'lava'; const chao = G.vista === 'chao';
    if (lava) { for (let i = 0; i < 14; i++) { const x = (i * 137 + G.t * 40) % W, y = H * (.2 + (i * 53 % 80) / 100); const r = (6 + i % 5) * u; const gr = cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(251,146,60,.55)'); gr.addColorStop(1, 'rgba(239,68,68,0)'); cx.fillStyle = gr; cx.fillRect(x - r, y - r, r * 2, r * 2); } }
    const cy = chao ? H * .52 : H * .58, R = Math.min(W / 7.5, H * (chao ? .24 : .19));
    [-1, 0, 1].forEach(f => { const x = W / 2 + f * W * .3; const alvo = z.fase === 'vai' && z.alvo === f;
      const cor = lava ? (alvo ? '#E0F2FE' : '#475569') : (z.cores[f + 1] ? z.cores[f + 1][1] : '#334155');
      brilho(alvo ? (lava ? '#38BDF8' : cor) : cor, alvo ? 60 : 12); cx.fillStyle = cor; cx.globalAlpha = lava || alvo || z.fase !== 'vai' ? 1 : .45;
      cx.beginPath(); lava ? cx.ellipse(x, cy, R * 1.1, R * .75, 0, 0, 7) : cx.arc(x, cy, R, 0, 7); cx.fill(); cx.globalAlpha = 1; cx.shadowBlur = 0;
      if (alvo) { cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.beginPath(); lava ? cx.ellipse(x, cy, R * 1.1 + 10, R * .75 + 10, 0, 0, 7) : cx.arc(x, cy, R + 10, 0, 7); cx.stroke(); }
      if (!lava && z.cores[f + 1]) txt(z.cores[f + 1][0], x, cy + R + 5 * u, 4.5 * u, '#fff');
      if (G.cam && S.base && S.faixa === f) { brilho('#fff', 20); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, cy, R * .18, 0, 7); cx.fill(); cx.shadowBlur = 0; } });
    if (z.fase === 'vai') { const pct = Math.max(0, z.ate / z.janela); cx.fillStyle = 'rgba(255,255,255,.15)'; cx.fillRect(W * .2, H * .94, W * .6, 2 * u); cx.fillStyle = pct > .3 ? '#A3E635' : '#FB923C'; cx.fillRect(W * .2, H * .94, W * .6 * pct, 2 * u);
      txt(lava ? 'Pule para a pedra que brilha!' : z.cores[z.alvo + 1][0].toUpperCase() + '!', W / 2, H * .2, (lava ? 6 : 11) * u, lava ? '#38BDF8' : z.cores[z.alvo + 1][1]); }
  }
  function estatuaDes(W, H, u) {
    const cx = G.cx, e = G.est;
    if (e.fase === 'danca') { for (let i = 0; i < 9; i++) { const a = G.t * (1 + i * .13) + i; const x = W / 2 + Math.cos(a) * W * .38, y = H * .55 + Math.sin(a * 1.3) * H * .35; const r = (8 + i % 4 * 3) * u; const gr = cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, NEON[i % 6] + 'AA'); gr.addColorStop(1, NEON[i % 6] + '00'); cx.fillStyle = gr; cx.fillRect(x - r, y - r, r * 2, r * 2); }
      txt('♪ ♫ ♪', W / 2, H * .38, 10 * u, '#FACC15'); txt(e.prompt, W / 2, H * .6, 7 * u, '#fff'); }
    else { cx.fillStyle = 'rgba(56,189,248,.12)'; cx.fillRect(0, 0, W, H); txt('ESTÁTUA!', W / 2, H * .45, 16 * u, '#38BDF8'); txt('Não se mexa…', W / 2, H * .62, 5 * u, '#E0F2FE'); }
  }

  F.telas = F.telas || {};
  F.movTV = id => { if (!JOGOS[id]) return false; telaConfig(id); return true; };
  F.movTVjogos = JOGOS;
  F.movTVestado = () => G; // para conferência (não muda nada no jogo)
})();
