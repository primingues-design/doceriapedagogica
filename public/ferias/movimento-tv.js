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
    'tv-obstaculos': { oculto: true, t: 'Pista de obstáculos', ico: '1F3C3', r: 'Os obstáculos vêm chegando: pule as barreiras, abaixe embaixo das pontes e mude de lado para fugir dos blocos.', motor: 'obst', tipos: ['pula', 'abaixa', 'desvia'] },
    'tv-trem': { t: 'Corrida de obstáculos', ico: '1F682', r: 'A pista neon vem a toda velocidade: pule os cavaletes, abaixe nos arcos, fuja do trem e pegue as moedas!', motor: 'corrida', mus: 'play-all-day', simples: true },
    'tv-cores': { oculto: true, t: 'Pise na cor', ico: '1F308', r: 'Três cores aparecem. Quando ouvir o nome de uma, corra para o lado dela!', motor: 'zonas', tema: 'cores' },
    'tv-lava': { t: 'O chão é lava', ico: '1F30B', r: 'O chão virou lava! Pule para a pedra segura, que brilha em azul, no ritmo da música. E a lava vai esquentando…', motor: 'pulacor', tema: 'lava', mus: 'floor-is-lava', simples: true },
    'tv-pulacor': { t: 'Pula nas cores', ico: '1F3B5', r: 'Uma cor acende no ritmo da música: pule em cima dela! A música vai acelerando… até onde você aguenta?', motor: 'pulacor', mus: 'jump', simples: true },
    'tv-estatua': { t: 'Dança e estátua', ico: '1F57A', r: 'O dançarino neon mostra o passo: dance junto! Quando a música parar… ESTÁTUA! E cada estátua tem uma pose diferente.', motor: 'danca', mus: 'dance-superstar', simples: true },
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
  const TXS = {
    pulacor: { vezes: 2, vistas: [['tv', 'Na TV', 'As cores aparecem grandes na tela, na frente da criança.'], ['chao', 'No chão, com projetor', '4 círculos de luz no chão, para pular em cima de verdade.']], niv: ['Pulos mais espaçados', 'O ritmo aperta', 'Pula-pula sem parar!'], voz: '🗣️ Voz falando as cores:', cam: 'Com câmera, as cores ficam em fila (esquerda, meio e direita).', semcam: 'Sem câmera, o jogo mostra e fala a cor.', hero: () => heroPC(), mini: v => miniPC(v) },
    lava: { vezes: 1, vistas: [['tv', 'Na TV', 'As pedras aparecem sobre a lava, na frente da criança.'], ['chao', 'No chão, com projetor', '4 pedras no meio da lava, para pular em cima de verdade.']], niv: ['Pulos mais espaçados', 'A lava aperta', 'Pula-pula sem parar!'], voz: '🗣️ Voz chamando as pedras:', cam: 'Com câmera, as pedras ficam em fila (esquerda, meio e direita).', semcam: 'Sem câmera, a pedra segura brilha em azul e a voz avisa.', hero: () => heroLava(), mini: v => miniLava(v) },
    danca: { vezes: 1, vistas: null, niv: ['Danças longas, estátuas curtinhas', 'Mais paradas e poses', 'Paradas surpresa e poses difíceis!'], voz: '🗣️ Voz falando os passos e as poses:', cam: 'Com câmera, o jogo confere se a criança ficou paradinha na estátua.', semcam: 'Sem câmera, a música para e a tela mostra a pose da estátua.', hero: () => heroDz(), mini: () => '' },
    corrida: { vezes: 1, vistas: [['tv', 'Na TV', 'A pista vem na direção da criança, como num videogame.'], ['chao', 'No chão, com projetor', 'A pista aparece no chão e os obstáculos chegam até os pés.']], niv: ['Obstáculos mais espaçados', 'Um atrás do outro', 'Sem tempo para respirar!'], voz: '🗣️ Voz avisando (pula, abaixa, muda de lado):', cam: 'Com câmera, o jogo confere se a criança pulou, abaixou e mudou de lado.', semcam: 'Sem câmera, o bonequinho da tela mostra o que fazer e a voz avisa.', hero: () => heroCR(), mini: v => miniCR(v) },
  };
  const NIV3 = [['facil', 'Fácil'], ['medio', 'Médio'], ['rapido', 'Difícil']];
  function telaSimples(id) {
    const u = U(), esc = u.esc, J = JOGOS[id], X = TXS[J.tema || J.motor]; cfg._jogo = id; cfg.musica = J.mus;
    if (!['facil', 'medio', 'rapido'].includes(cfg.nivel)) cfg.nivel = 'medio';
    const bt = (k, v, html, cls) => `<button class="${cls}${String(cfg[k]) === String(v) ? ' on' : ''}" data-tk="${k}" data-tv="${v}">${html}</button>`;
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dz pc-cfg">
      <div class="pc-hero"><div class="pc-hero-txt"><span class="pc-tag">Jogo de movimento · TV ou projetor</span><h2>${esc(J.t)}</h2><p>${esc(J.r)}</p></div>${X.hero()}</div>
      ${X.vistas ? `<div class="pc-bloco"><span class="pc-n">1 · Onde vai aparecer?</span><div class="tv-vistas">${X.vistas.map(([v, t, d]) => bt('vista', v, `${X.mini(v)}<b>${t}</b><span>${d}</span>`, 'tv-vista')).join('')}</div></div>` : ''}
      <div class="pc-bloco"><span class="pc-n">${X.vistas ? 2 : 1} · Nível</span><div class="pc-niv">${NIV3.map(([v, t], i) => bt('nivel', v, `<b>${t}</b><span>${X.niv[i]}</span>`, 'pc-nv')).join('')}</div></div>
      <div class="pc-voz"><span>${X.voz}</span>${[[true, 'Ligada'], [false, 'Desligada']].map(([v, t]) => bt('voz', v, t, 'chip')).join('')}</div>
      <button class="bt bt-p tv-ir pc-ir" id="tvIr">▶ Jogar</button>
      <details class="pc-mais"><summary>Câmera, volume e como montar</summary>
        <div class="fg"><span class="fg-n">Câmera (opcional)</span><div class="chips">${[[false, 'Sem câmera'], [true, 'Com câmera: o jogo confere']].map(([v, t]) => bt('cam', v, t, 'chip')).join('')}</div>
          <p class="peq tv-priv">${cfg.cam ? '🔒 Tudo acontece neste aparelho: nenhuma imagem é gravada, guardada ou enviada. Na tela aparece só um bonequinho de palitos. ' + X.cam : X.semcam + ' Ninguém perde: vale a diversão.'}</p></div>
        <div class="fg"><span class="fg-n">Volume da música</span><div class="chips">${VOLS.map(([v, t]) => bt('vol', v, t, 'chip')).join('')}</div></div>
        <div class="seg"><b>Como montar</b><ul><li>Espelhe a tela na TV (cabo HDMI ou Chromecast) ou aponte o projetor para o chão.</li><li>Afaste móveis com quinas e tire tapetes que escorregam.</li><li>Um adulto por perto e água à mão: o jogo cansa!</li></ul></div>
      </details></div></div>`;
    u.$$('[data-tk]').forEach(b => b.onclick = () => { const k = b.dataset.tk; let v = b.dataset.tv; if (v === 'true' || v === 'false') v = v === 'true'; else if (k === 'vol') v = +v; cfg[k] = v; if (F.musica) F.musica.volume(cfg.vol); const d = u.$('.pc-mais'), ab = d && d.open; telaSimples(id); if (ab) u.$('.pc-mais').open = true; });
    u.$('#tvIr').onclick = () => { if (F.musica) F.musica.parar(0); abrirPalco(id); };
  }
  const miniPC = v => v === 'tv'
    ? '<svg viewBox="0 0 120 70"><rect x="14" y="4" width="92" height="50" rx="4" fill="#0A0B1E"/><path d="M50 54h20l6 10H44z" fill="#9CA3AF"/><line x1="14" y1="22" x2="106" y2="22" stroke="#FF3DB8" stroke-width="1.5"/><ellipse cx="34" cy="40" rx="11" ry="4.5" fill="none" stroke="#FF3DB8" stroke-width="2"/><ellipse cx="60" cy="40" rx="11" ry="4.5" fill="#2FD5FF" stroke="#fff" stroke-width="2"/><ellipse cx="86" cy="40" rx="11" ry="4.5" fill="none" stroke="#FFE53D" stroke-width="2"/></svg>'
    : '<svg viewBox="0 0 120 70"><path d="M8 66l18-46h68l18 46z" fill="#0A0B1E"/><rect x="50" y="2" width="20" height="9" rx="3" fill="#6B7280"/><path d="M55 11l-10 12M65 11l10 12" stroke="#FDE68A" stroke-width="1.5" stroke-dasharray="2 2"/><ellipse cx="46" cy="34" rx="9" ry="5" fill="none" stroke="#FF3DB8" stroke-width="2"/><ellipse cx="74" cy="34" rx="9" ry="5" fill="#2FD5FF" stroke="#fff" stroke-width="2"/><ellipse cx="42" cy="53" rx="11" ry="6" fill="none" stroke="#3DFF8A" stroke-width="2"/><ellipse cx="78" cy="53" rx="11" ry="6" fill="none" stroke="#FFE53D" stroke-width="2"/></svg>';
  const miniCR = v => v === 'tv'
    ? '<svg viewBox="0 0 120 70"><rect x="14" y="4" width="92" height="50" rx="4" fill="#0A0B1E"/><path d="M50 54h20l6 10H44z" fill="#9CA3AF"/><path d="M60 18L30 54h60z" fill="#140F33"/><path d="M60 18L30 54M60 18l30 36" stroke="#FF3DB8" stroke-width="2"/><rect x="48" y="38" width="24" height="4" fill="#fff"/><path d="M48 38h4l-3 4h-4zM56 38h4l-3 4h-4zM64 38h4l-3 4h-4z" fill="#FF2D55"/><rect x="55" y="23" width="10" height="9" rx="2" fill="#140F33" stroke="#2FD5FF" stroke-width="1.5"/></svg>'
    : '<svg viewBox="0 0 120 70"><path d="M8 66l18-46h68l18 46z" fill="#0A0B1E"/><rect x="50" y="2" width="20" height="9" rx="3" fill="#6B7280"/><path d="M42 20l-8 46M78 20l8 46" stroke="#FF3DB8" stroke-width="2"/><rect x="40" y="44" width="40" height="5" fill="#fff"/><path d="M40 49h5l5-5h-5zM52 49h5l5-5h-5zM64 49h5l5-5h-5z" fill="#FF2D55"/><rect x="52" y="22" width="16" height="14" rx="2" fill="#140F33" stroke="#2FD5FF" stroke-width="1.5"/><circle cx="60" cy="60" r="4" fill="#2FD5FF"/></svg>';
  const heroCR = () => `<svg class="pc-hero-svg" viewBox="0 0 200 120" aria-hidden="true"><defs><filter id="crg" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="200" height="120" rx="14" fill="#0A0B1E"/><rect width="200" height="42" rx="14" fill="#1E0838"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 17}" y="${42 - 8 - (i * 7) % 14}" width="15" height="${8 + (i * 7) % 14}" fill="#120626"/>`).join('')}
    <path d="M100 42L20 120h160z" fill="#140F33"/><g filter="url(#crg)" stroke-width="2.4" fill="none"><path d="M100 42L20 120M100 42l80 78" stroke="#FF3DB8"/><path d="M100 42L73 120M100 42l27 78" stroke="#2FD5FF" stroke-dasharray="6 6"/></g>
    <g filter="url(#crg)"><rect x="88" y="50" width="24" height="20" rx="4" fill="#140F33" stroke="#2FD5FF" stroke-width="2"/><rect x="91" y="53" width="18" height="6" fill="#2FD5FF" fill-opacity=".4"/><circle cx="93" cy="66" r="1.8" fill="#FFF7C2"/><circle cx="107" cy="66" r="1.8" fill="#FFF7C2"/>
    <rect x="50" y="86" width="100" height="7" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${50 + i * 15} 93h6l6-7h-6z" fill="#FF2D55"/>`).join('')}<path d="M58 93l-4 12M66 93l4 12M134 93l-4 12M142 93l4 12" stroke="#FF8FA8" stroke-width="2"/>
    <ellipse cx="160" cy="78" rx="4" ry="5" fill="#FFD93D"/><ellipse cx="150" cy="70" rx="3" ry="4" fill="#FFD93D"/></g>
    <text x="100" y="24" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="17" fill="#FF8A2B" filter="url(#crg)">PULA!</text></svg>`;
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
    G = { id, J, p, cv, cx, t: 0, fase: 'prep', pontos: 0, total: 0, objs: [], prox: 2, pausa: false, fim: false, efeito: null, cam: cfg.cam, vista: J.motor === 'estatua' || J.motor === 'danca' ? 'tv' : cfg.vista, k: NIVEL[cfg.nivel][1], r: F.rngDe((Math.random() * 1e9) >>> 0) };
    S.base = null; S.lm = null; S.amostras = [];
    const sair = () => { G && (G.fim = true); musica(false); desligarCamera(); removeEventListener('resize', ajusta); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} p.remove(); G = null; };
    p.querySelector('[data-a=sair]').onclick = sair; const pausar = v => { if (!G || G.fim) return; G.pausa = v; const b = p.querySelector('[data-a=pausa]'); if (b) b.textContent = v ? 'Continuar' : 'Pausar'; if (F.musica && F.musica.tocando()) F.musica.pausar(!(!v && (G.J.motor !== 'estatua' && G.J.motor !== 'danca' || (G.est && G.est.fase === 'danca') || (G.dz && G.dz.fase === 'danca')))); };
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
    ({ obst: atuObst, zonas: atuZonas, estatua: atuEstatua, pulacor: atuPulacor, corrida: atuCorrida, danca: atuDanca })[G.J.motor](dt);
    if (G.t >= G.fimT && G.J.motor !== 'zonas' && G.J.motor !== 'pulacor' || G.J.motor === 'pulacor' && G.pc && G.pc.acabou || G.t >= G.fimT && G.zona && G.zona.fase === 'intervalo') terminar();
  }
  // começa a música junto com a contagem e marca o início do jogo numa batida forte (começo de compasso)
  async function iniciaPrep() {
    G.fase = 'espera'; const e = estiloAtual(), mu = F.musica; G.sinc = null;
    if (mu && e && G.J.motor !== 'estatua') {
      const msg = G.p.querySelector('.tv-msg'); const tm = setTimeout(() => { msg.hidden = false; msg.innerHTML = '<b>Carregando a música…</b><span>Só um instante.</span>'; }, 250);
      if (G.J.simples) try { mu.volume(cfg.vol); await mu.tocarAcelerando(G.J.mus, TXS[G.J.tema || G.J.motor].vezes, G.J.motor === 'danca' ? 1 : (G.J.motor === 'corrida' ? PLANO_CR : G.J.tema === 'lava' ? PLANO_LAVA : PLANO)[cfg.nivel].vel[0]); const g = mu.grade(), r = mu.relogio() || 0; G.sinc = { p: g.p, T0: mu.proxBatida(Math.max(0, r) + 3.4, 4) }; }
      catch (err) { msg.hidden = false; msg.innerHTML = '<b>Não consegui tocar a música.</b><span>Vamos jogar sem ela.</span>'; await new Promise(ok => setTimeout(ok, 1800)); }
      else try { mu.volume(cfg.vol); await mu.tocar(e, MULT[cfg.nivel], null, 0, ehArq() ? cfg.vezes : 0); const g = mu.grade(); const r = mu.relogio() || 0; if (g) G.sinc = { p: g.p, T0: mu.proxBatida(Math.max(0, r) + 3.4, 4) }; }
      catch (err) { msg.hidden = false; msg.innerHTML = '<b>Não consegui tocar a música.</b><span>Vamos jogar sem ela.</span>'; await new Promise(ok => setTimeout(ok, 1800)); }
      clearTimeout(tm); msg.hidden = true;
    }
    if (!G || G.fim) return; G.fase = 'prep'; G.conta = G.sinc ? 99 : 3.99; fala('Prepare-se!');
  }
  function comeca() { const gr = F.musica && F.musica.grade(); G.fimT = G.sinc && gr && gr.vezes ? gr.fimJogo - G.sinc.T0 : (G.J.motor === 'estatua' && F.musica && F.musica.MUSICAS[estiloAtual()] ? Infinity : al(cfg.dur, 4)); if (G.J.motor !== 'estatua' && !G.sinc) musica(true); if (G.J.motor === 'estatua') { G.est = { fase: 'danca', ate: 6 + G.r() * 4, prompt: PROMPTS[0] }; musica(true); fala('Dance!'); } if (G.J.motor === 'corrida') G.cr = null;
    if (G.J.motor === 'danca') G.dz = null;
    if (G.J.motor === 'pulacor') { G.pc = null; if (!isFinite(G.fimT)) G.fimT = 192 * (G.sinc ? G.sinc.p : .47); }
    if (G.J.motor === 'zonas') { G.zona = { fase: 'intervalo', quando: al(.4, 2), ate: .5, alvo: 1, cores: [] }; } }
  function efeito(ok, txt) { G.total++; if (ok) G.pontos++; G.efeito = { ok, txt: txt || (ok ? 'Boa!' : 'Quase!'), t: .9 }; som(ok ? 1046 : 220, ok ? .18 : .3, ok ? 'sine' : 'square', ok ? .15 : .07); }
  function terminar() {
    G.fim = true; const gr = F.musica && F.musica.tocando() && F.musica.grade(); const natural = !!(gr && gr.vezes); if (!natural) musica(false); else F.musica.pausar(false); const pct = G.total ? G.pontos / G.total : 1; setTimeout(() => { if (natural) return; if (F.musica) F.musica.vitoria(); else { som(784, .2); setTimeout(() => som(1046, .4), 200); } }, 350);
    fala(G.dz ? `Você fez ${G.pontos} estátuas! Que dançarino!` : G.cr ? `Uau! Você pegou ${G.cr.pegou} moedas!` : G.pc && G.J.tema === 'lava' ? `Você atravessou a lava com ${G.pc.pulos} pulos!` : G.pc ? `Uau! Você deu ${G.pc.pulos} pulos!` : G.cam ? `Muito bem! Você acertou ${G.pontos} de ${G.total}.` : 'Muito bem! Agora beba água e respire fundo.');
    const msg = G.p.querySelector('.tv-msg'); msg.hidden = false;
    msg.innerHTML = `<b>${pct >= .7 ? 'Arrasou!' : 'Muito bem!'}</b><span>${G.dz ? (G.cam ? `Você fez <em class="pc-num">${G.pontos}</em> de ${G.total} estátuas perfeitas!` : `Você dançou muito e fez <em class="pc-num">${G.pontos}</em> estátuas!`) : G.cr ? `Você pulou ${G.cr.pulou} cavaletes${G.cr.abaixou ? `, abaixou em ${G.cr.abaixou} arcos` : ''}, fugiu de ${G.cr.fugiu} trens e pegou <em class="pc-num">${G.cr.pegou}</em> moedas!` : G.pc && G.J.tema === 'lava' ? `Você atravessou a lava com <em class="pc-num">${G.pc.pulos}</em> pulos!` : G.pc ? `Você deu <em class="pc-num">${G.pc.pulos}</em> pulos${G.cam ? ` e acertou ${G.pontos} de ${G.total} cores` : ''}!` : G.cam ? `Você acertou ${G.pontos} de ${G.total}.` : `Você enfrentou ${G.total} desafios!`}</span><span class="tv-pausa">Pausa ativa: beba água e respire fundo 3 vezes.</span><div class="tv-fim-b"><button class="tv-b tv-b-p" data-f="de-novo">Jogar de novo</button><button class="tv-b" data-f="sair">Sair</button></div>`;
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
    const lava = G.J.tema === 'lava', PLs = lava ? PLANO_LAVA : PLANO, p = G.sinc ? G.sinc.p : .5, PL = PLs[cfg.nivel] || PLs.medio, FB = lava ? 64 : 32, mu = F.musica;
    if (!G.pc) {
      const pads = padsPC(); const cores = PC_CORES.slice().sort(() => G.r() - .5); pads.forEach((d, i) => d.cor = lava ? pedraNome(pads.length, i) : cores[i]);
      G.pc = { p, PL, pads, est: 0, alvo: -1, pouso: 0, n: 4, pul: 0, ultB: -1, pulos: 0, conta: 0, acabou: false, fx: [], hop: -1e9, banner: 0 };
      chamaCor(4 * p); return;
    }
    const pc = G.pc; const est = Math.min(PL.vel.length - 1, Math.floor(G.t / p / FB + 1e-6));
    if (est > pc.est) {
      pc.est = est; if (mu) mu.velocidade(PL.vel[est]); pc.banner = performance.now(); fala(lava ? 'A lava esquentou!' : 'Mais rápido!'); subida();
      if (!lava) { const cs = pc.pads.map(d => d.cor).sort(() => G.r() - .5); pc.pads.forEach((d, i) => d.cor = cs[i]); } // as cores trocam de lugar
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
      pc.fx.push({ t: performance.now(), i: pc.alvo, ok, txt: ok ? (lava ? ['Ufa!', 'Salvo!', 'Boa!', 'Isso!'] : ['Boa!', 'Isso!', 'Uhuu!', 'Show!'])[pc.conta % 4] : 'Quase!' });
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
    const real = (pouso - G.t) / (F.musica ? F.musica.velocidadeAtual() : 1); if (real >= 1.4) fala(c[3] || c[0] + '!'); // no ritmo rápido não dá tempo de falar: vale a cor e o som
  }
  function subida() { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(1400, t + .45); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .1); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .55); }

  /* ── motor 5: corrida de obstáculos (pista neon) ──
     A pista vem a toda velocidade: cavaletes para PULAR, arcos para ABAIXAR, trens para FUGIR de lado e moedas para pegar.
     Tudo chega em cima da batida. A música acelera a cada 8 compassos (sem mudar o tom). */
  const PLANO_CR = {
    facil: { vel: [1, 1.03, 1.06, 1.09, 1.12, 1.15], gap: [8, 8, 6, 6, 4, 4], bloq: 1 },
    medio: { vel: [1, 1.04, 1.08, 1.12, 1.16, 1.2], gap: [4, 4, 4, 4, 2, 2], bloq: 2 },
    rapido: { vel: [1.04, 1.08, 1.12, 1.16, 1.2, 1.24], gap: [4, 2, 2, 2, 2, 2], bloq: 2 },
  };
  const VS = 2.7, VCH = .5, LEAD = 4.6; // unidades de pista por segundo de música; quanto antes o obstáculo aparece
  const CORES_TREM = ['#FF3DB8', '#2FD5FF', '#B26BFF', '#3DFF8A'];
  function atuCorrida() {
    const p = G.sinc ? G.sinc.p : .45, PL = PLANO_CR[cfg.nivel] || PLANO_CR.medio, mu = F.musica;
    if (!G.cr) G.cr = { p, PL, est: 0, prox: 8 * p, objs: [], moedas: [], pegou: 0, pulou: 0, abaixou: 0, fugiu: 0, fx: [], banner: 0, shake: 0, av: { f: 0, alvo: 0 }, ultTipo: null };
    const cr = G.cr; const est = Math.min(PL.vel.length - 1, Math.floor(G.t / p / 32 + 1e-6));
    if (est > cr.est) { cr.est = est; if (mu) mu.velocidade(PL.vel[est]); cr.banner = performance.now(); fala('Mais rápido!'); subida(); }
    const vel = PL.vel[cr.est];
    // cria o próximo obstáculo antes de ele aparecer
    while (G.t >= cr.prox - LEAD && cr.prox < G.fimT - .5) {
      const tc = cr.prox; let tipos = ['pula', 'pula', 'pula', 'trem', 'trem', 'abaixa', 'abaixa']; if (G.vista === 'chao') tipos = tipos.filter(t => t !== 'abaixa');
      let tipo = tipos[Math.floor(G.r() * tipos.length)]; if (tipo === cr.ultTipo && tipo !== 'pula' && G.r() < .6) tipo = 'pula';
      cr.ultTipo = tipo; let gap = PL.gap[cr.est]; while (gap * p / vel < .75) gap += 2;
      if (tipo === 'trem') {
        const livre = PL.bloq === 1 ? null : [-1, 0, 1][Math.floor(G.r() * 3)];
        const bloq = PL.bloq === 1 ? [[-1, 0, 1][Math.floor(G.r() * 3)]] : [-1, 0, 1].filter(f => f !== livre);
        const livres = [-1, 0, 1].filter(f => !bloq.includes(f)); const vai = livres.includes(cr.av.alvo) ? cr.av.alvo : livres[Math.floor(G.r() * livres.length)];
        const n = 3 + Math.floor(G.r() * 3); cr.objs.push({ tipo, tc, bloq, vai, n, cor: CORES_TREM[Math.floor(G.r() * 4)] });
        for (let i = 0; i < n; i++) cr.moedas.push({ tc: tc + i * p, f: vai }); // moedas no caminho livre, ao lado do trem
        gap = Math.max(gap, n + 2); gap += gap % 2; // sempre no tempo forte
      } else {
        cr.objs.push({ tipo, tc });
        if (gap >= 4) { const f = [-1, 0, 1][Math.floor(G.r() * 3)]; for (let i = 1; i < gap - 1 && i <= 3; i++) cr.moedas.push({ tc: tc + i * p, f }); }
      }
      cr.prox = tc + gap * p;
    }
    // bonequinho-guia (sem câmera ele mostra o que fazer; com câmera ele é a criança)
    const prox = cr.objs.find(o => !o.feito); const pm = cr.moedas.find(m => !m.feito && m.tc - G.t < 2.2 * p);
    cr.av.alvo = prox && prox.tipo === 'trem' && prox.tc - G.t < 2.2 * p ? prox.vai : pm ? pm.f : (prox && prox.tipo === 'trem' ? cr.av.alvo : 0);
    if (G.cam && S.base) cr.av.alvo = S.faixa; cr.av.f += (cr.av.alvo - cr.av.f) * .2;
    for (const o of cr.objs) {
      const falta = o.tc - G.t;
      if (!o.avisado && falta <= Math.max(2 * p, 1.1 * vel)) {
        o.avisado = true; som(o.tipo === 'abaixa' ? 392 : 587, .1, 'square', .06);
        if (o.tipo === 'trem') { buzina(); fala(o.vai === 0 ? 'Para o meio!' : o.vai < 0 ? 'Para a esquerda!' : 'Para a direita!'); }
        else fala(o.tipo === 'abaixa' ? 'Abaixa!' : 'Pula!');
      }
      if (!o.feito && falta <= 0) {
        o.feito = true; let ok = true;
        if (G.cam && S.base) ok = o.tipo === 'abaixa' ? (S.abaixado || G.t - S.ultAbaixa < .5) : o.tipo === 'trem' ? !o.bloq.includes(S.faixa) : (S.pulando || G.t - S.ultPulo < .45);
        G.total++; if (ok) { G.pontos++; cr[{ pula: 'pulou', abaixa: 'abaixou', trem: 'fugiu' }[o.tipo]]++; } else cr.shake = performance.now();
        som(ok ? 1046 : 220, ok ? .14 : .3, ok ? 'triangle' : 'square', ok ? .12 : .07);
        cr.fx.push({ t: performance.now(), txt: ok ? ['Boa!', 'Isso!', 'Uhuu!', 'Voou!'][G.total % 4] : 'Ops!', ok });
      }
    }
    for (const m of cr.moedas) if (!m.feito && m.tc - G.t <= 0) { m.feito = true; if (!G.cam || !S.base || S.faixa === m.f) { m.pega = performance.now(); cr.pegou++; som(1568, .07, 'sine', .07); setTimeout(() => som(2093, .09, 'sine', .06), 60); } }
    cr.objs = cr.objs.filter(o => o.tc - G.t > -2 - (o.n || 0) * p); cr.moedas = cr.moedas.filter(m => m.tc - G.t > -.6);
  }
  function buzina() { if (!ac) return; const t = ac.currentTime; [[330, 0], [415, 0], [330, .22], [415, .22]].forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.05, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .18); o.connect(g); g.connect(ac.destination); o.start(t + d); o.stop(t + d + .2); }); }

  /* desenho da corrida */
  function medidor(W, u, est, nv) {
    const cx = G.cx, pu = pulso(), CV = ['#3DFF8A', '#A3FF3D', '#FFE53D', '#FFB13D', '#FF6A3D', '#FF3DB8'];
    for (let i = 0; i < nv; i++) { const on = i <= est, x = W - 4 * u - (nv - i) * 3.2 * u, h = (2 + i * 1.1) * u; if (on) brilho(CV[i], i === est ? 18 + 20 * pu : 8); cx.fillStyle = on ? CV[i] : 'rgba(255,255,255,.12)'; cx.fillRect(x, 9.5 * u - h, 2.4 * u, h); cx.shadowBlur = 0; }
    txt(est === nv - 1 ? 'VELOCIDADE MÁXIMA!' : 'velocidade', W - 4 * u, 12 * u, 2.6 * u, est === nv - 1 ? '#FF3DB8' : '#C4B5FD', 'right');
  }
  const prCR = (W, H, s, f) => { const P = 2.2, k = P / (Math.max(s, -1.2) + P), HY = H * .36, YB = H * .9; return { k, y: HY + (YB - HY) * k, x: W / 2 + f * W * .2 * k }; };
  function fundoCorrida(W, H, u) {
    const cx = G.cx, pu = pulso(), t = G.t || 0, chao = G.vista === 'chao', vel = F.musica ? F.musica.velocidadeAtual() : 1;
    if (chao) {
      const L = W * .2, xs = f => W / 2 + f * L; cx.fillStyle = '#07051A'; cx.fillRect(xs(-1.5), 0, L * 3, H);
      for (let y = (t * H * VCH) % (H / 8) - H / 8; y < H; y += H / 8) { cx.fillStyle = 'rgba(178,107,255,.16)'; cx.fillRect(xs(-1.5), y, L * 3, .5 * u); }
      [-1.5, -.5, .5, 1.5].forEach((f, i) => { const c = i % 3 ? '#2FD5FF' : '#FF3DB8'; brilho(c, 22 + 30 * pu); cx.strokeStyle = c; cx.lineWidth = (i % 3 ? .5 : 1) * u * (1 + .4 * pu); cx.setLineDash(i % 3 ? [3 * u, 3 * u] : []); cx.lineDashOffset = -t * H * VCH; cx.beginPath(); cx.moveTo(xs(f), 0); cx.lineTo(xs(f), H); cx.stroke(); });
      cx.setLineDash([]); cx.shadowBlur = 0; return;
    }
    const HY = H * .36;
    const ce = cx.createLinearGradient(0, 0, 0, HY); ce.addColorStop(0, '#05010F'); ce.addColorStop(1, '#2A0B4A'); cx.fillStyle = ce; cx.fillRect(0, 0, W, HY);
    for (let i = 0; i < 40; i++) { const x = (i * 211) % W, y = (i * 97) % (HY * .8); cx.fillStyle = `rgba(255,255,255,${.2 + .3 * Math.abs(Math.sin(t * 2 + i))})`; cx.fillRect(x, y, .35 * u, .35 * u); }
    // cidade neon no horizonte
    for (let i = 0; i < 22; i++) { const w = W / 22, h = HY * (.12 + ((i * 37) % 10) / 40); cx.fillStyle = '#120626'; cx.fillRect(i * w, HY - h, w * .92, h); cx.fillStyle = i % 2 ? 'rgba(47,213,255,.5)' : 'rgba(255,61,184,.5)'; for (let j = 1; j < 4; j++) cx.fillRect(i * w + w * .2, HY - h + j * h / 4, w * .15, .4 * u); }
    const g = cx.createRadialGradient(W / 2, HY, 0, W / 2, HY, W * .5); g.addColorStop(0, 'rgba(255,61,184,.45)'); g.addColorStop(1, 'rgba(255,61,184,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#07051A'; cx.fillRect(0, HY, W, H - HY);
    // pista
    const a = prCR(W, H, 40, -1.5), b = prCR(W, H, 40, 1.5), c = prCR(W, H, -1.2, 1.5), d = prCR(W, H, -1.2, -1.5);
    cx.fillStyle = '#0D0A26'; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.lineTo(d.x, d.y); cx.fill();
    const sp = (t * VS) % 1;
    for (let s = 1 - sp - 1; s < 40; s += 1) { const l = prCR(W, H, s, -1.5), r = prCR(W, H, s, 1.5); cx.strokeStyle = `rgba(178,107,255,${.1 + .5 * l.k})`; cx.lineWidth = Math.max(1, .4 * u * l.k); cx.beginPath(); cx.moveTo(l.x, l.y); cx.lineTo(r.x, r.y); cx.stroke(); }
    [-1.5, -.5, .5, 1.5].forEach((f, i) => { const c1 = i % 3 ? '#2FD5FF' : '#FF3DB8'; brilho(c1, 20 + 35 * pu); cx.strokeStyle = c1; cx.lineWidth = (i % 3 ? .35 : .9) * u * (1 + .4 * pu);
      if (i % 3) { for (let s = (2 - (t * VS) % 2) - 2; s < 40; s += 2) { const p1 = prCR(W, H, s, f), p2 = prCR(W, H, s + 1, f); cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke(); } }
      else { const p1 = prCR(W, H, 40, f), p2 = prCR(W, H, -1.2, f); cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke(); } });
    cx.shadowBlur = 0;
    // postes de luz passando dos lados (sensação de velocidade)
    for (let s = (2.5 - (t * VS) % 2.5) - 2.5; s < 36; s += 2.5) { [-1.95, 1.95].forEach((f, j) => { const q = prCR(W, H, s, f); if (q.k > 1.15) return; const h = H * .3 * q.k, c1 = j ? '#2FD5FF' : '#FF3DB8'; brilho(c1, 25 * q.k); cx.strokeStyle = c1; cx.lineWidth = Math.max(1, 1.1 * u * q.k); cx.beginPath(); cx.moveTo(q.x, q.y); cx.lineTo(q.x, q.y - h); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(q.x, q.y - h, 1.1 * u * q.k, 0, 7); cx.fill(); }); }
    cx.shadowBlur = 0;
    // riscos de velocidade nas bordas
    const fv = Math.min(1, (vel - .95) * 3 + .6);
    for (let i = 0; i < 26; i++) { const ang = (i / 26) * Math.PI * 2, rr = ((t * 2.4 * vel + i * .37) % 1); if (Math.abs(Math.cos(ang)) < .35) continue; const r1 = W * (.35 + rr * .6), r2 = r1 + W * .08 * fv; cx.strokeStyle = `rgba(255,255,255,${.22 * fv * (1 - rr)})`; cx.lineWidth = .3 * u; cx.beginPath(); cx.moveTo(W / 2 + Math.cos(ang) * r1, HY + Math.sin(ang) * r1 * .6); cx.lineTo(W / 2 + Math.cos(ang) * r2, HY + Math.sin(ang) * r2 * .6); cx.stroke(); }
  }
  function cavalete(x, y, w, k, u) { // cavalete listrado (vermelho e branco), visto de frente
    const cx = G.cx, h = w * .5, bh = h * .3, top = y - h;
    brilho('#FF2D55', 25 * k); cx.strokeStyle = '#FF8FA8'; cx.lineWidth = Math.max(1.5, .9 * u * k);
    [-1, 1].forEach(sd => { const px = x + sd * w * .4; cx.beginPath(); cx.moveTo(px - w * .08, y); cx.lineTo(px, top + bh); cx.lineTo(px + w * .08, y); cx.stroke(); });
    cx.save(); cx.beginPath(); cx.rect(x - w / 2, top, w, bh); cx.clip(); cx.fillStyle = '#fff'; cx.fillRect(x - w / 2, top, w, bh);
    cx.fillStyle = '#FF2D55'; const st = bh * 1.3; for (let i = -2; i < w / st + 2; i++) { const sx = x - w / 2 + i * st * 2; cx.beginPath(); cx.moveTo(sx, top + bh); cx.lineTo(sx + st, top + bh); cx.lineTo(sx + st * 2, top); cx.lineTo(sx + st, top); cx.fill(); }
    cx.restore(); cx.strokeStyle = '#FF2D55'; cx.lineWidth = Math.max(1, .5 * u * k); cx.strokeRect(x - w / 2, top, w, bh); cx.shadowBlur = 0;
  }
  function frenteTrem(x, y, w, h, cor, k, u, farol) {
    const cx = G.cx; brilho(cor, 35 * k); cx.fillStyle = '#140F33'; cx.strokeStyle = cor; cx.lineWidth = Math.max(1.5, 1 * u * k);
    cx.beginPath(); cx.roundRect ? cx.roundRect(x - w / 2, y - h, w, h, w * .18) : cx.rect(x - w / 2, y - h, w, h); cx.fill(); cx.stroke(); cx.shadowBlur = 0;
    cx.fillStyle = cor + '55'; cx.fillRect(x - w * .38, y - h * .82, w * .76, h * .32); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(x - w * .38, y - h * .82, w * .76, h * .06);
    cx.fillStyle = cor; cx.fillRect(x - w / 2, y - h * .38, w, h * .06);
    if (farol) { brilho('#FFF7C2', 40 * k); cx.fillStyle = '#FFF7C2'; [-1, 1].forEach(sd => { cx.beginPath(); cx.arc(x + sd * w * .3, y - h * .2, w * .07, 0, 7); cx.fill(); }); cx.shadowBlur = 0; }
  }
  function corredor(x, y, h, u, pulo, abx) { // bonequinho neon visto de costas, correndo no ritmo
    const cx = G.cx, b = G.sinc ? G.t / G.sinc.p : G.t * 2, fase = Math.sin(b * Math.PI), yy = y - pulo * h * .55, esc = abx ? .6 : 1;
    cx.save(); cx.translate(x, yy); cx.scale(1, esc); brilho('#2FD5FF', 25); cx.strokeStyle = '#2FD5FF'; cx.fillStyle = '#2FD5FF'; cx.lineWidth = h * .07; cx.lineCap = 'round';
    const hd = -h * .82, om = -h * .62, qd = -h * .3;
    cx.beginPath(); cx.arc(0, hd, h * .1, 0, 7); cx.fill();
    cx.beginPath(); cx.moveTo(0, om - h * .08); cx.lineTo(0, qd); cx.stroke();
    cx.beginPath(); cx.moveTo(0, om); cx.lineTo(-h * .2, om + h * .18 * (pulo ? -1 : 1) + fase * h * .08); cx.moveTo(0, om); cx.lineTo(h * .2, om + h * .18 * (pulo ? -1 : 1) - fase * h * .08); cx.stroke();
    const pe = pulo ? .1 : .3; cx.beginPath(); cx.moveTo(0, qd); cx.lineTo(-h * .12, -h * pe * (1 + fase) * .5); cx.moveTo(0, qd); cx.lineTo(h * .12, -h * pe * (1 - fase) * .5); cx.stroke();
    cx.restore(); cx.shadowBlur = 0;
    cx.fillStyle = 'rgba(47,213,255,.3)'; cx.beginPath(); cx.ellipse(x, y + h * .02, h * .25 * (1 - pulo * .4), h * .06, 0, 0, 7); cx.fill();
  }
  function corridaDes(W, H, u) {
    const cx = G.cx, cr = G.cr, agora = performance.now(); const sh = cr && agora - cr.shake < 300 ? (1 - (agora - cr.shake) / 300) * 1.5 * u : 0;
    if (sh) { cx.save(); cx.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh); }
    fundoCorrida(W, H, u); if (!cr) { if (sh) cx.restore(); return; }
    const chao = G.vista === 'chao', p = cr.p, pu = pulso();
    const prox = cr.objs.find(o => !o.feito), falta = prox ? prox.tc - G.t : 99;
    const pulo = G.cam && S.base ? (S.pulando ? 1 : 0) : prox && prox.tipo === 'pula' && Math.abs(falta) < .3 ? Math.cos(falta / .3 * Math.PI / 2) : 0;
    const abx = G.cam && S.base ? S.abaixado : prox && prox.tipo === 'abaixa' && Math.abs(falta) < .35;
    if (chao) {
      const L = W * .2, xs = f => W / 2 + f * L, ZY = H * .82, VEL = H * VCH, yOf = tc => ZY - (tc - G.t) * VEL;
      brilho('#3DFF8A', 20); cx.strokeStyle = '#3DFF8A'; cx.lineWidth = .5 * u; cx.strokeRect(xs(-1.5), ZY - H * .04, L * 3, H * .1); cx.shadowBlur = 0;
      cr.moedas.forEach(m => { if (m.feito && !m.pega) return; const y = yOf(m.tc); if (y < -20 || y > H + 20) return; moeda(xs(m.f), y, L * .14, u, m.pega ? (agora - m.pega) / 300 : 0); });
      cr.objs.forEach(o => { const y = yOf(o.tc); if (y < -H || y > H + 40) return;
        if (o.tipo === 'pula') [-1, 0, 1].forEach(f => { cx.save(); cx.translate(xs(f), y); cavaleteChao(L * .86, H * .04, u); cx.restore(); });
        if (o.tipo === 'trem') grupos(o.bloq).forEach(gp => { const x1 = xs(gp[0]) - L * .45, x2 = xs(gp[gp.length - 1]) + L * .45, len = o.n * p * VEL; brilho(o.cor, 30); cx.fillStyle = '#140F33'; cx.strokeStyle = o.cor; cx.lineWidth = .7 * u; cx.fillRect(x1, y - len, x2 - x1, len); cx.strokeRect(x1, y - len, x2 - x1, len); cx.shadowBlur = 0; for (let i = 1; i < o.n; i++) { cx.fillStyle = o.cor; cx.fillRect(x1, y - i * p * VEL, x2 - x1, .4 * u); } brilho('#FFF7C2', 30); cx.fillStyle = '#FFF7C2'; [x1 + (x2 - x1) * .2, x2 - (x2 - x1) * .2].forEach(fx => { cx.beginPath(); cx.arc(fx, y - .8 * u, .9 * u, 0, 7); cx.fill(); }); cx.shadowBlur = 0; });
        if (o.tipo === 'trem' && !o.feito && y < ZY) txt('▼', xs(o.vai), Math.max(H * .2, y - 4 * u), 6 * u, '#3DFF8A'); });
      corredorChao(xs(cr.av.f), ZY + H * .01, H * .05, u, pulo);
    } else {
      const itens = [];
      cr.moedas.forEach(m => { if (m.feito && !m.pega || (m.tc - G.t) * VS < -.3) return; itens.push({ s: (m.tc - G.t) * VS, d: () => { const q = prCR(W, H, (m.tc - G.t) * VS, m.f); moeda(q.x, q.y - W * .05 * q.k, W * .045 * q.k, u, m.pega ? (agora - m.pega) / 300 : 0); } }); });
      cr.objs.forEach(o => {
        if (o.tipo === 'trem') { for (let i = o.n - 1; i >= 0; i--) { const s = (o.tc + i * p - G.t) * VS; if (s < -.3) continue; itens.push({ s, d: () => grupos(o.bloq).forEach(gp => { const fm = (gp[0] + gp[gp.length - 1]) / 2, q = prCR(W, H, s, fm), w = W * .2 * q.k * (gp.length - .1); frenteTrem(q.x, q.y, w * .96, W * .2 * q.k * 1.05, o.cor, q.k, u, i === 0); }) }); } }
        else { const s = (o.tc - G.t) * VS; if (s < -.55) return; itens.push({ s, d: () => {
          if (o.tipo === 'pula') [-1, 0, 1].forEach(f => { const q = prCR(W, H, s, f); cavalete(q.x, q.y, W * .2 * q.k * .86, q.k, u); });
          else { const a = prCR(W, H, s, -1.55), b = prCR(W, H, s, 1.55), h = H * .34 * a.k, bar = a.y - h; brilho('#B26BFF', 30 * a.k); cx.strokeStyle = '#B26BFF'; cx.lineWidth = Math.max(2, 1.2 * u * a.k); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(a.x, bar); cx.lineTo(b.x, bar); cx.lineTo(b.x, b.y); cx.stroke(); cx.fillStyle = 'rgba(178,107,255,.35)'; cx.fillRect(a.x, bar, b.x - a.x, h * .18); for (let i = 0; i < 9; i++) { const fx = a.x + (b.x - a.x) * (i + .5) / 9; cx.beginPath(); cx.moveTo(fx, bar + h * .18); cx.lineTo(fx, bar + h * .3); cx.stroke(); } cx.shadowBlur = 0; }
        } }); }
      });
      itens.sort((a, b) => b.s - a.s).forEach(it => { if (it.s > -.15) it.d(); });
      const q = prCR(W, H, 0, cr.av.f); corredor(q.x, q.y + H * .02, H * .2, u, pulo, abx);
      itens.forEach(it => { if (it.s <= -.15) it.d(); }); // o que já passou fica na frente do bonequinho
      if (prox && prox.tipo === 'trem' && falta > 0 && falta < 4 * p) { const q2 = prCR(W, H, 0, prox.vai); txt('▼', q2.x, q2.y - H * .26, 7 * u * (1 + .15 * pu), '#3DFF8A'); }
    }
    // urgência: borda vermelha pulsando quando o obstáculo está chegando
    if (prox && falta > 0 && falta < 1.6 * p) { const a = (1 - falta / (1.6 * p)) * (.5 + .5 * pu); const vg = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(255,0,60,0)'); vg.addColorStop(1, `rgba(255,0,60,${.45 * a})`); cx.fillStyle = vg; cx.fillRect(0, 0, W, H); }
    if (prox && falta > 0 && falta < 2.4 * p) { const t = prox.tipo === 'trem' ? (prox.vai === 0 ? 'VAI PRO MEIO!' : prox.vai < 0 ? '◀ VAI PRA ESQUERDA' : 'VAI PRA DIREITA ▶') : prox.tipo === 'abaixa' ? 'ABAIXA!' : 'PULA!';
      txt(t, W / 2, H * (chao ? .12 : .17), (prox.tipo === 'trem' ? 8 : 12) * u * (1 + .1 * pu), prox.tipo === 'trem' ? '#3DFF8A' : prox.tipo === 'abaixa' ? '#B26BFF' : '#FF8A2B'); }
    cr.fx = cr.fx.filter(f => agora - f.t < 700); cr.fx.forEach(f => { const a = (agora - f.t) / 700; cx.globalAlpha = 1 - a; txt(f.txt, W / 2, H * .5 - a * 6 * u, 8 * u, f.ok ? '#fff' : '#FF6A3D'); cx.globalAlpha = 1; });
    // placar
    moeda(5.5 * u, 6 * u, 2.6 * u, u, 0); txt(String(cr.pegou), 9.5 * u, 6.3 * u, 5.5 * u, '#FFD93D', 'left'); txt(`obstáculos: ${G.pontos}`, 3 * u, 12 * u, 2.6 * u, '#C4B5FD', 'left');
    medidor(W, u, cr.est, cr.PL.vel.length);
    const pr = Math.max(0, Math.min(1, G.t / G.fimT)); cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fillRect(W * .25, H - 2.6 * u, W * .5, .7 * u); brilho('#2FD5FF', 12); cx.fillStyle = '#2FD5FF'; cx.fillRect(W * .25, H - 2.6 * u, W * .5 * pr, .7 * u); cx.shadowBlur = 0;
    const bt = (agora - cr.banner) / 1400; if (cr.banner && bt < 1) { cx.fillStyle = `rgba(255,61,184,${.3 * (1 - bt) * (1 - bt)})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = bt < .8 ? 1 : (1 - bt) * 5; txt('MAIS RÁPIDO!', W / 2, H * .3, 13 * u * (.7 + .3 * Math.min(1, bt * 5)), '#FF3DB8'); cx.globalAlpha = 1; }
    if (sh) cx.restore();
  }
  const grupos = bloq => { const s = bloq.slice().sort((a, b) => a - b), r = []; s.forEach(f => { const g = r[r.length - 1]; if (g && f - g[g.length - 1] === 1) g.push(f); else r.push([f]); }); return r; };
  function moeda(x, y, r, u, pega) {
    const cx = G.cx; if (pega >= 1) return; const gira = Math.abs(Math.cos((G.t || 0) * 5 + x * .01)), yy = y - pega * 4 * u;
    cx.globalAlpha = 1 - pega; brilho('#FFD93D', 18); cx.fillStyle = '#FFD93D'; cx.beginPath(); cx.ellipse(x, yy, Math.max(r * .15, r * gira) * (1 + pega), r * (1 + pega), 0, 0, 7); cx.fill(); cx.shadowBlur = 0;
    cx.fillStyle = '#FFF3B0'; cx.beginPath(); cx.ellipse(x, yy, Math.max(r * .08, r * gira * .55), r * .55, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
  }
  function cavaleteChao(w, h, u) { const cx = G.cx; brilho('#FF2D55', 20); cx.save(); cx.beginPath(); cx.rect(-w / 2, -h, w, h); cx.clip(); cx.fillStyle = '#fff'; cx.fillRect(-w / 2, -h, w, h); cx.fillStyle = '#FF2D55'; for (let x = -w / 2 - h; x < w / 2; x += h * 2) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + h, 0); cx.lineTo(x + h * 2, -h); cx.lineTo(x + h, -h); cx.fill(); } cx.restore(); cx.fillStyle = '#FF8FA8'; [-1, 1].forEach(sd => cx.fillRect(sd * w * .4 - .4 * u, -h * 1.8, .8 * u, h * 2.6)); cx.shadowBlur = 0; }
  function corredorChao(x, y, r, u, pulo) { const cx = G.cx, k = 1 + pulo * .45; brilho('#2FD5FF', 30); cx.strokeStyle = '#2FD5FF'; cx.lineWidth = .7 * u; cx.beginPath(); cx.arc(x, y, r * k, 0, 7); cx.stroke(); cx.fillStyle = 'rgba(47,213,255,.35)'; cx.fill(); cx.shadowBlur = 0; txt('VOCÊ', x, y, r * .55, '#fff'); }

  /* ── O chão é lava ── usa o motor do Pula nas cores (pedra segura = a cor chamada), com cenário de vulcão */
  const PLANO_LAVA = {
    facil: { vel: [1, 1.03, 1.06, 1.09, 1.12, 1.15], n: [8, 8, 4, 4, 4, 4], pul: [0, 0, 0, 2, 2, 2] },
    medio: { vel: [1, 1.04, 1.08, 1.12, 1.16, 1.2], n: [4, 4, 4, 2, 4, 2], pul: [0, 0, 2, 0, 1, 1] },
    rapido: { vel: [1.03, 1.07, 1.11, 1.15, 1.19, 1.23], n: [4, 2, 2, 2, 2, 2], pul: [0, 0, 1, 0, 1, 1] },
  };
  function pedraNome(n, i) {
    if (n === 3) return [['Esquerda', '#2FD5FF', 523, 'Pedra da esquerda!'], ['Meio', '#2FD5FF', 659, 'Pedra do meio!'], ['Direita', '#2FD5FF', 784, 'Pedra da direita!']][i];
    return [['1', '#2FD5FF', 523, 'Pedra um!'], ['2', '#2FD5FF', 587, 'Pedra dois!'], ['3', '#2FD5FF', 659, 'Pedra três!'], ['4', '#2FD5FF', 784, 'Pedra quatro!']][i];
  }
  const BRASA = Array.from({ length: 40 }, (_, i) => ({ x: (i * .618) % 1, v: .3 + (i * 37 % 10) / 15, s: 1 + i % 3, f: i * 1.7 }));
  const md = (v, m) => ((v % m) + m) % m;
  function lavaFundo(W, H, u, quente) {
    const cx = G.cx, t = performance.now() / 1000, chao = G.vista === 'chao', hy = chao ? 0 : H * .38;
    if (!chao) {
      const ce = cx.createLinearGradient(0, 0, 0, hy); ce.addColorStop(0, '#0E0302'); ce.addColorStop(1, '#3A0C03'); cx.fillStyle = ce; cx.fillRect(0, 0, W, hy);
      // vulcão ao fundo, com a cratera brilhando e fumaça
      cx.fillStyle = '#1C0603'; cx.beginPath(); cx.moveTo(W * .16, hy); cx.lineTo(W * .42, hy * .36); cx.lineTo(W * .5, hy * .42); cx.lineTo(W * .58, hy * .34); cx.lineTo(W * .84, hy); cx.fill();
      const cr = cx.createRadialGradient(W * .5, hy * .38, 0, W * .5, hy * .38, W * .15); cr.addColorStop(0, `rgba(255,120,20,${.65 + .2 * Math.sin(t * 3)})`); cr.addColorStop(1, 'rgba(255,60,0,0)'); cx.fillStyle = cr; cx.fillRect(0, 0, W, hy);
      cx.strokeStyle = 'rgba(255,120,30,.6)'; cx.lineWidth = .6 * u; cx.beginPath(); cx.moveTo(W * .47, hy * .4); cx.lineTo(W * .44, hy * .7); cx.lineTo(W * .46, hy); cx.moveTo(W * .54, hy * .38); cx.lineTo(W * .57, hy * .75); cx.stroke();
      for (let i = 0; i < 6; i++) { const k = (t * .08 + i / 6) % 1; cx.fillStyle = `rgba(70,45,45,${.35 * (1 - k)})`; cx.beginPath(); cx.arc(W * .5 + Math.sin(i * 2 + t * .5) * W * .03 * (1 + k * 3), hy * .36 - k * hy * .45, W * (.02 + k * .06), 0, 7); cx.fill(); }
      cx.fillStyle = '#140402'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(W * .1, 0); cx.lineTo(W * .06, hy * .6); cx.lineTo(W * .12, hy); cx.lineTo(0, hy); cx.fill(); cx.beginPath(); cx.moveTo(W, 0); cx.lineTo(W * .9, 0); cx.lineTo(W * .95, hy * .5); cx.lineTo(W * .87, hy); cx.lineTo(W, hy); cx.fill();
    }
    // a lava: quente no meio, mais escura nas bordas
    const lg = cx.createLinearGradient(0, hy, 0, H); lg.addColorStop(0, '#FFB21A'); lg.addColorStop(.35, '#FF5A0A'); lg.addColorStop(1, '#A8150A'); cx.fillStyle = lg; cx.fillRect(0, hy, W, H - hy);
    // placas de crosta escura flutuando devagar
    for (let i = 0; i < 18; i++) {
      const z = chao ? 1 : .3 + (i % 6) / 6 * .9;
      const y = chao ? md(i * .37 + t * .015, 1) * H : hy + (H - hy) * ((i % 6) / 6 + .06), x = (md(i * .29 + t * .02 * (i % 2 ? 1 : -1), 1.2) - .1) * W;
      const rx = W * .085 * z, ry = rx * (chao ? .7 : .28);
      cx.fillStyle = chao ? 'rgba(55,10,3,.38)' : 'rgba(55,10,3,.55)'; cx.beginPath(); for (let a = 0; a < 6.28; a += .7) { const rr = 1 + .25 * Math.sin(a * 3 + i); cx.lineTo(x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr); } cx.closePath(); cx.fill();
    }
    // veios amarelos correndo
    cx.lineWidth = .5 * u;
    for (let r = 0; r < 10; r++) { const y0 = chao ? (r + .5) / 10 * H : hy + (H - hy) * Math.pow((r + .5) / 10, 1.4); cx.strokeStyle = `rgba(255,230,120,${.22 + .2 * Math.sin(t * 2 + r)})`; cx.beginPath(); for (let x = 0; x <= W; x += W / 40) { const yy = y0 + Math.sin(x / W * 12 + t * 1.5 + r * 1.3) * (chao ? 1.2 : .4 + r * .12) * u; if (x) cx.lineTo(x, yy); else cx.moveTo(x, yy); } cx.stroke(); }
    // bolhas que crescem e estouram
    for (let i = 0; i < 12; i++) {
      const per = 1.6 + (i % 4) * .4, k = md(t + i * .53, per) / per, x = ((i * .41) % 1) * W, y = chao ? ((i * .67) % 1) * H : hy + (H - hy) * (.1 + ((i * .67) % 1) * .85);
      const z = chao ? 1 : .3 + (y - hy) / (H - hy), r = (k < .8 ? k / .8 : 1) * 1.6 * u * z * (1 + i % 3 * .4), sy = chao ? 1 : .6;
      if (k < .8) { cx.fillStyle = '#FFD45A'; cx.beginPath(); cx.ellipse(x, y, r, r * sy, 0, 0, 7); cx.fill(); }
      else { const a = (k - .8) / .2; cx.strokeStyle = `rgba(255,220,120,${1 - a})`; cx.lineWidth = .3 * u; cx.beginPath(); cx.ellipse(x, y, r * (1 + a * 1.5), r * (1 + a * 1.5) * sy, 0, 0, 7); cx.stroke(); }
    }
    BRASA.forEach(b => { const k = md(t * b.v * .25 + b.f, 1), x = b.x * W + Math.sin(t + b.f) * 2 * u, y = H - k * H * (chao ? 1 : .9); cx.fillStyle = `rgba(255,${150 + b.s * 30},60,${(1 - k) * .9})`; cx.fillRect(x, y, b.s * .35 * u, b.s * .35 * u); });
    if (quente) { cx.fillStyle = `rgba(255,60,0,${.15 * quente})`; cx.fillRect(0, 0, W, H); }
  }
  function pedra(x, y, rx, ry, alvo, sem, u, quente, rotulo, pu) {
    const cx = G.cx, chao = G.vista === 'chao', vy = chao ? rx : ry, alt = chao ? 0 : ry * .9;
    const gl = cx.createRadialGradient(x, y + alt * .5, rx * .6, x, y + alt * .5, rx * 1.5); gl.addColorStop(0, 'rgba(255,200,80,.5)'); gl.addColorStop(1, 'rgba(255,90,0,0)'); cx.fillStyle = gl; cx.beginPath(); cx.ellipse(x, y + alt * .5, rx * 1.5, vy * 1.5, 0, 0, 7); cx.fill();
    const forma = (ox, oy, sx, sy) => { cx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, j = 1 + .07 * Math.sin(i * 2.7 + sem); cx.lineTo(ox + Math.cos(a) * sx * j, oy + Math.sin(a) * sy * j); } cx.closePath(); };
    if (!chao) { cx.fillStyle = '#2B1E1A'; forma(x, y + alt, rx, ry); cx.fill(); cx.fillRect(x - rx * .97, y, rx * 1.94, alt); }
    const tg = cx.createLinearGradient(x, y - vy, x, y + vy); tg.addColorStop(0, alvo ? '#B8F0FF' : '#8A7468'); tg.addColorStop(1, alvo ? '#2F86A8' : '#4A3A33'); cx.fillStyle = tg;
    if (alvo) brilho('#2FD5FF', 30 + 40 * pu); forma(x, y, rx, vy); cx.fill(); cx.shadowBlur = 0;
    if (!alvo) { cx.fillStyle = 'rgba(255,255,255,.08)'; forma(x - rx * .15, y - vy * .2, rx * .5, vy * .4); cx.fill(); }
    if (quente > 0 && !alvo) { cx.fillStyle = `rgba(255,70,0,${.55 * quente})`; forma(x, y, rx, vy); cx.fill(); cx.strokeStyle = `rgba(255,220,100,${quente})`; cx.lineWidth = .35 * u; cx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 1.7 + sem; cx.moveTo(x, y); cx.lineTo(x + Math.cos(a) * rx * .8, y + Math.sin(a) * vy * .8); } cx.stroke(); }
    if (alvo) { cx.strokeStyle = '#fff'; cx.lineWidth = .8 * u; forma(x, y, rx * 1.02, vy * 1.02); cx.stroke(); }
    if (rotulo) txt(rotulo, x, y, vy * .9, alvo ? '#fff' : 'rgba(255,255,255,.6)');
  }
  function lavaDes(W, H, u) {
    const cx = G.cx, pc = G.pc, agora = performance.now(), chao = G.vista === 'chao', pu = pulso();
    const falta = pc ? Math.max(0, pc.pouso - G.t) : 9, quente = pc && !pc.acabou ? Math.max(0, 1 - falta / (pc.p * 2)) : 0;
    lavaFundo(W, H, u, pc && pc.pul ? .5 + .5 * pu : 0); if (!pc) return;
    const p = pc.p, bat = Math.ceil(falta / p - 1e-3), q = Math.min(1, falta / (pc.n * p)), hop = Math.max(0, 1 - (agora - pc.hop) / 260);
    pc.pads.forEach((d, i) => {
      const g = geoPC(W, H, d), alvo = i === pc.alvo && !pc.acabou, afunda = alvo ? 0 : quente * .35, bob = Math.sin(agora / 600 + i * 1.3) * .05;
      const y = g.y + g.ry * (afunda + bob) * (chao ? .3 : 1) - (alvo ? hop * g.ry * .25 : 0), vy = chao ? g.rx : g.ry;
      pedra(g.x, y, g.rx * (chao ? 1 - afunda * .2 : 1), g.ry, alvo, i * 3.1, u, quente, chao ? d.cor[0] : '', pu);
      if (alvo) { const e = 1 + 1.3 * q; cx.globalAlpha = .25 + .75 * (1 - q); brilho('#2FD5FF', 30); cx.strokeStyle = '#9FE8FF'; cx.lineWidth = (.6 + 1.2 * (1 - q)) * u; cx.beginPath(); cx.ellipse(g.x, y, g.rx * e, vy * e, 0, 0, 7); cx.stroke(); cx.shadowBlur = 0; cx.globalAlpha = 1;
        if (bat >= 1 && bat <= 3 && pc.n >= 4 && !pc.pul) txt(String(bat), g.x, chao ? y : y - g.ry * 2.6, chao ? g.rx * .8 : g.ry * 2, '#fff');
        if (hop > 0) txt('PULA!', g.x, y - vy - 4 * u, 4.5 * u, '#fff'); }
      if (G.cam && S.base && d.f === S.faixa) { brilho('#fff', 20); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(g.x, y - (chao ? 0 : g.ry * 1.6), 1.4 * u, 0, 7); cx.fill(); cx.shadowBlur = 0; }
    });
    pc.fx = pc.fx.filter(f => agora - f.t < 800);
    pc.fx.forEach(f => { const g = geoPC(W, H, pc.pads[f.i]), vy = chao ? g.rx : g.ry, a = (agora - f.t) / 800; cx.globalAlpha = 1 - a;
      for (let j = 0; j < 18; j++) { const ang = j / 18 * 6.283, r = a * 1.8; cx.fillStyle = j % 2 ? '#FFB21A' : '#fff'; cx.beginPath(); cx.arc(g.x + Math.cos(ang) * g.rx * r, g.y + Math.sin(ang) * vy * r - (j % 3 === 0 ? a * 6 * u : 0), Math.max(.1, 1 - a) * u, 0, 7); cx.fill(); }
      txt(f.txt, g.x, g.y - vy * (chao ? 1 : 2.5) - 4 * u - a * 5 * u, 5 * u, f.ok ? '#fff' : '#FF8A2B'); cx.globalAlpha = 1; });
    const sb = cx.createLinearGradient(0, 0, 0, H * .22); sb.addColorStop(0, 'rgba(20,3,0,.75)'); sb.addColorStop(1, 'rgba(20,3,0,0)'); cx.fillStyle = sb; cx.fillRect(0, 0, W, H * .22); // faixa escura para ler os textos
    const al = pc.pads[pc.alvo] && pc.pads[pc.alvo].cor;
    if (al && !pc.acabou) { const t = falta < p * .55 ? 'PULA!' : chao ? `PEDRA ${al[0]}!` : al[0] === 'Esquerda' ? '◀ ESQUERDA!' : al[0] === 'Direita' ? 'DIREITA! ▶' : 'MEIO!'; txt(t, W / 2, H * (chao ? .115 : .16), (chao ? 7.5 : 11) * u * (1 + .06 * pu), '#9FE8FF'); }
    if (pc.pul && hop > 0) txt('CHÃO QUENTE! PULA!', W / 2, H * (chao ? .2 : .27), 4.5 * u, '#FFD45A');
    txt(String(pc.pulos), 4 * u, 6.5 * u, 7 * u, '#fff', 'left'); txt('pulos', 4 * u, 12 * u, 2.6 * u, '#FFC58A', 'left');
    medidor(W, u, pc.est, pc.PL.vel.length);
    const pr = Math.max(0, Math.min(1, G.t / G.fimT)); cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(W * .25, H - 2.6 * u, W * .5, .7 * u); brilho('#2FD5FF', 12); cx.fillStyle = '#9FE8FF'; cx.fillRect(W * .25, H - 2.6 * u, W * .5 * pr, .7 * u); cx.shadowBlur = 0;
    const bt = (agora - pc.banner) / 1400; if (pc.banner && bt < 1) { cx.fillStyle = `rgba(255,90,0,${.35 * (1 - bt) * (1 - bt)})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = bt < .8 ? 1 : (1 - bt) * 5; txt('A LAVA ESQUENTOU!', W / 2, H * .3, 10 * u * (.7 + .3 * Math.min(1, bt * 5)), '#FFD45A'); cx.globalAlpha = 1; }
  }
  const miniLava = v => v === 'tv'
    ? '<svg viewBox="0 0 120 70"><rect x="14" y="4" width="92" height="50" rx="4" fill="#FF5A0A"/><rect x="14" y="4" width="92" height="18" rx="4" fill="#2A0803"/><path d="M42 22l16-14 8 4 14 10z" fill="#1C0603"/><path d="M50 54h20l6 10H44z" fill="#9CA3AF"/><ellipse cx="34" cy="38" rx="10" ry="4" fill="#6B5A50"/><ellipse cx="60" cy="38" rx="10" ry="4" fill="#9FE8FF" stroke="#fff"/><ellipse cx="86" cy="38" rx="10" ry="4" fill="#6B5A50"/></svg>'
    : '<svg viewBox="0 0 120 70"><path d="M8 66l18-46h68l18 46z" fill="#FF5A0A"/><rect x="50" y="2" width="20" height="9" rx="3" fill="#6B7280"/><path d="M55 11l-10 12M65 11l10 12" stroke="#FDE68A" stroke-width="1.5" stroke-dasharray="2 2"/><ellipse cx="46" cy="34" rx="8" ry="6" fill="#6B5A50"/><ellipse cx="74" cy="34" rx="8" ry="6" fill="#9FE8FF" stroke="#fff"/><ellipse cx="42" cy="53" rx="10" ry="7" fill="#6B5A50"/><ellipse cx="78" cy="53" rx="10" ry="7" fill="#6B5A50"/></svg>';
  const heroLava = () => `<svg class="pc-hero-svg" viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="lvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB21A"/><stop offset=".4" stop-color="#FF5A0A"/><stop offset="1" stop-color="#A8150A"/></linearGradient><filter id="lvf" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="200" height="120" rx="14" fill="#1A0502"/><path d="M30 46l52-30 10 6 14-8 64 32z" fill="#2A0803"/><circle cx="96" cy="18" r="10" fill="#FF7A14" opacity=".55" filter="url(#lvf)"/><rect y="46" width="200" height="74" rx="0" fill="url(#lvg)"/><path d="M0 120h200V106q-14 8-200 14z" fill="#A8150A"/>
    <g stroke="#FFE278" stroke-opacity=".6" stroke-width="1.2" fill="none"><path d="M0 62q25-5 50 0t50 0 50 0 50 0"/><path d="M0 80q25-6 50 0t50 0 50 0 50 0"/><path d="M0 100q25-6 50 0t50 0 50 0 50 0"/></g>
    <ellipse cx="45" cy="84" rx="24" ry="8" fill="#2B1E1A"/><ellipse cx="45" cy="78" rx="24" ry="8" fill="#7A665C"/><ellipse cx="155" cy="84" rx="24" ry="8" fill="#2B1E1A"/><ellipse cx="155" cy="78" rx="24" ry="8" fill="#7A665C"/>
    <g filter="url(#lvf)"><ellipse cx="100" cy="84" rx="24" ry="8" fill="#2B1E1A"/><ellipse cx="100" cy="78" rx="24" ry="8" fill="#9FE8FF" stroke="#fff" stroke-width="1.5"/></g><circle cx="70" cy="96" r="2.5" fill="#FFD45A"/><circle cx="130" cy="66" r="2" fill="#FFD45A"/>
    <text x="100" y="40" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="16" fill="#9FE8FF" filter="url(#lvf)">MEIO!</text></svg>`;

  /* ── motor 6: dança e estátua (pista de dança neon) ──
     O dançarino neon mostra o passo; quando a música para (sempre no começo de um compasso), é ESTÁTUA com uma pose. */
  const PASSOS = [['Dance do seu jeito!', 'livre'], ['Dance como um robô!', 'robo'], ['Pule como um canguru!', 'pulo'], ['Gire como um pião!', 'gira'], ['Bata as asas como um passarinho!', 'asas'], ['Marche como um soldado!', 'marcha'], ['Braços pra cima e mexe o corpo!', 'cima'], ['Dance como uma estrela do rock!', 'rock']];
  const POSES = [['Estátua!', 'normal'], ['Estátua de braços pra cima!', 'cima'], ['Estátua num pé só!', 'pe'], ['Estátua de super-herói!', 'heroi'], ['Estátua de bailarina!', 'bailarina'], ['Estátua agachadinho!', 'agacha']];
  const PLANO_DZ = { facil: { danca: [7, 11], est: [2, 3], poses: 2 }, medio: { danca: [5, 8], est: [2.5, 3.5], poses: 4 }, rapido: { danca: [3, 6], est: [2.5, 4], poses: 6 } }; // segundos; a música inteira tem 3 min
  const sorteia = ([a, b]) => a + G.r() * (b - a);
  function atuDanca() {
    const mu = F.musica, PL = PLANO_DZ[cfg.nivel] || PLANO_DZ.medio, agora = performance.now() / 1000;
    if (!G.dz) { G.dz = { fase: 'danca', clk: 0, ult: agora, passo: PASSOS[0], pose: null, troca: 0, maxMov: 0, fx: null }; G.dz.ate = sorteia(PL.danca); fala('Dance!'); return; }
    const d = G.dz; d.clk += Math.min(.05, agora - d.ult); d.ult = agora; // relógio de verdade (não conta o tempo em pausa)
    const r = mu && mu.tocando() && !mu.pausada() ? mu.relogio() : null, gr = mu && mu.grade();
    if (d.fase === 'danca' && r != null && gr && r >= gr.fimJogo - .05) return terminar();
    if (d.fase === 'estatua' && d.clk - d.troca > .6 && G.cam && S.lm) d.maxMov = Math.max(d.maxMov, S.mov);
    if (d.clk < d.ate) return;
    if (d.fase === 'danca') {
      if (r != null && !d.esperou) { const w = mu.proxBatida(r, 4) - r; if (w > .05) { d.ate = d.clk + w; d.esperou = true; return; } } // para no começo do compasso
      d.esperou = false; d.fase = 'estatua'; d.troca = d.clk; d.maxMov = 0; d.pose = POSES[Math.floor(G.r() * PL.poses)]; d.dur = sorteia(PL.est); d.ate = d.clk + d.dur;
      if (mu && mu.tocando()) mu.pausar(true); fala(d.pose[0]); som(196, .3, 'square', .08); som(147, .4, 'sine', .1);
    } else {
      const ok = !G.cam || !S.lm || d.maxMov < .006; G.total++; if (ok) G.pontos++; d.fx = { t: d.clk, ok };
      d.fase = 'danca'; d.troca = d.clk; let np; do { np = PASSOS[Math.floor(G.r() * PASSOS.length)]; } while (np === d.passo); d.passo = np; d.ate = d.clk + sorteia(PL.danca);
      if (mu && mu.tocando()) mu.pausar(false); fala(d.passo[0]); som(ok ? 1046 : 260, .15, 'triangle', .1);
    }
  }
  // bonequinho neon: ângulos em radianos (0 = para baixo, +π/2 = para a direita da tela, π = para cima)
  function figura(x, y, h, P, cor, brilhoF) {
    const cx = G.cx, v = (a, l) => [Math.sin(a) * l, Math.cos(a) * l];
    const qd = [x + (P.dx || 0) * h, y - h * .47 + (P.dy || 0) * h], pc = [qd[0] + (P.tronco || 0) * h * .1, qd[1] - h * .33];
    cx.save(); if (P.sx) { cx.translate(x, 0); cx.scale(P.sx, 1); cx.translate(-x, 0); }
    brilho(cor, brilhoF); cx.strokeStyle = cor; cx.fillStyle = cor; cx.lineWidth = h * .05; cx.lineCap = 'round'; cx.lineJoin = 'round';
    const membro = (o, a1, a2, l1, l2) => { const j = v(a1, l1), m = [o[0] + j[0], o[1] + j[1]], k = v(a2, l2); cx.beginPath(); cx.moveTo(o[0], o[1]); cx.lineTo(m[0], m[1]); cx.lineTo(m[0] + k[0], m[1] + k[1]); cx.stroke(); };
    cx.beginPath(); cx.moveTo(qd[0], qd[1]); cx.lineTo(pc[0], pc[1]); cx.stroke();
    cx.beginPath(); cx.arc(pc[0] + (P.cab || 0) * h * .05, pc[1] - h * .1, h * .075, 0, 7); cx.fill();
    membro(pc, P.bE[0], P.bE[1], h * .16, h * .15); membro(pc, P.bD[0], P.bD[1], h * .16, h * .15);
    membro(qd, P.pE[0], P.pE[1], h * .23, h * .23); membro(qd, P.pD[0], P.pD[1], h * .23, h * .23);
    cx.restore(); cx.shadowBlur = 0;
  }
  function posePasso(tipo, b) {
    const s = Math.sin(b * Math.PI), a = Math.abs(s), deg = s > 0 ? 1 : -1;
    switch (tipo) {
      case 'robo': return { bE: [-1.57, deg > 0 ? -3.14 : 0], bD: [1.57, deg > 0 ? 0 : 3.14], pE: [-.12, -.05], pD: [.12, .05], cab: deg * .4 };
      case 'pulo': return { dy: -a * .14, bE: [-2.6, -2.9], bD: [2.6, 2.9], pE: [-.25 - a * .3, .2], pD: [.25 + a * .3, -.2] };
      case 'gira': return { sx: Math.cos(b * Math.PI / 2) || .01, bE: [-1.57, -1.57], bD: [1.57, 1.57], pE: [-.15, -.15], pD: [.15, .15] };
      case 'asas': return { dy: -a * .03, bE: [-1.1 - a * 1.1, -1.3 - a * 1.1], bD: [1.1 + a * 1.1, 1.3 + a * 1.1], pE: [-.12, -.12], pD: [.12, .12] };
      case 'marcha': return { dy: -a * .02, bE: [-.3 * deg, -.3 * deg + .6], bD: [.3 * deg, .3 * deg - .6], pE: deg > 0 ? [-1.3, .1] : [-.08, -.05], pD: deg < 0 ? [1.3, -.1] : [.08, .05] };
      case 'cima': return { dx: s * .03, tronco: s * .5, bE: [-2.8 + s * .3, -3 + s * .3], bD: [2.8 + s * .3, 3 + s * .3], pE: [-.2, -.15], pD: [.2, .15] };
      case 'rock': return { cab: deg * .6, tronco: .3, bE: [-2.9, -2.9 - a * .3], bD: [.7, -1.3 + a * .4], pE: [-.4, -.3], pD: [.4, .3] };
      default: return { dx: s * .04, tronco: s * .4, bE: [-2.3 + s * .5, -2.7 + s * .5], bD: [2.3 + s * .5, 2.7 + s * .5], pE: [-.18 + s * .1, -.1], pD: [.18 + s * .1, .1] };
    }
  }
  const POSE_EST = {
    normal: { bE: [-1.2, -1.4], bD: [1.2, 1.4], pE: [-.15, -.1], pD: [.15, .1] },
    cima: { bE: [-2.95, -3.05], bD: [2.95, 3.05], pE: [-.12, -.08], pD: [.12, .08] },
    pe: { bE: [-1.57, -1.57], bD: [1.57, 1.57], pE: [-.05, 0], pD: [1.1, -.3] },
    heroi: { bE: [-.9, .9], bD: [2.95, 3.05], pE: [-.35, -.25], pD: [.35, .25] },
    bailarina: { bE: [-2.4, 2.6], bD: [2.4, -2.6], pE: [-.05, 0], pD: [.45, .45] },
    agacha: { dy: .18, bE: [-.7, .6], bD: [.7, -.6], pE: [-1.2, .3], pD: [1.2, -.3] },
  };
  function dancaDes(W, H, u) {
    const cx = G.cx, d = G.dz, est = d && d.fase === 'estatua', pu = est ? 0 : pulso(), tReal = performance.now() / 1000;
    const tf = est ? (d.tFrz || (d.tFrz = tReal)) : (d && (d.tFrz = 0), tReal); // na estátua, tudo congela
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, est ? '#061430' : '#13052E'); g.addColorStop(1, est ? '#0C2747' : '#2B0B45'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // holofotes
    for (let i = 0; i < 4; i++) { const x0 = W * (.14 + i * .24), ang = Math.sin(tf * .8 + i * 1.7) * .45, c = est ? '#BFF3FF' : NEON[i]; const L = H * 1.1, w = W * .07;
      const x1 = x0 + Math.sin(ang) * L, y1 = Math.cos(ang) * L; const gr = cx.createLinearGradient(x0, 0, x1, y1); gr.addColorStop(0, c + '55'); gr.addColorStop(1, c + '00'); cx.fillStyle = gr;
      cx.beginPath(); cx.moveTo(x0, 0); cx.lineTo(x1 - w * Math.cos(ang), y1 + w * Math.sin(ang)); cx.lineTo(x1 + w * Math.cos(ang), y1 - w * Math.sin(ang)); cx.fill(); }
    // globo espelhado
    const gx = W * .84, gy = H * .13, gR = Math.min(W, H) * .06; cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = .3 * u; cx.beginPath(); cx.moveTo(gx, 0); cx.lineTo(gx, gy - gR); cx.stroke();
    cx.save(); cx.beginPath(); cx.arc(gx, gy, gR, 0, 7); cx.clip(); cx.fillStyle = '#5B6475'; cx.fillRect(gx - gR, gy - gR, gR * 2, gR * 2);
    const q = gR / 4; for (let yy = -4; yy < 4; yy++) for (let xx = -5; xx < 5; xx++) { const k = (xx * 7 + yy * 13 + Math.floor(tf * 4)) % 5; cx.fillStyle = k === 0 ? '#fff' : k === 1 ? (est ? '#BFF3FF' : NEON[(xx + yy + 12) % 6]) : `rgba(200,210,230,${.3 + ((xx * yy) % 3) * .15})`; cx.fillRect(gx + xx * q + ((tf * q * 2) % q), gy + yy * q, q * .85, q * .85); }
    cx.restore(); for (let i = 0; i < 8; i++) { const a = tf * .6 + i * .8, r = gR * (1.6 + (i % 3) * .5); cx.fillStyle = `rgba(255,255,255,${.4 + .4 * Math.sin(tf * 5 + i)})`; cx.beginPath(); cx.arc(gx + Math.cos(a) * r * 2.2, gy + Math.sin(a) * r * .7 + gR, .35 * u, 0, 7); cx.fill(); }
    // pista de dança em perspectiva (quadrados acendendo na batida)
    const y0 = H * .6, rows = 5, cols = 9, bIdx = G.sinc && !est ? Math.floor(G.t / G.sinc.p) : 0;
    for (let rI = 0; rI < rows; rI++) { const ya = y0 + (H - y0) * Math.pow(rI / rows, 1.3), yb = y0 + (H - y0) * Math.pow((rI + 1) / rows, 1.3), wa = W * (.55 + rI / rows * .45), wb = W * (.55 + (rI + 1) / rows * .45);
      for (let c = 0; c < cols; c++) { const xa = W / 2 - wa / 2 + wa * c / cols, xa2 = W / 2 - wa / 2 + wa * (c + 1) / cols, xb = W / 2 - wb / 2 + wb * c / cols, xb2 = W / 2 - wb / 2 + wb * (c + 1) / cols;
        const lit = !est && ((c * 7 + rI * 5 + bIdx * 3) % 4 === 0), cor = est ? 'rgba(191,243,255,.10)' : lit ? NEON[(c + rI + bIdx) % 6] + 'AA' : 'rgba(255,255,255,.05)';
        cx.fillStyle = cor; cx.beginPath(); cx.moveTo(xa + 1, ya + 1); cx.lineTo(xa2 - 1, ya + 1); cx.lineTo(xb2 - 1, yb - 1); cx.lineTo(xb + 1, yb - 1); cx.fill(); } }
    if (!d) return;
    // dançarino
    const hF = Math.min(H * .5, W * .4), bt = G.sinc ? G.t / G.sinc.p : tReal * 2;
    const P = est ? POSE_EST[d.pose[1]] : posePasso(d.passo[1], bt);
    figura(W / 2, H * .93, hF, P, est ? '#BFF3FF' : (Math.floor(bt) % 2 ? '#FF3DB8' : '#2FD5FF'), est ? 25 : 30 + 30 * pu);
    if (est) { // gelo: borda congelada, flocos e tempo da estátua
      const vg = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); vg.addColorStop(0, 'rgba(191,243,255,0)'); vg.addColorStop(1, 'rgba(191,243,255,.45)'); cx.fillStyle = vg; cx.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) { const x = ((i * .37) % 1) * W, y = ((i * .61) % 1) * H; cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = .25 * u; const r = (.8 + i % 3 * .5) * u; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; cx.beginPath(); cx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); cx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); cx.stroke(); } }
      const sb = cx.createLinearGradient(0, 0, 0, H * .3); sb.addColorStop(0, 'rgba(4,14,34,.8)'); sb.addColorStop(1, 'rgba(4,14,34,0)'); cx.fillStyle = sb; cx.fillRect(0, 0, W, H * .3);
      txt('ESTÁTUA!', W / 2, H * .13, 13 * u, '#BFF3FF'); if (d.pose[1] !== 'normal') txt(d.pose[0].replace('Estátua ', '').replace('!', ''), W / 2, H * .24, 5 * u, '#fff');
      const pct = Math.max(0, (d.ate - d.clk) / d.dur); cx.fillStyle = 'rgba(255,255,255,.15)'; cx.fillRect(W * .3, H * .3, W * .4, 1 * u); cx.fillStyle = '#BFF3FF'; cx.fillRect(W * .3, H * .3, W * .4 * pct, 1 * u);
    } else {
      const sb = cx.createLinearGradient(0, 0, 0, H * .3); sb.addColorStop(0, 'rgba(19,5,46,.75)'); sb.addColorStop(1, 'rgba(19,5,46,0)'); cx.fillStyle = sb; cx.fillRect(0, 0, W, H * .3);
      const nv = d.clk - d.troca < .5 ? 1 + (.5 - (d.clk - d.troca)) : 1; txt(d.passo[0], W / 2, H * .17, 6.5 * u * nv * (1 + .05 * pu), '#FFE53D');
      [-1, 1].forEach(sd => txt('♪', W / 2 + sd * W * .36, H * .45 - pu * 3 * u, 7 * u, sd > 0 ? '#2FD5FF' : '#FF3DB8'));
    }
    if (d.fx && d.clk - d.fx.t < 1.2 && !est) { const a = (d.clk - d.fx.t) / 1.2; cx.globalAlpha = 1 - a; txt(d.fx.ok ? 'Que estátua!' : 'Mexeu!', W / 2, H * .45 - a * 5 * u, 8 * u, d.fx.ok ? '#3DFF8A' : '#FF8A2B'); cx.globalAlpha = 1; }
    txt(`⭐ ${G.pontos}`, 4 * u, 6.5 * u, 6 * u, '#FFE53D', 'left'); txt('estátuas', 4 * u, 12 * u, 2.6 * u, '#D8CCFF', 'left');
    const gr = F.musica && F.musica.grade(), r = F.musica && F.musica.relogio(); const pr = gr && r != null && G.sinc ? Math.max(0, Math.min(1, (r - G.sinc.T0) / (gr.fimJogo - G.sinc.T0))) : 0;
    cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fillRect(W * .25, H - 2.6 * u, W * .5, .7 * u); cx.fillStyle = est ? '#BFF3FF' : '#FF3DB8'; cx.fillRect(W * .25, H - 2.6 * u, W * .5 * pr, .7 * u);
  }
  const heroDz = () => `<svg class="pc-hero-svg" viewBox="0 0 200 120" aria-hidden="true"><defs><filter id="dzg" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect width="200" height="120" rx="14" fill="#13052E"/><path d="M40 0l-20 120h30zM160 0l20 120h-30z" fill="#FF3DB8" opacity=".15"/><path d="M100 0l-14 120h28z" fill="#2FD5FF" opacity=".12"/>
    <line x1="100" y1="0" x2="100" y2="8" stroke="#fff" stroke-opacity=".4"/><circle cx="100" cy="15" r="8" fill="#5B6475"/><rect x="95" y="10" width="3" height="3" fill="#fff"/><rect x="101" y="15" width="3" height="3" fill="#2FD5FF"/><rect x="96" y="17" width="3" height="3" fill="#FF3DB8"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${22 + i * 20}" y="96" width="18" height="10" fill="${['#FF3DB8', '#2FD5FF', '#FFE53D', '#3DFF8A'][i % 4]}" opacity="${i % 3 ? .25 : .7}"/>`).join('')}
    <g filter="url(#dzg)" stroke="#2FD5FF" stroke-width="3.5" stroke-linecap="round" fill="none"><circle cx="68" cy="40" r="5" fill="#2FD5FF"/><path d="M68 47v22M68 52l-12-12M68 52l13-11M68 69l-9 20M68 69l10 19"/></g>
    <g filter="url(#dzg)" stroke="#BFF3FF" stroke-width="3.5" stroke-linecap="round" fill="none"><circle cx="135" cy="40" r="5" fill="#BFF3FF"/><path d="M135 47v22M135 52l-15 0M135 52l15 0M135 69l-2 20M135 69l13 -6"/></g>
    <text x="135" y="30" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="11" fill="#BFF3FF" filter="url(#dzg)">ESTÁTUA!</text><text x="68" y="30" text-anchor="middle" font-size="12" fill="#FFE53D">♪ ♫</text></svg>`;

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
    if (G.fase === 'jogo' || G.fim) ({ obst: G.vista === 'chao' ? obstChao : obstTV, zonas: zonasDes, estatua: estatuaDes, pulacor: G.J.tema === 'lava' ? lavaDes : pulacorDes, corrida: corridaDes, danca: dancaDes })[G.J.motor](W, H, u);
    // textos grandes
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    if (G.fase === 'calib') { txt('Fique de frente para a câmera', W / 2, H * .18, 6 * u, '#fff'); txt('com o corpo inteiro aparecendo, paradinho', W / 2, H * .27, 3.6 * u, '#A5B4FC'); boneco(W / 2 - 18 * u, H * .34, 36 * u, 52 * u, true); }
    if (G.fase === 'prep' && G.J.motor === 'pulacor') G.J.tema === 'lava' ? lavaFundo(W, H, u, 0) : fundoPC(W, H, u, 1);
    if (G.fase === 'prep' && G.J.motor === 'corrida') fundoCorrida(W, H, u);
    if (G.fase === 'prep' && G.J.motor === 'danca') dancaDes(W, H, u);
    if (G.fase === 'prep' && G.conta > 0) { txt(G.J.t, W / 2, H * .3, 6 * u, '#fff'); if (G.conta > 3) txt('Prepare-se…', W / 2, H * .55, 9 * u, '#A5B4FC'); else txt(String(Math.ceil(G.conta)), W / 2, H * .55, 22 * u, NEON[Math.ceil(G.conta) % 6]); if (G.vista === 'chao' && G.J.motor === 'obst') txt('Fique na zona do jogador, embaixo', W / 2, H * .78, 3.6 * u, '#A5B4FC'); }
    if (G.efeito) { cx.globalAlpha = Math.min(1, G.efeito.t * 2); txt(G.efeito.txt, W / 2, H * .3, 10 * u, G.efeito.ok ? '#A3E635' : '#FB923C'); cx.globalAlpha = 1; }
    if (G.fase === 'jogo' && !G.J.simples) { cx.textAlign = 'left'; txt(`⭐ ${G.pontos}`, 3 * u, 6 * u, 5 * u, '#FACC15', 'left'); cx.textAlign = 'right'; txt(`${restante()} s`, W - 3 * u, 6 * u, 5 * u, '#fff', 'right'); }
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
