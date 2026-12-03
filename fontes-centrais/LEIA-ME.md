# Fontes das centrais (História, Geografia, Ciências, Português, Ensino Religioso)

As páginas `public/atividades-*.html` dessas centrais são **montadas** por estes arquivos.
Para mudar uma central, edite a parte dela e rode o montador — ele reescreve a página em `public/`.

- `historia-body.html` — Central de História **e** o código comum de todas (topo, rodapé, caça-palavras, impressão, kits, caixa alta).
- `geo-parts.js`, `cien-parts.js`, `port-parts.js`, `er-parts.js` — o que é próprio de cada central (banco de dados, geradores, kits).
- `build-*.js` — montadores. Uso (na pasta do projeto):

```
node fontes-centrais/build-historia.js public fontes-centrais
node fontes-centrais/build-geografia.js public fontes-centrais
node fontes-centrais/build-ciencias.js public fontes-centrais
node fontes-centrais/build-portugues.js public fontes-centrais
node fontes-centrais/build-religioso.js public fontes-centrais
node fontes-centrais/build-aee.js public fontes-centrais
```

Central de AEE: `aee/aee-parts.js` (visual), `aee/aee-ger.js` (recursos da Fase 1), `aee/aee-pos.js` (painel de imagens), `aee/aee-adapt.js` (Fase 2: adaptador de atividades com IA; divide as páginas medindo o que cabe), `aee/aee-social.js` (Fase 3: histórias sociais, 8 prontas + IA), `aee/aee-jogos.js` (Fase 3b: jogos de baixo estímulo na tela), `aee/aee-banco.js` + `aee/banco.js` (banco de imagens 3D: temas, rótulos e busca), `aee/pictos.js` e `aee/fotos.js` (desenhos 3D em `public/assets/aee-3d/`; a rotina tem Educação Infantil 0 a 4 anos, com combinados e desfralde, e EMEIF/EMEF).

Mudou o `historia-body.html`? Rode **todos** os montadores, porque o código comum vai para todas.

`ferramentas/`: servidor de prévia (`serve.js`), pins do Pinterest (`pins.js`, precisa de `sharp`), folha de contato de imagens (`sheet.js`) gerador de fotos de paisagem (`gen-paisagem.js`) e geradores dos desenhos 3D da AEE (`gen-aee-3d.js` para objetos, `gen-cenas-3d.js` para cenas com a turma fixa a partir de `personagens-aee/`, `gen-roupa-3d.js` para abaixar/levantar a roupa), ambos usam a FAL_KEY do `.env.local`.

## Ajudante IA da EJA (chat do aluno) — dez/2026
- Tela do aluno: `app/eja/chat/` (Next). Rota da IA: `app/api/eja-chat/route.ts` (Sonnet 5.5, saída estruturada, `EJA_CHAT_MODEL` troca o modelo). Códigos de turma: `app/api/eja-chat/codigo/route.ts` + `lib/ejaChat.ts` (tabela `eja_chat_codigos`, ver `supabase-migration-eja-chat.sql`; só planos Pro/Escola e criadoras; vale 3 h; 1500 mensagens). Página da professora: `public/ajudante-ia.html`.
- Banco de imagens: lista em `fontes-centrais/eja-chat/banco-eja.js` → fotos em `public/assets/eja-chat/` (gerador `ferramentas/gen-eja-chat.js`) → `node fontes-centrais/ferramentas/banco-eja-ts.js` regera `app/api/eja-chat/banco-eja.ts`.
