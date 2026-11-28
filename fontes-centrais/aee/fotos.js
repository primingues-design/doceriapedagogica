// Desenhos 3D semirrealistas da Central de AEE (estilo filme de animação; gerados com Flux e curados).
// [arquivo, chaves que usam o desenho, prompt]. Arquivos em public/assets/aee-3d/.
// Desde 28/11 as figuras com pessoas usam PERSONAGENS FIXOS: o prompt que vale para elas está em cenas-3d.js
// (gen-aee-3d.js pula esses arquivos e os que começam com '(').
// (Até 27/11/2026 eram fotos realistas em assets/fotos-aee/; a professora pediu desenho 3D.)
// Ficam como PICTOGRAMA, de propósito: conceitos abstratos (mais, acabou, agora não, estrela) e
// higiene íntima (abaixar/levantar a roupa). Nunca geramos crianças dentro do banheiro ou em higiene íntima:
// no banheiro e no desfralde aparecem só objetos (vaso, penico, papel) ou só as mãos na pia.
const ST='3D rendered illustration in the style of a modern family animated movie, stylized semi-realistic, soft rounded shapes, smooth matte materials, soft warm global illumination, gentle saturated colors, no text, no letters, no numbers, no words, no watermark, no logos';
const OBJ='single object centered, plain very light cream background with a soft shadow, '+ST;
const CENA='simple uncluttered scene, '+ST;
const MAOS="close-up of a small child's hands only, no face visible, bright clean sink area, "+ST;
const RETRATO='head and shoulders of one character, plain soft light background, big expressive eyes, '+ST;
const BEBES='toddlers about two or three years old, diverse skin tones, in a bright cozy daycare playroom, ';
module.exports=[
 // rotina e lugares
 ['escola',['chegada'],'cheerful small school building with colorful walls and an open front door, sunny day, no signs, no people, '+CENA],
 ['roda',['roda'],'five diverse young children sitting in a circle on a colorful round carpet in a bright classroom, smiling, seen slightly from above, '+CENA],
 ['musica',['musica'],"colorful children's xylophone with two mallets, filling most of the frame, "+OBJ],
 ['livro-aberto',['historia'],"open children's picture book, both pages filled with one big colorful illustration of a smiling giraffe and a lion, no writing on the pages, "+OBJ],
 ['arte',['arte'],"children's watercolor paint set with brushes and a sheet of white paper, "+OBJ],
 ['atividade',['atividade'],'yellow pencil lying on a blank sheet of lined school paper, '+OBJ],
 ['lanche',['lanche'],"open children's lunch box with a sandwich, an apple and a small juice box with no label, "+OBJ],
 ['beber-agua',['agua','beber'],'young child happily drinking water from a clear glass, plain light background, '+CENA],
 ['vaso',['banheiro','banheiroc','vaso'],'clean white toilet in a bright tiled school bathroom, no people, '+CENA],
 ['parque',['parque'],"colorful children's playground with a slide, sunny day, no people, "+CENA],
 ['bola',['edfisica','bola'],'classic black and white soccer ball on green grass, '+CENA],
 ['computador',['computador'],'open laptop computer on a white desk, screen showing colorful abstract shapes, '+OBJ],
 ['brinquedos',['brincar','brincarv'],'brown teddy bear sitting next to colorful wooden toy blocks, '+OBJ],
 ['dormir',['descanso','dormir','soninho'],'young child sleeping peacefully on a soft mat with a pillow and a blanket, '+CENA],
 ['biblioteca',['biblioteca'],"low wooden bookshelf full of colorful children's books, no readable titles, "+CENA],
 ['quebra-cabeca',['quebracabeca'],'colorful jigsaw puzzle pieces, some connected, '+OBJ],
 ['lavar-maos',['lavarmaos'],'small hands covered in soap foam being washed under running water from a faucet, '+MAOS],
 ['escovar-dentes',['escovar','escovardentes'],'smiling young child brushing teeth with a toothbrush, front view, '+RETRATO],
 ['mochila',['mochila','guardarmochila'],"bright red children's school backpack filling most of the frame, "+OBJ],
 ['onibus',['onibus','busao'],'toy model of a plain yellow bus with blank sides, no lettering, '+OBJ],
 ['casa',['casa'],'small simple colorful house with a garden and a front door, daytime, '+CENA],
 ['festa',['festa'],'birthday cake with lit candles and colorful balloons, '+OBJ],
 ['calendario',['calendario'],'blank wall calendar with a grid of empty colorful squares and a red top binding, completely blank, no numbers, no writing, '+OBJ],
 ['aee',['aee'],'friendly female teacher and a young child working together with colorful blocks at a small table, both smiling, '+CENA],
 // pessoas
 ['eu',['eu'],'cheerful young girl with curly hair touching her own chest with her hand, as if saying me, '+RETRATO],
 ['voce',['voce'],"a child's index finger pointing directly toward the viewer, close up, plain light background, "+CENA],
 ['professora',['professora'],'smiling female teacher in her thirties in a bright classroom, '+RETRATO],
 ['mae',['mae'],'smiling Brazilian woman in her thirties with a warm expression, '+RETRATO],
 ['pai',['pai'],'smiling Brazilian man in his thirties with a warm expression, '+RETRATO],
 ['amigos',['amigo'],"two young children of different ethnicities smiling side by side with arms around each other's shoulders, "+RETRATO],
 // ações
 ['quero',['quero'],"a child's two cupped hands held out together with palms up, as if asking to receive something, close up, plain light background, "+CENA],
 ['ir',['ir'],'young child walking, full body side view, plain light background, '+CENA],
 ['comer',['comer'],'young child eating rice and beans with a spoon from a plate at a table, '+CENA],
 ['ver',['ver'],'young East Asian boy looking with wide curious eyes, '+RETRATO],
 ['ouvir',['ouvir'],'young child with a hand cupped behind the ear, listening carefully, '+RETRATO],
 ['parar',['parar'],"a child's hand raised with palm facing forward in a stop gesture, close up, plain light background, "+CENA],
 // coisas
 ['agua',['aguac','molhar'],'clear glass of fresh water, '+OBJ],
 ['comida',['comida','almoco'],'plate of Brazilian food with rice, beans, salad and chicken, '+OBJ],
 ['livro',['livro'],"closed colorful children's hardcover book with a plain cover, "+OBJ],
 ['lapis',['lapis'],'single yellow pencil lying diagonally, filling most of the frame, '+OBJ],
 // sentimentos (crianças diferentes)
 ['feliz',['feliz'],'young mixed-race Brazilian boy with a big happy smile, '+RETRATO],
 ['triste',['triste'],'young girl with a clearly sad expression, slight frown, one tear, '+RETRATO],
 ['bravo',['bravo'],'young Afro-Brazilian boy with a clearly angry expression, frowning, arms crossed, '+RETRATO],
 ['medo',['medo'],'young East Asian girl with a clearly scared expression, wide eyes, hands near mouth, '+RETRATO],
 ['cansado',['cansado'],'young child yawning widely with eyes closed and one hand covering the mouth, clearly sleepy, '+RETRATO],
 ['dor',['dor'],'young child holding their cheek with a pained expression, toothache, '+RETRATO],
 ['calor',['calor'],'young child in a yellow t-shirt and sun hat fanning their face with a paper fan on a hot sunny day, '+RETRATO],
 ['frio',['frio'],'young child wearing a warm coat and scarf, shivering in the cold, '+RETRATO],
 // social e apoio
 ['sim',['sim'],"a child's hand making a thumbs up gesture, close up, plain light background, "+CENA],
 ['nao',['nao'],'a hand giving a thumbs down, the thumb clearly pointing downward, close up, plain light background, '+CENA],
 ['oi',['oi','bomdia'],'smiling young girl waving hello with one hand, '+RETRATO],
 ['ajuda',['ajuda'],'young child in a classroom raising one hand high to ask for help, '+RETRATO],
 ['espera',['espera'],'classic wooden hourglass with sand flowing, '+OBJ],
 ['silencio',['silencio'],'young child holding an index finger over the lips, shushing gesture, '+RETRATO],
 ['pausa',['pausa'],'cozy beanbag chair with a soft cushion in a quiet corner, no people, '+CENA],
 ['respira',['respira'],'calm young child with eyes closed taking a deep breath, hands on belly, '+RETRATO],
 // passos de higiene (só mãos e objetos)
 ['torneira',['torneira'],'small hand turning on a chrome faucet, '+MAOS],
 ['sabao',['sabao'],'small hand pressing the pump of a white liquid soap bottle beside a sink, soap dropping onto the other open hand, '+MAOS],
 ['esfregar',['esfregar'],'small hands rubbing together with lots of white soap bubbles, '+MAOS],
 ['enxaguar',['enxaguar'],'small hands rinsing soap off under running water at a sink, '+MAOS],
 ['secar',['secar'],'small hands drying with a white paper towel, '+MAOS],
 ['escova',['escova'],'small hand holding a colorful toothbrush, '+MAOS],
 ['pasta',['pasta'],'a small amount of white toothpaste being squeezed onto a toothbrush, close up, '+OBJ],
 ['cuspir',['cuspir'],'white sink with a little toothpaste foam and running water, no people, '+CENA],
 ['bochechar',['bochechar'],'small hand holding a small plastic cup of water next to a sink, '+MAOS],
 ['porta',['porta'],'open white door of a clean school bathroom, no people, '+CENA],
 ['papel',['papel'],'roll of white toilet paper on a holder, '+OBJ],
 ['descarga',['descarga'],'hand pressing a chrome toilet flush button on a white tiled wall, close up, no people visible, '+CENA],
 // material e chegada
 ['estojo',['estojo'],'small hand putting a pencil into an open pencil case, '+CENA],
 ['caderno',['caderno'],'closed spiral school notebook with a plain colored cover, '+OBJ],
 ['cadeira',['cadeira'],'small school chair pushed neatly under a school desk, no people, '+CENA],
 ['pendurar',['pendurar'],'school backpack hanging on a wall hook in a classroom, no people, '+CENA],
 ['casaco',['casaco'],"children's jacket hanging on a wall hook, "+CENA],
 ['sentar',['sentar'],'young child sitting at a school desk with a notebook, smiling, '+CENA],
 // pareamento
 ['cachorro',['cachorro'],'friendly golden puppy sitting, '+OBJ],['gato',['gato'],'orange tabby cat sitting, '+OBJ],['vaca',['vaca'],'friendly black and white cow standing on grass, '+CENA],
 ['porco',['porco'],'cute pink pig standing, '+OBJ],['sapo',['sapo'],'cute green frog sitting, '+OBJ],['leao',['leao'],'friendly adult lion with a big mane, '+CENA],
 ['elefante',['elefante'],'friendly grey elephant standing, '+CENA],['peixe',['peixe'],'orange clownfish, '+OBJ],['maca',['maca'],'shiny red apple, '+OBJ],
 ['banana',['banana'],'single ripe yellow banana, '+OBJ],['uva',['uva'],'bunch of purple grapes, '+OBJ],['morango',['morango'],'fresh red strawberry, '+OBJ],
 ['carro',['carro'],'small red toy car seen from the side, '+OBJ],['sol',['sol'],'bright golden yellow sun with soft rays in a clear blue sky, cheerful, '+CENA],['flor',['flor'],'single pink gerbera daisy flower filling most of the frame, '+OBJ],
 ['premio',['premio'],'shiny golden trophy cup, '+OBJ],
 // 28/11: conceitos que antes ficavam só em pictograma
 ['estrela',['estrela'],'shiny golden five-pointed star with soft rounded edges, '+OBJ],
 ['b-banho',[],'white bathtub filled with soap bubbles, a yellow rubber duck floating, a folded towel beside it, no people, '+CENA],// banco de imagens: hora do banho SEM criança
 ['shorts',[],"pair of small children's dark green shorts lying flat, front view, "+OBJ],// base de abaixar/levantar (não aparece sozinha)
 ['abaixar',['abaixar'],'(composição: shorts + seta para baixo — ver gen-roupa-3d.js; nunca criança)'],
 ['levantar',['levantar'],'(composição: shorts + seta para cima — ver gen-roupa-3d.js; nunca criança)'],
 ['mais',['mais'],'(personagem fixo: cenas-3d.js)'],['obrigado',['obrigado'],'(personagem fixo: cenas-3d.js)'],['porfavor',['porfavor'],'(personagem fixo: cenas-3d.js)'],
 ['acabou',['acabou'],'(personagem fixo: cenas-3d.js)'],['agoranao',['agoranao'],'(personagem fixo: cenas-3d.js)'],
 // ── EDUCAÇÃO INFANTIL (0 a 4 anos) ──
 ['roda-historia',['rodahist'],'a kind teacher sitting on a low chair showing a big colorful picture book to a small group of '+BEBES+'sitting on a round carpet and listening, '+CENA],
 ['massinha',['massinha'],'colorful modeling clay pieces and simple clay shapes on a small wooden table, '+OBJ],
 ['trocador',['trocar'],'clean baby changing table with a folded white diaper, a pack of wipes and a soft towel, no people, '+CENA],
 ['guardar',['guardar'],BEBES+'happily putting toys into colorful baskets on a low wooden shelf, '+CENA],
 // desfralde (sem criança no banheiro: só objetos)
 ['avisar',['avisar'],'a toddler raising one hand and talking to a kind teacher who is kneeling down to listen, in a bright classroom, '+CENA],
 ['penico',['penico'],"small colorful children's potty chair, "+OBJ],
 // guardar os brinquedos (passo a passo)
 ['juntar',['juntar'],"a toddler's small hands picking up colorful toy blocks from a playroom floor, close up, no face, "+ST],
 ['cesto',['cesto'],'woven toy basket full of colorful toys and blocks, '+OBJ],
 ['estante',['estante'],'low wooden toy shelf with neatly organized colorful toy baskets in a daycare room, no people, '+CENA],
 // combinados de convivência: o "não" (com ✕ na folha) e o que fazer no lugar (com ✓)
 ['nao-bater',['naobater'],BEBES+'one angry toddler hitting the shoulder of another toddler with an open hand, the other toddler crying, '+CENA],
 ['carinho',['carinho'],BEBES+'one toddler gently stroking the head of another smiling toddler with an open hand, tender, '+CENA],
 ['nao-empurrar',['naoempurrar'],BEBES+'one toddler pushing another toddler from behind, the other one losing balance and looking upset, '+CENA],
 ['esperar-vez',['vez'],BEBES+'three toddlers standing calmly in a short line, waiting their turn at a small indoor slide, smiling, '+CENA],
 ['nao-cabelo',['naocabelo'],BEBES+'an angry toddler grabbing and pulling the long ponytail of a crying toddler girl, '+CENA],
 ['abraco',['abraco'],BEBES+'two toddlers giving each other a gentle hug, smiling, '+CENA],
 ['nao-arrancar',['naoarrancar'],BEBES+'one angry toddler forcefully yanking a yellow toy truck away from another toddler, who is crying and reaching for it, '+CENA],
 ['emprestar',['emprestar'],BEBES+'one toddler kindly handing a toy truck to another toddler, both smiling, '+CENA],
 ['nao-gritar',['naogritar'],'a toddler shouting very loudly with the mouth wide open, '+RETRATO],
 ['baixinho',['baixinho'],'a toddler whispering softly into the ear of a friend, both calm and smiling, '+RETRATO],
 ['nao-morder',['naomorder'],BEBES+'one toddler biting the arm of another toddler, who is crying and pulling the arm away, '+CENA],
 ['chamar-prof',['chamarprof'],'a toddler holding the hand of a kind teacher and pointing, asking for help, in a bright daycare playroom, '+CENA]];

// reprovadas na curadoria: o pictograma é mais claro — ficam como pictograma também no modo desenho 3D
const REPROVADAS=[];
module.exports=module.exports.filter(x=>!REPROVADAS.includes(x[0]));
