/* Central de Férias — Meu Diário de Férias.
   Escrever na tela (texto + desenho + tempo + emoção), livro das férias para imprimir e diário em branco para imprimir.
   As páginas escritas ficam SÓ neste aparelho (localStorage 'dp_ferias_diario'). */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const U = () => F.ui;
  const DIA = 'dp_ferias_diario';
  const CLIMA = [['sol', 'Sol', '2600'], ['nublado', 'Nublado', '26C5'], ['chuva', 'Chuva', '1F327'], ['arco', 'Arco-íris', '1F308']];
  const EMO = [['feliz', 'Feliz', '1F604'], ['animado', 'Animado', '1F929'], ['calmo', 'Calmo', '1F60C'], ['cansado', 'Cansado', '1F634'], ['triste', 'Triste', '1F622'], ['bravo', 'Bravo', '1F620']];
  const PERG = [
    'O que eu mais gostei de fazer hoje foi…', 'Hoje eu brinquei de…', 'A comida mais gostosa de hoje foi…', 'Hoje eu aprendi que…', 'Uma coisa engraçada que aconteceu hoje…',
    'Hoje eu ajudei alguém a…', 'Se hoje fosse um filme, o nome seria…', 'Hoje eu vi um animal. Ele era assim…', 'Uma pessoa que me fez sorrir hoje…', 'Hoje eu inventei…',
    'Um lugar onde eu estive hoje…', 'Hoje eu fiquei com vontade de…', 'Uma música que eu cantei ou ouvi hoje…', 'A parte mais difícil do dia foi…', 'Hoje eu me senti corajoso quando…',
    'Se eu pudesse repetir um momento de hoje, seria…', 'Hoje eu brinquei com…', 'Uma coisa nova que eu experimentei hoje…', 'Hoje o céu estava…', 'Um desejo para amanhã…',
    'Hoje eu li ou ouvi a história…', 'Uma coisa que eu construí hoje…', 'O barulho mais alto de hoje foi…', 'Hoje eu agradeço por…', 'Se meu dia tivesse uma cor, seria…',
    'Hoje eu descobri…', 'Um cheiro gostoso de hoje…', 'Hoje eu dei risada quando…', 'Uma pergunta que eu fiz hoje…', 'Amanhã eu quero…',
  ];
  const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dataDe = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
  const dataTxt = iso => { const s = dataDe(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
  const pergDo = iso => PERG[Math.floor(dataDe(iso).getTime() / 864e5) % PERG.length];
  const lista = () => U().ler(DIA, []).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.id - b.id);

  F.extras = (F.extras || []).concat([
    { id: 'di-hoje', t: 'Escrever o diário de hoje', r: 'Conte o seu dia, marque o tempo e a emoção e faça um desenho na tela.', href: '#/diario/hoje', ico: '1F4DD', comeco: ['Escolha como estava o tempo e como você se sentiu.', 'Escreva (ou peça para um adulto escrever) sobre o seu dia.', 'Faça um desenho e salve.'] },
    { id: 'di-livro', t: 'Meu livro das férias', r: 'Junte as páginas do diário num livro para imprimir e guardar.', href: '#/diario/livro', ico: '1F4D6', comeco: ['Escreva algumas páginas do diário.', 'Abra o livro das férias.', 'Coloque o seu nome na capa e imprima.'] },
    { id: 'di-papel', t: 'Diário de férias para imprimir', r: 'Páginas com data, tempo, emoções, pergunta do dia e espaço para desenhar.', href: '#/diario/imprimir', ico: '1F4C5', comeco: ['Escolha a data de início e quantos dias.', 'Imprima e grampeie as folhas.', 'Preencha uma página por dia.'] },
  ].map(x => Object.assign({ amb: 'diario', idade: ['3-5', '6-7', '8-9', '10-12'], tempo: 15, part: ['so', 'adulto'], mat: x.id === 'di-papel' ? ['imp', 'papel'] : x.id === 'di-livro' ? ['imp', 'tela'] : ['tela'], tipo: ['criat', 'leit', 'relax'], busca: 'diario ferias escrever desenhar memorias' }, x)));

  function telaInicio() {
    const u = U(), esc = u.esc; const l = lista();
    u.app().innerHTML = `${u.topoSecao('diario')}<div class="wrap pag">
      <div class="di-ops">
        <a class="di-op" href="#/diario/hoje">${F.ic('1F4DD', 'di-opi')}<b>Escrever o dia de hoje</b><span>Texto, desenho, tempo e emoção, direto na tela.</span></a>
        <a class="di-op" href="#/diario/livro">${F.ic('1F4D6', 'di-opi')}<b>Meu livro das férias</b><span>${l.length ? l.length + (l.length > 1 ? ' páginas escritas' : ' página escrita') : 'Junte as páginas e imprima'}</span></a>
        <a class="di-op" href="#/diario/imprimir">${F.ic('1F4C5', 'di-opi')}<b>Diário para imprimir</b><span>Páginas em branco com data e pergunta do dia.</span></a>
      </div>
      ${l.length ? `<h3 class="h3">Páginas do meu diário</h3><div class="di-lista">${l.slice().reverse().map(e => `<a class="di-item" href="#/diario/e-${e.id}">${e.img ? `<img src="${e.img}" alt="">` : `<span class="di-semimg">${F.ic((EMO.find(x => x[0] === e.emo) || EMO[0])[2], 'di-opi')}</span>`}<span><b>${esc(dataTxt(e.data))}</b><i>${esc((e.texto || '').slice(0, 80))}${(e.texto || '').length > 80 ? '…' : ''}</i></span></a>`).join('')}</div>` : ''}
      <p class="peq">As páginas do diário ficam guardadas só neste aparelho. Para guardar para sempre, imprima o livro das férias.</p></div>`;
  }

  function telaEscrever(id) {
    const u = U(), esc = u.esc; const ex = id ? u.ler(DIA, []).find(e => 'e-' + e.id === id) : null;
    const e = ex ? Object.assign({}, ex) : { id: Date.now(), data: hojeISO(), clima: '', emo: '', texto: '', img: '' };
    const escolha = (k, ops) => `<div class="chips di-esc">${ops.map(([v, n, ic]) => `<button class="di-ch${e[k] === v ? ' on' : ''}" data-dk="${k}" data-dv="${v}" aria-pressed="${e[k] === v}">${F.ic(ic, 'di-chi')}<span>${n}</span></button>`).join('')}</div>`;
    u.app().innerHTML = `${u.topoSecao('diario')}<div class="wrap pag"><div class="dz di-pag">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#B98C00">Meu diário</span><h2 id="diTit">${esc(dataTxt(e.data))}</h2></div><div class="dz-cab-bts"><label class="campo di-data">Data<input type="date" id="diData" value="${e.data}"></label></div></div>
      <div class="fg"><span class="fg-n">Como estava o tempo?</span>${escolha('clima', CLIMA)}</div>
      <div class="fg"><span class="fg-n">Como eu me senti?</span>${escolha('emo', EMO)}</div>
      <label class="campo"><span id="diPerg">${esc(pergDo(e.data))}</span><textarea id="diTexto" rows="5" maxlength="1500" placeholder="Pode escrever do seu jeito. Se ainda não escreve, peça para um adulto escrever o que você contar.">${esc(e.texto)}</textarea></label>
      <div class="fg"><span class="fg-n">Meu desenho do dia</span><div id="diDes"></div></div>
      <div class="dz-bts"><a class="bt" href="#/diario">Voltar</a>${ex ? '<button class="bt" id="diApaga">Apagar esta página</button>' : ''}<button class="bt bt-p" id="diSalva">Salvar no meu diário</button></div></div></div>`;
    const pad = blocoDesenho(u.$('#diDes'), e.img);
    u.$$('[data-dk]').forEach(b => b.onclick = () => { const k = b.dataset.dk; e[k] = e[k] === b.dataset.dv ? '' : b.dataset.dv; u.$$(`[data-dk="${k}"]`).forEach(x => { x.classList.toggle('on', e[k] === x.dataset.dv); x.setAttribute('aria-pressed', e[k] === x.dataset.dv); }); });
    u.$('#diData').onchange = ev => { if (!ev.target.value) return; e.data = ev.target.value; u.$('#diTit').textContent = dataTxt(e.data); u.$('#diPerg').textContent = pergDo(e.data); };
    u.$('#diSalva').onclick = () => {
      e.texto = u.$('#diTexto').value.trim(); e.img = pad.vazio() ? '' : pad.imagem(); e.perg = pergDo(e.data);
      if (!e.texto && !e.img && !e.emo && !e.clima) { u.aviso('Escreva, desenhe ou marque alguma coisa antes de salvar.'); return; }
      const l = u.ler(DIA, []).filter(x => x.id !== e.id); l.push(e); while (l.length > 60) l.shift();
      if (u.gravar(DIA, l)) { u.aviso('Página salva no seu diário!'); location.hash = '#/diario'; } else u.aviso('Sem espaço neste aparelho. Imprima o livro e apague páginas antigas.');
    };
    if (ex) u.$('#diApaga').onclick = () => F.confirmar('Apagar esta página do diário?', 'Apagar', () => { u.gravar(DIA, u.ler(DIA, []).filter(x => x.id !== e.id)); location.hash = '#/diario'; });
  }

  // quadro de desenho livre (pincel, borracha, cores, limpar, desfazer)
  function blocoDesenho(raiz, img) {
    const CORES = ['#23303D', '#F0643C', '#F5B800', '#2FA36B', '#3E7BFA', '#8E5CD9', '#E0457B', '#8A5A3B', '#7CC6F2', '#9AA0A6'];
    raiz.innerHTML = `<div class="dp"><div class="dp-bar">${CORES.map((c, i) => `<button class="pt-c${i ? '' : ' on'}" data-c="${c}" style="background:${c}" aria-label="Cor"></button>`).join('')}<label class="dp-tam">Tamanho<input type="range" min="2" max="28" value="6" id="dpTam"></label><button class="bt" data-a="borr">Borracha</button><button class="bt" data-a="desf">Desfazer</button><button class="bt" data-a="limp">Limpar</button></div><canvas width="900" height="560" class="dp-cv"></canvas></div>`;
    const cv = raiz.querySelector('canvas'), cx = cv.getContext('2d'); let cor = CORES[0], borr = false, des = false, vazio = !img, hist = [];
    const branco = () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); };
    branco(); if (img) { const im = new Image(); im.onload = () => cx.drawImage(im, 0, 0, cv.width, cv.height); im.src = img; }
    const ponto = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; };
    let ult;
    cv.addEventListener('pointerdown', ev => { ev.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(ev.pointerId); hist.push(cx.getImageData(0, 0, cv.width, cv.height)); if (hist.length > 20) hist.shift(); des = true; ult = ponto(ev); traco(ult, ult); vazio = false; });
    cv.addEventListener('pointermove', ev => { if (!des) return; const p = ponto(ev); traco(ult, p); ult = p; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => des = false));
    function traco(a, b) { cx.strokeStyle = borr ? '#fff' : cor; cx.lineWidth = +raiz.querySelector('#dpTam').value * (borr ? 2.5 : 1); cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0] + .01, b[1]); cx.stroke(); }
    raiz.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cor = b.dataset.c; borr = false; raiz.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); raiz.querySelector('[data-a=borr]').classList.remove('on'); });
    raiz.querySelector('[data-a=borr]').onclick = e => { borr = !borr; e.currentTarget.classList.toggle('on', borr); };
    raiz.querySelector('[data-a=desf]').onclick = () => { const h = hist.pop(); if (h) cx.putImageData(h, 0, 0); };
    raiz.querySelector('[data-a=limp]').onclick = () => F.confirmar('Limpar o desenho todo?', 'Limpar', () => { hist.push(cx.getImageData(0, 0, cv.width, cv.height)); branco(); vazio = true; });
    return { vazio: () => vazio, imagem: () => { const o = document.createElement('canvas'); o.width = 600; o.height = 373; o.getContext('2d').drawImage(cv, 0, 0, 600, 373); return o.toDataURL('image/jpeg', .72); } };
  }

  // ── livro das férias (páginas escritas → A4)
  function telaLivro() {
    const u = U(), esc = u.esc; const l = lista();
    u.app().innerHTML = `${u.topoSecao('diario')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#B98C00">Livro das férias</span><h2>Meu livro das férias</h2><p class="dz-instr">${l.length ? `${l.length} ${l.length > 1 ? 'páginas' : 'página'} do diário viram um livro com capa e uma página final para completar.` : 'Ainda não há páginas escritas.'}</p></div></div>
      ${l.length ? `<label class="campo">Nome na capa (opcional)<input id="lvNome" maxlength="30" placeholder="Ex.: Theo"></label>
      <div class="di-livro">${l.map(e => paginaHTML(e)).join('')}</div>
      <div class="dz-bts"><a class="bt" href="#/diario/hoje">Escrever mais uma página</a><button class="bt bt-p" id="btImp">Imprimir o livro</button></div>` : `<div class="dz-bts"><a class="bt bt-p" href="#/diario/hoje">Escrever a primeira página</a></div>`}</div></div>`;
    if (!l.length) return;
    u.$('#btImp').onclick = () => {
      const nome = u.$('#lvNome').value.trim(); const ini = l[0].data, fim = l[l.length - 1].data;
      const fmt = iso => dataDe(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
      const capa = { html: `<div class="capa-liv di-capa">${u.ART.diario}<h1>${nome ? 'As férias de ' + esc(nome) : 'Minhas férias'}</h1><p>${ini === fim ? fmt(ini) : `De ${fmt(ini)} a ${fmt(fim)}`}</p><div class="capa-nome">Escrito e desenhado por: ${nome ? esc(nome) : '____________________________'}</div></div>` };
      u.imprimir([capa, ...l.map(e => ({ html: paginaHTML(e, true) })), { html: paginaFinal() }], 'livro-ferias', true);
    };
  }
  function paginaHTML(e, imp) {
    const esc = U().esc; const c = CLIMA.find(x => x[0] === e.clima), m = EMO.find(x => x[0] === e.emo);
    return `<div class="di-pg${imp ? ' di-pg-imp' : ''}"><div class="di-pg-cab"><b>${esc(dataTxt(e.data))}</b><span>${c ? F.ic(c[2], 'di-pi', c[1]) + c[1] : ''}${m ? F.ic(m[2], 'di-pi', m[1]) + m[1] : ''}</span></div>
      ${e.img ? `<img class="di-pg-img" src="${e.img}" alt="Desenho do dia">` : ''}${e.texto ? `<p class="di-pg-perg">${esc(e.perg || '')}</p><p class="di-pg-tx">${esc(e.texto)}</p>` : ''}</div>`;
  }
  function paginaFinal() {
    return `<h1 class="pg-t">O melhor das minhas férias</h1><p class="pg-i">Desenhe o momento mais legal das suas férias.</p><div class="di-caixa" style="height:110mm"></div>
      <p class="pg-i" style="margin-top:6mm">Nas próximas férias eu quero…</p>${'<div class="di-linha"></div>'.repeat(6)}`;
  }

  // ── diário em branco para imprimir
  const pcfg = { nome: '', ini: hojeISO(), dias: 7, nivel: '6-8' };
  function telaImprimir() {
    const u = U(), esc = u.esc;
    const chips = (k, ops) => ops.map(([v, t]) => `<button class="chip${String(pcfg[k]) === String(v) ? ' on' : ''}" data-pk="${k}" data-pv="${v}">${t}</button>`).join('');
    u.app().innerHTML = `${u.topoSecao('diario')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#B98C00">Para imprimir</span><h2>Diário de férias para imprimir</h2><p class="dz-instr">Capa, uma página por dia (com data, tempo, emoções, pergunta do dia e espaço para desenhar) e páginas finais.</p></div></div>
      <div class="dt-cfg"><label class="campo">Nome na capa (opcional)<input id="piNome" maxlength="30" value="${esc(pcfg.nome)}" placeholder="Ex.: Ana"></label>
        <label class="campo">Primeiro dia<input type="date" id="piIni" value="${pcfg.ini}"></label>
        <div class="fg"><span class="fg-n">Quantos dias</span><div class="chips">${chips('dias', [5, 7, 10, 14, 21, 30].map(v => [v, v]))}</div></div>
        <div class="fg"><span class="fg-n">Para quem</span><div class="chips">${chips('nivel', [['3-5', 'Ainda não escreve (desenho)'], ['6-8', 'Começando a escrever'], ['9-12', 'Escreve bem']])}</div></div></div>
      <h3 class="h3">Exemplo de página</h3><div class="di-amostra">${paginaBranco(0)}</div>
      <div class="dz-bts"><button class="bt bt-p" id="btImp">Imprimir ${pcfg.dias + 3} folhas</button></div></div></div>`;
    u.$$('[data-pk]').forEach(b => b.onclick = () => { pcfg[b.dataset.pk] = b.dataset.pk === 'dias' ? +b.dataset.pv : b.dataset.pv; telaImprimir(); });
    u.$('#piNome').onchange = e => pcfg.nome = e.target.value.trim(); u.$('#piIni').onchange = e => { if (e.target.value) { pcfg.ini = e.target.value; telaImprimir(); } };
    u.$('#btImp').onclick = () => {
      const n = pcfg.nome; const capa = { html: `<div class="capa-liv di-capa">${u.ART.diario}<h1>${n ? 'Diário de férias de ' + esc(n) : 'Meu diário de férias'}</h1><p>${pcfg.dias} dias para contar, desenhar e lembrar</p><div class="capa-nome">Este diário é de: ${n ? esc(n) : '____________________________'}</div></div>` };
      const pags = [capa]; for (let i = 0; i < pcfg.dias; i++) pags.push({ html: paginaBranco(i) });
      pags.push({ html: emNumeros() }, { html: paginaFinal() });
      u.imprimir(pags, 'diario-papel', true);
    };
  }
  function paginaBranco(i) {
    const d = dataDe(pcfg.ini); d.setDate(d.getDate() + i); const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const L = { '3-5': [150, 0], '6-8': [105, 5], '9-12': [72, 10] }[pcfg.nivel];
    return `<div class="di-bp"><div class="di-bp-cab"><b>Dia ${i + 1}</b><span>${dataTxt(iso)}</span></div>
      <div class="di-bp-mar"><div><span class="di-bp-k">O tempo estava:</span>${CLIMA.map(c => F.ic(c[2], 'di-bpi', c[1])).join('')}</div><div><span class="di-bp-k">Eu me senti:</span>${EMO.map(c => F.ic(c[2], 'di-bpi', c[1])).join('')}</div></div>
      <p class="di-bp-perg">${pcfg.nivel === '3-5' ? 'Desenhe: ' : ''}${pergDo(iso)}</p><div class="di-caixa" style="height:${L[0]}mm"></div>${'<div class="di-linha"></div>'.repeat(L[1])}</div>`;
  }
  function emNumeros() {
    const it = [['2600', 'Dias de sol'], ['1F327', 'Dias de chuva'], ['1F4DA', 'Livros ou histórias'], ['1F3B2', 'Brincadeiras novas'], ['1F370', 'Comidas gostosas'], ['1F604', 'Dias muito felizes'], ['1F30A', 'Banhos de mar, rio ou piscina'], ['1F91D', 'Amigos que encontrei']];
    return `<h1 class="pg-t">Minhas férias em números</h1><p class="pg-i">Faça um tracinho a cada vez que acontecer!</p><div class="di-num">${it.map(([ic, t]) => `<div>${F.ic(ic, 'di-bpi')}<b>${t}</b><span></span></div>`).join('')}</div>`;
  }

  F.telas = F.telas || {};
  F.telas.diario = id => !id ? telaInicio() : id === 'hoje' ? telaEscrever() : id === 'livro' ? telaLivro() : id === 'imprimir' ? telaImprimir() : id.startsWith('e-') ? telaEscrever(id) : telaInicio();
})();
