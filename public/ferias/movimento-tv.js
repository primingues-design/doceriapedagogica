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
    'tv-cores': { oculto: true, t: 'Pise na cor', ico: '1F308', r: 'Três cores aparecem. Quando ouvir o nome de uma, corra para o lado dela!', motor: 'zonas', tema: 'cores' },
    'tv-lava': { t: 'O chão é lava', ico: '1F30B', r: 'O chão virou lava! Pule para a pedra que brilha antes que o tempo acabe.', motor: 'zonas', tema: 'lava' },
    'tv-pulacor': { t: 'Pula nas cores', ico: '1F3B5', r: 'Uma cor acende no ritmo da música: pule em cima dela! A música vai acelerando… até onde você aguenta?', motor: 'pulacor', mus: 'jump', simples: true },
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

  F.extras = (F.extras || []).concat(Object.entries(JOGOS).filter(([, j]) => !j.oculto).map(([id, j]) => ({ id, amb: 'mov', t: j.t + ' (TV ou projetor)', r: j.r, href: '#/movimento/' + id, ico: j.ico,
    idade: ['3-5', '6-7', '8-9', '10-12', 'fam'], tempo: 15, part: ['so', 'irmaos', 'amigos', 'familia'], mat: ['tela'], tipo: ['mov', 'coop'], busca: 'jogo movimento tv projetor corpo pular dançar camera ' + j.t,
    materiais: ['TV, projetor ou tela grande', 'Espaço livre de uns 2 metros', 'Câmera (opcional)'], comeco: ['Espelhe a tela na TV ou ligue o projetor.', 'Afaste os móveis e fique na frente da tela.', 'Toque em "Começar em tela cheia" e mexa o corpo!'] })));

  /* ═════════ tela de configuração ═════════ */
  function telaConfig(id) {
    const u = U(), esc = u.esc; const J = JOGOS[id]; u.marcaUlt(id);
    if (J.simples) return telaSimples(id);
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
  // tela enxuta: só onde aparece, nível e Jogar (a música já vem com o jogo)
  const NIV3 = [['facil', 'Fácil', 'Pulos mais espaçados'], ['medio', 'Médio', 'O ritmo aperta'], ['rapido', 'Difícil', 'Pula-pula sem parar!']];
  function telaSimples(id) {
    const u = U(), esc = u.esc, J = JOGOS[id]; cfg._jogo = id; cfg.musica = J.mus;
    if (!['facil', 'medio', 'rapido'].includes(cfg.nivel)) cfg.nivel = 'medio';
    const bt = (k, v, html, cls) => `<button class="${cls}${String(cfg[k]) === String(v) ? ' on' : ''}" data-tk="${k}" data-tv="${v}">${html}</button>`;
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dz pc-cfg">
      <div class="pc-hero"><div class="pc-hero-txt"><span class="pc-tag">Jogo de movimento · TV ou projetor</span><h2>${esc(J.t)}</h2><p>${esc(J.r)}</p></div>${heroPC()}</div>
      <div class="pc-bloco"><span class="pc-n">1 · Onde vai aparecer?</span><div class="tv-vistas">${[['tv', 'Na TV', 'As cores aparecem grandes na tela, na frente da criança.'], ['chao', 'No chão, com projetor', '4 círculos de luz no chão, para pular em cima de verdade.']].map(([v, t, d]) => bt('vista', v, `${miniPC(v)}<b>${t}</b><span>${d}</span>`, 'tv-vista')).join('')}</div></div>
      <div class="pc-bloco"><span class="pc-n">2 · Nível</span><div class="pc-niv">${NIV3.map(([v, t, d]) => bt('nivel', v, `<b>${t}</b><span>${d}</span>`, 'pc-nv')).join('')}</div></div>
      <div class="pc-voz"><span>🗣️ Voz falando as cores:</span>${[[true, 'Ligada'], [false, 'Desligada']].map(([v, t]) => bt('voz', v, t, 'chip')).join('')}</div>
      <button class="bt bt-p tv-ir pc-ir" id="tvIr">▶ Jogar</button>
      <details class="pc-mais"><summary>Câmera, volume e como montar</summary>
        <div class="fg"><span class="fg-n">Câmera (opcional)</span><div class="chips">${[[false, 'Sem câmera'], [true, 'Com câmera: o jogo confere']].map(([v, t]) => bt('cam', v, t, 'chip')).join('')}</div>
          <p class="peq tv-priv">${cfg.cam ? '🔒 Tudo acontece neste aparelho: nenhuma imagem é gravada, guardada ou enviada. Na tela aparece só um bonequinho de palitos. Com câmera, as cores ficam em fila (esquerda, meio e direita).' : 'Sem câmera, o jogo mostra e fala a cor. Ninguém perde: vale a diversão.'}</p></div>
        <div class="fg"><span class="fg-n">Volume da música</span><div class="chips">${VOLS.map(([v, t]) => bt('vol', v, t, 'chip')).join('')}</div></div>
        <div class="seg"><b>Como montar</b><ul><li>Espelhe a tela na TV (cabo HDMI ou Chromecast) ou aponte o projetor para o chão.</li><li>Afaste móveis com quinas e tire tapetes que escorregam.</li><li>Um adulto por perto e água à mão: o jogo cansa!</li></ul></div>
      </details></div></div>`;
    u.$$('[data-tk]').forEach(b => b.onclick = () => { const k = b.dataset.tk; let v = b.dataset.tv; if (v === 'true' || v === 'false') v = v === 'true'; else if (k === 'vol') v = +v; cfg[k] = v; if (F.musica) F.musica.volume(cfg.vol); const d = u.$('.pc-mais'), ab = d && d.open; telaSimples(id); if (ab) u.$('.pc-mais').open = true; });
    u.$('#tvIr').onclick = () => { if (F.musica) F.musica.parar(0); abrirPalco(id); };
  }
  const miniPC = v => v === 'tv'
    ? '<svg viewBox="0 0 120 70"><rect x="14" y="4" width="92" height="50" rx="4" fill="#0A0B1E"/><path d="M50 54h20l6 10H44z" fill="#9CA3AF"/><line x1="14" y1="22" x2="106" y2="22" stroke="#FF3DB8" stroke-width="1.5"/><ellipse cx="34" cy="40" rx="11" ry="4.5" fill="none" stroke="#FF3DB8" stroke-width="2"/><ellipse cx="60" cy="40" rx="11" ry="4.5" fill="#2FD5FF" stroke="#fff" stroke-width="2"/><ellipse cx="86" cy="40" rx="11" ry="4.5" fill="none" stroke="#FFE53D" stroke-width="2"/></svg>'
    : '<svg viewBox="0 0 120 70"><path d="M8 66l18-46h68l18 46z" fill="#0A0B1E"/><rect x="50" y="2" width="20" height="9" rx="3" fill="#6B7280"/><path d="M55 11l-10 12M65 11l10 12" stroke="#FDE68A" stroke-width="1.5" stroke-dasharray="2 2"/><ellipse cx="46" cy="34" rx="9" ry="5" fill="none" stroke="#FF3DB8" stroke-width="2"/><ellipse cx="74" cy="34" rx="9" ry="5" fill="#2FD5FF" stroke="#fff" stroke-width="2"/><ellipse cx="42" cy="53" rx="11" ry="6" fill="none" stroke="#3DFF8A" stroke-width="2"/><ellipse cx="78" cy="53" rx="11" ry="6" fill="none" stroke="#FFE53D" stroke-width="2"/></svg>';
  const heroPC = () => `<svg class="pc-hero-svg" viewBox="0 0 200 120" aria-hidden="true"><defs><filter id="pcg" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="200" height="120" rx="14" fill="#0A0B1E"/><g stroke="#7C3AED" stroke-opacity=".5" stroke-width=".8">${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => `<line x1="${100 + i * 8}" y1="40" x2="${100 + i * 55}" y2="120"/>`).join('')}${[50, 64, 84, 110].map(y => `<line x1="0" y1="${y}" x2="200" y2="${y}"/>`).join('')}</g>
    <line x1="0" y1="40" x2="200" y2="40" stroke="#FF3DB8" stroke-width="1.6" filter="url(#pcg)"/>
    <g filter="url(#pcg)" stroke-width="3"><ellipse cx="42" cy="92" rx="26" ry="9.5" stroke="#FF3DB8" fill="#FF3DB8" fill-opacity=".2"/><ellipse cx="100" cy="92" rx="26" ry="9.5" stroke="#fff" fill="#2FD5FF" fill-opacity=".85"/><ellipse cx="158" cy="92" rx="26" ry="9.5" stroke="#FFE53D" fill="#FFE53D" fill-opacity=".2"/><ellipse cx="100" cy="92" rx="37" ry="13.5" stroke="#2FD5FF" fill="none" stroke-width="1.4"/></g>
    <text x="100" y="27" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="18" fill="#2FD5FF" filter="url(#pcg)">AZUL!</text></svg>`;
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
      if (G.J.motor === 'pulacor') try { mu.volume(cfg.vol); await mu.tocarAcelerando(G.J.mus, 2, PLANO[cfg.nivel].vel[0]); const g = mu.grade(), r = mu.relogio() || 0; G.sinc = { p: g.p, T0: mu.proxBatida(Math.max(0, r) + 3.4, 4) }; }
      catch (err) { msg.hidden = false; msg.innerHTML = '<b>Não consegui tocar a música.</b><span>Vamos jogar sem ela.</span>'; await new Promise(ok => setTimeout(ok, 1800)); }
      else try { mu.volume(cfg.vol); await mu.tocar(e, MULT[cfg.nivel], null, 0, ehArq() ? cfg.vezes : 0); const g = mu.grade(); const r = mu.relogio() || 0; if (g) G.sinc = { p: g.p, T0: mu.proxBatida(Math.max(0, r) + 3.4, 4) }; }
      catch (err) { msg.hidden = false; msg.innerHTML = '<b>Não consegui tocar a música.</b><span>Vamos jogar sem ela.</span>'; await new Promise(ok => setTimeout(ok, 1800)); }
      clearTimeout(tm); msg.hidden = true;
    }
    if (!G || G.fim) return; G.fase = 'prep'; G.conta = G.sinc ? 99 : 3.99; fala('Prepare-se!');
  }
  function comeca() { const gr = F.musica && F.musica.grade(); G.fimT = G.sinc && gr && gr.vezes ? gr.fimJogo - G.sinc.T0 : (G.J.motor === 'estatua' && F.musica && F.musica.MUSICAS[estiloAtual()] ? Infinity : al(cfg.dur, 4)); if (G.J.motor !== 'estatua' && !G.sinc) musica(true); if (G.J.motor === 'estatua') { G.est = { fase: 'danca', ate: 6 + G.r() * 4, prompt: PROMPTS[0] }; musica(true); fala('Dance!'); } if (G.J.motor === 'pulacor') { G.pc = null; if (!isFinite(G.fimT)) G.fimT = 192 * (G.sinc ? G.sinc.p : .47); }
    if (G.J.motor === 'zonas') { G.zona = { fase: 'intervalo', quando: al(.4, 2), ate: .5, alvo: 1, cores: [] }; } }
  function efeito(ok, txt) { G.total++; if (ok) G.pontos++; G.efeito = { ok, txt: txt || (ok ? 'Boa!' : 'Quase!'), t: .9 }; som(ok ? 1046 : 220, ok ? .18 : .3, ok ? 'sine' : 'square', ok ? .15 : .07); }
  function terminar() {
    G.fim = true; const gr = F.musica && F.musica.tocando() && F.musica.grade(); const natural = !!(gr && gr.vezes); if (!natural) musica(false); else F.musica.pausar(false); const pct = G.total ? G.pontos / G.total : 1; setTimeout(() => { if (natural) return; if (F.musica) F.musica.vitoria(); else { som(784, .2); setTimeout(() => som(1046, .4), 200); } }, 350);
    fala(G.pc ? `Uau! Você deu ${G.pc.pulos} pulos!` : G.cam ? `Muito bem! Você acertou ${G.pontos} de ${G.total}.` : 'Muito bem! Agora beba água e respire fundo.');
    const msg = G.p.querySelector('.tv-msg'); msg.hidden = false;
    msg.innerHTML = `<b>${pct >= .7 ? 'Arrasou!' : 'Muito bem!'}</b><span>${G.pc ? `Você deu <em class="pc-num">${G.pc.pulos}</em> pulos${G.cam ? ` e acertou ${G.pontos} de ${G.total} cores` : ''}!` : G.cam ? `Você acertou ${G.pontos} de ${G.total}.` : `Você enfrentou ${G.total} desafios!`}</span><span class="tv-pausa">Pausa ativa: beba água e respire fundo 3 vezes.</span><div class="tv-fim-b"><button class="tv-b tv-b-p" data-f="de-novo">Jogar de novo</button><button class="tv-b" data-f="sair">Sair</button></div>`;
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

  /* ── motor 4: pula nas cores ──
     A música começa tranquila e acelera a cada 8 compassos (sem mudar o tom). A cor certa acende; o pouso cai em cima da batida.
     "Pulinhos": entre uma cor e outra, a criança pula no lugar, no ritmo. Cansa e diverte. */
  const PC_CORES = [['Rosa', '#FF3DB8', 784], ['Azul', '#2FD5FF', 659], ['Verde', '#3DFF8A', 523], ['Amarelo', '#FFE53D', 880]];
  // por fase (8 compassos cada): velocidade da música, batidas entre uma cor e outra, pulinhos no lugar (de quantas em quantas batidas; 0 = sem)
  const PLANO = {
    facil: { vel: [1, 1.04, 1.08, 1.12, 1.16, 1.2], n: [8, 4, 4, 4, 4, 4], pul: [0, 0, 0, 2, 2, 2] },
    medio: { vel: [1, 1.06, 1.12, 1.18, 1.24, 1.3], n: [4, 4, 2, 4, 2, 2], pul: [0, 0, 0, 1, 0, 1] },
    rapido: { vel: [1.04, 1.1, 1.16, 1.22, 1.28, 1.34], n: [4, 2, 2, 2, 2, 2], pul: [0, 0, 1, 0, 1, 1] },
  };
  // posições: em fila (TV, ou com câmera, que só enxerga esquerda/meio/direita) ou 2x2 no chão
  function padsPC() {
    const fila = G.vista !== 'chao' || G.cam;
    return fila ? [-1, 0, 1].map(f => ({ f, gx: f, gy: 0 })) : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([gx, gy]) => ({ f: null, gx, gy }));
  }
  function atuPulacor() {
    const p = G.sinc ? G.sinc.p : .5, PL = PLANO[cfg.nivel] || PLANO.medio, mu = F.musica;
    if (!G.pc) {
      const pads = padsPC(); const cores = PC_CORES.slice().sort(() => G.r() - .5); pads.forEach((d, i) => d.cor = cores[i]);
      G.pc = { p, PL, pads, est: 0, alvo: -1, pouso: 0, n: 4, pul: 0, ultB: -1, pulos: 0, conta: 0, acabou: false, fx: [], hop: -1e9, banner: 0 };
      chamaCor(4 * p); return;
    }
    const pc = G.pc; const est = Math.min(PL.vel.length - 1, Math.floor(G.t / p / 32 + 1e-6));
    if (est > pc.est) {
      pc.est = est; if (mu) mu.velocidade(PL.vel[est]); pc.banner = performance.now(); fala('Mais rápido!'); subida();
      const cs = pc.pads.map(d => d.cor).sort(() => G.r() - .5); pc.pads.forEach((d, i) => d.cor = cs[i]); // as cores trocam de lugar
    }
    const b = Math.floor((G.t + 1e-3) / p);
    if (b !== pc.ultB) {
      pc.ultB = b; const falta = Math.round((pc.pouso - b * p) / p), passou = pc.n - falta;
      if (falta >= 1 && pc.pul && passou > 0 && passou % pc.pul === 0) { pc.pulos++; pc.hop = performance.now(); som(1318, .05, 'sine', .05); }
      else if (falta >= 1 && falta <= 3 && pc.n >= 4 && !pc.pul) som(660 + (3 - falta) * 110, .07, 'sine', .07);
    }
    if (G.t >= pc.pouso - 1e-3 && !pc.acabou) {
      const d = pc.pads[pc.alvo]; const ok = !G.cam || !S.base || d.f === null || S.faixa === d.f;
      G.total++; if (ok) G.pontos++; pc.pulos++; pc.conta++; som(ok ? 1046 : 260, .12, ok ? 'triangle' : 'square', ok ? .12 : .06);
      pc.fx.push({ t: performance.now(), i: pc.alvo, ok, txt: ok ? ['Boa!', 'Isso!', 'Uhuu!', 'Show!'][pc.conta % 4] : 'Quase!' });
      const vel = PL.vel[pc.est]; let n = PL.n[pc.est]; while (n * p / vel < .62) n *= 2; // nunca menos de ~0,6 s para trocar de cor
      const prox = pc.pouso + n * p;
      if (prox > G.fimT + 1e-3) { pc.acabou = true; return; }
      pc.n = n; pc.pul = PL.pul[pc.est]; if (pc.pul && pc.pul * p / vel < .3) pc.pul = 0;
      chamaCor(prox);
    }
  }
  function chamaCor(pouso) {
    const pc = G.pc; let a; do { a = Math.floor(G.r() * pc.pads.length); } while (a === pc.alvo); pc.alvo = a; pc.pouso = pouso;
    const c = pc.pads[a].cor; som(c[2], .14, 'triangle', .11);
    const real = (pouso - G.t) / (F.musica ? F.musica.velocidadeAtual() : 1); if (real >= 1.4) fala(c[0] + '!'); // no ritmo rápido não dá tempo de falar: vale a cor e o som
  }
  function subida() { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(1400, t + .45); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .1); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .55); }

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
    if (G.fase === 'prep' && G.J.motor === 'pulacor') fundoPC(W, H, u, 1);
    if (G.fase === 'prep' && G.conta > 0) { txt(G.J.t, W / 2, H * .3, 6 * u, '#fff'); if (G.conta > 3) txt('Prepare-se…', W / 2, H * .55, 9 * u, '#A5B4FC'); else txt(String(Math.ceil(G.conta)), W / 2, H * .55, 22 * u, NEON[Math.ceil(G.conta) % 6]); if (G.vista === 'chao' && G.J.motor === 'obst') txt('Fique na zona do jogador, embaixo', W / 2, H * .78, 3.6 * u, '#A5B4FC'); }
    if (G.efeito) { cx.globalAlpha = Math.min(1, G.efeito.t * 2); txt(G.efeito.txt, W / 2, H * .3, 10 * u, G.efeito.ok ? '#A3E635' : '#FB923C'); cx.globalAlpha = 1; }
    if (G.fase === 'jogo' && G.J.motor !== 'pulacor') { cx.textAlign = 'left'; txt(`⭐ ${G.pontos}`, 3 * u, 6 * u, 5 * u, '#FACC15', 'left'); cx.textAlign = 'right'; txt(`${restante()} s`, W - 3 * u, 6 * u, 5 * u, '#fff', 'right'); }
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
  /* ── desenho do Pula nas cores (neon) ── */
  function fundoPC(W, H, u, vel) {
    const cx = G.cx, pu = pulso();
    if (G.vista === 'chao') { // projetor no chão: pontinhos de luz pulsando na batida
      for (let y = H * .05; y < H; y += 6 * u) for (let x = (y / (6 * u)) % 2 * 3 * u; x < W; x += 6 * u) { cx.fillStyle = `rgba(178,107,255,${.12 + .25 * pu})`; cx.fillRect(x, y, .5 * u, .5 * u); }
      return;
    }
    const hy = H * .32;
    const g = cx.createRadialGradient(W / 2, hy, 0, W / 2, hy, W * .7); g.addColorStop(0, 'rgba(124,58,237,.38)'); g.addColorStop(1, 'rgba(124,58,237,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = `rgba(178,107,255,${.22 + .3 * pu})`; cx.lineWidth = 1.5 + 2 * pu;
    for (let i = -12; i <= 12; i++) { cx.beginPath(); cx.moveTo(W / 2 + i * W * .02, hy); cx.lineTo(W / 2 + i * W * .16, H); cx.stroke(); }
    // linhas do chão vindo na direção da criança: correm mais quando a música acelera
    const sp = ((G.t || 0) * 1.2 * (vel || 1)) % 1;
    for (let k = 0; k < 12; k++) { const z = (k + 1 - sp) / 12; const y = hy + (H - hy) * z * z; cx.globalAlpha = z; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
    cx.globalAlpha = 1; brilho('#FF3DB8', 30); cx.strokeStyle = '#FF3DB8'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, hy); cx.lineTo(W, hy); cx.stroke(); cx.shadowBlur = 0;
  }
  function geoPC(W, H, d) {
    if (G.vista !== 'chao') { const rx = Math.min(W * .13, H * .3); return { x: W / 2 + d.gx * W * .3, y: H * .72, rx, ry: rx * .36 }; }
    if (G.pc.pads.length === 3) { const r = Math.min(W * .13, H * .22); return { x: W / 2 + d.gx * W * .3, y: H * .6, rx: r, ry: r }; }
    const r = Math.min(W * .12, H * .17); return { x: W / 2 + d.gx * W * .16, y: H * .6 + d.gy * H * .2, rx: r, ry: r };
  }
  function pulacorDes(W, H, u) {
    const cx = G.cx, pc = G.pc, agora = performance.now(), mu = F.musica, vel = mu ? mu.velocidadeAtual() : 1, chao = G.vista === 'chao';
    fundoPC(W, H, u, vel); if (!pc) return;
    const pu = pulso(), p = pc.p, falta = Math.max(0, pc.pouso - G.t), bat = Math.ceil(falta / p - 1e-3), q = Math.min(1, falta / (pc.n * p));
    const hop = Math.max(0, 1 - (agora - pc.hop) / 260);
    pc.pads.forEach((d, i) => {
      const g = geoPC(W, H, d), c = d.cor[1], alvo = i === pc.alvo && !pc.acabou;
      const k = alvo ? 1 + .05 * pu + .08 * hop : 1, rx = g.rx * k, ry = g.ry * k, y = g.y - (alvo ? hop * g.ry * .25 : 0);
      const gr = cx.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, c + (alvo ? 'EE' : '2A')); gr.addColorStop(.7, c + (alvo ? '88' : '16')); gr.addColorStop(1, c + '00');
      cx.save(); cx.translate(g.x, y); cx.scale(1, ry / rx); cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, rx * 1.05, 0, 7); cx.fill(); cx.restore();
      brilho(c, alvo ? 40 + 40 * pu : 14); cx.globalAlpha = alvo ? 1 : .5;
      cx.strokeStyle = alvo ? '#fff' : c; cx.lineWidth = (alvo ? 1.4 : .9) * u; cx.beginPath(); cx.ellipse(g.x, y, rx, ry, 0, 0, 7); cx.stroke();
      cx.strokeStyle = c; cx.lineWidth = (alvo ? .7 : .45) * u; cx.beginPath(); cx.ellipse(g.x, y, rx * .8, ry * .8, 0, 0, 7); cx.stroke(); cx.globalAlpha = 1; cx.shadowBlur = 0;
      if (alvo) { // anel que encolhe e encaixa na cor exatamente na hora do pulo
        const e = 1 + 1.4 * q; cx.globalAlpha = .25 + .75 * (1 - q); brilho(c, 30); cx.strokeStyle = c; cx.lineWidth = (.6 + 1.2 * (1 - q)) * u; cx.beginPath(); cx.ellipse(g.x, y, rx * e, ry * e, 0, 0, 7); cx.stroke(); cx.shadowBlur = 0; cx.globalAlpha = 1;
        if (bat >= 1 && bat <= 3 && pc.n >= 4 && !pc.pul) txt(String(bat), g.x, y, Math.min(rx, ry * 1.8) * .9, '#fff');
        if (hop > 0) txt('PULA!', g.x, y - ry - 4 * u, 4.5 * u, '#fff');
      }
      if (!chao) txt(d.cor[0], g.x, g.y + g.ry + 5 * u, 3.6 * u, alvo ? c : c + '88');
      if (G.cam && S.base && d.f === S.faixa) { brilho('#fff', 20); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(g.x, g.y, g.rx * .16, g.ry * .16, 0, 0, 7); cx.fill(); cx.shadowBlur = 0; }
    });
    // pouso: onda de luz + faíscas
    pc.fx = pc.fx.filter(f => agora - f.t < 800);
    pc.fx.forEach(f => {
      const d = pc.pads[f.i], g = geoPC(W, H, d), c = d.cor[1], a = (agora - f.t) / 800;
      cx.globalAlpha = 1 - a; brilho(c, 30); cx.strokeStyle = c; cx.lineWidth = 1.2 * u * (1 - a); cx.beginPath(); cx.ellipse(g.x, g.y, g.rx * (1 + a * 1.2), g.ry * (1 + a * 1.2), 0, 0, 7); cx.stroke();
      for (let j = 0; j < 22; j++) { const ang = j / 22 * 6.283 + (f.t % 7), r = a * (1.6 + (j % 3) * .35); cx.fillStyle = j % 3 ? c : '#fff'; cx.beginPath(); cx.arc(g.x + Math.cos(ang) * g.rx * r, g.y + Math.sin(ang) * g.ry * r - a * a * 10 * u * (j % 2), Math.max(.1, 1.1 - a) * u, 0, 7); cx.fill(); }
      cx.shadowBlur = 0; txt(f.txt, g.x, g.y - g.ry - 7 * u - a * 6 * u, 5 * u, f.ok ? '#fff' : '#FF8A2B'); cx.globalAlpha = 1;
    });
    // a cor chamada, bem grande
    const a = pc.pads[pc.alvo] && pc.pads[pc.alvo].cor;
    if (a && !pc.acabou) txt(falta < p * .55 ? 'PULA!' : a[0].toUpperCase() + '!', W / 2, H * (chao ? .115 : .16), (chao ? 7.5 : 12) * u * (1 + .06 * pu), a[1]);
    // placar: pulos (esquerda), velocidade (direita), música (embaixo)
    txt(String(pc.pulos), 4 * u, 6.5 * u, 7 * u, '#fff', 'left'); txt('pulos', 4 * u, 12 * u, 2.6 * u, '#C4B5FD', 'left');
    const nv = pc.PL.vel.length, CV = ['#3DFF8A', '#A3FF3D', '#FFE53D', '#FFB13D', '#FF6A3D', '#FF3DB8'];
    for (let i = 0; i < nv; i++) { const on = i <= pc.est, x = W - 4 * u - (nv - i) * 3.2 * u, h = (2 + i * 1.1) * u; if (on) brilho(CV[i], i === pc.est ? 18 + 20 * pu : 8); cx.fillStyle = on ? CV[i] : 'rgba(255,255,255,.12)'; cx.fillRect(x, 9.5 * u - h, 2.4 * u, h); cx.shadowBlur = 0; }
    txt(pc.est === nv - 1 ? 'VELOCIDADE MÁXIMA!' : 'velocidade', W - 4 * u, 12 * u, 2.6 * u, pc.est === nv - 1 ? '#FF3DB8' : '#C4B5FD', 'right');
    const pr = Math.max(0, Math.min(1, G.t / G.fimT)); cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fillRect(W * .25, H - 2.6 * u, W * .5, .7 * u); brilho('#2FD5FF', 12); cx.fillStyle = '#2FD5FF'; cx.fillRect(W * .25, H - 2.6 * u, W * .5 * pr, .7 * u); cx.shadowBlur = 0;
    // "MAIS RÁPIDO!"
    const bt = (agora - pc.banner) / 1400;
    if (pc.banner && bt < 1) { cx.fillStyle = `rgba(255,61,184,${.35 * (1 - bt) * (1 - bt)})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = bt < .8 ? 1 : (1 - bt) * 5; txt('MAIS RÁPIDO!', W / 2, H * .42, 14 * u * (.7 + .3 * Math.min(1, bt * 5)), '#FF3DB8'); cx.globalAlpha = 1; }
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
