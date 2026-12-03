// Gera app/api/eja-chat/banco-eja.ts a partir de fontes-centrais/eja-chat/banco-eja.js,
// só com as imagens que já existem em public/assets/eja-chat/ (as aprovadas na curadoria).
// Uso (na raiz do projeto): node fontes-centrais/ferramentas/banco-eja-ts.js
const fs=require('fs');const path=require('path');
const RAIZ=path.join(__dirname,'..','..');
const LISTA=require(path.join(__dirname,'..','eja-chat','banco-eja.js'));
const ok=LISTA.filter(([id])=>fs.existsSync(path.join(RAIZ,'public','assets','eja-chat',id+'.jpg')));
const faltam=LISTA.filter(x=>!ok.includes(x)).map(x=>x[0]);
const linhas=ok.map(([id,descricao,categoria])=>`  { id: ${JSON.stringify(id)}, url: ${JSON.stringify('/assets/eja-chat/'+id+'.jpg')}, descricao: ${JSON.stringify(descricao)}, categoria: ${JSON.stringify(categoria)} },`);
fs.writeFileSync(path.join(RAIZ,'app','api','eja-chat','banco-eja.ts'),
`// GERADO por fontes-centrais/ferramentas/banco-eja-ts.js a partir de fontes-centrais/eja-chat/banco-eja.js — não edite à mão.
// Banco de imagens do Ajudante IA da EJA: fotos realistas (objetos do cotidiano e adultos em ação), em public/assets/eja-chat/.
// A "descricao" é o que a IA lê para escolher a imagem.
export type ImagemBanco = { id: string; url: string; descricao: string; categoria: string };

export const BANCO_EJA: ImagemBanco[] = [
${linhas.join('\n')}
];

export function catalogoParaIA(): string {
  if (!BANCO_EJA.length) return '(banco vazio — use só emojis)';
  return BANCO_EJA.map((i) => \`\${i.id} | \${i.descricao} [\${i.categoria}]\`).join('\\n');
}
`);
console.log('banco-eja.ts:',ok.length,'imagens',faltam.length?'| sem arquivo ainda: '+faltam.join(' '):'');
