// Banco de imagens do Ajudante IA da EJA (chat do aluno). Fotos realistas, NADA infantil: objetos do cotidiano e ADULTOS em ação.
// [id, descrição que a IA lê (curta e clara), categoria, prompt]. Arquivos: public/assets/eja-chat/<id>.jpg (512×512).
// Gerador: fontes-centrais/ferramentas/gen-eja-chat.js (objetos: flux schnell; ações: flux-pro). Curadoria por folha de contato.
// Depois de mudar esta lista: node fontes-centrais/ferramentas/banco-eja-ts.js  → regera app/api/eja-chat/banco-eja.ts
const OBJ='professional studio product photograph, single subject centered, plain white background, soft natural shadow, photorealistic, sharp focus, no text, no letters, no numbers, no watermark, no logos';
const CENA='realistic documentary photograph, everyday life in Brazil, natural light, simple uncluttered composition, the action is very clear, photorealistic, no text, no letters, no signs with words, no watermark, no logos';
const o=(id,descricao,cat,coisa)=>[id,descricao,cat,coisa+', '+OBJ];
const a=(id,descricao,quem,acao)=>[id,descricao,'acao',quem+' '+acao+', full body or three-quarter view, '+CENA];
module.exports=[
 // frutas
 o('melancia','melancia (fruta)','fruta','a whole watermelon and one slice'),o('banana','banana (fruta)','fruta','a bunch of ripe bananas'),
 o('maca','maçã (fruta)','fruta','one shiny red apple'),o('laranja','laranja (fruta)','fruta','one orange and one half orange'),
 o('uva','uva (fruta)','fruta','a bunch of purple grapes'),o('abacaxi','abacaxi (fruta)','fruta','one whole pineapple'),
 o('mamao','mamão (fruta)','fruta','one papaya and one half papaya with seeds'),o('manga','manga (fruta)','fruta','one ripe mango'),
 o('morango','morango (fruta)','fruta','three red strawberries'),o('limao','limão (fruta)','fruta','two green limes'),
 o('abacate','abacate (fruta)','fruta','one avocado and one half avocado with pit'),o('goiaba','goiaba (fruta)','fruta','two guavas, one cut showing pink inside'),
 // NH
 o('galinha','galinha (NH)','nh','a brown hen standing'),o('ninho','ninho de passarinho com ovos (NH)','nh','a bird nest with three small eggs'),
 o('banheiro','banheiro: vaso sanitário (NH)','nh','a clean white toilet in a simple bathroom'),o('unha','unha da mão (NH)','nh','close up of an adult hand showing clean fingernails'),
 o('cozinha','cozinha (NH)','nh','a simple Brazilian home kitchen with stove and sink, no people'),o('linha','carretel de linha (NH)','nh','a spool of red sewing thread'),
 // LH
 o('olho','olho (LH)','lh','close up of an adult human eye'),o('abelha','abelha (LH)','lh','a honey bee on a flower'),
 o('telha','telha (LH)','lh','a roof covered with red clay tiles'),o('milho','milho (LH)','lh','two ears of corn with husks'),
 o('coelho','coelho (LH)','lh','a white rabbit sitting'),o('folha','folha de árvore (LH)','lh','one green leaf'),
 o('agulha','agulha com linha (LH)','lh','a sewing needle with red thread'),o('palha','chapéu de palha (LH)','lh','a straw hat'),
 // CH
 o('chave','chave (CH)','ch','a single metal house key'),o('chuva','chuva (CH)','ch','heavy rain drops falling on a puddle, close up, visible rain streaks and splashes'),
 o('chinelo','chinelo (CH)','ch','a pair of rubber flip-flops'),o('chocolate','chocolate (CH)','ch','a bar of chocolate, partly unwrapped, plain wrapper'),
 o('chapeu','chapéu (CH)','ch','a dark felt hat'),o('cachorro','cachorro (CH, RR)','ch','a friendly brown dog sitting'),
 o('bolacha','bolacha (CH)','ch','a stack of round biscuits'),o('chaleira','chaleira (CH)','ch','a metal kettle'),
 // R / RR
 o('carro','carro (RR)','r','a small red car, side view'),o('ferro','ferro de passar roupa (RR)','r','a clothes iron'),
 o('barata','barata (R)','r','a cockroach on a white floor'),o('arroz','arroz (RR)','r','a bowl of cooked white rice'),
 o('torre','torre (RR)','r','a medieval stone castle tower with a pointed roof'),o('garrafa','garrafa (RR)','r','a glass bottle of water'),
 o('cadeira','cadeira (R)','r','a simple wooden chair'),o('relogio','relógio de parede (R)','r','a round wall clock'),
 o('rato','rato (R)','r','a grey mouse'),o('rede','rede de dormir (R)','r','a colorful hammock hanging'),
 // encontros consonantais
 o('trem','trem (TR)','encontro','a passenger train on tracks'),o('prato','prato (PR)','encontro','an empty white plate'),
 o('bicicleta','bicicleta (CL)','encontro','a bicycle, side view'),o('flor','flor (FL)','encontro','one red flower'),
 o('prego','prego (PR)','encontro','a steel nail'),o('livro','livro (BR)','encontro','a thick hardcover book with a red cover, slightly open, pages visible'),
 o('blusa','blusa (BL)','encontro','a folded blue blouse'),o('cravo','cravo, a flor (CR)','encontro','a red carnation flower'),
 o('fruta','cesta de frutas (FR)','encontro','a basket full of mixed fruits'),o('globo','globo terrestre (GL)','encontro','a world globe'),
 // S / SS / Ç
 o('passaro','pássaro (SS)','s','a small colorful bird on a branch'),o('osso','osso (SS)','s','a bone'),
 o('mesa','mesa (S com som de Z)','s','a simple wooden table'),o('casa','casa (S com som de Z)','s','a small simple house with a garden'),
 o('coracao','coração (Ç)','s','a red heart shape made of felt'),o('poco','poço (Ç)','s','an old stone water well'),
 o('sapato','sapato (S)','s','a pair of black leather shoes'),o('taca','taça (Ç)','s','an empty wine glass'),
 // QU / GU
 o('queijo','queijo (QU)','qu','a piece of white cheese'),o('quiabo','quiabo (QU)','qu','several okra pods'),
 o('guitarra','guitarra (GU)','qu','an electric guitar'),o('foguete','foguete (GU)','qu','a rocket launching into the sky'),
 o('mangueira','mangueira de jardim (GU)','qu','a green garden hose rolled up'),o('aquario','aquário (QU)','qu','a small fish tank with fish'),
 // cotidiano
 o('onibus','ônibus (cotidiano)','casa','a plain white city bus, side view, completely blank destination sign and blank sides, no lettering at all'),o('panela','panela (cotidiano)','casa','a cooking pot with lid'),
 o('xicara','xícara de café (cotidiano)','casa','a cup of black coffee on a saucer'),o('caneta','caneta (cotidiano)','casa','a blue ballpoint pen'),
 o('celular','celular (cotidiano)','casa','a smartphone, blank black screen'),o('vassoura','vassoura (cotidiano)','casa','a broom'),
 o('oculos','óculos (cotidiano)','casa','a pair of reading glasses'),o('pao','pão francês (cotidiano)','casa','three Brazilian french bread rolls'),
 o('feijao','feijão (cotidiano)','casa','a bowl of cooked black beans'),o('leite','leite (cotidiano)','casa','a glass of milk'),
 // AÇÕES com adultos (para escrever frases e para "ler e tocar")
 a('homem-varrendo','um homem varrendo a calçada','a Black Brazilian man in his 40s in a t-shirt','sweeping the sidewalk in front of a house with a broom'),
 a('mulher-cozinhando','uma mulher cozinhando no fogão','a Brazilian woman in her 50s with curly hair','stirring a pot on a kitchen stove'),
 a('homem-lavando-louca','um homem lavando a louça','a Brazilian man in his 30s','washing dishes at a kitchen sink'),
 a('mulher-lendo','uma mulher lendo um livro','an older Brazilian woman in her 60s with glasses','sitting on a sofa reading a book'),
 a('homem-esperando-onibus','um homem esperando o ônibus no ponto','a Brazilian man in his 50s with a backpack','waiting at a bus stop shelter on a city street'),
 a('mulher-na-feira','uma mulher comprando frutas na feira','a Brazilian woman in her 40s','choosing fruits at a street market stall'),
 a('homem-pagando','um homem pagando no caixa do mercado','a Brazilian man in his 60s','as a CUSTOMER paying with cash, handing money to a female cashier at a supermarket checkout, seen from the customer side'),
 a('mulher-costurando','uma mulher costurando na máquina','an older Afro-Brazilian woman in her 60s','sewing fabric on a sewing machine'),
 a('homem-consertando-bicicleta','um homem consertando uma bicicleta','a Brazilian man in his 30s','fixing the wheel of a bicycle'),
 a('pedreiro','um pedreiro levantando uma parede de tijolos','a Brazilian construction worker in his 40s with a helmet','laying bricks to build a wall'),
 a('mulher-regando','uma mulher regando as plantas','a Brazilian woman in her 50s','watering plants in pots with a watering can'),
 a('motorista-onibus','um motorista dirigindo o ônibus','a Brazilian bus driver in his 50s','driving a city bus, seen from inside the bus'),
 a('mulher-escrevendo','uma mulher escrevendo no caderno','a Brazilian woman in her 40s','writing in a notebook at a table'),
 a('homem-cafe','um homem tomando café','a Brazilian man in his 70s','drinking coffee from a cup at a kitchen table'),
 a('mulher-varal','uma mulher estendendo roupa no varal','a Brazilian woman in her 30s','hanging laundry on a clothesline in a backyard'),
 a('barbeiro','um barbeiro cortando o cabelo de um cliente','a Brazilian barber in his 30s','cutting the hair of an adult male client sitting in a barber chair'),
 a('enfermeira','uma enfermeira medindo a pressão de um senhor','a Brazilian nurse in her 40s in scrubs','measuring the blood pressure of an elderly man'),
 a('futebol','homens jogando futebol na quadra','two Brazilian adult men in sports clothes','playing soccer on an outdoor court'),
 a('casal-dancando','um casal dançando forró','a Brazilian adult couple in their 50s','dancing together at a party'),
 a('idoso-caminhando','um senhor caminhando no parque','an elderly Brazilian man in his 70s','walking on a path in a park'),
 a('mulher-celular','uma mulher falando no celular','a Brazilian woman in her 30s','talking on a mobile phone on the street'),
 a('homem-lavando-carro','um homem lavando o carro','a Brazilian man in his 40s','washing a car with a sponge and bucket'),
 a('mulher-passando-roupa','uma mulher passando roupa','a Brazilian woman in her 50s','ironing a shirt on an ironing board'),
 a('homem-plantando','um homem plantando uma muda na horta','a Brazilian farmer in his 60s with a hat','planting a seedling in a vegetable garden'),
 a('mulher-bolo','uma mulher fazendo um bolo','a Brazilian woman in her 40s','mixing cake batter in a bowl in a kitchen'),
 a('homem-caixas','um homem carregando caixas','a Brazilian worker in his 30s','carrying cardboard boxes'),
 a('mulher-computador','uma mulher trabalhando no computador','a Brazilian woman in her 30s','typing on a computer at an office desk'),
 a('senhora-croche','uma senhora fazendo crochê','an elderly Brazilian woman in her 70s','crocheting with yarn sitting in an armchair'),
 a('homem-pescando','um homem pescando no rio','a Brazilian man in his 50s','fishing with a fishing rod by a river'),
 a('familia-jantando','uma família jantando junta','a Brazilian family of three adults of different ages','eating dinner together at a table'),
 a('homem-pintando-parede','um homem pintando a parede','a Brazilian man in his 40s','painting a wall with a paint roller'),
 a('mulher-dormindo','uma mulher dormindo','a Brazilian woman in her 40s','sleeping in bed under a blanket'),
 a('homem-lendo-jornal','um homem lendo o jornal','a Brazilian man in his 60s','reading a newspaper on a bench'),
 a('mulher-mercado','uma mulher empurrando o carrinho no mercado','a Brazilian woman in her 50s','pushing a shopping cart in a supermarket aisle')];
