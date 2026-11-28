// Gera os desenhos 3D semirrealistas da Central de AEE (Flux schnell + sharp). Lê a FAL_KEY do .env.local sem imprimi-la.
// Substitui o antigo gen-fotos-aee.js (fotos realistas). Uso: node gen-aee-3d.js <.env.local> <pasta-de-saída> <candidatos por figura> [arquivos específicos...]
// Saída: <arquivo>-a.jpg, <arquivo>-b.jpg… (400×400). Curadoria: folha de contato (sheet.js) e copiar a escolhida
// para public/assets/aee-3d/<arquivo>.jpg. Precisa do sharp instalado (NODE_PATH ou node_modules ao lado).
const fs=require('fs');const path=require('path');const sharp=require('sharp');
const[ENV,OUT,NC,...only]=process.argv.slice(2);const N=+NC||2;
const KEY=(fs.readFileSync(ENV,'utf8').match(/^FAL_KEY=(.+)$/m)||[])[1].trim().replace(/^["']|["']$/g,'');
// pula as cenas com personagem fixo (gen-cenas-3d.js) e as composições (prompt entre parênteses)
const CENAS=new Set(require(path.join(__dirname,'..','aee','cenas-3d.js')).map(x=>x[0]));
const LISTA=require(path.join(__dirname,'..','aee','fotos.js')).filter(x=>!CENAS.has(x[0])&&!x[2].startsWith('('));
async function uma(arq,prompt,suf){
  for(let t=0;t<3;t++){try{
    const r=await fetch('https://fal.run/fal-ai/flux/schnell',{method:'POST',headers:{Authorization:'Key '+KEY,'Content-Type':'application/json'},body:JSON.stringify({prompt,image_size:'square_hd',num_images:1,seed:Math.random()*1e6|0})});
    if(!r.ok)throw new Error('http '+r.status);const j=await r.json();const b=Buffer.from(await (await fetch(j.images[0].url)).arrayBuffer());
    await sharp(b).resize(400,400).jpeg({quality:84,mozjpeg:true}).toFile(path.join(OUT,arq+'-'+suf+'.jpg'));return arq}catch(e){if(t===2)return arq+' (FALHOU: '+e.message+')'}}}
(async()=>{fs.mkdirSync(OUT,{recursive:true});
  const fila=LISTA.filter(x=>!only.length||only.includes(x[0])).flatMap(([a,,p])=>Array.from({length:N},(_,i)=>[a,p,'abcdef'[i]]));const res=[];
  for(let i=0;i<fila.length;i+=6)res.push(...await Promise.all(fila.slice(i,i+6).map(x=>uma(...x))));
  console.log(res.filter(x=>x.includes('FALHOU')).join('\n')||'todas geradas: '+res.length)})();
