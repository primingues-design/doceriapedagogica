/* Central de Férias — Você na História.
   A criança monta um avatar (desenho próprio, sem foto), escolhe a aventura e responde perguntas que mudam a história.
   Resultado: livro de 8 páginas + capa + página do autor, para imprimir colorido, para colorir ou para desenhar.
   Sem IA (textos escritos pela Doceria, com escolhas que mudam o caminho). Histórias salvas só neste aparelho. */
(function () {
  const F = window.FERIAS = window.FERIAS || {};
  const U = () => F.ui;
  const HIS = 'dp_ferias_historias';

  /* ── avatar ── */
  const PELE = ['#F6D3B5', '#E8B48F', '#C98E66', '#A86B45', '#7A4A2E', '#5A3520'];
  const CAB_COR = [['#1E1A18', 'Preto'], ['#5B3A29', 'Castanho'], ['#B5532A', 'Ruivo'], ['#E2B44E', 'Loiro'], ['#3E7BFA', 'Azul'], ['#E0457B', 'Rosa']];
  const CAB = [['curto', 'Curto'], ['longo', 'Longo'], ['cacheado', 'Cacheado'], ['blackpower', 'Black power'], ['trancas', 'Tranças'], ['coque', 'Coque'], ['raspado', 'Raspadinho']];
  const ROUPA = ['#F0643C', '#3E7BFA', '#2FA36B', '#F5B800', '#8E5CD9', '#E0457B'];
  const ACES = [['nada', 'Nenhum'], ['oculos', 'Óculos'], ['bone', 'Boné'], ['laco', 'Laço'], ['coroa', 'Coroa']];

  function avatar(o, modo) {
    const col = modo !== 'pb'; const f = c => col ? c : '#fff'; const st = col ? 'none' : '#222'; const sw = col ? 0 : 2.2;
    const A = (c, extra) => `fill="${f(c)}" stroke="${st}" stroke-width="${sw}" ${extra || ''}`;
    const pele = o.pele, cab = o.cabCor, roupa = o.roupa; const calca = col ? '#2B3A55' : '#fff'; let s = '';
    // cabelo de trás
    if (o.cab === 'longo') s += `<path d="M34 58c0-22 12-34 26-34s26 12 26 34v44H34z" ${A(cab)}/>`;
    if (o.cab === 'blackpower') s += `<circle cx="60" cy="56" r="38" ${A(cab)}/>`;
    if (o.cab === 'cacheado') s += `<g ${A(cab)}>${[[38, 50], [44, 36], [58, 30], [72, 34], [82, 48], [84, 66], [36, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>`;
    if (o.cab === 'trancas') s += `<g ${A(cab)}><path d="M36 64c-6 14-6 34 0 48h8c-4-14-4-34 2-46z"/><path d="M84 64c6 14 6 34 0 48h-8c4-14 4-34-2-46z"/></g>`;
    if (o.cadeira) {
      s += `<g fill="none" stroke="${col ? '#4B5563' : '#222'}" stroke-width="5"><circle cx="54" cy="160" r="32"/><circle cx="54" cy="160" r="4"/><path d="M24 92v68M24 92h-8M24 138h62M86 138v34M86 172h14"/></g><circle cx="98" cy="186" r="7" ${A('#4B5563')}/>`;
      s += `<path d="M44 128h44v14H44z" ${A(calca)}/><path d="M78 132h12v42H78z" ${A(calca)}/><ellipse cx="88" cy="176" rx="11" ry="6" ${A(col ? '#23303D' : '#fff')}/>`;
    } else {
      s += `<path d="M46 132h12v46H46zM62 132h12v46H62z" ${A(calca)}/><ellipse cx="50" cy="181" rx="11" ry="6" ${A(col ? '#23303D' : '#fff')}/><ellipse cx="70" cy="181" rx="11" ry="6" ${A(col ? '#23303D' : '#fff')}/>`;
    }
    s += `<path d="M30 96c0-6 4-10 10-10h40c6 0 10 4 10 10v40H30z" ${A(roupa)}/>`;
    s += `<path d="M30 98l-10 30" stroke="${col ? roupa : '#222'}" stroke-width="${col ? 12 : 12}" stroke-linecap="round"/>${col ? '' : '<path d="M30 98l-10 30" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'}<path d="M90 98l10 30" stroke="${col ? roupa : '#222'}" stroke-width="12" stroke-linecap="round"/>${col ? '' : '<path d="M90 98l10 30" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'}`;
    s += `<circle cx="19" cy="132" r="6" ${A(pele)}/><circle cx="101" cy="132" r="6" ${A(pele)}/><rect x="54" y="78" width="12" height="12" ${A(pele)}/>`;
    s += `<circle cx="60" cy="60" r="24" ${A(pele)}/>`;
    // cabelo da frente
    if (o.cab === 'curto') s += `<path d="M36 56c0-16 10-24 24-24s24 8 24 24c-8-8-18-10-26-8-6 1-14 3-22 8z" ${A(cab)}/>`;
    if (o.cab === 'longo' || o.cab === 'trancas') s += `<path d="M36 58c0-18 10-26 24-26s24 8 24 26c-6-10-16-12-24-12s-18 2-24 12z" ${A(cab)}/>`;
    if (o.cab === 'blackpower' || o.cab === 'cacheado') s += `<path d="M37 54c4-14 12-20 23-20s19 6 23 20c-8-6-15-8-23-8s-15 2-23 8z" ${A(cab)}/>`;
    if (o.cab === 'coque') s += `<circle cx="60" cy="30" r="12" ${A(cab)}/><path d="M36 56c0-16 10-24 24-24s24 8 24 24c-8-8-16-10-24-10s-16 2-24 10z" ${A(cab)}/>`;
    if (o.cab === 'raspado') s += `<path d="M37 52c3-12 12-18 23-18s20 6 23 18c-7-5-15-7-23-7s-16 2-23 7z" ${A(cab)} opacity="${col ? .55 : 1}"/>`;
    s += `<circle cx="51" cy="62" r="2.8" fill="#222"/><circle cx="69" cy="62" r="2.8" fill="#222"/><path d="M52 71c4 4 12 4 16 0" fill="none" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>`;
    if (col) s += `<circle cx="45" cy="69" r="4" fill="#F28AB2" opacity=".55"/><circle cx="75" cy="69" r="4" fill="#F28AB2" opacity=".55"/>`;
    if (o.aces === 'oculos') s += `<g fill="${col ? 'rgba(255,255,255,.35)' : 'none'}" stroke="#222" stroke-width="2.4"><circle cx="51" cy="62" r="7"/><circle cx="69" cy="62" r="7"/><path d="M58 62h4"/></g>`;
    if (o.aces === 'bone') s += `<path d="M36 48c0-14 10-20 24-20s24 6 24 20z" ${A('#3E7BFA')}/><path d="M60 46h34c0 5-4 7-10 7H60z" ${A('#2B5FD0')}/>`;
    if (o.aces === 'laco') s += `<path d="M70 30l12-8v18zM70 30l-12-8v18z" ${A('#E0457B')}/><circle cx="70" cy="30" r="4" ${A('#C2185B')}/>`;
    if (o.aces === 'coroa') s += `<path d="M42 38l6-16 8 10 4-14 4 14 8-10 6 16z" ${A('#F5B800')}/>`;
    return s;
  }
  const avatarSVG = (o, modo, cls) => `<svg class="${cls || ''}" viewBox="0 0 120 200" aria-hidden="true">${avatar(o, modo)}</svg>`;

  /* ── OpenMoji em linha (para poder virar "para colorir") ── */
  const OMC = {};
  const carregaOM = hs => Promise.all([...new Set(hs)].filter(h => !OMC[h]).map(h => fetch(F.OM(h)).then(r => r.text()).then(t => { OMC[h] = t.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); }).catch(() => { OMC[h] = ''; })));
  const om = (h, x, y, t, modo) => { let s = OMC[h] || ''; if (modo === 'pb') s = s.replace(/fill="#(?!000000|000\b)[0-9A-Fa-f]{3,6}"/g, 'fill="#FFFFFF"'); return `<svg x="${x}" y="${y}" width="${t}" height="${t}" viewBox="0 0 72 72">${s}</svg>`; };

  /* ── cenários (desenho próprio) ── */
  function cenario(tema, modo) {
    const col = modo !== 'pb'; const A = c => `fill="${col ? c : '#fff'}" stroke="${col ? 'none' : '#222'}" stroke-width="2"`;
    if (tema === 'espaco') return `<rect width="400" height="260" ${A('#1D2B5A')}/>${[[30, 30], [90, 70], [130, 26], [262, 74], [280, 18], [380, 120], [20, 120], [120, 120]].map(([x, y]) => `<path d="M${x} ${y - 6}l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" ${A('#FFE680')}/>`).join('')}<ellipse cx="205" cy="46" rx="40" ry="9" fill="none" stroke="${col ? '#F5B800' : '#222'}" stroke-width="4"/><circle cx="205" cy="46" r="22" ${A('#E0457B')}/><path d="M0 214c70-18 140-18 210-4s130 8 190-6v56H0z" ${A('#B9BDC6')}/><ellipse cx="80" cy="236" rx="22" ry="6" ${A('#9AA0A6')}/><ellipse cx="300" cy="232" rx="16" ry="5" ${A('#9AA0A6')}/>`;
    if (tema === 'mar') return `<rect width="400" height="260" ${A('#4FB3E8')}/><path d="M0 0h400v24C300 34 100 34 0 24z" ${A('#7CC6F2')}/><path d="M0 220c80-14 160-14 240 0s120 8 160 2v38H0z" ${A('#F2D7A1')}/>${[[24, 222], [372, 222], [206, 226]].map(([x, y]) => `<path d="M${x} ${y}c-10-20 10-30 0-50s10-30 0-46" fill="none" stroke="${col ? '#2FA36B' : '#222'}" stroke-width="${col ? 7 : 3}" stroke-linecap="round"/>`).join('')}${[[180, 60, 6], [196, 40, 4], [360, 90, 7], [40, 70, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col ? 'rgba(255,255,255,.55)' : '#fff'}" stroke="${col ? 'none' : '#222'}" stroke-width="1.6"/>`).join('')}`;
    if (tema === 'floresta') return `<rect width="400" height="260" ${A('#DDF0FA')}/><circle cx="352" cy="38" r="20" ${A('#FFD25A')}/><ellipse cx="120" cy="214" rx="200" ry="50" ${A('#A8D672')}/><ellipse cx="330" cy="220" rx="170" ry="44" ${A('#8FD18B')}/><rect y="216" width="400" height="44" ${A('#7CC46C')}/>${[[26, 50], [374, 44]].map(([x, r]) => `<rect x="${x - 7}" y="130" width="14" height="90" ${A('#8A5A3B')}/><circle cx="${x}" cy="${120}" r="${r}" ${A('#2F8F4E')}/>`).join('')}${[[150, 238, '#F0643C'], [200, 246, '#F5B800'], [330, 240, '#E0457B']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" ${A(c)}/><circle cx="${x}" cy="${y}" r="2" ${A('#FFD25A')}/>`).join('')}`;
    return `<rect width="400" height="260" ${A('#FFE1B8')}/><path d="M250 214l52-120h30l52 120z" ${A('#9A6334')}/><path d="M302 94h30l-6 14h-18z" ${A('#F0643C')}/>${[[318, 70, 12], [330, 50, 9], [312, 34, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${A('#D9D9D9')}/>`).join('')}<rect y="212" width="400" height="48" ${A('#A8D672')}/>${[[20, 214], [210, 214], [390, 214]].map(([x, y]) => `<path d="M${x} ${y}c-14-24-30-30-40-28 14 6 26 16 34 30zM${x} ${y}c12-26 26-34 38-32-14 6-24 18-32 34z" ${A('#2F8F4E')}/>`).join('')}`;
  }

  /* ── aventuras ── (tokens: {N} nome, {ele}/{Ele}, {C} apresentação do companheiro, {c} nome dele, {obj} "uma lanterna", {objd} "a lanterna") */
  const AV = {
    espaco: { n: 'Viagem ao espaço', tit: '{N} e a estrela perdida', ico: '1F680',
      comp: [['1F916', 'Bip, o robô', 'Bip'], ['1F436', 'Cometa, o cachorro astronauta', 'Cometa'], ['1F47D', 'Zuzu, do planeta Verde', 'Zuzu']],
      obj: [['1F526', 'uma lanterna mágica', 'a lanterna'], ['1F52D', 'um telescópio', 'o telescópio'], ['1F9ED', 'uma bússola', 'a bússola']],
      e1: ['Atravessar a chuva de cometas', 'Pedir ajuda aos habitantes da Lua'], e2: ['Levar uma lembrança para casa', 'Deixar um presente no espaço'],
      p: [['1F680', 'Numa noite de férias, {N} olhava o céu pela janela quando viu uma estrela piscar diferente, como se chamasse. De repente, um foguete pequenininho pousou no quintal!'],
        ['2B50', 'Dentro do foguete estava {C}. — Precisamos de ajuda! A estrela mais brilhante do céu caiu e se perdeu. Sem ela, ninguém consegue fazer pedidos. {N} entrou no foguete na mesma hora.'],
        ['1FA90', 'O foguete voou entre planetas coloridos. {N} levou {obj}, que ia ser muito útil. — Olhe! — apontou {c}. — Rastros de brilho!'],
        [['2604', '{N} decidiu atravessar a chuva de cometas. Era preciso coragem! {Ele} segurou firme e guiou o foguete entre as pedras brilhantes.'], ['1F47D', '{N} decidiu pousar na Lua e pedir ajuda. Os moradores de lá eram pequenos, verdes e muito simpáticos.']],
        [['2728', 'Do outro lado dos cometas, {objd} mostrou um caminho escondido. — Você foi incrível! — disse {c}.'], ['1F319', 'Os amigos da Lua contaram um segredo: a estrela estava escondida atrás de um planeta com anéis. {N} agradeceu com um abraço espacial.']],
        ['2B50', 'Atrás do planeta, lá estava ela: a estrela, pequena e assustada. {N} conversou com calma e usou {objd} para mostrar o caminho de volta. A estrela começou a brilhar de novo!'],
        ['2728', 'O céu inteiro se acendeu. Planetas, cometas e luas fizeram uma festa de luz para {N} e {c}.'],
        [['2B50', 'Na despedida, a estrela deu a {N} um pedacinho de brilho. Até hoje, quando a noite chega, {ele} olha para o céu e a estrela pisca de volta.'], ['1F680', 'Antes de voltar, {N} deixou um desenho para os amigos do espaço lembrarem da aventura. Em casa, {ele} dormiu sorrindo, sabendo que tinha amigos entre as estrelas.']]] },
    mar: { n: 'Fundo do mar', tit: '{N} e o segredo do fundo do mar', ico: '1F41A',
      comp: [['1F42C', 'Pipo, o golfinho', 'Pipo'], ['1F422', 'Tuca, a tartaruga', 'Tuca'], ['1F420', 'Faísca, o peixinho', 'Faísca']],
      obj: [['1F526', 'uma lanterna mágica', 'a lanterna'], ['1F5FA', 'um mapa do tesouro', 'o mapa'], ['1F50D', 'uma lupa', 'a lupa']],
      e1: ['Entrar na caverna escura', 'Seguir a baleia gigante'], e2: ['Levar uma lembrança para casa', 'Deixar um presente no recife'],
      p: [['1F41A', 'Nas férias, {N} brincava na praia quando encontrou uma concha que cantava baixinho. Ao encostar a concha no ouvido, ouviu: — Venha nos ajudar!'],
        ['1F420', 'Uma bolha mágica envolveu {N}, e {ele} desceu até o fundo do mar, onde dava para respirar e conversar com os peixes. Lá, conheceu {C}.'],
        ['1F48E', '— A pérola que ilumina o nosso recife sumiu — contou {c}. — Sem ela, tudo fica escuro. {N} lembrou que tinha {obj} e disse: — Vamos procurar juntos!'],
        [['1F419', '{N} escolheu entrar na caverna escura. Deu um friozinho na barriga, mas {ele} respirou fundo e foi em frente, bem pertinho de {c}.'], ['1F433', '{N} escolheu seguir uma baleia gigante, que cantava uma música bonita e nadava devagar.']],
        [['1F419', 'Dentro da caverna morava um polvo tímido. — Eu só queria um pouco de luz para ler — explicou. {N} teve uma ideia: dividir a luz!'], ['1F433', 'A baleia contou que tinha visto um polvo levando algo brilhante para a caverna. — Ele não é mau — disse. — Só tem medo do escuro.']],
        ['1F48E', '{N} usou {objd} e encontrou a pérola com o polvo. Conversando, todos combinaram: a pérola ficaria no meio do recife, iluminando a casa de todo mundo, inclusive a do polvo.'],
        ['1F422', 'O recife se encheu de cor. Peixes, tartarugas e cavalos-marinhos dançaram para agradecer a {N} e a {c}.'],
        [['1F41A', 'Na volta, o polvo deu a {N} uma conchinha brilhante. Sempre que {ele} encosta a concha no ouvido, escuta o mar e lembra dos amigos.'], ['1F30A', 'Antes de subir, {N} plantou uma alga nova no recife, como presente. Na praia, a bolha mágica estourou devagar, e {N} sorriu: que aventura!']]] },
    floresta: { n: 'Floresta encantada', tit: '{N} e a floresta encantada', ico: '1F344',
      comp: [['1F407', 'Pompom, o coelho', 'Pompom'], ['1F98B', 'Asinha, a borboleta', 'Asinha'], ['1F431', 'Bigode, o gato', 'Bigode']],
      obj: [['1FA84', 'uma varinha de galho', 'a varinha'], ['1F50D', 'uma lupa', 'a lupa'], ['1F526', 'uma lanterna', 'a lanterna']],
      e1: ['Atravessar a ponte balançante', 'Seguir as pegadas misteriosas'], e2: ['Levar uma lembrança para casa', 'Prometer cuidar da floresta'],
      p: [['1F344', 'Num passeio de férias, {N} encontrou uma trilha que não estava no mapa. Cogumelos coloridos marcavam o caminho e uma voz baixinha cantava entre as árvores.'],
        ['1F9DA', 'No fim da trilha, {N} conheceu {C}. — Que bom que você chegou! A fada da floresta precisa de alguém de coração corajoso.'],
        ['1F33C', 'A fada explicou: as flores tinham parado de abrir, porque a fonte de água mágica secou. {N} pegou {obj} e partiu com {c}.'],
        [['1F333', '{N} escolheu a ponte de cordas sobre o riacho. Ela balançava muito! Passo a passo, {N} chegou do outro lado.'], ['1F463', '{N} escolheu seguir pegadas misteriosas na terra. Eram pequenas e redondinhas. De quem seriam?']],
        [['1F989', 'Do outro lado da ponte, uma coruja sábia esperava. — Para achar a fonte, ouça o barulho da água — disse ela.'], ['1F98A', 'As pegadas eram de uma raposa curiosa, que conhecia todos os cantinhos. — Eu sei onde fica a fonte! Venham!']],
        ['1F4A7', 'A fonte estava tampada por folhas e galhos caídos. {N} e {c} trabalharam juntos, usaram {objd} e liberaram a água. Glub, glub: a fonte voltou a correr!'],
        ['1F308', 'Na mesma hora, as flores se abriram e a floresta ficou colorida. A fada fez uma festa com música de passarinhos para {N}.'],
        [['1FAB4', 'A fada deu a {N} uma semente mágica. Em casa, {ele} plantou num vasinho, e todo dia ela cresce um pouquinho, lembrando a aventura.'], ['1F33C', '{N} prometeu voltar para ajudar a cuidar da floresta. E até hoje, quando vê uma flor, {N} lembra: cuidar da natureza também é uma aventura.']]] },
    dinos: { n: 'Vale dos dinossauros', tit: '{N} no vale dos dinossauros', ico: '1F995',
      comp: [['1F995', 'Pescoçudo, o dinossauro', 'Pescoçudo'], ['1F436', 'Pipoca, o cachorro', 'Pipoca'], ['1F989', 'Pena, a coruja', 'Pena']],
      obj: [['1F5FA', 'um mapa', 'o mapa'], ['1F50D', 'uma lupa', 'a lupa'], ['1F9ED', 'uma bússola', 'a bússola']],
      e1: ['Passar perto do vulcão', 'Atravessar o rio pelas pedras'], e2: ['Levar uma lembrança para casa', 'Dar um nome ao filhote'],
      p: [['1F95A', 'Nas férias, {N} achou uma pedra diferente no quintal. Era um ovo, quentinho! De repente, tudo girou e {N} apareceu num vale cheio de dinossauros.'],
        ['1F995', 'Os dinossauros olhavam {N} com curiosidade. Então chegou {C}, que logo virou companhia de aventura.'],
        ['1F95A', '— Esse ovo é da mamãe dinossauro! — explicou {c}. — Ela está procurando por ele do outro lado do vale. {N} guardou o ovo com carinho e pegou {obj}.'],
        [['1F30B', '{N} decidiu ir pelo caminho do vulcão, que soltava fumacinha. Fazia calor, mas era o caminho mais curto.'], ['1F30A', '{N} decidiu atravessar o rio, pulando de pedra em pedra. Os peixes olhavam curiosos.']],
        [['1F996', 'Perto do vulcão, um tiranossauro apareceu! Mas ele só estava com dor de dente. {N} teve coragem, ajudou com calma, e o tiranossauro agradeceu com um sorriso enorme.'], ['1F332', 'No meio do rio, uma pedra balançou. {c} ajudou, {N} se equilibrou e os dois chegaram do outro lado sequinhos.']],
        ['1FAB4', 'Usando {objd}, {N} encontrou o ninho da mamãe dinossauro escondido entre as samambaias. Ela estava muito preocupada.'],
        ['1F995', 'Quando viu o ovo, a mamãe dinossauro deu um rugido de alegria! Na mesma hora, o ovo rachou e nasceu um filhotinho, que olhou para {N} e deu uma piscadinha.'],
        [['1F463', 'A mamãe deu a {N} uma pegada de dinossauro desenhada numa folha. De volta para casa, {N} guardou a folha no diário de férias.'], ['1F95A', '{N} deu um nome ao filhote e prometeu visitar sempre. De volta ao quintal, olhou para as pedras e sorriu: qual será a próxima aventura?']]] },
  };

  function textos(h) {
    const a = AV[h.tema]; const cp = a.comp[h.comp], ob = a.obj[h.obj]; const nome = h.nome || 'você'; const ele = !h.nome ? 'você' : h.pron === 'ela' ? 'ela' : 'ele';
    const t = s => s.replace(/\{N\}/g, nome).replace(/\{Ele\}/g, ele[0].toUpperCase() + ele.slice(1)).replace(/\{ele\}/g, ele).replace(/\{C\}/g, cp[1]).replace(/\{c\}/g, cp[2]).replace(/\{obj\}/g, ob[1]).replace(/\{objd\}/g, ob[2]).replace(/(^|[.!?] )([a-zà-ú])/g, (m, p, l) => p + l.toUpperCase());
    const pags = a.p.map((p, i) => { const q = Array.isArray(p[0]) ? p[i === 7 ? h.e2 : h.e1] : p; return { ico: q[0], tx: t(q[1]) + (i === 7 ? ' Fim.' : '') }; });
    return { titulo: t(a.tit), pags, comp: cp, obj: ob };
  }
  const icones = h => { const a = AV[h.tema]; return [a.comp[h.comp][0], a.obj[h.obj][0], ...a.p.flatMap(p => Array.isArray(p[0]) ? p.map(x => x[0]) : [p[0]])]; };

  function cena(h, i, modo, tx) {
    const ladoDir = i % 2 === 1; const avX = ladoDir ? 250 : 40;
    return `<svg class="hs-cena" viewBox="0 0 400 260" role="img" aria-label="Ilustração da página ${i + 1}">${cenario(h.tema, modo)}
      ${om(tx.pags[i].ico, ladoDir ? 40 : 290, 22, 78, modo)}
      <svg x="${avX}" y="46" width="110" height="183" viewBox="0 0 120 200">${avatar(h.av, modo)}</svg>
      ${i >= 1 ? om(tx.comp[0], ladoDir ? 150 : 158, 140, 92, modo) : ''}${i >= 2 && i <= 5 ? om(tx.obj[0], ladoDir ? 228 : 132, 150, 40, modo) : ''}</svg>`;
  }

  /* ── telas ── */
  const novo = () => ({ id: Date.now(), nome: '', pron: 'ela', av: { pele: PELE[1], cab: 'cacheado', cabCor: CAB_COR[1][0], roupa: ROUPA[0], aces: 'nada', cadeira: false }, tema: '', comp: 0, obj: 0, e1: 0, e2: 0 });
  let h = null, passo = 1;

  F.extras = (F.extras || []).concat(Object.entries(AV).map(([k, a]) => ({ id: 'hs-' + k, amb: 'hist', t: a.n + ': a criança é a personagem', r: 'Monte o seu avatar, escolha os caminhos da aventura e imprima o seu próprio livro.', href: '#/historia/nova-' + k, ico: a.ico,
    idade: ['3-5', '6-7', '8-9', '10-12'], tempo: 30, part: ['so', 'adulto', 'irmaos'], mat: ['tela', 'imp'], tipo: ['criat', 'leit'], busca: 'historia livro personagem avatar ' + a.n, materiais: ['Computador, tablet ou celular', 'Impressora (para o livro)'],
    comeco: ['Monte o seu avatar: cabelo, pele, roupa e acessórios.', 'Escolha o companheiro, o objeto e os caminhos.', 'Leia a história e imprima o seu livro!'] })));

  function telaLista() {
    const u = U(), esc = u.esc; const salvas = u.ler(HIS, []);
    u.app().innerHTML = `${u.topoSecao('historia')}<div class="wrap pag">
      <div class="dt-nova"><div><h2>Crie a sua história</h2><p>Monte um avatar parecido com você (sem foto), escolha a aventura e decida o que acontece. No final, vira um livro para imprimir: colorido, para colorir ou para você mesmo desenhar.</p></div><a class="bt bt-p" href="#/historia/nova">Começar minha história</a></div>
      <h3 class="h3">Aventuras</h3><div class="hs-temas">${Object.entries(AV).map(([k, a]) => `<a class="hs-tema" href="#/historia/nova-${k}"><div class="hs-tema-c">${F.ic(a.ico, 'hs-ti')}</div><b>${esc(a.n)}</b></a>`).join('')}</div>
      ${salvas.length ? `<h3 class="h3">Minhas histórias</h3><div class="hs-salvas">${salvas.map(s => `<div class="hs-salva">${avatarSVG(s.av, 'col', 'hs-sav')}<span><b>${esc(textos(s).titulo)}</b><i>${new Date(s.id).toLocaleDateString('pt-BR')}</i></span><a class="bt" href="#/historia/h-${s.id}">Abrir</a><button class="bt" data-apaga="${s.id}">Apagar</button></div>`).join('')}</div>` : ''}
      <p class="peq">O avatar é um desenho: não usamos fotos. As histórias ficam salvas só neste aparelho.</p></div>`;
    u.$$('[data-apaga]').forEach(b => b.onclick = () => F.confirmar('Apagar esta história?', 'Apagar', () => { u.gravar(HIS, u.ler(HIS, []).filter(s => String(s.id) !== b.dataset.apaga)); telaLista(); }));
  }

  function telaCriar(id) {
    const u = U();
    if (id && id.startsWith('h-')) { const s = u.ler(HIS, []).find(x => 'h-' + x.id === id); if (s) { h = JSON.parse(JSON.stringify(s)); passo = 4; } else return telaLista(); }
    else if (!h || h._rota !== id) { h = novo(); h._rota = id; const t = (id || '').replace('nova-', ''); if (AV[t]) h.tema = t; passo = 1; }
    desenhaPasso();
  }
  function desenhaPasso() {
    const u = U(), esc = u.esc;
    const passos = ['Seu avatar', 'A aventura', 'As escolhas', 'Seu livro'];
    const topo = `<ol class="hs-passos">${passos.map((p, i) => `<li class="${i + 1 === passo ? 'on' : i + 1 < passo ? 'ok' : ''}">${i + 1}. ${p}</li>`).join('')}</ol>`;
    const chips = (k, ops, alvo) => ops.map(([v, t]) => `<button class="chip${String((alvo || h)[k]) === String(v) ? ' on' : ''}" data-hk="${k}" data-hv="${v}" ${alvo ? 'data-av="1"' : ''}>${t}</button>`).join('');
    const sw = (k, cores) => cores.map(c => { const v = Array.isArray(c) ? c[0] : c; return `<button class="hs-sw${h.av[k] === v ? ' on' : ''}" data-hk="${k}" data-hv="${v}" data-av="1" style="background:${v}" aria-label="${Array.isArray(c) ? c[1] : 'Cor'}"></button>`; }).join('');
    let corpo = '';
    if (passo === 1) corpo = `<div class="hs-av"><div class="hs-av-prev">${avatarSVG(h.av, 'col', 'hs-avg')}</div><div class="hs-av-op">
        <label class="campo">Nome da personagem<input id="hsNome" maxlength="20" value="${esc(h.nome)}" placeholder="O seu nome ou um apelido"></label>
        <div class="fg"><span class="fg-n">Como a história fala de você?</span><div class="chips">${chips('pron', [['ela', 'Ela'], ['ele', 'Ele']])}</div></div>
        <div class="fg"><span class="fg-n">Cor da pele</span><div class="hs-sws">${sw('pele', PELE)}</div></div>
        <div class="fg"><span class="fg-n">Cabelo</span><div class="chips">${chips('cab', CAB, h.av)}</div><div class="hs-sws">${sw('cabCor', CAB_COR)}</div></div>
        <div class="fg"><span class="fg-n">Roupa</span><div class="hs-sws">${sw('roupa', ROUPA)}</div></div>
        <div class="fg"><span class="fg-n">Acessório</span><div class="chips">${chips('aces', ACES, h.av)}</div></div>
        <div class="fg"><span class="fg-n">Cadeira de rodas</span><div class="chips">${chips('cadeira', [[false, 'Não'], [true, 'Sim']], h.av)}</div></div></div></div>`;
    if (passo === 2) corpo = `<h3 class="h3">Para onde vai a aventura?</h3><div class="hs-temas">${Object.entries(AV).map(([k, a]) => `<button class="hs-tema${h.tema === k ? ' on' : ''}" data-hk="tema" data-hv="${k}"><div class="hs-tema-c">${F.ic(a.ico, 'hs-ti')}</div><b>${esc(a.n)}</b></button>`).join('')}</div>`;
    if (passo === 3) { const a = AV[h.tema]; const op = (k, arr) => `<div class="hs-ops">${arr.map((x, i) => `<button class="hs-op${h[k] === i ? ' on' : ''}" data-hk="${k}" data-hv="${i}">${x[0] && x[0].length > 3 && /^[0-9A-F-]+$/.test(x[0]) ? F.ic(x[0], 'hs-oi') : ''}<span>${esc(x[1] || x)}</span></button>`).join('')}</div>`;
      corpo = `<div class="fg"><span class="fg-n">Quem vai com você?</span>${op('comp', a.comp)}</div><div class="fg"><span class="fg-n">O que você leva na mochila?</span>${op('obj', a.obj.map(o => [o[0], o[1][0].toUpperCase() + o[1].slice(1)]))}</div>
        <div class="fg"><span class="fg-n">No meio da aventura, o que você faz?</span>${op('e1', a.e1.map(x => ['', x]))}</div><div class="fg"><span class="fg-n">E no final?</span>${op('e2', a.e2.map(x => ['', x]))}</div>`; }
    if (passo === 4) { const tx = textos(h);
      corpo = `<div class="hs-livro" id="hsLivro"><div class="hs-pg hs-capa">${avatarSVG(h.av, 'col', 'hs-capa-av')}<h2>${esc(tx.titulo)}</h2><p>Uma história escrita por ${esc(h.nome || 'mim')}</p></div>
        ${tx.pags.map((p, i) => `<div class="hs-pg"><div class="hs-cena-w" data-cena="${i}"></div><p>${esc(p.tx)}</p><span class="hs-n">${i + 1}</span></div>`).join('')}</div>
        <div class="fg"><span class="fg-n">Como imprimir o livro?</span><div class="chips">${[['col', 'Colorido'], ['pb', 'Para colorir'], ['des', 'Com espaço para desenhar']].map(([v, t]) => `<button class="chip${(h.modo || 'col') === v ? ' on' : ''}" data-modo="${v}">${t}</button>`).join('')}</div></div>
        <div class="dz-bts"><button class="bt" id="hsMudar">Mudar as escolhas</button><button class="bt" id="hsSalvar">Salvar no aparelho</button><button class="bt bt-p" id="btImp">Imprimir meu livro (${tx.pags.length + 2} folhas)</button></div>`; }
    const pode = passo !== 2 || h.tema;
    u.app().innerHTML = `${u.topoSecao('historia')}<div class="wrap pag"><div class="dz">${topo}${corpo}
      ${passo < 4 ? `<div class="dz-bts">${passo > 1 ? '<button class="bt" id="hsVolta">Voltar</button>' : '<a class="bt" href="#/historia">Cancelar</a>'}<button class="bt bt-p" id="hsSeg" ${pode ? '' : 'disabled'}>${passo === 3 ? 'Ver a minha história' : 'Continuar'}</button></div>` : ''}</div></div>`;
    u.$$('[data-hk]').forEach(b => b.onclick = () => { const alvo = b.dataset.av ? h.av : h; const k = b.dataset.hk; let v = b.dataset.hv; if (v === 'true' || v === 'false') v = v === 'true'; else if (/^\d+$/.test(v) && k !== 'tema') v = +v; alvo[k] = v; if (k === 'tema') { h.comp = h.obj = h.e1 = h.e2 = 0; } desenhaPasso(); });
    const n = u.$('#hsNome'); if (n) n.oninput = e => h.nome = e.target.value.trim().slice(0, 20);
    const v = u.$('#hsVolta'); if (v) v.onclick = () => { passo--; desenhaPasso(); };
    const s = u.$('#hsSeg'); if (s) s.onclick = () => { if (passo === 1 && !h.tema) passo = 2; else if (passo === 1) passo = 3; else passo++; desenhaPasso(); window.scrollTo(0, 0); };
    if (passo === 4) {
      const tx = textos(h); carregaOM(icones(h)).then(() => u.$$('[data-cena]').forEach(c => c.innerHTML = cena(h, +c.dataset.cena, 'col', tx)));
      u.$$('[data-modo]').forEach(b => b.onclick = () => { h.modo = b.dataset.modo; u.$$('[data-modo]').forEach(x => x.classList.toggle('on', x === b)); });
      u.$('#hsMudar').onclick = () => { passo = 3; desenhaPasso(); };
      u.$('#hsSalvar').onclick = () => salvar(true);
      u.$('#btImp').onclick = () => { salvar(false); imprimirLivro(); };
    }
  }
  function salvar(avisar) { const u = U(); const l = u.ler(HIS, []).filter(x => x.id !== h.id); const c = JSON.parse(JSON.stringify(h)); delete c._rota; l.unshift(c); while (l.length > 12) l.pop(); if (u.gravar(HIS, l) && avisar) u.aviso('História salva neste aparelho!'); }
  async function imprimirLivro() {
    const u = U(), esc = u.esc; const modo = h.modo || 'col'; const tx = textos(h); await carregaOM(icones(h));
    const capa = { html: `<div class="hs-ic">${avatarSVG(h.av, modo === 'col' ? 'col' : 'pb', 'hs-ic-av')}<h1>${esc(tx.titulo)}</h1><p>Uma história escrita por <b>${esc(h.nome || '______________________')}</b></p><p class="peq">com a Central de Férias da Doceria Pedagógica</p></div>` };
    const pags = tx.pags.map((p, i) => ({ html: `<div class="hs-ip">${modo === 'des' ? '<div class="hs-ip-des">Desenhe esta parte da história</div>' : cena(h, i, modo, tx)}<p class="hs-ip-tx">${esc(p.tx)}</p><span class="hs-ip-n">${i + 1}</span></div>` }));
    const autor = { html: `<div class="hs-ip"><h1 class="pg-t">Sobre ${h.pron === 'ela' ? 'a autora' : 'o autor'}</h1><div class="hs-ip-des" style="height:110mm">Desenhe você aqui</div><div class="hs-ip-l">Meu nome é ${esc(h.nome || '')}<span></span></div><div class="hs-ip-l">Eu tenho _____ anos e escrevi esta história nas férias.<span></span></div><div class="hs-ip-l">A parte que eu mais gostei foi<span></span></div><div class="di-linha"></div><div class="di-linha"></div></div>` };
    u.imprimir([capa, ...pags, autor], 'historia-' + h.tema, true);
  }

  F.telas = F.telas || {};
  F.telas.historia = id => !id ? telaLista() : telaCriar(id);
  F.historia = { textos, AV, avatar };
})();
