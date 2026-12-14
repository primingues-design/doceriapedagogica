/* Central de Férias — Detetives em Ação: caça ao tesouro personalizada (sem IA, sem dados no servidor).
   Cartão 1 é entregue à criança; cada cartão diz onde está o próximo; o último diz onde está o tesouro.
   Gerador determinístico (mesma semente = mesma caça) e validado: lugares diferentes, códigos que decodificam certo. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const U = () => F.ui;

  // [chave, nome, "perto ___", ícone, 'ap' (cabe em apartamento) ou 'q' (só com quintal), enigma, palavra do código]
  const LUG = [
    ['cama', 'cama', 'da cama', '1F6CF', 'ap', 'De noite você deita em mim e sonha até de manhã.', 'CAMA'],
    ['sofa', 'sofá', 'do sofá', '1F6CB', 'ap', 'Sou macio, fico na sala e a família senta em mim para conversar.', 'SOFA'],
    ['porta', 'porta', 'da porta', '1F6AA', 'ap', 'Abro e fecho o dia inteiro e tenho uma maçaneta.', 'PORTA'],
    ['cadeira', 'cadeira', 'da cadeira', '1FA91', 'ap', 'Tenho quatro pernas, mas não sei andar.', 'CADEIRA'],
    ['planta', 'planta', 'da planta', '1FAB4', 'ap', 'Sou verde, bebo água e moro num vaso.', 'PLANTA'],
    ['livros', 'livros', 'dos livros', '1F4DA', 'ap', 'Somos cheios de histórias, mas não falamos nada.', 'LIVROS'],
    ['sapatos', 'sapatos', 'dos sapatos', '1F45F', 'ap', 'Ficamos no chão esperando seus pés para passear.', 'SAPATOS'],
    ['relogio', 'relógio', 'do relógio', '1F570', 'ap', 'Tenho ponteiros e conto as horas sem parar.', 'RELOGIO'],
    ['janela', 'janela', 'da janela', '1FA9F', 'ap', 'Por mim entra a luz do sol e você vê lá fora.', 'JANELA'],
    ['espelho', 'espelho', 'do espelho', '1FA9E', 'ap', 'Quando você olha para mim, vê você mesmo.', 'ESPELHO'],
    ['cesto', 'cesto de roupas', 'do cesto de roupas', '1F9FA', 'ap', 'Guardo as roupas que vão para lavar.', 'CESTO'],
    ['ursinho', 'ursinho de pelúcia', 'do ursinho de pelúcia', '1F9F8', 'ap', 'Sou fofinho, não sou de verdade e adoro um abraço.', 'URSINHO'],
    ['vassoura', 'vassoura', 'da vassoura', '1F9F9', 'ap', 'Danço pelo chão e deixo tudo limpinho.', 'VASSOURA'],
    ['mochila', 'mochila', 'da mochila', '1F392', 'ap', 'Vou nas suas costas levando cadernos e lanche.', 'MOCHILA'],
    ['tv', 'televisão', 'da televisão', '1F4FA', 'ap', 'Mostro desenhos e filmes, mas agora estou desligada.', 'TELEVISAO'],
    ['guardachuva', 'guarda-chuva', 'do guarda-chuva', '2602', 'ap', 'Quando chove, eu me abro e protejo você.', 'GUARDA CHUVA'],
    ['bola', 'bola', 'da bola', '26BD', 'ap', 'Sou redonda, levo chutes e adoro brincar.', 'BOLA'],
    ['balde', 'balde', 'do balde', '1FAA3', 'ap', 'Carrego água ou areia e tenho uma alça.', 'BALDE'],
    ['bicicleta', 'bicicleta', 'da bicicleta', '1F6B2', 'ap', 'Tenho duas rodas e pedais e ando quando você pedala.', 'BICICLETA'],
    ['arvore', 'árvore', 'da árvore', '1F333', 'q', 'Tenho tronco, galhos e folhas, e os passarinhos me visitam.', 'ARVORE'],
    ['flores', 'flores', 'das flores', '1F33C', 'q', 'Somos coloridas, cheirosas e as abelhas nos visitam.', 'FLORES'],
  ].map(([k, n, d, ico, onde, enigma, pal]) => ({ k, n, d, ico, onde, enigma, pal, plural: /s$/.test(n) && n !== 'guarda-chuva' }));
  const LPOR = {}; LUG.forEach(l => LPOR[l.k] = l);

  const TEMAS = {
    piratas: { n: 'Piratas', ico: '1F3F4-200D-2620-FE0F', ico2: '1F5FA', cor: '#B5462A', tes: 'o baú do tesouro', tesC: 'O baú do tesouro',
      intro: v => `Ahoy, ${v}! O capitão Sabiá escondeu um tesouro nesta casa. Siga as pistas, uma por uma, até encontrar o baú.`, fim: 'Você encontrou o tesouro do capitão Sabiá!' },
    espaco: { n: 'Espaço', ico: '1F680', ico2: '1FA90', cor: '#3E5BD9', tes: 'a cápsula espacial', tesC: 'A cápsula espacial',
      intro: v => `Atenção, astronauta ${v}! Uma cápsula das estrelas pousou nesta casa. Siga as pistas para encontrá-la antes do pôr do sol.`, fim: 'Missão cumprida: a cápsula das estrelas foi encontrada!' },
    dinos: { n: 'Dinossauros', ico: '1F995', ico2: '1F95A', cor: '#2F8F4E', tes: 'o ovo de dinossauro', tesC: 'O ovo de dinossauro',
      intro: v => `Socorro, ${v}! A mamãe dinossauro perdeu o ovo dela. Siga as pegadas e as pistas para devolver o ovo para casa.`, fim: 'O ovo voltou para a mamãe dinossauro!' },
    agentes: { n: 'Agentes secretos', ico: '1F575', ico2: '1F50D', cor: '#374151', tes: 'a pasta secreta', tesC: 'A pasta secreta',
      intro: v => `Agente ${v}, sua missão começa agora. Uma pasta secreta foi escondida aqui. Leia cada pista com atenção e não conte para ninguém.`, fim: 'Missão secreta concluída com sucesso!' },
    floresta: { n: 'Floresta encantada', ico: '1F9DA', ico2: '1F344', cor: '#8E5CD9', tes: 'o presente da fada', tesC: 'O presente da fada',
      intro: v => `Olá, ${v}! A fada da floresta deixou um presente escondido para você. Siga as pistas mágicas para encontrá-lo.`, fim: 'Você encontrou o presente da fada!' },
  };
  const IDADES = { '3-5': 'Pequenos (3 a 5)', '6-8': 'Leitores (6 a 8)', '9-12': 'Decifradores (9 a 12)' };

  // ── códigos (9 a 12 anos)
  const cod = {
    num: w => w.split(' ').map(p => [...p].map(c => c.charCodeAt(0) - 64).join('-')).join('  /  '),
    inv: w => [...w].reverse().join(''),
    falta: w => [...w].map((c, i) => c === ' ' || i % 2 === 0 ? c : '_').join(' '),
  };
  const decNum = s => s.split('  /  ').map(p => p.split('-').map(n => String.fromCharCode(64 + +n)).join('')).join(' ');
  const COD_TXT = { num: 'Cada número é uma letra: 1 = A, 2 = B, 3 = C… Use o decodificador.', inv: 'A palavra está escrita de trás para frente.', falta: 'Faltam algumas letras. A charada ajuda a descobrir a palavra.' };

  function gerar(cfg, seed) {
    for (let t = 0; t < 30; t++) {
      const r = F.rngDe(seed + t * 7919);
      const pode = cfg.lugares.map(k => LPOR[k]).filter(l => l && (cfg.local === 'quintal' || l.onde === 'ap'));
      const n = Math.min(cfg.n, pode.length); if (n < 2) return null;
      const emb = pode.slice(); for (let i = emb.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [emb[i], emb[j]] = [emb[j], emb[i]]; }
      const lug = emb.slice(0, n); const tipos = ['num', 'inv', 'falta']; const t0 = Math.floor(r() * 3);
      const cartoes = lug.map((l, i) => ({ i: i + 1, lugar: l, ultimo: i === n - 1, cod: cfg.idade === '9-12' ? tipos[(t0 + i) % 3] : null }));
      // validação
      const ok = new Set(lug.map(l => l.k)).size === n && cartoes.every(c => !c.cod || (c.cod === 'num' ? decNum(cod.num(c.lugar.pal)) === c.lugar.pal : c.cod === 'inv' ? cod.inv(cod.inv(c.lugar.pal)) === c.lugar.pal : cod.falta(c.lugar.pal).replace(/ /g, '').length === c.lugar.pal.replace(/ /g, '').length));
      if (ok) return { cartoes, n, reduziu: n < cfg.n };
    }
    return null;
  }

  // ── missões prontas (10)
  const TODOS = LUG.map(l => l.k);
  const MISS = [
    ['dt-sabia', 'O tesouro do capitão Sabiá', 'piratas', '6-8', 'casa', 6, 'Caça ao tesouro pirata com charadas para quem já lê.'],
    ['dt-pirata-peq', 'O baú do pirata pequeno', 'piratas', '3-5', 'casa', 4, 'Pistas com figuras grandes para os pequenos procurarem.'],
    ['dt-estrela', 'Missão Estrela Perdida', 'espaco', '6-8', 'casa', 6, 'Uma cápsula das estrelas pousou em casa.'],
    ['dt-galaxias', 'Código das galáxias', 'espaco', '9-12', 'casa', 8, 'Pistas em código: números, palavras ao contrário e letras faltando.'],
    ['dt-ovo', 'O ovo perdido', 'dinos', '3-5', 'casa', 5, 'Ajude a mamãe dinossauro a achar o ovo.'],
    ['dt-pegadas', 'Pegadas de dinossauro', 'dinos', '6-8', 'quintal', 7, 'Caça com pistas dentro de casa e no quintal.'],
    ['dt-agente', 'Missão Agente Secreto', 'agentes', '9-12', 'casa', 8, 'Pistas secretas para decifrar.'],
    ['dt-treino', 'Agentes em treinamento', 'agentes', '6-8', 'casa', 5, 'Primeira missão para novos agentes.'],
    ['dt-floresta', 'O segredo da floresta encantada', 'floresta', '6-8', 'quintal', 6, 'Pistas mágicas até o presente da fada.'],
    ['dt-fada', 'Pistas da fada', 'floresta', '3-5', 'casa', 4, 'Figuras grandes e um presente no final.'],
  ].map(([id, t, tema, idade, local, n, r]) => ({ id, t, tema, idadeG: idade, local, n, r, amb: 'detet', href: '#/detetives/' + id, ico: TEMAS[tema].ico,
    idade: idade === '3-5' ? ['3-5', 'fam'] : idade === '6-8' ? ['6-7', '8-9', 'fam'] : ['8-9', '10-12', 'fam'], tempo: n > 6 ? 60 : 30, part: ['adulto', 'irmaos', 'amigos', 'familia'],
    mat: ['imp', 'dom'], tipo: ['invest', 'mov', 'leit', 'coop'].concat(idade === '9-12' ? ['racioc'] : []), materiais: ['Cartões impressos', 'Tesoura', 'Uma surpresa simples para o final'],
    comeco: ['O adulto imprime, recorta e esconde os cartões seguindo o guia.', 'Entregue o cartão 1 para a criança.', 'Cada pista leva até a próxima, até o tesouro!'], busca: 'caca ao tesouro detetive pistas ' + TEMAS[tema].n }));
  F.extras = (F.extras || []).concat(MISS);

  // ── telas
  let cfg = null, seed = 1;
  function telaLista() {
    const u = U();
    u.app().innerHTML = `${u.topoSecao('detetives')}<div class="wrap pag">
      <div class="dt-nova"><div><h2>Monte a sua caça ao tesouro</h2><p>Escolha o tema, a idade e os lugares da casa. A Doceria cria os cartões de pistas, o guia para o adulto, a placa do tesouro e o certificado de detetive.</p></div><a class="bt bt-p" href="#/detetives/nova">Criar caça personalizada</a></div>
      <h3 class="h3">Missões prontas</h3><div class="grade">${MISS.map(u.cartao).join('')}</div>
      <div class="resp-in dica-adulto"><h2>Dicas para o adulto</h2><ul><li>Esconda os cartões <b>antes</b> de chamar a criança, seguindo a ordem do guia.</li><li>Para os pequenos, deixe a pista um pouco à vista e leia junto.</li><li>O tesouro não precisa ser comprado: um bilhete carinhoso, um lanche especial ou escolher o filme da noite já é uma festa.</li><li>Nada de esconder perto do fogão, de tomadas, janelas abertas ou lugares altos.</li></ul></div></div>`;
  }

  function telaCaca(id) {
    const u = U(), esc = u.esc; const m = MISS.find(x => x.id === id);
    if (m) u.marcaUlt(m.id);
    if (!cfg || cfg._de !== id) { cfg = m ? { _de: id, tema: m.tema, idade: m.idadeG, local: m.local, n: m.n, nome: '', lugares: TODOS.slice() } : { _de: id, tema: 'piratas', idade: '6-8', local: 'casa', n: 6, nome: '', lugares: TODOS.slice() }; seed = (Math.random() * 1e9) >>> 0; }
    const T = TEMAS[cfg.tema];
    const chips = (k, ops) => ops.map(([v, t]) => `<button class="chip${String(cfg[k]) === String(v) ? ' on' : ''}" data-ck="${k}" data-cv="${v}">${t}</button>`).join('');
    const g = gerar(cfg, seed);
    u.app().innerHTML = `${u.topoSecao('detetives')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#4B5563">Caça ao tesouro · ${T.n}</span><h2>${esc(m ? m.t : 'Caça ao tesouro personalizada')}</h2><p class="dz-instr">${g ? `${g.n} cartões de pistas, guia para o adulto, placa do tesouro e certificado.` : ''}</p></div><div class="dz-cab-bts">${m ? u.botaoFav(m.id) : ''}</div></div>
      <div class="dt-cfg">
        <div class="fg"><span class="fg-n">Tema</span><div class="chips">${chips('tema', Object.entries(TEMAS).map(([k, t]) => [k, t.n]))}</div></div>
        <div class="fg"><span class="fg-n">Idade</span><div class="chips">${chips('idade', Object.entries(IDADES))}</div></div>
        <div class="fg"><span class="fg-n">Onde vai ser</span><div class="chips">${chips('local', [['casa', 'Dentro de casa'], ['quintal', 'Casa com quintal']])}</div></div>
        <div class="fg"><span class="fg-n">Quantas pistas</span><div class="chips">${chips('n', [4, 5, 6, 7, 8, 10].map(v => [v, v]))}</div></div>
        <label class="campo">Nome do detetive (opcional, só aparece no papel)<input id="dtNome" maxlength="24" value="${esc(cfg.nome)}" placeholder="Ex.: Malu"></label>
        <details class="dt-lug"><summary>Lugares da casa que podem ser usados (${cfg.lugares.length})</summary><p class="peq">Desmarque o que vocês não têm em casa.</p><div class="chips">${LUG.filter(l => cfg.local === 'quintal' || l.onde === 'ap').map(l => `<button class="chip${cfg.lugares.includes(l.k) ? ' on' : ''}" data-lug="${l.k}">${esc(l.n)}</button>`).join('')}</div></details>
      </div>
      ${g ? `${g.reduziu ? `<p class="aviso-in">Com os lugares marcados, deu para fazer ${g.n} pistas.</p>` : ''}<div class="dz-bts"><button class="bt" id="dtNovo">Sortear outros lugares</button><button class="bt bt-p" id="btImp">Imprimir tudo</button></div>
      <h3 class="h3">Como fica</h3><div class="dt-grade">${g.cartoes.map(c => cartaoHTML(c, g, false)).join('')}</div>
      <h3 class="h3">Guia para o adulto</h3><div class="dt-guia">${guiaHTML(g)}</div>` : '<p class="vazio">Marque pelo menos 2 lugares para montar a caça.</p>'}</div></div>`;
    u.$$('[data-ck]').forEach(b => b.onclick = () => { const k = b.dataset.ck; cfg[k] = k === 'n' ? +b.dataset.cv : b.dataset.cv; telaCaca(id); });
    u.$$('[data-lug]').forEach(b => b.onclick = () => { const k = b.dataset.lug; const i = cfg.lugares.indexOf(k); if (i >= 0) cfg.lugares.splice(i, 1); else cfg.lugares.push(k); telaCaca(id); setTimeout(() => { const d = u.$('.dt-lug'); if (d) d.open = true; }, 0); });
    u.$('#dtNome').onchange = e => { cfg.nome = e.target.value.trim(); telaCaca(id); };
    if (!g) return;
    u.$('#dtNovo').onclick = () => { seed = (Math.random() * 1e9) >>> 0; telaCaca(id); };
    u.$('#btImp').onclick = () => imprimirTudo(g, m);
  }

  const vocativo = () => cfg.nome || 'detetive';
  function cartaoHTML(c, g, imp) {
    const u = U(), esc = u.esc; const T = TEMAS[cfg.tema]; const l = c.lugar;
    const alvo = c.ultimo ? `<b>${esc(T.tesC)}</b> está` : `A <b>próxima pista</b> está`;
    let corpo;
    if (cfg.idade === '3-5') corpo = `<div class="dt-fig">${F.ic(l.ico, 'dt-ic')}</div><p class="dt-big">${c.ultimo ? esc(T.tesC) + ' está' : 'Procure'} perto ${esc(l.d)}!</p>`;
    else if (!c.cod) corpo = `<p>${alvo} num lugar que diz assim:</p><p class="dt-enig">“${esc(l.enigma)}”</p><p class="dt-q">Que lugar é esse? Procure lá!</p>`;
    else corpo = `<p>${alvo} perto de um lugar secreto. Decifre o código:</p><p class="dt-cod">${esc(cod[c.cod](l.pal))}</p><p class="dt-q">${esc(COD_TXT[c.cod])}</p>${c.cod === 'falta' ? `<p class="dt-enig peq">Charada: “${esc(l.enigma)}”</p>` : ''}`;
    return `<div class="dt-card" style="--c:${T.cor}"><div class="dt-top">${F.ic(T.ico, 'dt-tic')}<b>Pista ${c.i}</b><span>de ${g.n}</span></div>
      ${c.i === 1 ? `<p class="dt-intro">${esc(T.intro(vocativo()))}</p>` : ''}${corpo}
      <p class="dt-pe">${c.ultimo ? 'É a última pista!' : 'Achou? Leve este cartão com você.'}</p></div>`;
  }
  function guiaHTML(g) {
    const esc = U().esc; const T = TEMAS[cfg.tema];
    return `<ol class="dt-ordem"><li><b>Cartão 1:</b> entregue para a criança no começo.</li>${g.cartoes.map(c => `<li><b>${c.ultimo ? esc(T.tesC) : 'Cartão ' + (c.i + 1)}:</b> esconda perto ${esc(c.lugar.d)}.${c.cod ? ` <span class="peq">(o cartão ${c.i} mostra o código de “${esc(c.lugar.pal)}”)</span>` : ''}</li>`).join('')}</ol>
      <p class="peq">${cfg.idade === '3-5' ? 'Leia as pistas junto com a criança e deixe os cartões um pouco à vista.' : cfg.idade === '9-12' ? 'Os códigos usam palavras sem acento. Recorte o decodificador e entregue junto com o cartão 1.' : 'Se a criança travar numa charada, dê uma dica: "é um lugar da sala", "é macio"…'}</p>`;
  }
  function decodificador() { return `<div class="dt-card dt-dec"><div class="dt-top"><b>Decodificador</b></div><div class="dt-abc">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => `<span><b>${i + 1}</b>${c}</span>`).join('')}</div></div>`; }

  function imprimirTudo(g, m) {
    const u = U(), esc = u.esc; const T = TEMAS[cfg.tema]; const pags = [];
    const titulo = esc(m ? m.t : 'Caça ao tesouro');
    pags.push({ html: `<h1 class="pg-t">${titulo} · Guia para o adulto</h1><p class="pg-i">Recorte os cartões, esconda na ordem abaixo e entregue o cartão 1 para a criança. Tema: ${esc(T.n)}.</p><div class="dt-guia">${guiaHTML(g)}</div>
      <div class="desafio"><b>Ideias de tesouro (sem precisar comprar nada)</b><p>Um bilhete carinhoso, um lanche especial, escolher a brincadeira ou o filme da noite, um desenho feito por você, uma "medalha" de papel.</p></div>
      <div class="seg"><b>Segurança</b><ul><li>Não esconda perto do fogão, de tomadas, janelas abertas, produtos de limpeza ou em lugares altos.</li></ul></div>` });
    const cards = g.cartoes.map(c => cartaoHTML(c, g, true)); if (g.cartoes.some(c => c.cod === 'num')) cards.push(decodificador());
    for (let i = 0; i < cards.length; i += 4) pags.push({ html: `<p class="pg-i dt-corte">✂ Recorte na linha tracejada.</p><div class="dt-folha">${cards.slice(i, i + 4).join('')}</div>` });
    pags.push({ html: `<div class="dt-placa" style="--c:${T.cor}">${F.ic(T.ico2, 'dt-pic')}<h1>${esc(T.tesC)}</h1><p>${esc(T.fim)}</p><div class="dt-placa-l">Coloque esta placa junto com o tesouro.</div></div>` });
    pags.push({ html: `<div class="dt-cert" style="--c:${T.cor}">${F.ic('1F3C5', 'dt-pic')}<span class="dt-cert-k">Certificado de</span><h1>Detetive das Férias</h1><p class="dt-cert-n">${esc(cfg.nome || '______________________________')}</p><p>resolveu ${g.n} pistas e encontrou ${esc(T.tes)} na missão <b>${titulo}</b>.</p><p class="dt-cert-d">Data: ____/____/________</p></div>` });
    u.imprimir(pags, 'detetives-' + cfg.tema, true);
  }

  F.telas = F.telas || {};
  F.telas.detetives = id => id ? telaCaca(id) : telaLista();
  F.detetives = { gerar, LUG, TEMAS, cod, decNum, MISS };
})();
