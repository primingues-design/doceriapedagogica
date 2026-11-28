// Monta "Abaixar a roupa" e "Levantar a roupa" (Central de AEE, desenho 3D) SEM criança:
// a bermuda 3D (public/assets/aee-3d/shorts.jpg) + uma seta grande para baixo ou para cima.
// Uso: node gen-roupa-3d.js <pasta public/assets/aee-3d>   (precisa do sharp)
const sharp=require('sharp');const path=require('path');const D=process.argv[2];
const seta=cima=>Buffer.from(`<svg width="120" height="300" xmlns="http://www.w3.org/2000/svg"><g transform="${cima?'rotate(180 60 150)':''}">
<rect x="38" y="20" width="44" height="170" rx="20" fill="#6A4FD8"/><path d="M8 170 L112 170 L60 270 Z" fill="#6A4FD8" stroke="#6A4FD8" stroke-width="14" stroke-linejoin="round"/></g></svg>`);
(async()=>{const base=await sharp(path.join(D,'shorts.jpg')).resize(400,400).toBuffer();
  const px=await sharp(base).extract({left:370,top:190,width:20,height:20}).removeAlpha().raw().toBuffer();const c=[0,1,2].map(k=>{let s=0;for(let i=k;i<px.length;i+=3)s+=px[i];return Math.round(s/(px.length/3))});
  const roupa=await sharp(base).extract({left:50,top:40,width:300,height:300}).resize(270,270).toBuffer();
  for(const[nome,cima]of[['abaixar',false],['levantar',true]])
    await sharp({create:{width:400,height:400,channels:3,background:{r:c[0],g:c[1],b:c[2]}}})
      .composite([{input:roupa,left:10,top:65},{input:seta(cima),left:272,top:50}]).jpeg({quality:86,mozjpeg:true}).toFile(path.join(D,nome+'.jpg'));
  console.log('ok')})();
