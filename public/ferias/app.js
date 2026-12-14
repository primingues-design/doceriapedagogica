/* Central de Férias — navegação, filtros, "Estou com tédio!", favoritos, criações e impressão.
   Tudo o que a família guarda (favoritos, último acesso, desenhos pintados) fica SÓ neste aparelho (localStorage). */
(function () {
  const F = window.FERIAS;
  // Cobrança: desligada na prévia. Para ligar: cobrar:true (usa dpCobrar = e-mail + 1 crédito, igual às outras centrais).
  F.config = { cobrar: false };

  /* ───────── desenhos para colorir (arquivos em /assets/ferias/colorir/) ───────── */
  const CATS = { princesas: 'Princesas', castelos: 'Castelos', fadas: 'Fadas', sereias: 'Sereias', unicornios: 'Unicórnios', carros: 'Carros', caminhoes: 'Caminhões', motos: 'Motos', trens: 'Trens', avioes: 'Aviões', dinossauros: 'Dinossauros', animais: 'Animais', cachorros: 'Cachorros', gatos: 'Gatos', 'fundo-do-mar': 'Fundo do mar', futebol: 'Futebol', 'super-herois': 'Super-heróis', robos: 'Robôs', espaco: 'Espaço', dragoes: 'Dragões', aventuras: 'Aventuras', natureza: 'Natureza', fazendinha: 'Fazendinha', casinhas: 'Casinhas', profissoes: 'Profissões', 'animais-fofos': 'Animais fofos', mandalas: 'Mandalas' };
  const DES = [
    ['princesa-bicicleta', 'Princesa de bicicleta', 'princesas', 1, 'princesa coroa bicicleta menina'], ['castelo', 'Castelo na colina', 'castelos', 2, 'castelo reino torre'],
    ['fada-jardim', 'Fada no cogumelo', 'fadas', 2, 'fada asas cogumelo jardim'], ['sereia', 'Sereia e os peixinhos', 'sereias', 2, 'sereia mar peixe'],
    ['unicornio', 'Unicórnio e arco-íris', 'unicornios', 1, 'unicornio cavalo arco iris'], ['carro', 'Carrinho', 'carros', 1, 'carro'],
    ['caminhao', 'Caminhão de entregas', 'caminhoes', 1, 'caminhao caixas'], ['moto', 'Moto e piloto', 'motos', 1, 'moto capacete'],
    ['trem', 'Trem nas montanhas', 'trens', 2, 'trem maria fumaca'], ['aviao', 'Avião nas nuvens', 'avioes', 1, 'aviao nuvem'],
    ['dino-futebol', 'Dinossauro jogando futebol', 'dinossauros', 1, 'dinossauro dino bola futebol'], ['dinos-vale', 'Vale dos dinossauros', 'dinossauros', 3, 'dinossauro vulcao'],
    ['cachorro-astronauta', 'Cachorro astronauta', 'cachorros', 1, 'cachorro cao astronauta espaco'], ['gato-livro', 'Gato lendo', 'gatos', 1, 'gato livro leitura'],
    ['fundo-mar', 'Fundo do mar', 'fundo-do-mar', 3, 'mar tartaruga tesouro peixe'], ['futebol-campo', 'Gol!', 'futebol', 2, 'futebol gol menino bola'],
    ['robo', 'Robô amigo', 'robos', 1, 'robo'], ['foguete', 'Foguete e planetas', 'espaco', 2, 'foguete espaco planeta'],
    ['dragao', 'Dragão amigo', 'dragoes', 2, 'dragao'], ['fazendinha', 'Fazendinha', 'fazendinha', 3, 'fazenda vaca galinha celeiro'],
    ['casinha', 'Casinha aconchegante', 'casinhas', 2, 'casa casinha jardim'], ['bombeira', 'Bombeira', 'profissoes', 2, 'bombeira bombeiro profissao'],
    ['menina-cacheada', 'Menina no jardim', 'natureza', 2, 'menina cabelo cacheado flor borboleta'], ['urso-bolo', 'Urso confeiteiro', 'animais-fofos', 2, 'urso bolo cozinha'],
    ['mandala', 'Mandala de flores', 'mandalas', 3, 'mandala flor'], ['heroina', 'Super-heroína', 'super-herois', 1, 'heroina super heroi capa menina'],
    ['piquenique', 'Piquenique na floresta', 'natureza', 3, 'piquenique coelho esquilo floresta'], ['pipa-cadeira', 'Pipa no parque', 'aventuras', 2, 'pipa cadeira de rodas menino parque'],
    ['tartaruga', 'Tartaruga', 'animais', 1, 'tartaruga'], ['praia', 'Férias na praia', 'aventuras', 3, 'praia castelo de areia sol'],
  ];
  const NIVEL = { 1: 'Fácil', 2: 'Intermediária', 3: 'Detalhada' };
  F.desenhos = DES.map(([arq, t, cat, nv, busca]) => ({ id: 'col-' + arq, arq, t, cat, nv, busca, amb: 'artes', src: `/assets/ferias/colorir/${arq}.png`,
    idade: nv === 1 ? ['3-5', '6-7'] : nv === 2 ? ['6-7', '8-9'] : ['8-9', '10-12', 'fam'], tempo: nv === 3 ? 60 : 30, part: ['so', 'adulto', 'irmaos'], mat: ['imp', 'tela'], tipo: nv === 3 ? ['criat', 'conc', 'relax'] : ['criat', 'relax'],
    r: `Desenho para colorir, pintura ${NIVEL[nv].toLowerCase()}.` }));

  /* ───────── ambientes ───────── */
  const AMB = [
    { k: 'artes', n: 'Mundo das Artes', d: 'Desenhos para colorir, imprimir ou pintar na tela.', ok: true, cor: '#F0643C' },
    { k: 'raciocinio', n: 'Desafios de Raciocínio', d: 'Labirintos, sudokus, códigos e enigmas.', ok: true, cor: '#3E7BFA' },
    { k: 'historia', n: 'Você na História', d: 'A criança cria, ilustra e vira autora do próprio livro.', ok: true, cor: '#8E5CD9' },
    { k: 'maker', n: 'Espaço Maker', d: 'Construir, testar e inventar com sucata.', ok: true, cor: '#C8742A' },
    { k: 'movimento', n: 'Aventuras em Movimento', d: 'Jogos para mexer o corpo na frente da tela.', ok: true, cor: '#1F9E8A' },
    { k: 'albuns', n: 'Miniálbuns e Figurinhas', d: 'Álbuns em sanfona para imprimir, recortar e colar.', ok: false, cor: '#E0457B' },
    { k: 'detetives', n: 'Detetives em Ação', d: 'Caça ao tesouro, pistas e mistérios em família.', ok: true, cor: '#4B5563' },
    { k: 'diario', n: 'Meu Diário de Férias', d: 'Um diário para escrever, desenhar e guardar memórias.', ok: true, cor: '#D9A400' },
    { k: 'brincadeiras', n: 'Brincadeiras em Família', d: 'Clássicas e novas, com regras e variações.', ok: true, cor: '#2FA36B' },
  ];
  const ART = { // ilustrações dos cartões (SVG próprio, cada ambiente com sua cena)
    artes: `<svg viewBox="0 0 200 120"><circle cx="160" cy="26" r="16" fill="#FFD25A"/><path d="M30 96c10-40 50-62 92-50 26 8 34 34 14 44-12 6-22-6-34 2-10 7 0 20-14 22-24 4-62-2-58-18z" fill="#FFF3E6" stroke="#3a2a20" stroke-width="3"/><circle cx="62" cy="74" r="8" fill="#F0643C"/><circle cx="84" cy="60" r="8" fill="#3E7BFA"/><circle cx="110" cy="58" r="8" fill="#2FA36B"/><circle cx="126" cy="76" r="7" fill="#F5B800"/><path d="M150 108l34-58" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/><path d="M184 50l6-12" stroke="#F0643C" stroke-width="9" stroke-linecap="round"/></svg>`,
    raciocinio: `<svg viewBox="0 0 200 120"><rect x="22" y="14" width="92" height="92" rx="10" fill="#fff" stroke="#22304a" stroke-width="3"/><path d="M22 37h46M91 14v46M45 60h46M45 60v23M68 83h46M91 83v23" stroke="#22304a" stroke-width="3"/><path d="M33 25h47v23H56v24h47" fill="none" stroke="#F0643C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 9"/><g transform="translate(130 30)"><rect width="26" height="26" rx="4" fill="#F5B800"/><rect x="28" width="26" height="26" rx="4" fill="#3E7BFA"/><rect y="28" width="26" height="26" rx="4" fill="#2FA36B"/><text x="41" y="48" font-size="22" font-weight="800" fill="#22304a" text-anchor="middle" font-family="sans-serif">?</text></g></svg>`,
    historia: `<svg viewBox="0 0 200 120"><path d="M100 30c-22-12-50-12-70-4v76c20-8 48-8 70 4 22-12 50-12 70-4V26c-20-8-48-8-70 4z" fill="#fff" stroke="#3a2a55" stroke-width="3"/><path d="M100 30v76" stroke="#3a2a55" stroke-width="3"/><path d="M44 48h40M44 60h34M44 72h38" stroke="#C9B8EA" stroke-width="4" stroke-linecap="round"/><circle cx="136" cy="62" r="16" fill="#FFD25A"/><path d="M136 22l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#F0643C"/></svg>`,
    maker: `<svg viewBox="0 0 200 120"><path d="M34 56l52-22 56 18-52 24z" fill="#E9B97F" stroke="#5a3a1a" stroke-width="3" stroke-linejoin="round"/><path d="M34 56v40l56 18V76z" fill="#D9A066" stroke="#5a3a1a" stroke-width="3" stroke-linejoin="round"/><path d="M90 76l52-24v40l-52 22z" fill="#C88A4E" stroke="#5a3a1a" stroke-width="3" stroke-linejoin="round"/><g transform="translate(158 36)" fill="#3E7BFA"><circle r="14"/><circle r="5" fill="#fff"/><path d="M-3-20h6v7h-6zM-3 13h6v7h-6zM-20-3h7v6h-7zM13-3h7v6h-7z"/></g></svg>`,
    movimento: `<svg viewBox="0 0 200 120"><circle cx="112" cy="24" r="10" fill="#22304a"/><path d="M110 36l-10 30 18 14 6 26M100 66l-22 20M108 44l20 12 14-8M108 44l-20 6-10 14" fill="none" stroke="#22304a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 50h40M30 66h32M16 82h40" stroke="#1F9E8A" stroke-width="5" stroke-linecap="round"/><circle cx="168" cy="40" r="8" fill="#FFD25A"/><circle cx="178" cy="72" r="5" fill="#F0643C"/></svg>`,
    albuns: `<svg viewBox="0 0 200 120"><rect x="34" y="22" width="56" height="74" rx="6" fill="#fff" stroke="#5a2140" stroke-width="3" transform="rotate(-8 62 59)"/><rect x="74" y="20" width="56" height="74" rx="6" fill="#FFE3EC" stroke="#5a2140" stroke-width="3"/><rect x="114" y="22" width="56" height="74" rx="6" fill="#fff" stroke="#5a2140" stroke-width="3" transform="rotate(8 142 59)"/><circle cx="102" cy="48" r="13" fill="#F5B800"/><path d="M86 82h32" stroke="#E0457B" stroke-width="5" stroke-linecap="round"/></svg>`,
    detetives: `<svg viewBox="0 0 200 120"><circle cx="86" cy="52" r="30" fill="#EAF2FF" stroke="#22304a" stroke-width="6"/><path d="M108 74l34 30" stroke="#22304a" stroke-width="12" stroke-linecap="round"/><g fill="#9AA0A6"><ellipse cx="150" cy="30" rx="6" ry="9"/><ellipse cx="166" cy="44" rx="6" ry="9"/><ellipse cx="152" cy="60" rx="6" ry="9"/></g><path d="M74 44h24M74 56h16" stroke="#3E7BFA" stroke-width="4" stroke-linecap="round"/></svg>`,
    diario: `<svg viewBox="0 0 200 120"><rect x="48" y="16" width="84" height="94" rx="8" fill="#FFF7D6" stroke="#5a4a10" stroke-width="3"/><path d="M48 16h14v94H48z" fill="#D9A400"/><path d="M74 44h44M74 58h44M74 72h30" stroke="#E7D38A" stroke-width="4" stroke-linecap="round"/><path d="M146 96l26-62 9 4-26 62-11 6z" fill="#F0643C" stroke="#5a2a10" stroke-width="2"/><circle cx="160" cy="22" r="10" fill="#FFD25A"/></svg>`,
    brincadeiras: `<svg viewBox="0 0 200 120"><path d="M132 14l26 30-26 30-26-30z" fill="#F0643C" stroke="#4a1a10" stroke-width="3"/><path d="M132 14v60M106 44h52" stroke="#4a1a10" stroke-width="2"/><path d="M132 74c-6 14 6 20-2 34" fill="none" stroke="#4a1a10" stroke-width="2" stroke-dasharray="3 4"/><circle cx="60" cy="80" r="26" fill="#fff" stroke="#1d3a2a" stroke-width="3"/><path d="M34 80h52M60 54c-12 14-12 38 0 52M60 54c12 14 12 38 0 52" fill="none" stroke="#2FA36B" stroke-width="4"/></svg>`,
  };
  const EM_BREVE = {
    albuns: 'Miniálbuns em sanfona com figurinhas para imprimir, recortar e colar, em vários temas.',
    /* historia: 'A criança monta um avatar, escolhe a aventura e responde perguntas que constroem a história com ela. No final vira um livro ilustrado para imprimir (colorido, para colorir ou para ela mesma desenhar).',
    movimento: 'Um jogo de corrida com obstáculos para pular, agachar e desviar, primeiro sem câmera; depois, com reconhecimento de movimentos feito só no aparelho, sem gravar imagens.',
    detetives: 'Caça ao tesouro personalizada com cartões de pistas, guia para o adulto e certificado de detetive.',
    diario: 'Páginas de diário com datas, espaço para desenhar, emoções do dia e um livro das férias no final.', */
  };

  /* ───────── utilidades ───────── */
  const $ = (s, r) => (r || document).querySelector(s); const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sem = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ler = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const reduzMov = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TODAS = () => [...F.brincadeiras.map(x => Object.assign({ amb: 'brinc' }, x)), ...F.maker.map(x => Object.assign({ amb: 'maker' }, x)), ...F.desafios, ...F.desenhos, ...(F.extras || [])];
  let LISTA = TODAS(); const POR_ID = {}; LISTA.forEach(a => POR_ID[a.id] = a);
  const ROTA = { brinc: 'brincadeiras', maker: 'maker', racioc: 'raciocinio', artes: 'artes', detet: 'detetives', mov: 'movimento', diario: 'diario', hist: 'historia' };
  const NOME_AMB = { brinc: 'Brincadeira', maker: 'Maker', racioc: 'Raciocínio', artes: 'Para colorir', detet: 'Detetives', mov: 'Movimento', diario: 'Diário', hist: 'Você na História' };
  const COR_AMB = { brinc: '#2FA36B', maker: '#C8742A', racioc: '#3E7BFA', artes: '#F0643C', detet: '#4B5563', mov: '#1F9E8A', diario: '#B98C00', hist: '#8E5CD9' };
  const link = a => a.href || `#/${ROTA[a.amb]}/${a.id}`;
  const tempoTxt = m => m >= 90 ? 'mais de 1 h' : m >= 60 ? '1 hora' : m + ' min';
  const IDADE_TXT = { '3-5': '3 a 5', '6-7': '6 e 7', '8-9': '8 e 9', '10-12': '10 a 12', fam: 'família' };
  const idadeTxt = a => { const n = a.filter(x => x !== 'fam'); if (!n.length) return 'Família'; const ini = n[0].split('-')[0], fim = n[n.length - 1].split('-').pop(); return `${ini} a ${fim} anos`; };
  const imgDe = a => a.amb === 'artes' ? a.src : a.amb === 'maker' ? `/assets/ferias/maker/${a.id}.jpg` : null;

  /* ───────── favoritos, último acesso, criações ───────── */
  const FAV = 'dp_ferias_fav', ULT = 'dp_ferias_ult', CRI = 'dp_ferias_criacoes', REC = 'dp_ferias_recentes', LIV = 'dp_ferias_livrinho';
  const ehFav = id => ler(FAV, []).includes(id);
  const alternaFav = id => { const f = ler(FAV, []); const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.unshift(id); gravar(FAV, f); return i < 0; };
  const botaoFav = id => `<button class="bt bt-fav${ehFav(id) ? ' on' : ''}" data-fav="${id}" aria-pressed="${ehFav(id)}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg><span>${ehFav(id) ? 'Nos favoritos' : 'Salvar nos favoritos'}</span></button>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-fav]'); if (!b) return; const on = alternaFav(b.dataset.fav);
    $$(`[data-fav="${b.dataset.fav}"]`).forEach(x => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); const s = x.querySelector('span'); if (s) s.textContent = on ? 'Nos favoritos' : 'Salvar nos favoritos'; }); aviso(on ? 'Guardado nos favoritos ♥' : 'Saiu dos favoritos'); });
  const marcaUlt = id => gravar(ULT, { id, em: Date.now() });

  function aviso(t) { const d = $('#aviso'); d.textContent = t; d.classList.add('on'); clearTimeout(aviso._t); aviso._t = setTimeout(() => d.classList.remove('on'), 2200); }
  F.confirmar = (msg, sim, fn) => { const m = $('#modal'); m.innerHTML = `<div class="md-c md-p" role="dialog" aria-modal="true"><p class="md-t">${esc(msg)}</p><div class="md-bts"><button class="bt" data-x>Cancelar</button><button class="bt bt-p" data-s>${esc(sim)}</button></div></div>`; m.hidden = false;
    $('[data-x]', m).onclick = () => m.hidden = true; $('[data-s]', m).onclick = () => { m.hidden = true; fn(); }; };

  /* ───────── cartão de atividade ───────── */
  function cartao(a) {
    const im = imgDe(a);
    return `<a class="ac" href="${link(a)}" style="--c:${COR_AMB[a.amb]}">
      <div class="ac-img ${a.amb === 'artes' ? 'col' : ''}">${im ? `<img src="${im}" alt="" loading="lazy">` : a.ico ? `<div class="ac-ico">${F.ic(a.ico, 'ac-om')}</div>` : a.amb === 'racioc' ? `<div class="ac-ico">${icoDesafio(a.gen)}</div>` : `<div class="ac-ico">${icoBrinc(a)}</div>`}</div>
      <div class="ac-tx"><span class="ac-tag">${NOME_AMB[a.amb]}</span><b>${esc(a.t)}</b><span class="ac-meta">${idadeTxt(a.idade)} · ${tempoTxt(a.tempo)}</span></div></a>`;
  }
  const ICO_D = { labirinto: '1F9ED', sudoku: '1F522', sequencias: '1F53A', intruso: '1F50D', codigo: '1F510', coordenadas: '1F3A8', simetria: '1FA9E', deducao: '1F381', ordenar: '1F4CF', caminho: '1F463', sombras: '1F311' };
  const icoDesafio = g => F.ic(ICO_D[g] || '1F9E9', 'ac-om');
  const ICO_B = { 'b-stop': '1F4DD', 'b-mimica': '1F3AD', 'b-telefone': '1F442', 'b-forca': '1F524', 'b-velha': '2B55', 'b-quemsou': '1F914', 'b-cegas': '1F648', 'b-bingo': '1F522', 'b-memoria': '1F0CF', 'b-amarelinha': '1F463', 'b-cabana': '26FA', 'b-teatro': '1F451', 'b-elefante': '1F418', 'b-batata': '1F954', 'b-gincana': '1F3C1', 'b-balao': '1F388', 'b-minuto': '23F1', 'b-olimpiadas': '1F3C5', 'b-pijama': '1F319', 'b-cinema': '1F37F', 'b-mortovivo': '1F9CD', 'b-cores': '1F308' };
  const icoBrinc = a => F.ic(ICO_B[a.id] || '1F3B2', 'ac-om');

  /* ───────── filtros ───────── */
  const FILTROS = [
    ['idade', 'Idade', [['3-5', '3 a 5 anos'], ['6-7', '6 a 7 anos'], ['8-9', '8 a 9 anos'], ['10-12', '10 a 12 anos'], ['fam', 'Família']]],
    ['tempo', 'Tempo disponível', [['10', 'Até 10 min'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hora'], ['90', 'Mais de 1 h']]],
    ['part', 'Quem vai participar', [['so', 'Sozinho'], ['adulto', 'Com um adulto'], ['irmaos', 'Com irmãos'], ['amigos', 'Com amigos'], ['familia', 'Toda a família']]],
    ['mat', 'Materiais', [['sem', 'Sem materiais'], ['papel', 'Papel e lápis'], ['imp', 'Com impressão'], ['semimp', 'Sem impressão'], ['recic', 'Recicláveis'], ['dom', 'Coisas de casa'], ['tela', 'Computador ou TV']]],
    ['tipo', 'Tipo de experiência', [['criat', 'Criatividade'], ['mov', 'Movimento'], ['invest', 'Investigação'], ['constr', 'Construção'], ['leit', 'Leitura'], ['racioc', 'Raciocínio'], ['conc', 'Concentração'], ['relax', 'Relaxamento'], ['coop', 'Cooperação']]],
  ];
  const filtro = { idade: [], tempo: [], part: [], mat: [], tipo: [], q: '', amb: [] };
  function passa(a, f) {
    if (f.amb && f.amb.length && !f.amb.includes(a.amb)) return false;
    if (f.idade.length && !f.idade.some(v => a.idade.includes(v))) return false;
    if (f.tempo.length && !f.tempo.some(v => +v >= 90 ? a.tempo >= 90 : a.tempo <= +v)) return false;
    if (f.part.length && !f.part.some(v => a.part.includes(v))) return false;
    if (f.mat.length && !f.mat.some(v => v === 'semimp' ? (!a.mat.includes('imp') || a.mat.includes('tela')) : a.mat.includes(v))) return false;
    if (f.tipo.length && !f.tipo.some(v => a.tipo.includes(v))) return false;
    if (f.q) { const t = sem([a.t, a.r, a.busca || '', (a.materiais || []).join(' '), NOME_AMB[a.amb]].join(' ')); if (!sem(f.q).split(/\s+/).every(p => t.includes(p))) return false; }
    return true;
  }
  F.passaFiltro = passa;

  /* ───────── impressão (componentes próprios de papel A4, separados da tela) ───────── */
  F.cobrar = async item => { if (!F.config.cobrar) return true; if (!window.dpCobrar) { await new Promise(res => { const s = document.createElement('script'); s.src = '/js/dp-auth.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); }); } return window.dpCobrar ? window.dpCobrar(item) : false; };
  async function imprimir(paginas, item, creditoOM) {
    if (!(await F.cobrar('ferias-' + item))) return;
    const imp = $('#imp');
    imp.innerHTML = paginas.map(p => `<section class="pg${p.cheia ? ' pg-cheia' : ''}">${p.cheia ? '' : `<header class="pg-h"><span>Central de Férias</span><span>doceriapedagogica.com</span></header>`}${p.html}${p.cheia ? '' : `<footer class="pg-f">${creditoOM ? 'Figuras: OpenMoji (openmoji.org), licença CC BY-SA 4.0 · ' : ''}Doceria Pedagógica · Central de Férias</footer>`}</section>`).join('');
    await Promise.all($$('img', imp).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    window.print();
  }
  F.imprimir = imprimir;

  /* ───────── telas ───────── */
  const app = () => $('#app');
  function topoSecao(k, extra) { const a = AMB.find(x => x.k === k); return `<div class="sec-topo" style="--c:${a.cor}"><a class="voltar" href="#/">← Central de Férias</a><div class="sec-tit"><div class="sec-art">${ART[k]}</div><div><h1>${a.n}</h1><p>${a.d}</p>${extra || ''}</div></div></div>`; }

  function telaInicio() {
    const ult = ler(ULT, null); const ua = ult && POR_ID[ult.id];
    const dia = Math.floor(Date.now() / 864e5); const sug = LISTA.filter(a => a.amb !== 'artes')[(dia * 37) % LISTA.filter(a => a.amb !== 'artes').length];
    const nf = ler(FAV, []).length, nc = ler(CRI, []).length;
    app().innerHTML = `
    <section class="hero"><div class="hero-in">
      <div class="hero-tx"><span class="eyebrow">Central de Férias</span>
        <h1>Férias cheias de ideias, <em>descobertas</em> e diversão!</h1>
        <p class="sub">Menos tempo pensando no que fazer. Mais tempo criando memórias em família.</p>
        <div class="hero-bts"><button class="bt-tedio" id="btTedio"><span class="bt-tedio-ic" aria-hidden="true">✦</span>Estou com tédio!</button><a class="bt bt-g" href="#/busca">Ver todas as atividades</a></div>
        <p class="hero-nota">Para crianças de 3 a 12 anos e suas famílias. Brincar na tela é livre; muita coisa é para fazer longe dela.</p></div>
      <div class="hero-art" aria-hidden="true">${HERO_SVG}</div></div></section>
    <section class="faixa"><div class="wrap faixa-in">
      ${sug ? `<a class="mini" href="${link(sug)}"><span class="mini-k">Sugestão do dia</span><b>${esc(sug.t)}</b><span>${NOME_AMB[sug.amb]} · ${tempoTxt(sug.tempo)}</span></a>` : ''}
      ${ua ? `<a class="mini" href="${link(ua)}"><span class="mini-k">Continuar de onde parei</span><b>${esc(ua.t)}</b><span>${NOME_AMB[ua.amb]}</span></a>` : ''}
      <a class="mini" href="#/favoritos"><span class="mini-k">Meus favoritos</span><b>${nf ? nf + (nf > 1 ? ' guardados' : ' guardado') : 'Nenhum ainda'}</b><span>Toque no coração para guardar</span></a>
      <a class="mini" href="#/criacoes"><span class="mini-k">Minhas criações</span><b>${nc ? nc + (nc > 1 ? ' desenhos' : ' desenho') : 'Nenhuma ainda'}</b><span>Desenhos pintados na tela</span></a>
    </div></section>
    <section class="wrap"><h2 class="h2">Escolha um ambiente</h2>
      <div class="amb">${['artes','raciocinio','maker','brincadeiras','historia','movimento','albuns','detetives','diario'].map(k => AMB.find(a => a.k === k)).map((a, i) => `<a class="amb-c amb-${a.k}${a.ok ? '' : ' breve'}" href="#/${a.k}" style="--c:${a.cor}"><div class="amb-art">${ART[a.k]}</div><div class="amb-tx"><b>${a.n}</b><span>${a.d}</span>${a.ok ? '' : '<em class="selo">Em breve</em>'}</div></a>`).join('')}</div></section>
    <section class="wrap" id="buscaSec"><h2 class="h2">Encontre uma atividade</h2>${blocoBusca()}</section>
    <section class="wrap resp"><div class="resp-in"><h2>Para mães, pais e responsáveis</h2>
      <ul><li><b>Sem cadastro da criança.</b> Não pedimos foto nem dados dela. O nome é opcional e só aparece no papel impresso.</li><li><b>Favoritos, desenhos, diário e histórias ficam só neste aparelho.</b> Não vão para a internet; dá para apagar quando quiser em <a href="#/criacoes">Minhas criações</a>.</li><li><b>Sem anúncios, sem chat, sem perfis públicos.</b></li><li><b>Atividades com cuidado:</b> materiais simples, avisos de quando precisa de um adulto junto e nada de produtos perigosos.</li></ul></div></section>`;
    $('#btTedio').onclick = abrirTedio; montarBusca();
  }

  function blocoBusca(fixo) {
    return `<div class="busca"><div class="busca-l"><input id="q" type="search" placeholder="Buscar: labirinto, dinossauro, papelão, cabana…" value="${esc(filtro.q)}" aria-label="Buscar atividade"><button class="bt bt-filtros" id="btFiltros" aria-expanded="false">Filtros <span id="nF"></span></button></div>
      <div class="filtros" id="filtros" hidden>${FILTROS.map(([k, n, ops]) => `<div class="fg"><span class="fg-n">${n}</span><div class="chips">${ops.map(([v, t]) => `<button class="chip${filtro[k].includes(v) ? ' on' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${filtro[k].includes(v)}">${t}</button>`).join('')}</div></div>`).join('')}<button class="limpa" id="limpaF">Limpar filtros</button></div>
      <p class="busca-n" id="buscaN"></p><div class="grade" id="res"></div><div class="mais-w"><button class="bt" id="mais" hidden>Mostrar mais</button></div></div>`;
  }
  // mostra os ambientes intercalados (uma brincadeira, um desafio, um maker, um desenho…) em vez de blocos
  const mistura = arr => { const g = {}; arr.forEach(a => (g[a.amb] = g[a.amb] || []).push(a)); const ks = ['brinc', 'racioc', 'detet', 'maker', 'mov', 'hist', 'artes', 'diario'].filter(k => g[k]); const out = []; for (let i = 0; out.length < arr.length; i++) ks.forEach(k => { if (g[k][i]) out.push(g[k][i]); }); return out; };
  function montarBusca() {
    let lim = 12;
    const desenha = () => { const r = mistura(LISTA.filter(a => passa(a, filtro))); const n = ['idade', 'tempo', 'part', 'mat', 'tipo'].reduce((s, k) => s + filtro[k].length, 0);
      $('#nF').textContent = n ? `(${n})` : ''; $('#buscaN').textContent = r.length ? `${r.length} ${r.length > 1 ? 'atividades' : 'atividade'}` : '';
      $('#res').innerHTML = r.length ? r.slice(0, lim).map(cartao).join('') : '<p class="vazio">Nenhuma atividade com esses filtros. Tente tirar um deles.</p>'; $('#mais').hidden = r.length <= lim; };
    $('#q').addEventListener('input', e => { filtro.q = e.target.value; lim = 12; desenha(); });
    $('#btFiltros').onclick = () => { const f = $('#filtros'); f.hidden = !f.hidden; $('#btFiltros').setAttribute('aria-expanded', !f.hidden); };
    $$('#filtros .chip').forEach(c => c.onclick = () => { const k = c.dataset.k, v = c.dataset.v; const i = filtro[k].indexOf(v); if (i >= 0) filtro[k].splice(i, 1); else filtro[k].push(v); c.classList.toggle('on', i < 0); c.setAttribute('aria-pressed', i < 0); lim = 12; desenha(); });
    $('#limpaF').onclick = () => { ['idade', 'tempo', 'part', 'mat', 'tipo'].forEach(k => filtro[k] = []); filtro.q = ''; $('#q').value = ''; $$('#filtros .chip').forEach(c => { c.classList.remove('on'); c.setAttribute('aria-pressed', false); }); desenha(); };
    $('#mais').onclick = () => { lim += 12; desenha(); };
    desenha();
  }
  function telaBusca() { app().innerHTML = `<div class="wrap pag"><a class="voltar" href="#/">← Central de Férias</a><h1 class="h1">Todas as atividades</h1>${blocoBusca()}</div>`; montarBusca(); $('#filtros').hidden = false; }

  /* ── Mundo das Artes ── */
  let artesF = { cat: '', nv: 0, q: '' };
  function telaArtes() {
    const liv = ler(LIV, []);
    app().innerHTML = `${topoSecao('artes')}<div class="wrap pag">
      <div class="art-q"><label for="aq"><b>O que você quer pintar hoje?</b></label><div class="busca-l"><input id="aq" type="search" placeholder="Ex.: dinossauro, princesa, foguete, praia…" value="${esc(artesF.q)}"></div>
        <div class="ia-breve"><b>Desenho inventado com IA</b> ("quero um cachorro astronauta andando de skate") <em class="selo">Em breve</em><span>Por enquanto, escolha entre os ${F.desenhos.length} desenhos originais abaixo.</span></div></div>
      <div class="chips chips-cat"><button class="chip${artesF.cat ? '' : ' on'}" data-cat="">Todos</button>${[...new Set(F.desenhos.map(d => d.cat))].map(c => `<button class="chip${artesF.cat === c ? ' on' : ''}" data-cat="${c}">${CATS[c]}</button>`).join('')}</div>
      <div class="chips"><span class="fg-n">Pintura</span>${[[0, 'Todas'], [1, 'Fácil'], [2, 'Intermediária'], [3, 'Detalhada']].map(([v, t]) => `<button class="chip${artesF.nv === v ? ' on' : ''}" data-nv="${v}">${t}</button>`).join('')}</div>
      <div class="grade grade-col" id="gc"></div>
      <div class="liv-barra" id="livBar" ${liv.length ? '' : 'hidden'}><span><b id="livN">${liv.length}</b> no livrinho de colorir</span><button class="bt" id="livVer">Ver</button><button class="bt bt-p" id="livImp">Imprimir livrinho</button></div></div>`;
    const desenha = () => { const r = F.desenhos.filter(d => (!artesF.cat || d.cat === artesF.cat) && (!artesF.nv || d.nv === artesF.nv) && (!artesF.q || sem(d.t + ' ' + d.busca + ' ' + CATS[d.cat]).includes(sem(artesF.q).trim())));
      $('#gc').innerHTML = r.length ? r.map(d => `<a class="col-c" href="#/artes/${d.id}"><img src="${d.src}" alt="${esc(d.t)}" loading="lazy"><span><b>${esc(d.t)}</b><i>${NIVEL[d.nv]}</i></span></a>`).join('') : `<p class="vazio">Ainda não temos esse desenho. Tente outra palavra ou escolha uma categoria.</p>`; };
    $('#aq').oninput = e => { artesF.q = e.target.value; desenha(); };
    $$('[data-cat]').forEach(b => b.onclick = () => { artesF.cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); desenha(); });
    $$('[data-nv]').forEach(b => b.onclick = () => { artesF.nv = +b.dataset.nv; $$('[data-nv]').forEach(x => x.classList.toggle('on', x === b)); desenha(); });
    ligarLivrinho(); desenha();
  }
  function ligarLivrinho() {
    const vb = $('#livVer'), ib = $('#livImp'); if (!vb) return;
    vb.onclick = () => { const liv = ler(LIV, []); const m = $('#modal'); m.innerHTML = `<div class="md-c" role="dialog" aria-modal="true"><button class="md-x" data-x aria-label="Fechar">×</button><h2>Meu livrinho de colorir</h2><p>${liv.length} ${liv.length > 1 ? 'desenhos' : 'desenho'}. Toque no × para tirar.</p><div class="liv-l">${liv.map(id => { const d = POR_ID[id]; return d ? `<span><img src="${d.src}" alt=""><button data-tira="${id}" aria-label="Tirar">×</button></span>` : ''; }).join('')}</div><label class="campo">Nome na capa (opcional)<input id="livNome" maxlength="40" placeholder="Ex.: Livro de colorir da Malu"></label><div class="md-bts"><button class="bt" data-limpa>Esvaziar</button><button class="bt bt-p" data-imp>Imprimir livrinho</button></div></div>`; m.hidden = false;
      $('[data-x]', m).onclick = () => m.hidden = true; $$('[data-tira]', m).forEach(b => b.onclick = () => { gravar(LIV, ler(LIV, []).filter(x => x !== b.dataset.tira)); b.parentNode.remove(); atualizaLiv(); });
      $('[data-limpa]', m).onclick = () => { gravar(LIV, []); m.hidden = true; atualizaLiv(); }; $('[data-imp]', m).onclick = () => { m.hidden = true; imprimirLivrinho($('#livNome').value); }; };
    ib.onclick = () => imprimirLivrinho('');
  }
  function atualizaLiv() { const n = ler(LIV, []).length; const b = $('#livBar'); if (b) { b.hidden = !n; $('#livN').textContent = n; } }
  function imprimirLivrinho(nome) {
    const liv = ler(LIV, []).map(id => POR_ID[id]).filter(Boolean); if (!liv.length) return;
    const capa = { html: `<div class="capa-liv"><div class="capa-art">${ART.artes}</div><h1>${esc(nome || 'Meu livro de colorir')}</h1><p>${liv.length} desenhos para pintar nas férias</p><div class="capa-nome">Este livro é de: ____________________________</div></div>` };
    imprimir([capa, ...liv.map(d => ({ cheia: true, html: `<img class="pg-col" src="${d.src}" alt="">` }))], 'livrinho');
  }
  function telaDesenho(id) {
    const d = POR_ID[id]; if (!d) return telaArtes(); marcaUlt(id);
    const mesmos = F.desenhos.filter(x => x.cat === d.cat || x.nv === d.nv); const prox = mesmos[(mesmos.indexOf(d) + 1) % mesmos.length];
    app().innerHTML = `${topoSecao('artes')}<div class="wrap pag"><div class="dz">
      <div class="dz-cab"><div><span class="ac-tag" style="--c:#F0643C">${CATS[d.cat]} · Pintura ${NIVEL[d.nv].toLowerCase()}</span><h2>${esc(d.t)}</h2></div><div class="dz-cab-bts">${botaoFav(id)}</div></div>
      <div class="col-tela"><div class="col-prev" id="colArea"><div class="papel-a4"><div class="col-nome" id="colNomeV" hidden></div><img src="${d.src}" alt="${esc(d.t)}"></div></div>
        <div class="col-lado"><label class="campo">Nome no desenho (opcional)<input id="colNome" maxlength="30" placeholder="Ex.: Pedro"></label>
          <button class="bt bt-p bt-l" id="btPintar">Pintar na tela</button><button class="bt bt-l" id="btImp">Imprimir</button><button class="bt bt-l" id="btPDF">Salvar em PDF</button><a class="bt bt-l" href="${d.src}" download="${d.arq}-para-colorir.png">Baixar em PNG</a><button class="bt bt-l" id="btLiv">Adicionar ao livrinho</button>
          <a class="bt bt-l bt-g" href="#/artes/${prox.id}">Outro desenho →</a><p class="peq">Para salvar em PDF, escolha <b>"Salvar como PDF"</b> no lugar da impressora.</p></div></div></div></div>`;
    $('#colNome').oninput = e => { const v = $('#colNomeV'); v.hidden = !e.target.value.trim(); v.textContent = 'Desenho de: ' + e.target.value; };
    const pg = () => ({ cheia: true, html: `${$('#colNome').value.trim() ? `<div class="pg-col-nome">Desenho de: ${esc($('#colNome').value.trim())}</div>` : ''}<img class="pg-col" src="${d.src}" alt="">` });
    $('#btImp').onclick = () => imprimir([pg()], d.arq); $('#btPDF').onclick = () => imprimir([pg()], d.arq);
    $('#btLiv').onclick = () => { const l = ler(LIV, []); if (!l.includes(id)) { l.push(id); gravar(LIV, l); } aviso('Adicionado ao livrinho (' + l.length + ')'); };
    $('#btPintar').onclick = () => { $('.col-tela').innerHTML = '<div id="ptArea"></div>'; F.abrirPintura($('#ptArea'), d, url => { const c = ler(CRI, []); c.unshift({ id: Date.now(), de: id, t: d.t, img: url, em: Date.now() }); while (c.length > 24) c.pop(); if (gravar(CRI, c)) aviso('Salvo em Minhas criações!'); else aviso('Sem espaço neste aparelho. Use "Baixar imagem".'); }); };
  }

  /* ── Desafios de Raciocínio ── */
  let racF = { idade: '', dif: 0 };
  const NOME_GEN = { labirinto: 'Labirintos', sudoku: 'Sudoku', sequencias: 'Sequências e padrões', intruso: 'Descubra o intruso', codigo: 'Código secreto', coordenadas: 'Pintura por coordenadas', simetria: 'Simetria', deducao: 'Dedução lógica', ordenar: 'Do menor para o maior', caminho: 'Caminho correto', sombras: 'Formas e sombras' };
  function telaRaciocinio() {
    app().innerHTML = `${topoSecao('raciocinio')}<div class="wrap pag">
      <div class="chips"><span class="fg-n">Idade</span>${[['', 'Todas'], ['3-5', '3 a 5'], ['6-7', '6 e 7'], ['8-9', '8 e 9'], ['10-12', '10 a 12']].map(([v, t]) => `<button class="chip${racF.idade === v ? ' on' : ''}" data-id="${v}">${t}</button>`).join('')}</div>
      <div class="chips"><span class="fg-n">Nível</span>${[[0, 'Todos'], [1, 'Fácil'], [2, 'Médio'], [3, 'Desafiador']].map(([v, t]) => `<button class="chip${racF.dif === v ? ' on' : ''}" data-dif="${v}">${t}</button>`).join('')}</div>
      <p class="peq">O nível não depende da idade: escolha o que for mais divertido para a sua criança.</p><div id="rl"></div></div>`;
    const desenha = () => { const r = F.desafios.filter(d => (!racF.idade || d.idade.includes(racF.idade)) && (!racF.dif || d.dif === racF.dif)); const gens = [...new Set(r.map(d => d.gen))];
      $('#rl').innerHTML = gens.length ? gens.map(g => `<h3 class="h3">${NOME_GEN[g]}</h3><div class="grade grade-d">${r.filter(d => d.gen === g).map(d => `<a class="dc" href="#/raciocinio/${d.id}"><span class="dc-ic">${icoDesafio(d.gen)}</span><span><b>${esc(d.t)}</b><i>${esc(d.r)}</i><em>${['', 'Fácil', 'Médio', 'Desafiador'][d.dif]} · ${idadeTxt(d.idade)}</em></span></a>`).join('')}</div>`).join('') : '<p class="vazio">Nenhum desafio com essa combinação.</p>'; };
    $$('[data-id]').forEach(b => b.onclick = () => { racF.idade = b.dataset.id; $$('[data-id]').forEach(x => x.classList.toggle('on', x === b)); desenha(); });
    $$('[data-dif]').forEach(b => b.onclick = () => { racF.dif = +b.dataset.dif; $$('[data-dif]').forEach(x => x.classList.toggle('on', x === b)); desenha(); });
    desenha();
  }
  function telaDesafio(id) {
    const d = POR_ID[id]; if (!d) return telaRaciocinio(); marcaUlt(id);
    let seed = (Math.random() * 1e9) >>> 0; let ch;
    const monta = () => {
      if (app()._tecla) document.removeEventListener('keydown', app()._tecla);
      ch = F.gerarDesafio(d, seed);
      app().innerHTML = `${topoSecao('raciocinio')}<div class="wrap pag"><div class="dz">
        <div class="dz-cab"><div><span class="ac-tag" style="--c:#3E7BFA">${NOME_GEN[d.gen]} · ${['', 'Fácil', 'Médio', 'Desafiador'][d.dif]} · ${idadeTxt(d.idade)}</span><h2>${esc(d.t)}</h2><p class="dz-instr">${esc(ch.instr)}</p></div><div class="dz-cab-bts">${botaoFav(id)}</div></div>
        <div class="dz-area dz-${d.gen}" id="dzArea">${ch.tela}</div>
        <div class="dz-bts"><button class="bt" id="btDica">Preciso de uma dica</button><button class="bt" id="btNovo">Novo desafio</button><button class="bt bt-p" id="btImp">Imprimir (com resposta)</button><button class="bt bt-g" id="btResp">Resposta para o responsável</button></div>
        <p class="dz-dica" id="dica" hidden>💡 ${esc(ch.dica)}</p>
        <div class="dz-resp" id="resp" hidden><p>${esc(ch.explica)}</p><div class="dz-gab dz-${d.gen}">${ch.gab}</div></div></div></div>`;
      if (ch.montar) ch.montar($('#dzArea')); app()._tecla = $('#dzArea')._tecla;
      $('#btDica').onclick = () => $('#dica').hidden = !$('#dica').hidden;
      $('#btResp').onclick = () => { $('#resp').hidden = !$('#resp').hidden; };
      $('#btNovo').onclick = () => { seed = (Math.random() * 1e9) >>> 0; monta(); };
      $('#btImp').onclick = () => imprimir([{ html: `<h1 class="pg-t">${esc(d.t)}</h1><div class="pg-nome">Nome: ______________________</div><p class="pg-i">${esc(ch.instr)}</p><div class="pf dz-${d.gen}">${ch.folha}</div>` },
        { html: `<h1 class="pg-t">Resposta · ${esc(d.t)}</h1><p class="pg-i">${esc(ch.explica)}</p><div class="pf dz-${d.gen}">${ch.gab}</div>` }], d.id, true);
    };
    monta();
  }

  /* ── Espaço Maker ── */
  let mkSel = [];
  function telaMaker() {
    app().innerHTML = `${topoSecao('maker')}<div class="wrap pag">
      <div class="mk-tool"><h2>O que eu consigo criar com isso?</h2><p>Marque o que vocês têm em casa e veja os projetos possíveis.</p>
        <div class="chips">${Object.entries(F.materiaisChave).map(([k, n]) => `<button class="chip${mkSel.includes(k) ? ' on' : ''}" data-m="${k}">${n}</button>`).join('')}</div><div id="mkRes"></div></div>
      <h3 class="h3">Todos os projetos</h3><div class="grade">${F.maker.map(m => cartao(Object.assign({ amb: 'maker' }, m))).join('')}</div></div>`;
    const res = () => { if (!mkSel.length) { $('#mkRes').innerHTML = ''; return; }
      const pode = [], quase = []; F.maker.forEach(m => { const falta = F.makerPrecisa[m.id].filter(x => !mkSel.includes(x)); if (!falta.length) pode.push(m); else if (falta.length === 1) quase.push([m, falta[0]]); });
      $('#mkRes').innerHTML = (pode.length ? `<p class="mk-n"><b>Vocês já podem fazer:</b></p><div class="grade">${pode.map(m => cartao(Object.assign({ amb: 'maker' }, m))).join('')}</div>` : '<p class="mk-n">Com só esses materiais ainda não fechamos um projeto. Marque mais alguns!</p>') +
        (quase.length ? `<p class="mk-n"><b>Falta só uma coisa:</b> ${quase.map(([m, f]) => `<a href="#/maker/${m.id}">${esc(m.t)}</a> <span class="peq">(${F.materiaisChave[f].toLowerCase()})</span>`).join(' · ')}</p>` : ''); };
    $$('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m; const i = mkSel.indexOf(k); if (i >= 0) mkSel.splice(i, 1); else mkSel.push(k); b.classList.toggle('on', i < 0); res(); });
    res();
  }
  function telaProjeto(id) {
    const m = POR_ID[id]; if (!m) return telaMaker(); marcaUlt(id);
    const corpo = (imp) => `<div class="pj${imp ? ' pj-imp' : ''}"><div class="pj-top"><img class="pj-img" src="/assets/ferias/maker/${m.id}.jpg" alt="Exemplo do resultado: ${esc(m.t)}"><div class="pj-meta">
        <div class="meta"><span><i>Idade</i>${idadeTxt(m.idade)}</span><span><i>Tempo</i>${tempoTxt(m.tempo)}</span><span><i>Dificuldade</i>${['', 'Fácil', 'Médio', 'Desafiador'][m.dif]}</span></div>
        ${m.adulto ? '<p class="adulto">👤 Precisa de um adulto junto em algumas etapas.</p>' : '<p class="adulto ok">A criança consegue fazer com pouca ajuda.</p>'}
        <h3>Materiais</h3><ul>${m.materiais.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Não tem algum?</h3><ul>${m.alternativas.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <h3>Passo a passo</h3><ol class="passos">${m.passos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${m.seguranca.length ? `<div class="seg"><b>Cuidados</b><ul>${m.seguranca.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="desafio"><b>Desafio extra</b><p>${esc(m.desafio)}</p></div><h3>Para conversar depois</h3><ul class="perg">${m.perguntas.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    app().innerHTML = `${topoSecao('maker')}<div class="wrap pag"><div class="dz"><div class="dz-cab"><div><span class="ac-tag" style="--c:#C8742A">Projeto maker</span><h2>${esc(m.t)}</h2><p class="dz-instr">${esc(m.r)}</p></div><div class="dz-cab-bts">${botaoFav(id)}<button class="bt bt-p" id="btImp">Imprimir projeto</button></div></div>${corpo()}</div></div>`;
    $('#btImp').onclick = () => imprimir([{ html: `<h1 class="pg-t">${esc(m.t)}</h1>${corpo(true)}` }], m.id);
  }

  /* ── Brincadeiras ── */
  function telaBrincadeiras() {
    app().innerHTML = `${topoSecao('brincadeiras')}<div class="wrap pag"><div class="grade">${F.brincadeiras.map(b => cartao(Object.assign({ amb: 'brinc' }, b))).join('')}</div></div>`;
  }
  function telaBrincadeira(id) {
    const b = POR_ID[id]; if (!b) return telaBrincadeiras(); marcaUlt(id);
    const corpo = () => `<div class="meta"><span><i>Participantes</i>${esc(b.jogadores)}</span><span><i>Tempo</i>${tempoTxt(b.tempo)}</span><span><i>Idade</i>${idadeTxt(b.idade)}</span></div>
      <h3>Materiais</h3><ul>${b.materiais.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Como brincar</h3><ol class="passos">${b.regras.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <h3>Variações</h3><ul>${b.variacoes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${Object.keys(b.adapta).length ? `<h3>Adaptações por idade</h3><ul>${Object.entries(b.adapta).map(([k, v]) => `<li><b>${IDADE_TXT[k]}${k === 'fam' ? '' : ' anos'}:</b> ${esc(v)}</li>`).join('')}</ul>` : ''}
      <div class="desafio"><b>Para todos participarem</b><p>${esc(b.acess)}</p></div>`;
    app().innerHTML = `${topoSecao('brincadeiras')}<div class="wrap pag"><div class="dz"><div class="dz-cab"><div><span class="ac-tag" style="--c:#2FA36B">Brincadeira</span><h2>${esc(b.t)}</h2><p class="dz-instr">${esc(b.r)}</p></div><div class="dz-cab-bts">${botaoFav(id)}<button class="bt bt-p" id="btImp">Imprimir regras</button></div></div><div class="pj">${corpo()}</div></div></div>`;
    $('#btImp').onclick = () => imprimir([{ html: `<h1 class="pg-t">${esc(b.t)}</h1><div class="pj pj-imp">${corpo()}</div>` }], b.id);
  }

  /* ── Em breve, favoritos, criações ── */
  function telaBreve(k) { const a = AMB.find(x => x.k === k);
    app().innerHTML = `${topoSecao(k, '<em class="selo">Em breve</em>')}<div class="wrap pag"><div class="breve-c"><p>${esc(EM_BREVE[k])}</p><p class="peq">Esta parte ainda está sendo preparada. Enquanto isso, que tal uma destas?</p></div><div class="grade">${LISTA.filter(x => x.amb !== 'artes').sort(() => Math.random() - .5).slice(0, 4).map(cartao).join('')}</div></div>`; }
  function telaFavoritos() { const f = ler(FAV, []).map(id => POR_ID[id]).filter(Boolean);
    app().innerHTML = `<div class="wrap pag"><a class="voltar" href="#/">← Central de Férias</a><h1 class="h1">Meus favoritos</h1>${f.length ? `<div class="grade">${f.map(cartao).join('')}</div>` : '<p class="vazio">Ainda não tem nada aqui. Toque em "Salvar nos favoritos" numa atividade que vocês gostaram.</p>'}<p class="peq">Os favoritos ficam guardados só neste aparelho e neste navegador.</p></div>`; }
  function telaCriacoes() { const c = ler(CRI, []);
    app().innerHTML = `<div class="wrap pag"><a class="voltar" href="#/">← Central de Férias</a><h1 class="h1">Minhas criações</h1>${c.length ? `<div class="grade grade-col">${c.map(x => `<div class="col-c cri"><img src="${x.img}" alt="${esc(x.t)}"><span><b>${esc(x.t)}</b><i>${new Date(x.em).toLocaleDateString('pt-BR')}</i></span><div class="cri-bts"><a class="bt" download="${esc(x.t)}.jpg" href="${x.img}">Baixar</a><button class="bt" data-apaga="${x.id}">Apagar</button></div></div>`).join('')}</div>` : '<p class="vazio">Os desenhos pintados na tela aparecem aqui depois de tocar em "Salvar meu desenho".</p>'}
      <div class="resp-in priv"><h2>Privacidade</h2><p>Tudo aqui fica só neste aparelho. Nada é enviado para a Doceria.</p><button class="bt" id="apagaTudo">Apagar todos os dados da Central de Férias neste aparelho</button></div></div>`;
    $$('[data-apaga]').forEach(b => b.onclick = () => F.confirmar('Apagar este desenho?', 'Apagar', () => { gravar(CRI, ler(CRI, []).filter(x => String(x.id) !== b.dataset.apaga)); telaCriacoes(); }));
    $('#apagaTudo').onclick = () => F.confirmar('Apagar favoritos, desenhos salvos, diário, histórias, livrinho e histórico deste aparelho?', 'Apagar tudo', () => { try { Object.keys(localStorage).filter(k => k.startsWith('dp_ferias_')).forEach(k => localStorage.removeItem(k)); } catch (e) {} aviso('Tudo apagado.'); telaCriacoes(); }); }

  /* ───────── ESTOU COM TÉDIO! ───────── */
  const tedioR = { idade: '', tempo: '', comp: '', corpo: '', imp: '' };
  function abrirTedio() {
    const m = $('#modal'); const P = [
      ['idade', 'Quantos anos você tem?', [['3-5', '3 a 5'], ['6-7', '6 ou 7'], ['8-9', '8 ou 9'], ['10-12', '10 a 12']]],
      ['tempo', 'Quanto tempo temos?', [['10', 'Pouquinho'], ['30', 'Meia hora'], ['60', 'Uma hora'], ['90', 'A tarde toda']]],
      ['comp', 'Você está…', [['so', 'Sozinho'], ['acomp', 'Com alguém']]],
      ['corpo', 'Quer brincar…', [['sentado', 'Sentado'], ['mexer', 'Se mexendo']]],
      ['imp', 'Tem impressora?', [['sim', 'Tenho'], ['nao', 'Não tenho']]],
    ];
    m.innerHTML = `<div class="md-c md-tedio" role="dialog" aria-modal="true" aria-label="Estou com tédio"><button class="md-x" data-x aria-label="Fechar">×</button>
      <div id="tdPerg"><h2>Vamos achar algo legal!</h2><p class="peq">Responda o que quiser. Ou sorteie direto.</p>${P.map(([k, n, ops]) => `<div class="fg"><span class="fg-n">${n}</span><div class="chips">${ops.map(([v, t]) => `<button class="chip${tedioR[k] === v ? ' on' : ''}" data-tk="${k}" data-tv="${v}">${t}</button>`).join('')}</div></div>`).join('')}
      <button class="bt-tedio bt-sortear" id="tdSort">Sortear atividade</button></div><div id="tdRes" hidden></div></div>`;
    m.hidden = false; $('[data-x]', m).onclick = () => m.hidden = true;
    $$('[data-tk]', m).forEach(b => b.onclick = () => { const k = b.dataset.tk; tedioR[k] = tedioR[k] === b.dataset.tv ? '' : b.dataset.tv; $$(`[data-tk="${k}"]`, m).forEach(x => x.classList.toggle('on', tedioR[k] === x.dataset.tv)); });
    $('#tdSort').onclick = sortear;
  }
  function candidatos() {
    const r = tedioR; return LISTA.filter(a => {
      if (r.idade && !a.idade.includes(r.idade)) return false;
      if (r.tempo && a.tempo > +r.tempo) return false;
      if (r.comp === 'so' && !a.part.includes('so')) return false;
      if (r.comp === 'acomp' && !a.part.some(p => p !== 'so')) return false;
      if (r.corpo === 'mexer' && !a.tipo.includes('mov')) return false;
      if (r.corpo === 'sentado' && a.tipo.includes('mov')) return false;
      if (r.imp === 'nao' && a.mat.includes('imp') && !a.mat.includes('tela')) return false;
      return true; });
  }
  function sortear() {
    let c = candidatos(); let relax = false; if (!c.length) { c = LISTA.filter(a => !tedioR.idade || a.idade.includes(tedioR.idade)); relax = true; }
    const rec = ler(REC, []); let pool = c.filter(a => !rec.includes(a.id)); if (!pool.length) pool = c;
    // equilibra: sorteia primeiro o ambiente (para os 30 desenhos não dominarem), depois a atividade
    const ambs = [...new Set(pool.map(a => a.amb))]; const amb = ambs[Math.floor(Math.random() * ambs.length)]; const ps = pool.filter(a => a.amb === amb); const a = ps[Math.floor(Math.random() * ps.length)];
    rec.unshift(a.id); gravar(REC, rec.slice(0, 15));
    $('#tdPerg').hidden = true; const res = $('#tdRes'); res.hidden = false;
    const mostra = () => {
      const im = imgDe(a); const passos = a.comeco ? a.comeco : a.amb === 'brinc' ? a.regras.slice(0, 3) : a.amb === 'maker' ? a.passos.slice(0, 3) : a.amb === 'racioc' ? [a.r, 'Toque em "Começar!" para jogar na tela ou imprimir a folha.'] : ['Escolha suas cores preferidas.', 'Imprima ou pinte direto na tela.'];
      const mats = a.materiais ? a.materiais.slice(0, 4) : a.amb === 'racioc' ? ['Tela ou folha impressa', 'Lápis'] : ['Lápis de cor, giz de cera ou canetinha'];
      res.innerHTML = `<div class="td-card${reduzMov() ? '' : ' entra'}" style="--c:${COR_AMB[a.amb]}"><div class="td-img${a.amb === 'artes' ? ' col' : ''}">${im ? `<img src="${im}" alt="">` : `<div class="ac-ico">${a.ico ? F.ic(a.ico, 'ac-om') : a.amb === 'racioc' ? icoDesafio(a.gen) : icoBrinc(a)}</div>`}</div>
        <div class="td-tx">${relax ? '<p class="peq">Não achei nada com todas as respostas, então sorteei algo parecido:</p>' : ''}<span class="ac-tag">${NOME_AMB[a.amb]}</span><h2>${esc(a.t)}</h2><p>${esc(a.r)}</p>
        <div class="meta"><span><i>Tempo</i>${tempoTxt(a.tempo)}</span><span><i>Idade</i>${idadeTxt(a.idade)}</span></div>
        <b class="td-sub">Você vai precisar de</b><ul>${mats.map(x => `<li>${esc(x)}</li>`).join('')}</ul><b class="td-sub">Como começa</b><ol>${passos.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div>
        <div class="md-bts td-bts"><button class="bt" id="tdOutra">Sortear outra</button>${botaoFav(a.id)}<a class="bt bt-p" href="${link(a)}" id="tdIr">Começar!</a></div><button class="limpa" id="tdVolta">Mudar as respostas</button>`;
      $('#tdOutra').onclick = sortear; $('#tdIr').onclick = () => $('#modal').hidden = true; $('#tdVolta').onclick = () => { res.hidden = true; $('#tdPerg').hidden = false; };
    };
    if (reduzMov()) return mostra();
    // animação curta: cartas embaralhando (~0,9 s)
    const amostra = LISTA.slice().sort(() => Math.random() - .5).slice(0, 6);
    res.innerHTML = `<div class="td-giro" aria-live="polite"><span>Sorteando…</span><div class="td-cartas">${amostra.map((x, i) => `<div class="td-ct" style="--i:${i};--c:${COR_AMB[x.amb]}">${esc(x.t)}</div>`).join('')}</div></div>`;
    setTimeout(mostra, 900);
  }

  /* ───────── roteador ───────── */
  function rota() {
    if (app()._tecla) { document.removeEventListener('keydown', app()._tecla); app()._tecla = null; }
    const [, sec, id] = (location.hash || '#/').split('/');
    $('#modal').hidden = true;
    if (F.telas && F.telas[sec]) { F.telas[sec](id); window.scrollTo(0, 0); document.title = AMB.find(a => a.k === sec).n + ' · Central de Férias | Doceria Pedagógica'; return; }
    const T = { '': telaInicio, busca: telaBusca, artes: () => id ? telaDesenho(id) : telaArtes(), raciocinio: () => id ? telaDesafio(id) : telaRaciocinio(), maker: () => id ? telaProjeto(id) : telaMaker(), brincadeiras: () => id ? telaBrincadeira(id) : telaBrincadeiras(), favoritos: telaFavoritos, criacoes: telaCriacoes };
    if (EM_BREVE[sec]) telaBreve(sec); else (T[sec || ''] || telaInicio)();
    if (!id || !sec) window.scrollTo(0, 0); else window.scrollTo(0, 0);
    document.title = (sec && AMB.find(a => a.k === sec) ? AMB.find(a => a.k === sec).n + ' · ' : '') + 'Central de Férias | Doceria Pedagógica';
  }
  window.addEventListener('hashchange', rota);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) $('#modal').hidden = true; });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.target.hidden = true; });

  const HERO_SVG = `<svg viewBox="0 0 420 340"><circle cx="318" cy="78" r="46" fill="#FFD25A"/><g stroke="#FFD25A" stroke-width="6" stroke-linecap="round"><path d="M318 14v-6M318 148v6M254 78h-6M382 78h6M273 33l-4-4M363 123l4 4M363 33l4-4M273 123l-4 4"/></g>
    <path d="M0 250c60-26 120-26 180 0s120 26 180 0 60-14 60-14v104H0z" fill="#7CC6F2"/><path d="M0 276c60-20 120-20 180 0s120 20 180 0 60-10 60-10v74H0z" fill="#3E9BD6"/><path d="M0 300c70-14 140-14 210 0s140 14 210 0v40H0z" fill="#F7DDB0"/>
    <g transform="translate(96 40) rotate(-12)"><path d="M0 0l44 50-44 50-44-50z" fill="#F0643C" stroke="#4a1a10" stroke-width="3"/><path d="M0 0v100M-44 50h88" stroke="#4a1a10" stroke-width="2"/><path d="M0 100c-14 30 18 44 0 74s10 40 4 60" fill="none" stroke="#4a1a10" stroke-width="2.4" stroke-dasharray="4 5"/><path d="M-8 128l-12 6 12 4zM6 158l12 4-12 6z" fill="#3E7BFA"/></g>
    <g transform="translate(238 210)"><path d="M0 50L40 0l40 50z" fill="#fff" stroke="#22304a" stroke-width="3"/><path d="M40 0v50" stroke="#22304a" stroke-width="3"/><path d="M-14 52h108l-14 22H0z" fill="#C8742A" stroke="#22304a" stroke-width="3"/></g>
    <g transform="translate(330 228)"><rect x="0" y="0" width="54" height="40" rx="6" fill="#2FA36B" stroke="#1d3a2a" stroke-width="3"/><path d="M8 10h38M8 20h26" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg>`;

  F.ui = { app, $, $$, esc, ler, gravar, aviso, topoSecao, imprimir, botaoFav, marcaUlt, reduzMov, idadeTxt, tempoTxt, cartao, ART };
  rota();
})();
