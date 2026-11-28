// ═══ CENTRAL DE AEE — FASE 3b: JOGOS DE BAIXO ESTÍMULO (na tela, grátis) ═══
// Princípios: cores calmas, uma tarefa por vez, alvos grandes, SEM cronômetro, SEM placar, SEM som de erro.
// Erro sem castigo ("aprendizagem sem erro"): a opção errada só fica clarinha; depois de 2 tentativas,
// a certa ganha um contorno de dica. Acerto: contorno verde suave (e um sininho baixo, só se a professora ligar).
// Nada avança sozinho: o aluno (ou a professora) toca em "Próxima". Voz (fala a palavra) é opcional.
// Entra depois de aee-social.js. Usa PIC, FOTOS, MINHAS, SEQS e emb (do código da central).
const JG_TEMAS={
 animais:['🐶 Animais',['cachorro','gato','vaca','porco','sapo','leao','elefante','peixe']],
 coisas:['🍎 Frutas e coisas',['maca','banana','uva','morango','carro','busao','sol','flor']],
 sentimentos:['😀 Sentimentos',['feliz','triste','bravo','medo','cansado']],
 escola:['✏️ Escola',['livro','lapis','bola','mochila','computador','onibus']]};
const JG_SEQS=['maos','dentes','guardar','chegada','material'];// "ir ao banheiro" fica só na versão impressa
const JG_JOGOS={
 igual:['🧩','Encontre o igual','Toque na figura igual à de cima.'],
 nome:['🔤','Qual é o nome?','Veja a figura e toque na palavra.'],
 onde:['👂','Onde está?','Ouça ou leia a palavra e toque na figura.'],
 passos:['🧼','Passo a passo','Toque nos passos na ordem certa.']};
const J={tela:'menu',jogo:'igual',tema:'animais',seq:'maos',nop:3,img:'foto',som:false,voz:true,rodadas:6,caixa:false,r:0,q:null,feitos:[]};
const jgImg=k=>MINHAS[k]?MINHAS[k]:(J.img==='foto'&&FOTOS[k])?`/assets/aee-3d/${FOTOS[k]}.jpg`:`/assets/pictos/${PIC[k][1]}.svg`;
const jgFoto=k=>!!(MINHAS[k]||(J.img==='foto'&&FOTOS[k]));
const jgNome=k=>{const n=PIC[k][0];return J.caixa?n.toUpperCase():n};
// voz: lê com calma, em português do Brasil (se o aparelho tiver a voz)
function jgFala(t){if(!J.voz||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=0.85;
  const v=speechSynthesis.getVoices().find(v=>/pt[-_]BR/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
// sininho baixo e curto (só no acerto, só se ligado)
let jgAc=null;function jgSino(){if(!J.som)return;try{jgAc=jgAc||new (window.AudioContext||window.webkitAudioContext)();const t=jgAc.currentTime;
  [523.25,659.25].forEach((f,i)=>{const o=jgAc.createOscillator(),g=jgAc.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.06,t+i*.12+.03);g.gain.exponentialRampToValueAtTime(.0001,t+i*.12+.6);o.connect(g);g.connect(jgAc.destination);o.start(t+i*.12);o.stop(t+i*.12+.65)})}catch(e){}}

// ── rodadas ──
function jgNova(){const pool=JG_TEMAS[J.tema][1];
  if(J.jogo==='passos'){const ks=SEQS[J.seq][1];J.q={passos:ks,cartas:emb(ks),feitos:0,erros:0,errados:[]};return}
  let livres=pool.filter(k=>!J.feitos.includes(k));if(!livres.length){J.feitos=[];livres=pool}
  const alvo=livres[Math.random()*livres.length|0];J.feitos.push(alvo);
  const outros=emb(pool.filter(k=>k!==alvo)).slice(0,Math.min(J.nop,pool.length)-1);
  J.q={alvo,ops:emb([alvo,...outros]),erros:0,errados:[],certo:false};
  if(J.jogo==='onde')setTimeout(()=>jgFala(PIC[alvo][0]),350)}
function jgComecar(){J.tela='jogo';J.r=0;J.feitos=[];jgNova();jgRender()}
function jgToque(k){const q=J.q;if(!q||q.certo||q.errados.includes(k))return;
  if(J.jogo==='passos'){if(k===q.passos[q.feitos]){q.feitos++;q.erros=0;q.errados=[];jgFala(PIC[k][0]);if(q.feitos===q.passos.length){q.certo=true;jgSino()}}else{q.erros++;q.errados=[k]}jgRender();return}
  if(k===q.alvo){q.certo=true;jgSino();jgFala(PIC[k][0])}else{q.erros++;q.errados.push(k)}jgRender()}
function jgProxima(){J.r++;if(J.jogo==='passos'||J.r>=J.rodadas){J.tela='fim';jgRender();return}jgNova();jgRender()}

// ── desenho ──
const jgBtn=(campo,k,n)=>`<button class="${J[campo]===k?'sel':''}" onclick="J.${campo}=${typeof k==='string'?`'${k}'`:k};jgRender()">${n}</button>`;
const jgCarta=(k,modo,extra)=>`<button class="jg-c ${modo}${extra||''}" onclick="jgToque('${k}')" aria-label="${PIC[k][0]}">${modo==='pal'?`<span>${jgNome(k)}</span>`:`<img src="${jgImg(k)}" alt="" class="${jgFoto(k)?'foto':''}">`}</button>`;
function jgMenu(){const ps=J.jogo==='passos';
  return `<div class="jg-menu"><div class="jg-jogos">${Object.entries(JG_JOGOS).map(([k,[i,n,d]])=>`<button class="jg-j ${J.jogo===k?'sel':''}" onclick="J.jogo='${k}';jgRender()"><span class="jg-ji">${i}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  <div class="jg-cfg">
   ${ps?`<div class="field"><label>Sequência</label><div class="seg">${JG_SEQS.map(k=>jgBtn('seq',k,SEQS[k][0])).join('')}</div></div>`
       :`<div class="field"><label>Tema</label><div class="seg">${Object.entries(JG_TEMAS).map(([k,v])=>jgBtn('tema',k,v[0])).join('')}</div></div>
         <div class="field"><label>Opções na tela</label><div class="seg">${jgBtn('nop',2,'2')}${jgBtn('nop',3,'3')}${jgBtn('nop',4,'4')}</div></div>
         <div class="field"><label>Rodadas</label><div class="seg">${jgBtn('rodadas',4,'4')}${jgBtn('rodadas',6,'6')}${jgBtn('rodadas',10,'10')}</div></div>`}
   <div class="field"><label>Imagens</label><div class="seg">${jgBtn('img','foto','🧸 Desenho 3D')}${jgBtn('img','picto','🔣 Pictograma')}</div></div>
   <div class="field"><label>Voz</label><div class="seg">${jgBtn('voz',true,'🔈 Fala a palavra')}${jgBtn('voz',false,'Sem voz')}</div></div>
   <div class="field"><label>Som de acerto</label><div class="seg">${jgBtn('som',false,'Desligado')}${jgBtn('som',true,'🔔 Sininho baixo')}</div></div>
   ${J.jogo==='nome'||J.jogo==='onde'?`<div class="field"><label>Letra</label><div class="seg">${jgBtn('caixa',false,'Aa Normal')}${jgBtn('caixa',true,'AA Caixa alta')}</div></div>`:''}
   <button class="btn3d btn-print jg-go" onclick="jgComecar()">▶ Começar</button>
   <div class="nota-p">Grátis, não usa crédito. Funciona no computador, no tablet e no celular. Use "Tela cheia" para tirar as distrações.</div>
  </div></div>`}
function jgJogo(){const q=J.q;const[ic,nome]=JG_JOGOS[J.jogo];const total=J.jogo==='passos'?1:J.rodadas;
  const dica=k=>q.erros>=2&&!q.certo&&(J.jogo==='passos'?k===q.passos[q.feitos]:k===q.alvo)?' dica':'';
  let topo='',ops='';
  if(J.jogo==='passos'){
    topo=`<div class="jg-txt">${SEQS[J.seq][0]}: toque nos passos na ordem.</div><div class="jg-slots">${q.passos.map((k,i)=>`<div class="jg-slot ${i<q.feitos?'ok':''}">${i<q.feitos?`<img src="${jgImg(k)}" alt="${PIC[k][0]}" class="${jgFoto(k)?'foto':''}">`:`<b>${i+1}</b>`}</div>`).join('')}</div>`;
    ops=q.cartas.filter(k=>q.passos.indexOf(k)>=q.feitos).map(k=>jgCarta(k,'fig',(q.errados.includes(k)?' apagada':'')+dica(k))).join('');
  }else{
    const certa=k=>q.certo&&k===q.alvo?' certa':'';const ap=k=>q.errados.includes(k)||(q.certo&&k!==q.alvo)?' apagada':'';
    if(J.jogo==='igual')topo=`<div class="jg-alvo"><img src="${jgImg(q.alvo)}" alt="" class="${jgFoto(q.alvo)?'foto':''}"></div>`;
    if(J.jogo==='nome')topo=`<div class="jg-alvo"><img src="${jgImg(q.alvo)}" alt="" class="${jgFoto(q.alvo)?'foto':''}"></div>`;
    if(J.jogo==='onde')topo=`<div class="jg-pal"><span>${jgNome(q.alvo)}</span>${J.voz?`<button class="jg-fala" onclick="jgFala(PIC['${q.alvo}'][0])" aria-label="Ouvir de novo">🔈</button>`:''}</div>`;
    ops=q.ops.map(k=>jgCarta(k,J.jogo==='nome'?'pal':'fig',certa(k)+ap(k)+dica(k))).join('');
  }
  return `<div class="jg-barra"><span>${ic} ${nome}</span><span class="jg-pontos">${J.jogo==='passos'?'':Array.from({length:total},(_,i)=>`<i class="${i<J.r||(i===J.r&&q.certo)?'on':''}"></i>`).join('')}</span>
    <span><button class="jg-mini" onclick="jgTela()">⛶ Tela cheia</button><button class="jg-mini" onclick="jgSair()">✕ Sair</button></span></div>
   <div class="jg-palco">${topo}<div class="jg-ops n${J.jogo==='passos'?Math.min(q.passos.length-q.feitos,4):q.ops.length}">${ops}</div>
   <div class="jg-pe">${q.certo?`<div class="jg-bem">✓ Muito bem!</div><button class="jg-prox" onclick="jgProxima()">Próxima ➜</button>`:''}</div></div>`}
function jgFim(){return `<div class="jg-palco jg-fimbox"><div class="jg-estrela">🌟</div><h3>Você terminou!</h3><p>Que bom jogar com você.</p>
  <div class="jg-fimb"><button class="jg-prox" onclick="jgComecar()">↻ Jogar de novo</button><button class="jg-mini" onclick="jgSair()">Escolher outro jogo</button></div></div>`}
function jgSair(){J.tela='menu';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});jgRender()}
function jgTela(){const b=document.getElementById('jgBox');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(b.requestFullscreen)b.requestFullscreen().catch(()=>{})}
function jgRender(){const b=document.getElementById('jgBox');if(!b)return;b.classList.toggle('jogando',J.tela!=='menu');b.innerHTML=J.tela==='menu'?jgMenu():J.tela==='fim'?jgFim():jgJogo()}
jgRender();
