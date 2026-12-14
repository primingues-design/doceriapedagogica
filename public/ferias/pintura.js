/* Central de Férias — pintura digital.
   Duas camadas: cor (embaixo) e traço (em cima, com o branco transparente). Assim o pincel nunca apaga o contorno
   e a borracha só tira a cor. O balde usa o traço como limite. Desfazer/refazer guardam até 25 passos. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const PALETA = ['#E5484D', '#F27A1A', '#F5B800', '#FFE066', '#2FA36B', '#9BD770', '#3E7BFA', '#7CC6F2', '#8E5CD9', '#F28AB2', '#8A5A3B', '#F2C38B', '#FFD7C2', '#6B4A3A', '#9AA0A6', '#222222'];

  F.abrirPintura = function (cont, desenho, aoSalvar) {
    cont.innerHTML = `<div class="pt">
      <div class="pt-barra" role="toolbar" aria-label="Ferramentas">
        <button class="pt-f on" data-f="balde" title="Balde"><svg viewBox="0 0 24 24"><path d="M4 11l7-7 8 8-7 7a2 2 0 0 1-3 0l-5-5a2 2 0 0 1 0-3z"/><path d="M19 15s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4z"/></svg><span>Balde</span></button>
        <button class="pt-f" data-f="pincel" title="Pincel"><svg viewBox="0 0 24 24"><path d="M14 4l6 6-9 9H5v-6z"/></svg><span>Pincel</span></button>
        <button class="pt-f" data-f="borracha" title="Borracha"><svg viewBox="0 0 24 24"><path d="M3 17l9-9 6 6-6 6H6z"/><path d="M12 20h9"/></svg><span>Borracha</span></button>
        <label class="pt-tam">Tamanho <input type="range" min="4" max="48" value="16"></label>
        <span class="pt-sep"></span>
        <button class="pt-a" data-a="desfazer" title="Desfazer"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Desfazer</span></button>
        <button class="pt-a" data-a="refazer" title="Refazer"><svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg><span>Refazer</span></button>
        <button class="pt-a" data-a="limpar" title="Limpar"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg><span>Limpar</span></button>
      </div>
      <div class="pt-cores">${PALETA.map((c, i) => `<button class="pt-c${i ? '' : ' on'}" data-c="${c}" style="background:${c}" aria-label="cor ${i + 1}"></button>`).join('')}<label class="pt-c pt-livre" title="Outra cor"><input type="color" value="#4FB3A9"></label></div>
      <div class="pt-tela"><canvas class="pt-cor"></canvas><canvas class="pt-linha"></canvas><div class="pt-carregando">Preparando o desenho…</div></div>
      <div class="pt-acoes"><button class="bt bt-p pt-salvar">Salvar meu desenho</button><button class="bt pt-baixar">Baixar imagem (PNG)</button></div>
    </div>`;
    const corC = cont.querySelector('.pt-cor'), linC = cont.querySelector('.pt-linha');
    const cx = corC.getContext('2d', { willReadFrequently: true }), lx = linC.getContext('2d', { willReadFrequently: true });
    let W = 0, H = 0, parede = null, ferr = 'balde', cor = PALETA[0], tam = 16; const hist = [], refaz = [];
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      W = 700; H = Math.round(img.height * W / img.width);
      [corC, linC].forEach(c => { c.width = W; c.height = H; });
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
      lx.drawImage(img, 0, 0, W, H);
      const d = lx.getImageData(0, 0, W, H); parede = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) { const v = (d.data[i * 4] + d.data[i * 4 + 1] + d.data[i * 4 + 2]) / 3; if (v < 140) { parede[i] = 1; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 20; d.data[i * 4 + 3] = 255; } else d.data[i * 4 + 3] = 0; }
      lx.putImageData(d, 0, 0); cont.querySelector('.pt-carregando').remove(); guarda();
    };
    img.src = desenho.src;

    function guarda() { hist.push(cx.getImageData(0, 0, W, H)); if (hist.length > 26) hist.shift(); refaz.length = 0; }
    function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    function balde(x, y) {
      const i0 = y * W + x; if (parede[i0]) return false; const d = cx.getImageData(0, 0, W, H); const p = d.data;
      const [r, g, b] = hexRgb(cor); const alvo = [p[i0 * 4], p[i0 * 4 + 1], p[i0 * 4 + 2]];
      if (alvo[0] === r && alvo[1] === g && alvo[2] === b) return false;
      const igual = i => !parede[i] && Math.abs(p[i * 4] - alvo[0]) + Math.abs(p[i * 4 + 1] - alvo[1]) + Math.abs(p[i * 4 + 2] - alvo[2]) < 60;
      const vis = new Uint8Array(W * H); const pilha = [i0]; vis[i0] = 1; const pint = [];
      while (pilha.length) { const i = pilha.pop(); pint.push(i); const xx = i % W;
        for (const v of [i - W, i + W, xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1]) if (v >= 0 && v < W * H && !vis[v] && igual(v)) { vis[v] = 1; pilha.push(v); } }
      // pinta também 2 px por baixo do traço vizinho para não sobrar borda branca serrilhada
      for (const i of pint) { p[i * 4] = r; p[i * 4 + 1] = g; p[i * 4 + 2] = b; }
      for (let k = 0; k < 2; k++) { const add = []; for (const i of pint) { const xx = i % W; for (const v of [i - W, i + W, xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1]) if (v >= 0 && v < W * H && parede[v] && !vis[v]) { vis[v] = 1; add.push(v); } } for (const i of add) { p[i * 4] = r; p[i * 4 + 1] = g; p[i * 4 + 2] = b; } }
      cx.putImageData(d, 0, 0); return true;
    }
    const pos = e => { const b = linC.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, Math.round((e.clientX - b.left) * W / b.width))), Math.max(0, Math.min(H - 1, Math.round((e.clientY - b.top) * H / b.height)))]; };
    let desenhando = false, ult = null;
    linC.addEventListener('pointerdown', e => {
      if (!parede) return; e.preventDefault(); const [x, y] = pos(e);
      if (ferr === 'balde') { if (balde(x, y)) guarda(); return; }
      desenhando = true; ult = [x, y]; linC.setPointerCapture(e.pointerId); traco(x, y);
    });
    linC.addEventListener('pointermove', e => { if (!desenhando) return; const [x, y] = pos(e); traco(x, y); });
    const fim = () => { if (desenhando) { desenhando = false; guarda(); } };
    linC.addEventListener('pointerup', fim); linC.addEventListener('pointercancel', fim);
    function traco(x, y) { cx.strokeStyle = ferr === 'borracha' ? '#fff' : cor; cx.lineWidth = tam; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(ult[0], ult[1]); cx.lineTo(x + .01, y); cx.stroke(); ult = [x, y]; }

    cont.querySelectorAll('.pt-f').forEach(b => b.addEventListener('click', () => { ferr = b.dataset.f; cont.querySelectorAll('.pt-f').forEach(x => x.classList.toggle('on', x === b)); }));
    cont.querySelectorAll('.pt-c[data-c]').forEach(b => b.addEventListener('click', () => { cor = b.dataset.c; cont.querySelectorAll('.pt-c').forEach(x => x.classList.toggle('on', x === b)); if (ferr === 'borracha') cont.querySelector('[data-f="balde"]').click(); }));
    cont.querySelector('.pt-livre input').addEventListener('input', e => { cor = e.target.value; cont.querySelectorAll('.pt-c').forEach(x => x.classList.toggle('on', x.classList.contains('pt-livre'))); });
    cont.querySelector('.pt-tam input').addEventListener('input', e => tam = +e.target.value);
    cont.querySelector('[data-a="desfazer"]').addEventListener('click', () => { if (hist.length < 2) return; refaz.push(hist.pop()); cx.putImageData(hist[hist.length - 1], 0, 0); });
    cont.querySelector('[data-a="refazer"]').addEventListener('click', () => { if (!refaz.length) return; const d = refaz.pop(); hist.push(d); cx.putImageData(d, 0, 0); });
    cont.querySelector('[data-a="limpar"]').addEventListener('click', () => { F.confirmar('Apagar todas as cores e começar de novo?', 'Sim, limpar', () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); guarda(); }); });
    const juntar = (larg) => { const c = document.createElement('canvas'); c.width = larg; c.height = Math.round(H * larg / W); const x = c.getContext('2d'); x.drawImage(corC, 0, 0, c.width, c.height); x.drawImage(linC, 0, 0, c.width, c.height); return c; };
    cont.querySelector('.pt-baixar').addEventListener('click', () => { const a = document.createElement('a'); a.download = (desenho.arq || 'meu-desenho') + '-colorido.png'; a.href = juntar(W).toDataURL('image/png'); a.click(); });
    cont.querySelector('.pt-salvar').addEventListener('click', () => { aoSalvar && aoSalvar(juntar(360).toDataURL('image/jpeg', .82)); });
  };
})();
