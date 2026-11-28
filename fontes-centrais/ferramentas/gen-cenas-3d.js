// Gera as cenas 3D com personagens fixos (aee/cenas-3d.js) usando FLUX Kontext no fal.ai.
// 1 referência → fal-ai/flux-pro/kontext · 2 referências → fal-ai/flux-pro/kontext/max/multi.
// Uso: node gen-cenas-3d.js <.env.local> <pasta-de-saída> <candidatos> [arquivos específicos...]
// Saída: <arquivo>-0.jpg, -1.jpg… (400×400). Curar na folha de contato e copiar a escolhida para public/assets/aee-3d/<arquivo>.jpg.
// Precisa do sharp (NODE_PATH ou node_modules ao lado). Lê a FAL_KEY do .env.local sem imprimi-la.
const fs=require('fs');const path=require('path');const sharp=require('sharp');
const[ENV,OUT,NC,...only]=process.argv.slice(2);const N=+NC||2;
const KEY=(fs.readFileSync(ENV,'utf8').match(/^FAL_KEY=(.+)$/m)||[])[1].trim().replace(/^["']|["']$/g,'');
const REF=n=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(__dirname,'personagens-aee',n+'.jpg')).toString('base64');
const LISTA=require(path.join(__dirname,'..','aee','cenas-3d.js'));
async function uma([arq,refs,prompt]){
  const multi=refs.length>1;const ep=multi?'fal-ai/flux-pro/kontext/max/multi':process.env.MAX?'fal-ai/flux-pro/kontext/max':'fal-ai/flux-pro/kontext';// MAX=1: modelo mais forte nas expressões
  const body=multi?{prompt,image_urls:refs.map(REF),num_images:N}:{prompt,image_url:REF(refs[0]),num_images:N};
  for(let t=0;t<3;t++){try{
    const r=await fetch('https://fal.run/'+ep,{method:'POST',headers:{Authorization:'Key '+KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok)throw new Error('http '+r.status);const j=await r.json();let i=0;
    for(const im of j.images){const b=Buffer.from(await (await fetch(im.url)).arrayBuffer());await sharp(b).resize(400,400,{fit:'cover'}).jpeg({quality:84,mozjpeg:true}).toFile(path.join(OUT,arq+'-'+(i++)+'.jpg'))}
    return arq}catch(e){if(t===2)return arq+' (FALHOU: '+e.message+')'}}}
(async()=>{fs.mkdirSync(OUT,{recursive:true});const fila=LISTA.filter(x=>!only.length||only.includes(x[0]));const res=[];
  for(let i=0;i<fila.length;i+=5)res.push(...await Promise.all(fila.slice(i,i+5).map(uma)));
  console.log(res.filter(x=>x.includes('FALHOU')).join('\n')||'todas geradas: '+res.length)})();
