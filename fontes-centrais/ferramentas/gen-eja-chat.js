// Gera as fotos do banco do Ajudante IA da EJA (fontes-centrais/eja-chat/banco-eja.js).
// Objetos: fal-ai/flux/schnell (barato). Ações com pessoas: fal-ai/flux-pro/v1.1 (melhor para gente).
// Uso: node gen-eja-chat.js <.env.local> <pasta-de-saída> <candidatos> [ids...]   (precisa do sharp)
// Saída: <id>-0.jpg, <id>-1.jpg… 512×512. Curar na folha de contato e copiar a escolhida para public/assets/eja-chat/<id>.jpg.
const fs=require('fs');const path=require('path');const sharp=require('sharp');
const[ENV,OUT,NC,...only]=process.argv.slice(2);const N=+NC||2;
const KEY=(fs.readFileSync(ENV,'utf8').match(/^FAL_KEY=(.+)$/m)||[])[1].trim().replace(/^["']|["']$/g,'');
const LISTA=require(path.join(__dirname,'..','eja-chat','banco-eja.js'));
async function uma([id,,cat,prompt]){const ep=cat==='acao'?'fal-ai/flux-pro/v1.1':'fal-ai/flux/schnell';
  for(let t=0;t<3;t++){try{
    const r=await fetch('https://fal.run/'+ep,{method:'POST',headers:{Authorization:'Key '+KEY,'Content-Type':'application/json'},body:JSON.stringify({prompt,image_size:'square_hd',num_images:N})});
    if(!r.ok)throw new Error('http '+r.status);const j=await r.json();let i=0;
    for(const im of j.images){const b=Buffer.from(await (await fetch(im.url)).arrayBuffer());await sharp(b).resize(512,512,{fit:'cover'}).jpeg({quality:82,mozjpeg:true}).toFile(path.join(OUT,id+'-'+(i++)+'.jpg'))}
    return id}catch(e){if(t===2)return id+' (FALHOU: '+e.message+')'}}}
(async()=>{fs.mkdirSync(OUT,{recursive:true});const fila=LISTA.filter(x=>!only.length||only.includes(x[0]));const res=[];
  for(let i=0;i<fila.length;i+=5)res.push(...await Promise.all(fila.slice(i,i+5).map(uma)));
  console.log(res.filter(x=>x.includes('FALHOU')).join('\n')||'todas geradas: '+res.length)})();
