/* Central de Férias — Aventuras em Movimento.
   1) Corrida na Ilha: jogo de corrida com obstáculos (pular, abaixar, desviar). Sem câmera.
      Partidas curtas (1 ou 2 minutos) e pausa ativa no fim, para não virar horas de tela.
   2) Circuito de movimento: sequência de exercícios com cronômetro, gerada por idade, tempo, energia e espaço.
   Câmera: "Em breve" — quando existir, o reconhecimento será feito só no aparelho, sem gravar nem enviar imagens. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const U = () => F.ui;

  /* ═════════ CORRIDA NA ILHA ═════════ */
  const NIVEIS = { facil: { n: 'Fácil (3 a 5 anos)', v: 7, gap: 1.9, tipos: ['troncoT', 'galhoT', 'fruta', 'fruta'] }, medio: { n: 'Médio (6 a 8 anos)', v: 10, gap: 1.45, tipos: ['tronco', 'galho', 'pedra', 'troncoT', 'galhoT', 'fruta'] }, rapido: { n: 'Rápido (9 a 12 anos)', v: 13, gap: 1.1, tipos: ['tronco', 'galho', 'pedra', 'pedra2', 'troncoT', 'galhoT', 'fruta'] } };
  const ACAO = { tronco: 'PULE!', troncoT: 'PULE!', galho: 'ABAIXE!', galhoT: 'ABAIXE!', pedra: 'DESVIE!', pedra2: 'DESVIE!' };
  let jogo = null;

  function telaCorrida() {
    const u = U(); u.marcaUlt('mv-corrida');
    const rec = u.ler('dp_ferias_corrida', null);
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#1F9E8A">Jogo de movimento</span><h2>Corrida na Ilha</h2><p class="dz-instr">Versão para jogar com o dedo ou o teclado. Para jogar com o corpo inteiro, na TV ou no projetor, veja a <a href="#/movimento/tv-obstaculos">Pista de obstáculos</a>.</p></div><div class="dz-cab-bts">${u.botaoFav('mv-corrida')}</div></div>
      <div class="cr"><canvas id="crCv" width="960" height="540" aria-label="Jogo Corrida na Ilha"></canvas>
        <div class="cr-ov" id="crOv"></div></div>
      <div class="cr-bts" id="crBts"><button data-k="esq" aria-label="Desviar para a esquerda">⬅<span>Desviar</span></button><button data-k="pula" aria-label="Pular">⬆<span>Pular</span></button><button data-k="abaixa" aria-label="Abaixar">⬇<span>Abaixar</span></button><button data-k="dir" aria-label="Desviar para a direita">➡<span>Desviar</span></button></div>
      <p class="peq">No computador: setas do teclado (ou espaço para pular). No celular ou tablet: deslize o dedo na tela ou use os botões.${rec ? ` · Seu recorde: ${rec.m} metros.` : ''}</p></div></div>`;
    iniciarCorrida();
  }

  function iniciarCorrida() {
    const u = U(); const cv = u.$('#crCv'), cx = cv.getContext('2d'), ov = u.$('#crOv'); const W = cv.width, H = cv.height;
    const frutaImg = new Image(); frutaImg.src = F.OM('1F34E');
    const st = { nivel: 'medio', dur: 60, musica: 'jump-new', vezes: 1 };
    const ehArq = () => !!(MU && MU.MUSICAS[st.musica]); const fmtT = s => { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : ''); }; const MU = F.musica, MULT = { facil: .92, medio: 1, rapido: 1.07 };
    const somOn = on => { if (!MU) return; if (on && st.musica !== 'sem') MU.tocar(st.musica, MULT[st.nivel]); else MU.parar(); };
    jogo = null;
    const menu = (fim) => {
      ov.hidden = false;
      ov.innerHTML = `<div class="cr-card">${fim ? `<h3>${fim.vitoria ? 'Chegou ao fim da trilha!' : 'Fim de jogo!'}</h3><p class="cr-res"><b>${fim.m}</b> metros · <b>${fim.fr}</b> frutas · <b>${fim.ob}</b> obstáculos superados</p><p class="cr-pausa">Pausa ativa: beba um pouco de água e respire fundo 3 vezes antes de jogar de novo.</p>` : '<h3>Corrida na Ilha</h3><p>Escolha a velocidade e o tempo da corrida.</p>'}
        <div class="chips">${Object.entries(NIVEIS).map(([k, n]) => `<button class="chip${st.nivel === k ? ' on' : ''}" data-nv="${k}">${n.n}</button>`).join('')}</div>
        <div class="chips">${ehArq() ? [1, 2, 3].map(n => `<button class="chip${st.vezes === n ? ' on' : ''}" data-vz="${n}">${n === 1 ? 'Música 1 vez' : `Música ${n} vezes`} (${fmtT(MU.duracao(st.musica, n))})</button>`).join('') : [[60, '1 minuto'], [120, '2 minutos']].map(([v, t]) => `<button class="chip${st.dur === v ? ' on' : ''}" data-du="${v}">${t}</button>`).join('')}</div>
        ${MU ? `<div class="chips cr-mus">${MU.chips(st.musica, 'data-mu', false, true)}</div>` : ''}
        <button class="bt bt-p" id="crIr">${fim ? 'Jogar de novo' : 'Começar a corrida'}</button></div>`;
      ov.querySelectorAll('[data-nv]').forEach(b => b.onclick = () => { st.nivel = b.dataset.nv; menu(fim); });
      ov.querySelectorAll('[data-du]').forEach(b => b.onclick = () => { st.dur = +b.dataset.du; menu(fim); });
      ov.querySelectorAll('[data-vz]').forEach(b => b.onclick = () => { st.vezes = +b.dataset.vz; menu(fim); });
      ov.querySelectorAll('[data-mu]').forEach(b => b.onclick = () => { st.musica = b.dataset.mu; if (MU) { MU.preparar(); if (st.musica === 'sem') MU.parar(); else { const M = MU.MUSICAS[st.musica]; const pr = MU.tocar(st.musica, MULT[st.nivel], null, M ? M.loopFim * .3 : 0); if (pr && pr.catch) pr.catch(() => {}); } clearTimeout(F._ouvirT); F._ouvirT = setTimeout(() => { if (!jogo || jogo.fim) MU.parar(); }, 6000); } menu(fim); });
      ov.querySelector('#crIr').onclick = comecar;
    };
    async function comecar() {
      clearTimeout(F._ouvirT); let sinc = null;
      if (MU && st.musica !== 'sem') { MU.preparar(); ov.innerHTML = '<div class="cr-card"><h3>Carregando a música…</h3><p>Só um instante.</p></div>';
        try { MU.parar(0); await MU.tocar(st.musica, MULT[st.nivel], null, 0, ehArq() ? st.vezes : 0); const g = MU.grade(), r = MU.relogio() || 0; if (g) sinc = { p: g.p, T0: MU.proxBatida(Math.max(0, r) + .1, 4), fim: g.vezes ? g.fimJogo : null }; } catch (e) { sinc = null; } }
      ov.hidden = true; const N = NIVEIS[st.nivel];
      jogo = { N, t: 0, dur: sinc && sinc.fim ? sinc.fim - sinc.T0 : st.dur, faixa: 0, x: 0, pulo: 0, abaixa: 0, vidas: 3, fr: 0, ob: 0, dist: 0, objs: [], prox: 1.2, inv: 0, flash: 0, pausa: false, fim: false, seq: 0, sinc, r: F.rngDe((Math.random() * 1e9) >>> 0) }; if (sinc) jogo.t = (MU.relogio() || 0) - sinc.T0;
      let ant = performance.now();
      const passo = agora => { if (!jogo || !document.body.contains(cv)) { jogo = null; return; } const dt = Math.min(.05, (agora - ant) / 1000); ant = agora; if (!jogo.pausa && !jogo.fim) atualiza(dt); desenha(); if (!jogo.fim) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    // ── controles
    const ag = k => { const j = jogo; if (!j || j.fim) return; if (k === 'esq') j.faixa = Math.max(-1, j.faixa - 1); else if (k === 'dir') j.faixa = Math.min(1, j.faixa + 1); else if (k === 'pula' && j.pulo <= 0 && j.abaixa <= 0) j.pulo = .8; else if (k === 'abaixa' && j.pulo <= 0) j.abaixa = .75; else if (k === 'pausa') { j.pausa = !j.pausa; if (MU && MU.tocando()) MU.pausar(j.pausa); } };
    u.$$('#crBts [data-k]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); ag(b.dataset.k); }));
    const tecla = e => { if (!document.body.contains(cv)) return; const m = { ArrowLeft: 'esq', a: 'esq', ArrowRight: 'dir', d: 'dir', ArrowUp: 'pula', w: 'pula', ' ': 'pula', ArrowDown: 'abaixa', s: 'abaixa', p: 'pausa', Escape: 'pausa' }[e.key]; if (m && jogo) { e.preventDefault(); ag(m); } };
    document.addEventListener('keydown', tecla); u.app()._tecla = tecla;
    let t0 = null; cv.addEventListener('pointerdown', e => { t0 = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { if (!t0) return; const dx = e.clientX - t0[0], dy = e.clientY - t0[1]; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return; ag(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'esq' : 'dir') : (dy < 0 ? 'pula' : 'abaixa')); });

    // ── lógica: obstáculos vêm de longe (z) até a personagem (z = 0)
    function cria() {
      const j = jogo, r = j.r; let tipo = j.N.tipos[Math.floor(r() * j.N.tipos.length)];
      if (j.seq < 2 && tipo !== 'fruta') tipo = j.seq === 0 ? 'troncoT' : 'galhoT'; // as 2 primeiras ensinam pular e abaixar
      j.seq++;
      const vel = t => j.N.v * (1 + Math.min(.35, Math.max(0, t) / 300));
      let z = 42;
      if (j.sinc) { // escolhe a batida de chegada e calcula a distância exata até ela
        const q = j.sinc.p * 2; const tc = Math.ceil((j.t + 42 / vel(j.t) - 1e-6) / q) * q; z = 0; for (let t = j.t; t < tc; t += .01) z += vel(t + .005) * Math.min(.01, tc - t); }
      if (tipo === 'fruta') { const f = Math.floor(r() * 3) - 1; for (let i = 0; i < 4; i++) j.objs.push({ tipo, faixa: f, z: z + i * 2.2 }); return; }
      if (tipo === 'troncoT' || tipo === 'galhoT') { j.objs.push({ tipo: tipo.slice(0, -1), faixa: 'todas', z }); return; }
      if (tipo === 'pedra2') { const livre = Math.floor(r() * 3) - 1; [-1, 0, 1].filter(f => f !== livre).forEach(f => j.objs.push({ tipo: 'pedra', faixa: f, z })); return; }
      j.objs.push({ tipo, faixa: Math.floor(r() * 3) - 1, z });
    }
    function atualiza(dt) {
      const j = jogo; if (j.sinc) { const r = MU.relogio(); if (r != null) { const nt = r - j.sinc.T0; dt = Math.max(0, nt - j.t); j.t = nt; } } else j.t += dt; const v = j.N.v * (1 + Math.min(.35, j.t / 300)); j.dist += v * dt;
      j.x += (j.faixa - j.x) * Math.min(1, dt * 14); j.pulo = Math.max(0, j.pulo - dt); j.abaixa = Math.max(0, j.abaixa - dt); j.inv = Math.max(0, j.inv - dt); j.flash = Math.max(0, j.flash - dt);
      j.prox -= dt; if (j.prox <= 0 && j.t < j.dur - 2) { cria(); j.prox = j.N.gap * (0.85 + j.r() * .4); }
      const altura = j.pulo > 0 ? Math.sin((1 - j.pulo / .8) * Math.PI) : 0;
      for (const o of j.objs) {
        const zAnt = o.z; o.z -= v * dt;
        if (zAnt > 0 && o.z <= 0 && !o.feito) {
          o.feito = true; const mesma = o.faixa === 'todas' || Math.abs(o.faixa - j.x) < .5;
          if (o.tipo === 'fruta') { if (mesma && j.abaixa <= 0) { j.fr++; o.pego = true; } continue; }
          const bate = mesma && (o.tipo === 'tronco' ? altura < .35 : o.tipo === 'galho' ? j.abaixa <= 0 : true);
          if (bate && j.inv <= 0) { j.vidas--; j.inv = 1.2; j.flash = .35; if (j.vidas <= 0) return terminar(false); } else if (!bate) j.ob++;
        }
      }
      j.objs = j.objs.filter(o => o.z > -3 && !o.pego);
      if (j.t >= j.dur) terminar(true);
    }
    function terminar(vitoria) {
      const j = jogo; j.fim = true; const natural = vitoria && j.sinc && j.sinc.fim && MU.tocando(); if (MU && !natural) { MU.parar(.3); if (vitoria) setTimeout(() => MU.vitoria(), 300); } else if (natural) MU.pausar(false); const m = Math.round(j.dist); const rec = u.ler('dp_ferias_corrida', null); if (!rec || m > rec.m) u.gravar('dp_ferias_corrida', { m, em: Date.now() });
      setTimeout(() => menu({ vitoria, m, fr: j.fr, ob: j.ob }), 350);
    }
    // ── desenho em perspectiva simples
    const HY = H * .36, YB = H * .93, P = 7, LW = W * .2;
    const proj = (z, f) => { const s = P / (Math.max(z, -P + .5) + P); return { s, y: HY + (YB - HY) * s, x: W / 2 + f * LW * s * 1.25 }; };
    function desenha() {
      const j = jogo || { x: 0, dist: 0, t: 0, objs: [], pulo: 0, abaixa: 0, vidas: 3, fr: 0, dur: 60 };
      const g = cx.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, '#8FD3F4'); g.addColorStop(1, '#DDF0FA'); cx.fillStyle = g; cx.fillRect(0, 0, W, HY);
      cx.fillStyle = '#FFD25A'; cx.beginPath(); cx.arc(W * .82, HY * .4, 34, 0, 7); cx.fill();
      cx.fillStyle = '#3E9BD6'; cx.fillRect(0, HY, W, H - HY);
      cx.fillStyle = '#7CC6F2'; for (let i = 0; i < 6; i++) { const y = HY + 10 + i * i * 9 + (j.dist * 3 % 9); cx.fillRect(0, y, W, 2); }
      // ilha/trilha de areia
      const a = proj(60, 0), b = proj(-1, 0); const meia = z => LW * 1.95 * proj(z, 0).s;
      cx.fillStyle = '#F7DDB0'; cx.beginPath(); cx.moveTo(W / 2 - meia(60), a.y); cx.lineTo(W / 2 + meia(60), a.y); cx.lineTo(W / 2 + meia(-1), H); cx.lineTo(W / 2 - meia(-1), H); cx.fill();
      cx.fillStyle = '#2FA36B'; cx.beginPath(); cx.moveTo(W / 2 - meia(60), a.y); cx.lineTo(W / 2 - meia(60) - 4, a.y); cx.lineTo(W / 2 - meia(-1) - 40, H); cx.lineTo(W / 2 - meia(-1), H); cx.fill();
      cx.beginPath(); cx.moveTo(W / 2 + meia(60), a.y); cx.lineTo(W / 2 + meia(60) + 4, a.y); cx.lineTo(W / 2 + meia(-1) + 40, H); cx.lineTo(W / 2 + meia(-1), H); cx.fill();
      cx.strokeStyle = 'rgba(160,110,60,.35)'; cx.lineWidth = 3; for (const f of [-.5, .5]) for (let z = (-(j.dist % 4)); z < 60; z += 4) { const p1 = proj(z, f), p2 = proj(z + 1.6, f); cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke(); }
      // palmeiras nas laterais
      for (let z = 8 - (j.dist % 8); z < 60; z += 8) for (const lado of [-1, 1]) { const p = proj(z, lado * 2.6); palmeira(p.x, p.y, p.s); }
      const objs = j.objs.slice().sort((p, q) => q.z - p.z);
      objs.filter(o => o.z > 0).forEach(desObj); personagem(j); objs.filter(o => o.z <= 0).forEach(desObj);
      // dica de ação
      const perto = j.objs.filter(o => o.tipo !== 'fruta' && o.z > 0 && o.z < 13).sort((p, q) => p.z - q.z)[0];
      if (perto && !j.fim) { const txt = perto.tipo === 'pedra' ? 'DESVIE!' : perto.tipo === 'tronco' ? 'PULE!' : 'ABAIXE!'; cx.font = '800 54px "Bricolage Grotesque", sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 8; cx.strokeStyle = '#fff'; cx.strokeText(txt, W / 2, HY - 30); cx.fillStyle = '#F0643C'; cx.fillText(txt, W / 2, HY - 30); }
      // placar
      cx.textAlign = 'left'; cx.font = '800 26px Nunito, sans-serif'; cx.fillStyle = '#23303D';
      cx.fillText('♥'.repeat(Math.max(0, j.vidas)) + '♡'.repeat(Math.max(0, 3 - j.vidas)), 22, 40); cx.fillText(`🍎 ${j.fr}`, 22, 76);
      cx.textAlign = 'right'; cx.fillText(`${Math.max(0, Math.ceil(j.dur - j.t))} s`, W - 22, 40); cx.fillText(`${Math.round(j.dist)} m`, W - 22, 76);
      if (jogo && jogo.pausa) { cx.fillStyle = 'rgba(255,255,255,.75)'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#23303D'; cx.textAlign = 'center'; cx.font = '800 48px "Bricolage Grotesque", sans-serif'; cx.fillText('Pausa', W / 2, H / 2); cx.font = '700 22px Nunito'; cx.fillText('Toque em P ou Esc para continuar', W / 2, H / 2 + 40); }
      if (j.flash > 0) { cx.fillStyle = `rgba(240,100,60,${j.flash})`; cx.fillRect(0, 0, W, H); }
    }
    function palmeira(x, y, s) { cx.strokeStyle = '#8A5A3B'; cx.lineWidth = 9 * s; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 14 * s, y - 70 * s, x + 4 * s, y - 130 * s); cx.stroke(); cx.fillStyle = '#2F8F4E'; for (let i = 0; i < 5; i++) { const ang = -Math.PI / 2 + (i - 2) * .7; cx.beginPath(); cx.ellipse(x + 4 * s + Math.cos(ang) * 34 * s, y - 130 * s + Math.sin(ang) * 18 * s + 8 * s, 40 * s, 11 * s, ang, 0, 7); cx.fill(); } }
    function desObj(o) {
      const fs = o.faixa === 'todas' ? [-1, 0, 1] : [o.faixa];
      if (o.tipo === 'fruta') { const p = proj(o.z, o.faixa); const t = 54 * p.s * 1.6; if (frutaImg.complete) cx.drawImage(frutaImg, p.x - t / 2, p.y - t * 1.3, t, t); return; }
      if (o.faixa === 'todas') { const p1 = proj(o.z, -1.45), p2 = proj(o.z, 1.45); const s = p1.s;
        if (o.tipo === 'tronco') { cx.fillStyle = '#9A6334'; rr(p1.x, p1.y - 42 * s, p2.x - p1.x, 42 * s, 20 * s); cx.fillStyle = '#C88A4E'; cx.beginPath(); cx.ellipse(p2.x, p1.y - 21 * s, 12 * s, 21 * s, 0, 0, 7); cx.fill(); }
        else { cx.fillStyle = '#7A4B26'; cx.fillRect(p1.x, p1.y - 175 * s, 14 * s, 175 * s); cx.fillRect(p2.x - 14 * s, p1.y - 175 * s, 14 * s, 175 * s); cx.fillStyle = '#9A6334'; rr(p1.x, p1.y - 175 * s, p2.x - p1.x, 30 * s, 12 * s); cx.fillStyle = '#2FA36B'; for (let i = 0; i < 9; i++) { cx.beginPath(); cx.ellipse(p1.x + (i + .5) * (p2.x - p1.x) / 9, p1.y - 140 * s, 16 * s, 26 * s, 0, 0, 7); cx.fill(); } }
        return; }
      for (const f of fs) { const p = proj(o.z, f); const s = p.s; const w = LW * s * 1.05;
        if (o.tipo === 'tronco') { cx.fillStyle = '#9A6334'; rr(p.x - w / 2, p.y - 40 * s, w, 40 * s, 18 * s); cx.fillStyle = '#C88A4E'; cx.beginPath(); cx.ellipse(p.x + w / 2, p.y - 20 * s, 10 * s, 20 * s, 0, 0, 7); cx.fill(); }
        else if (o.tipo === 'galho') { cx.fillStyle = '#7A4B26'; cx.fillRect(p.x - w / 2, p.y - 175 * s, 10 * s, 175 * s); cx.fillRect(p.x + w / 2 - 10 * s, p.y - 175 * s, 10 * s, 175 * s); cx.fillStyle = '#9A6334'; rr(p.x - w / 2, p.y - 175 * s, w, 26 * s, 10 * s); cx.fillStyle = '#2FA36B'; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.ellipse(p.x - w / 2 + (i + .5) * w / 4, p.y - 142 * s, 14 * s, 22 * s, 0, 0, 7); cx.fill(); } }
        else { cx.fillStyle = '#8C939B'; cx.beginPath(); cx.ellipse(p.x, p.y - 62 * s, w * .48, 66 * s, 0, 0, 7); cx.fill(); cx.fillStyle = '#B4BAC1'; cx.beginPath(); cx.ellipse(p.x - w * .14, p.y - 84 * s, w * .16, 20 * s, -.4, 0, 7); cx.fill(); } }
    }
    function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); cx.fill(); }
    function personagem(j) {
      const p = proj(0, j.x); const s = p.s; const alt = j.pulo > 0 ? Math.sin((1 - j.pulo / .8) * Math.PI) * 120 : 0; const ag = j.abaixa > 0 ? .55 : 1; const y = p.y - alt;
      if (j.inv > 0 && Math.floor(j.inv * 10) % 2) return;
      cx.fillStyle = 'rgba(0,0,0,.15)'; cx.beginPath(); cx.ellipse(p.x, p.y, 40 * s, 10 * s, 0, 0, 7); cx.fill();
      const passo = Math.sin(j.dist * 1.6) * 12 * (alt ? 0 : 1);
      cx.strokeStyle = '#5B3A29'; cx.lineWidth = 13 * s; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(p.x - 12 * s, y - 52 * s * ag); cx.lineTo(p.x - 14 * s, y - 4 * s - passo * s); cx.moveTo(p.x + 12 * s, y - 52 * s * ag); cx.lineTo(p.x + 14 * s, y - 4 * s + passo * s); cx.stroke();
      cx.fillStyle = '#F0643C'; rr(p.x - 30 * s, y - 120 * s * ag, 60 * s, 72 * s * ag, 16 * s);
      cx.fillStyle = '#C8742A'; rr(p.x - 22 * s, y - 112 * s * ag, 44 * s, 46 * s * ag, 10 * s);
      cx.strokeStyle = '#7A4B26'; cx.lineWidth = 11 * s; cx.beginPath(); cx.moveTo(p.x - 30 * s, y - 108 * s * ag); cx.lineTo(p.x - 44 * s, y - (78 - passo) * s * ag); cx.moveTo(p.x + 30 * s, y - 108 * s * ag); cx.lineTo(p.x + 44 * s, y - (78 + passo) * s * ag); cx.stroke();
      cx.fillStyle = '#3B2416'; cx.beginPath(); cx.arc(p.x, y - 142 * s * ag, 26 * s, 0, 7); cx.fill();
      cx.fillStyle = '#F5B800'; cx.beginPath(); cx.ellipse(p.x, y - 158 * s * ag, 42 * s, 10 * s, 0, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(p.x, y - 166 * s * ag, 24 * s, 16 * s, 0, Math.PI, 0); cx.fill();
    }
    desenha(); menu(null);
  }

  /* ═════════ CIRCUITO DE MOVIMENTO ═════════ */
  // [id, nome, ícone, como fazer, 'v' vezes | 's' segundos, quantidade, energia: a agitado | c calmo | e equilíbrio, espaço: p pequeno | g grande, idade mínima]
  const EX = [
    ['sapo', 'Pulo de sapo', '1F438', 'Agache e pule para a frente como um sapo.', 'v', 8, 'a', 'g', 3], ['flamingo', 'Flamingo', '1F9A9', 'Fique num pé só com os braços abertos. Na metade do tempo, troque de pé.', 's', 20, 'e', 'p', 3],
    ['corrida', 'Corrida no lugar', '1F3C3', 'Corra sem sair do lugar, levantando bem os joelhos.', 's', 20, 'a', 'p', 3], ['caranguejo', 'Caranguejo', '1F980', 'Mãos e pés no chão, barriga para cima: ande de lado.', 's', 20, 'a', 'g', 6],
    ['estatua', 'Estátua', '1F9CD', 'Faça uma pose engraçada e fique paradinho como estátua.', 's', 10, 'c', 'p', 3], ['coelho', 'Coelhinho', '1F407', 'Dê pulinhos com os dois pés juntos.', 'v', 10, 'a', 'p', 3],
    ['elefante', 'Elefante', '1F418', 'Ande devagar e pesado, balançando um braço como tromba.', 's', 20, 'c', 'g', 3], ['borboleta', 'Borboleta', '1F98B', 'Sentado, junte as solas dos pés e mexa as pernas como asas.', 's', 20, 'c', 'p', 3],
    ['tartaruga', 'Tartaruga', '1F422', 'De quatro, ande bem devagar, bem devagarinho.', 's', 20, 'c', 'g', 3], ['estrela', 'Pulo estrela', '2B50', 'Pule abrindo braços e pernas como uma estrela e feche de novo.', 'v', 10, 'a', 'p', 4],
    ['cobra', 'Cobra', '1F40D', 'Deite de barriga para baixo e rasteje pelo chão.', 's', 15, 'a', 'g', 3], ['girafa', 'Girafa', '1F992', 'Fique na ponta dos pés e estique os braços bem alto.', 's', 15, 'e', 'p', 3],
    ['pinguim', 'Pinguim', '1F427', 'Braços colados no corpo, ande com passinhos curtos.', 's', 20, 'c', 'g', 3], ['danca', 'Dança maluca', '1F57A', 'Dance do jeito que quiser até o tempo acabar!', 's', 20, 'a', 'p', 3],
    ['arvore', 'Árvore', '1F9D8', 'Apoie um pé na outra perna e junte as mãos no alto. Na metade do tempo, troque.', 's', 20, 'e', 'p', 6], ['escalada', 'Escalada', '1F9D7', 'Suba uma escada imaginária mexendo braços e pernas.', 's', 20, 'a', 'p', 3],
    ['balao', 'Respiração do balão', '1F388', 'Puxe o ar enchendo a barriga como um balão e solte bem devagar.', 'v', 5, 'c', 'p', 3], ['chute', 'Chute no ar', '26BD', 'Chute uma bola imaginária, trocando de perna.', 'v', 10, 'a', 'p', 3],
    ['gato', 'Gato espreguiçando', '1F431', 'De quatro, arredonde as costas como um gato bravo e depois afunde a barriga.', 'v', 6, 'c', 'p', 3], ['agacha', 'Senta e levanta', '1FA91', 'Agache como se fosse sentar numa cadeira e levante. Costas retas!', 'v', 8, 'a', 'p', 6],
  ].map(([id, t, ico, d, modo, q, en, esp, min]) => ({ id, t, ico, d, modo, q, en, esp, min }));
  const AGUA = { id: 'agua', t: 'Pausa para a água', ico: '1F4A7', d: 'Beba alguns goles de água e respire.', modo: 's', q: 20, en: 'p' };
  const PRESETS = {
    'mv-circuito': { t: 'Circuito de movimento', r: 'Monte um circuito de exercícios com cronômetro, do jeito que vocês precisam.', idade: '6-8', min: 10, en: 'mista', esp: 'p' },
    'mv-acorda': { t: 'Circuito acorda corpo', r: 'Dez minutos agitados para gastar energia.', idade: '6-8', min: 10, en: 'agitada', esp: 'g' },
    'mv-calmo': { t: 'Circuito calminho', r: 'Movimentos lentos e respiração para acalmar, antes de dormir ou depois do almoço.', idade: '3-5', min: 5, en: 'calma', esp: 'p' },
    'mv-sala': { t: 'Circuito na sala pequena', r: 'Exercícios que cabem num espacinho, sem correr pela casa.', idade: '6-8', min: 5, en: 'mista', esp: 'p' },
  };
  const IDA = { '3-5': ['3 a 5 anos', 3, .75], '6-8': ['6 a 8 anos', 6, 1], '9-12': ['9 a 12 anos', 9, 1.3] };

  function montaCircuito(c, seed) {
    const r = F.rngDe(seed); const [, idMin, fat] = IDA[c.idade];
    const pode = EX.filter(e => e.min <= idMin && (c.esp === 'g' || e.esp === 'p'));
    const alvo = c.min * 60; const dur = e => e.modo === 's' ? Math.round(e.q * fat / 5) * 5 : Math.round(e.q * fat); // segundos ou vezes
    const seg = e => e.modo === 's' ? dur(e) : dur(e) * 3;
    const peso = { agitada: { a: 3, e: 1, c: 0 }, calma: { a: 0, e: 1, c: 3 }, mista: { a: 2, e: 1, c: 1 } }[c.en];
    const fim = c.en === 'agitada' ? ['balao'] : ['girafa', 'balao'];
    const seq = []; const comeco = pode.find(e => e.id === (c.en === 'calma' ? 'girafa' : 'corrida'));
    if (comeco) seq.push(comeco);
    let total = seq.reduce((s, e) => s + seg(e) + 8, 0); const reserva = fim.map(id => EX.find(e => e.id === id)).reduce((s, e) => s + seg(e) + 8, 0);
    let aguaPosta = false, tent = 0;
    while (total + reserva < alvo && tent++ < 400) {
      if (!aguaPosta && total > alvo / 2 && c.en !== 'calma') { seq.push(AGUA); total += 28; aguaPosta = true; continue; }
      const cand = pode.filter(e => peso[e.en] > 0 && !fim.includes(e.id) && e !== seq[seq.length - 1]);
      if (!cand.length) break; const pw = e => peso[e.en] / (1 + 3 * seq.filter(x => x === e).length); // repete pouco, mas repete se precisar
      const soma = cand.reduce((s, e) => s + pw(e), 0); let x = r() * soma; let esc = cand[0]; for (const e of cand) { x -= pw(e); if (x <= 0) { esc = e; break; } }
      seq.push(esc); total += seg(esc) + 8;
    }
    fim.forEach(id => { const e = EX.find(x => x.id === id); if (seq[seq.length - 1] !== e) seq.push(e); });
    return seq.map(e => Object.assign({}, e, { n: e.id === 'agua' ? 20 : dur(e) })).map(e => Object.assign(e, { s: e.modo === 's' ? e.n : e.n * 3 }));
  }

  let ccfg = null, cseed = 1;
  function telaCircuito(id) {
    const u = U(), esc = u.esc; const pr = PRESETS[id] || PRESETS['mv-circuito']; u.marcaUlt(id);
    if (!ccfg || ccfg._de !== id) { ccfg = { _de: id, idade: pr.idade, min: pr.min, en: pr.en, esp: pr.esp, musica: pr.en === 'calma' ? 'calma' : 'jump-new' }; cseed = (Math.random() * 1e9) >>> 0; }
    const seq = montaCircuito(ccfg, cseed); const totalMin = Math.round(seq.reduce((s, e) => s + e.s + 8, 0) / 60);
    const chips = (k, ops) => ops.map(([v, t]) => `<button class="chip${String(ccfg[k]) === String(v) ? ' on' : ''}" data-ck="${k}" data-cv="${v}">${t}</button>`).join('');
    const qtd = e => e.modo === 's' ? `${e.n} segundos` : `${e.n} vezes`;
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#1F9E8A">Circuito com cronômetro</span><h2>${esc(pr.t)}</h2><p class="dz-instr">${esc(pr.r)}</p></div><div class="dz-cab-bts">${u.botaoFav(id)}</div></div>
      <div class="dt-cfg"><div class="fg"><span class="fg-n">Idade</span><div class="chips">${chips('idade', Object.entries(IDA).map(([k, v]) => [k, v[0]]))}</div></div>
        <div class="fg"><span class="fg-n">Tempo</span><div class="chips">${chips('min', [[5, '5 min'], [10, '10 min'], [15, '15 min']])}</div></div>
        <div class="fg"><span class="fg-n">Energia</span><div class="chips">${chips('en', [['calma', 'Calminha'], ['mista', 'Misturada'], ['agitada', 'Agitada']])}</div></div>
        ${F.musica ? `<div class="fg"><span class="fg-n">Música</span><div class="chips">${F.musica.chips(ccfg.musica, 'data-ck="musica" data-cv', true)}</div><p class="peq">Toca durante os exercícios. Nos movimentos calmos e na pausa da água, entra a música calminha.</p></div>` : ''}
        <div class="fg"><span class="fg-n">Espaço</span><div class="chips">${chips('esp', [['p', 'Pequeno (sala, quarto)'], ['g', 'Grande (quintal, corredor livre)']])}</div></div></div>
      <div class="seg"><b>Antes de começar</b><ul><li>Afaste móveis com quinas e tire objetos do chão.</li><li>Descalço ou de tênis (de meia escorrega).</li><li>Se sentir dor ou cansaço demais, pare e descanse.</li></ul></div>
      <h3 class="h3">${seq.length} exercícios · cerca de ${totalMin} min</h3><ol class="cc-lista">${seq.map(e => `<li>${F.ic(e.ico, 'cc-li')}<span><b>${esc(e.t)}</b><i>${qtd(e)}</i></span></li>`).join('')}</ol>
      <div class="dz-bts"><button class="bt" id="ccNovo">Trocar exercícios</button><button class="bt" id="btImp">Imprimir cartões</button><button class="bt bt-p" id="ccIr">Começar o circuito</button></div></div></div>`;
    u.$$('[data-ck]').forEach(b => b.onclick = () => { ccfg[b.dataset.ck] = b.dataset.ck === 'min' ? +b.dataset.cv : b.dataset.cv; telaCircuito(id); });
    u.$('#ccNovo').onclick = () => { cseed = (Math.random() * 1e9) >>> 0; telaCircuito(id); };
    u.$('#btImp').onclick = () => { const cs = seq.filter(e => e.id !== 'agua').map((e, i) => `<div class="cc-cart">${F.ic(e.ico, 'cc-ci')}<b>${i + 1}. ${esc(e.t)}</b><p>${esc(e.d)}</p><span>${qtd(e)}</span></div>`); const pags = []; for (let i = 0; i < cs.length; i += 6) pags.push({ html: `${i ? '' : `<h1 class="pg-t">${esc(pr.t)}</h1><p class="pg-i">Recorte os cartões, espalhe pelo chão e faça na ordem. Beba água no meio!</p>`}<div class="cc-folha">${cs.slice(i, i + 6).join('')}</div>` }); u.imprimir(pags, 'circuito', true); };
    u.$('#ccIr').onclick = () => { if (F.musica) F.musica.preparar(); rodar(seq, pr, ccfg.musica); };
  }

  function rodar(seq, pr, estilo) {
    const MU = F.musica; const somEx = e => { if (!MU || !estilo || estilo === 'sem') return; const q = (e.en === 'c' || e.id === 'agua') ? 'calma' : estilo; if (MU.atual() !== q) { const pr = MU.tocar(q, q === 'calma' ? 1 : (e.en === 'e' ? .95 : 1)); if (pr && pr.catch) pr.catch(() => {}); } };
    const u = U(), esc = u.esc; let i = 0, rest = 0, fase = 'prep', pausa = false, voz = false, tm = null;
    const fala = t => { if (!voz || !window.speechSynthesis) return; if (MU) MU.abaixa(Math.min(3, .4 + t.length * .06)); try { speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(t); m.lang = 'pt-BR'; speechSynthesis.speak(m); } catch (e) {} };
    const m = u.$('#modal'); m.hidden = false;
    const tela = () => {
      const e = seq[i]; const prox = seq[i + 1];
      m.innerHTML = `<div class="md-c cc-run" role="dialog" aria-modal="true" aria-label="Circuito"><button class="md-x" data-x aria-label="Fechar">×</button>
        <span class="cc-k">${fase === 'prep' ? 'Prepare-se' : `Exercício ${i + 1} de ${seq.length}`}</span>${F.ic(e.ico, 'cc-big')}<h2>${esc(e.t)}</h2><p>${esc(e.d)}</p>
        <div class="cc-rel"><b id="ccT">${rest}</b><span>${fase === 'prep' ? 'segundos para começar' : e.modo === 'v' ? `segundos · faça ${e.n} vezes` : 'segundos'}</span></div>
        ${prox ? `<p class="peq">Depois: ${esc(prox.t)}</p>` : '<p class="peq">É o último!</p>'}
        <div class="md-bts"><button class="bt" id="ccVoz">${voz ? 'Voz ligada' : 'Ler em voz alta'}</button><button class="bt" id="ccPausa">${pausa ? 'Continuar' : 'Pausar'}</button><button class="bt bt-p" id="ccPula">Próximo</button></div></div>`;
      u.$('[data-x]', m).onclick = parar; u.$('#ccPausa', m).onclick = () => { pausa = !pausa; if (MU) { if (MU.tocando()) MU.pausar(pausa); else if (!pausa && fase === 'faz') somEx(seq[i]); } tela(); };
      u.$('#ccPula', m).onclick = avanca; u.$('#ccVoz', m).onclick = () => { voz = !voz; tela(); if (voz) fala(e.t + '. ' + e.d); };
    };
    const inicia = () => { fase = 'prep'; rest = 5; tela(); fala(`Prepare-se: ${seq[i].t}`); };
    const avanca = () => { if (fase === 'prep') { fase = 'faz'; rest = seq[i].s; tela(); somEx(seq[i]); fala(seq[i].d); return; } i++; if (i >= seq.length) return final(); inicia(); };
    const final = () => { clearInterval(tm); if (MU) { MU.parar(.3); setTimeout(() => MU.vitoria(), 300); } m.innerHTML = `<div class="md-c cc-run" role="dialog" aria-modal="true">${F.ic('1F3C5', 'cc-big')}<h2>Circuito completo!</h2><p>Você fez ${seq.length} exercícios. Agora beba água e descanse um pouquinho.</p><div class="md-bts"><button class="bt bt-p" data-x>Fechar</button></div></div>`; u.$('[data-x]', m).onclick = parar; fala('Circuito completo! Muito bem!'); };
    const parar = () => { clearInterval(tm); if (MU) MU.parar(); try { speechSynthesis.cancel(); } catch (e) {} m.hidden = true; };
    tm = setInterval(() => { if (m.hidden) return clearInterval(tm); if (pausa) return; rest--; const t = u.$('#ccT', m); if (rest <= 0) avanca(); else if (t) t.textContent = rest; }, 1000);
    inicia();
  }

  F.extras = (F.extras || []).concat([
    { id: 'mv-corrida', t: 'Corrida na Ilha', r: 'Jogo de corrida: pule troncos, abaixe embaixo dos galhos e desvie das pedras. Partidas de 1 ou 2 minutos.', href: '#/movimento/corrida', ico: '1F3DD', tempo: 10, part: ['so', 'irmaos', 'amigos'], mat: ['tela'], tipo: ['mov', 'conc'], materiais: ['Computador, tablet ou celular', 'Espaço livre para pular junto'], comeco: ['Escolha a velocidade.', 'Quando aparecer PULE!, ABAIXE! ou DESVIE!, faça o movimento.', 'No fim, beba água: pausa ativa!'] },
    ...Object.entries(PRESETS).map(([id, p]) => ({ id, t: p.t, r: p.r, href: '#/movimento/' + id, ico: { 'mv-circuito': '23F1', 'mv-acorda': '1F3C3', 'mv-calmo': '1F9D8', 'mv-sala': '1F57A' }[id], tempo: p.min <= 5 ? 10 : 15, part: ['so', 'adulto', 'irmaos', 'amigos', 'familia'], mat: ['sem', 'tela'], tipo: p.en === 'calma' ? ['mov', 'relax'] : ['mov'], materiais: ['Espaço livre', 'Água para beber'], comeco: ['Escolha idade, tempo e energia.', 'Toque em "Começar o circuito".', 'Siga o cronômetro e beba água no meio.'] })),
  ].map(x => Object.assign({ amb: 'mov', idade: ['3-5', '6-7', '8-9', '10-12', 'fam'], busca: 'movimento exercicio pular correr corpo ' + x.t }, x)));

  function telaLista() {
    const u = U(); const L = F.extras.filter(x => x.amb === 'mov');
    const tv = L.filter(x => x.id.startsWith('tv-')), outros = L.filter(x => !x.id.startsWith('tv-'));
    u.app().innerHTML = `${u.topoSecao('movimento')}<div class="wrap pag"><div class="dt-nova tv-dest"><div><h2>Jogue com o corpo inteiro</h2><p>Coloque na TV ou num projetor (na parede ou no chão). A criança pula, abaixa, muda de lado e dança para jogar. Câmera opcional: com ela, o jogo confere os movimentos, tudo só no aparelho.</p></div></div>
      <h3 class="h3">Na TV ou no projetor</h3><div class="grade">${tv.map(u.cartao).join('')}</div>
      <h3 class="h3">Circuitos e jogo na tela</h3><div class="grade">${outros.map(u.cartao).join('')}</div></div>`;
  }
  F.telas = F.telas || {};
  F.telas.movimento = id => !id ? telaLista() : id === 'corrida' ? telaCorrida() : PRESETS[id] ? telaCircuito(id) : (F.movTV && F.movTV(id)) || telaLista();
  F.movimento = { montaCircuito, EX, PRESETS, estado: () => jogo };
})();
