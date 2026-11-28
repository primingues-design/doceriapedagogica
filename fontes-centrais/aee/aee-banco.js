// ═══ CENTRAL DE AEE — BANCO DE IMAGENS (desenho 3D, turma fixa) ═══
// A professora busca ou escolhe por tema, marca as figuras e imprime cartões no tamanho que quiser
// (com ou sem nome; 2× para jogo da memória). Várias páginas: a prévia mostra uma, a impressão leva todas (1 crédito).
// BANCO=[[arquivo,rótulo,tema,busca]] e BANCO_TEMAS são injetados pelo build-aee.js (dados em aee/banco.js).
// Entra depois de aee-jogos.js; embrulha gerar() e imprimir() de novo.
const BK={tema:'casa',q:'',sel:[],tam:'m',nome:true,rep:1,pg:0};
const BK_TAM={p:['Pequeno (20 por folha)',20],m:['Médio (12 por folha)',12],g:['Grande (6 por folha)',6],gg:['Bem grande (2 por folha)',2]};
const BK_MAP=Object.fromEntries(BANCO.map(x=>[x[0],x]));
const bkSemAcento=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function bkLista(){const q=bkSemAcento(BK.q.trim());
  return BANCO.filter(x=>q?bkSemAcento(x[1]+' '+x[3]).includes(q):BK.tema==='todos'||x[2]===BK.tema)}
function bkToque(f){const i=BK.sel.indexOf(f);if(i>=0)BK.sel.splice(i,1);else BK.sel.push(f);BK.pg=0;render()}
function bkTodas(){for(const x of bkLista())if(!BK.sel.includes(x[0]))BK.sel.push(x[0]);BK.pg=0;render()}
function bkBusca(v){BK.q=v;const g=document.getElementById('bkGrade');if(g)g.innerHTML=bkGrade()}
const bkGrade=()=>{const L=bkLista();return L.length?L.map(([f,n])=>{const i=BK.sel.indexOf(f);return `<button class="${i>=0?'sel':''}" onclick="bkToque('${f}')" title="${n}">${i>=0?'<b>'+(i+1)+'</b>':''}<img src="/assets/aee-3d/${f}.jpg" alt="" loading="lazy"><span>${n}</span></button>`}).join(''):'<p class="nota-p">Nenhuma figura com esse nome. Tente outra palavra.</p>'};
function bkPaginas(){const por=BK_TAM[BK.tam][1];const fs=BK.sel.flatMap(f=>Array(BK.rep).fill(f));const pags=[];
  for(let i=0;i<fs.length;i+=por)pags.push(fs.slice(i,i+por));return pags}
// o nome nunca é cortado: mede quantas linhas ele ocupa e, se precisar, diminui a figura (e, no limite, a letra)
const BK_DIM={p:{w:146,h:172,img:118,fs:14},m:{w:200,h:212,img:158,fs:18},g:{w:304,h:282,img:220,fs:24},gg:{w:424,h:420,img:340,fs:34}};
let bkCtx=null;
function bkLinhas(t,fs,w){bkCtx=bkCtx||document.createElement('canvas').getContext('2d');bkCtx.font='800 '+fs+'px '+getComputedStyle(document.getElementById('paper')||document.body).fontFamily;
  let n=1,lin='';for(const p of t.split(' ')){const tt=lin?lin+' '+p:p;if(bkCtx.measureText(tt).width*1.08>w&&lin){n++;lin=p}else lin=tt}return n}
function bkMedida(n){const d=BK_DIM[BK.tam];const t=st.caixa==='MAI'?n.toUpperCase():n;let fs=d.fs;
  for(let k=0;k<6;k++){const alt=bkLinhas(t,fs,d.w)*fs*1.25;const img=Math.floor(Math.min(d.img,d.h-28-alt));if(img>=d.img*0.62)return{img,fs};fs=Math.round(fs*0.9)}
  return{img:Math.round(d.img*0.62),fs}}
const bkCard=f=>{const[,n]=BK_MAP[f];if(!BK.nome)return `<div class="bk-c t-${BK.tam} corte"><img src="/assets/aee-3d/${f}.jpg" alt="${n}"></div>`;
  const m=bkMedida(n);return `<div class="bk-c t-${BK.tam} corte"><img src="/assets/aee-3d/${f}.jpg" alt="${n}" style="width:${m.img}px;height:${m.img}px"><span style="font-size:${m.fs}px">${n}</span></div>`};
const bkFolha=fs=>`<div class="bk-folha t-${BK.tam}${BK.nome?'':' sem-nome'}">${fs.map(bkCard).join('')}</div><div class="cred-p">Ilustrações 3D: Doceria Pedagógica · Recorte na linha tracejada e plastifique</div>`;
GER.banco={i:'🖼️',n:'Banco de imagens',d:'figuras 3D para tudo',c:'#9333EA',qtd:false,
  opts:()=>{const n=bkPaginas().length;
    return `<div class="field"><label>Procurar figura</label><input class="bk-busca" type="search" placeholder="Ex.: mochila, triste, lavar…" value="${escH(BK.q)}" oninput="bkBusca(this.value)"></div>
    <div class="field"><label>Temas</label><div class="seg bk-temas">${[['todos','Todas']].concat(BANCO_TEMAS).map(([k,t])=>`<button class="${BK.tema===k&&!BK.q?'sel':''}" onclick="BK.tema='${k}';BK.q='';render()">${t}</button>`).join('')}</div></div>
    <div class="field"><label>Toque nas figuras que vão para a folha (${BK.sel.length} escolhidas)</label><div class="pick bk-pick" id="bkGrade">${bkGrade()}</div>
      <button class="mini-btn" onclick="bkTodas()">Marcar todas daqui</button> <button class="mini-btn" onclick="BK.sel=[];BK.pg=0;render()">Limpar escolhas</button></div>
    <div class="field"><label>Tamanho do cartão</label><div class="seg">${Object.entries(BK_TAM).map(([k,[t]])=>`<button class="${BK.tam===k?'sel':''}" onclick="BK.tam='${k}';BK.pg=0;render()">${t}</button>`).join('')}</div></div>
    <div class="field"><label>Nome embaixo</label><div class="seg"><button class="${BK.nome?'sel':''}" onclick="BK.nome=true;render()">Com o nome</button><button class="${BK.nome?'':'sel'}" onclick="BK.nome=false;render()">Só a figura</button></div></div>
    <div class="field"><label>Cada figura</label><div class="seg"><button class="${BK.rep===1?'sel':''}" onclick="BK.rep=1;BK.pg=0;render()">1 vez</button><button class="${BK.rep===2?'sel':''}" onclick="BK.rep=2;BK.pg=0;render()">2 vezes (jogo da memória)</button></div></div>
    ${n>1?`<div class="field"><label>Página</label><div class="seg">${Array.from({length:n},(_,i)=>`<button class="${BK.pg===i?'sel':''}" onclick="BK.pg=${i};render()">${i+1}</button>`).join('')}</div><div class="nota-p">Ao imprimir, saem <b>todas as ${n} páginas</b>, por 1 crédito.</div></div>`:''}`},
  gerar(){const p=bkPaginas();if(!p.length)return{vazio:true,folha:'<div class="bk-vazio">🖼️<br>Toque nas figuras do painel para montar a sua folha de cartões.</div>',gab:''};
    if(BK.pg>=p.length)BK.pg=p.length-1;return{folha:bkFolha(p[BK.pg]),gab:''}}};
ORDEM.splice(ORDEM.indexOf('social'),0,'banco');
// no banco, o painel "usar a minha foto" não se aplica e a impressão leva TODAS as páginas
const _gerarBk=gerar;
gerar=function(){_gerarBk();if(st.g==='banco'){const b=document.getElementById('fotosPanel');if(b)b.innerHTML=''}};
const _imprimirBk=imprimir;
imprimir=async function(){
  if(st.g!=='banco')return _imprimirBk();
  const p=bkPaginas();if(!p.length)return;
  if(!atual.pago){if(!(window.dpCobrar&&await window.dpCobrar('aee-banco')))return;atual.pago=true}
  const pa=document.getElementById('printArea');pa.classList.toggle('caixa-alta',st.caixa==='MAI');
  pa.innerHTML=p.map(fs=>`<div class="paper">${bkFolha(fs)}${foot}</div>`).join('');
  await Promise.race([Promise.all([...pa.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r}))),new Promise(r=>setTimeout(r,5000))]);
  window.print()};
