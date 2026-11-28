// Cenas 3D com PERSONAGENS FIXOS da Central de AEE (pedido de 28/11/2026: "um personagem fixo").
// Geradas com FLUX Kontext (fal.ai) a partir das referências em fontes-centrais/ferramentas/personagens-aee/:
//   menino (5 anos, cachos, camiseta amarela, bermuda verde) · menino-bravo (mesmo menino, bravo: usado nas cenas de "não")
//   amiga (tranças com elásticos rosa, camiseta rosa, saia jeans) · professora (óculos, blusa verde-água) · mae · pai
// [arquivo em public/assets/aee-3d, referências, pedido]. Gerador: ferramentas/gen-cenas-3d.js. Curadoria por folha de contato.
// Regra: NUNCA criança no banheiro ou em higiene íntima (essas cenas continuam só com objetos ou mãos, em fotos.js).
const FIM='Same 3D animated movie style, soft warm lighting. No text, no letters, no words.';
const UM=x=>`Using the boy in the image (keep his face, curly hair, yellow t-shirt and dark green shorts exactly the same), create a new image: ${x} ${FIM}`;
const ROSTO=x=>`Change the image into a head and shoulders close-up of the same boy on a plain light cream background. ${x} Keep his face, curly hair and yellow t-shirt. ${FIM}`;
const DOIS=x=>`${x} Keep both characters exactly as they look in the reference images (faces, hair, clothes). Bright cozy classroom. ${FIM}`;
const NAO=x=>`${x} Keep both characters exactly as they look in the reference images (faces, hair, clothes); the boy keeps his ANGRY face, no smile. Bright cozy classroom play corner. ${FIM}`;
const M=['menino'],MA=['menino','amiga'],MB=['menino-bravo','amiga'],MP=['menino','professora'];
module.exports=[
 // rotina
 ['escola',M,UM('the boy with a small red backpack arriving at the open gate of a colorful school on a sunny morning, waving hello, plain walls with no signs.')],
 ['musica',M,UM('the boy wearing big soft headphones, eyes half closed, smiling and swaying while listening to music, colorful musical notes floating around his head, plain light cream background. No musical instruments.')],
 ['beber-agua',M,UM('half body, the boy happily drinking water from a clear glass, plain light cream background.')],
 ['dormir',M,UM('the boy sleeping peacefully on a soft mat with a pillow and a light blanket in a calm room.')],
 ['escovar-dentes',M,ROSTO('He is smiling and brushing his teeth with a blue toothbrush, front view.')],
 ['sentar',M,UM('the boy sitting at a small school desk with an open notebook and a pencil, smiling, in a bright classroom.')],
 ['comer',M,UM('the boy sitting at a table eating rice and beans with a spoon from a plate, happy.')],
 ['ir',M,UM('full body side view of the boy walking forward, plain light cream background.')],
 ['ver',M,ROSTO('He is looking with wide curious eyes, one hand above his eyes like a visor.')],
 ['ouvir',M,ROSTO('He is listening carefully with one hand cupped behind his ear.')],
 ['parar',M,UM('full body, the boy stands firmly with a serious face, no smile, one arm stretched straight forward toward the viewer with the palm flat and facing the viewer, like a traffic officer signaling STOP, plain light cream background.')],
 // pessoas
 ['eu',M,UM('half body, the boy smiling and pointing at his own chest with his index finger, as if saying me, plain light cream background.')],
 ['voce',M,UM('half body, the boy smiling with his arm stretched straight toward the viewer, pointing his index finger directly at the viewer, the fingertip very close to the camera, foreshortened, plain light cream background.')],
 ['amigos',MA,DOIS('The boy from the first image and the girl from the second image stand side by side smiling, with their arms around each other\'s shoulders, half body.')],
 ['professora',['professora'],'Change the image into a head and shoulders portrait of the same woman, warm smile, plain light cream background. Keep her face, hair bun, round glasses and teal blouse. '+FIM],
 ['mae',['mae'],'Change the image into a head and shoulders portrait of the same woman, warm smile, plain light cream background. Keep her face, curly hair and coral blouse. '+FIM],
 ['pai',['pai'],'Change the image into a head and shoulders portrait of the same man, warm smile, plain light cream background. Keep his face, curly hair, beard and light blue shirt. '+FIM],
 ['aee',MP,DOIS('The woman teacher from the second image and the boy from the first image sit together at a small table playing with colorful blocks, both smiling.')],
 // ações e comunicação
 ['quero',M,UM('half body, the boy eagerly reaching forward with both open hands, asking to receive something, hopeful face, plain light cream background.')],
 ['mais',M,UM('half body, the boy holding an empty bowl up toward the viewer with both hands, asking for more, hopeful smile, plain light cream background.')],
 ['obrigado',M,UM('half body, the boy holding a small gift box with one hand and with the other hand on his heart, grateful smile, plain light cream background.')],
 ['porfavor',M,UM('half body, the boy with his palms pressed together in front of his chest, asking kindly please, gentle smile, plain light cream background.')],
 ['acabou',M,UM('the boy sitting at a table next to a finished jigsaw puzzle, both open hands raised with palms up in an all done gesture, satisfied smile.')],
 ['agoranao',M,UM('half body, the boy with a calm serious face, no smile, holding a closed tablet against his chest with one hand and pointing with the other hand to a big round wall clock behind him, meaning later, not now.')],
 ['sim',M,UM('half body, the boy smiling and giving a big thumbs up, plain light cream background.')],
 ['nao',M,UM('half body, the boy with a serious face, no smile, frowning, turning his head slightly away and crossing both forearms in a big X in front of his chest, meaning NO, plain light cream background.')],
 ['oi',M,UM('half body, the boy smiling and waving hello with one open hand, plain light cream background.')],
 ['ajuda',M,UM('the boy sitting at a school desk raising one hand high to ask for help, a little worried face, bright classroom.')],
 ['silencio',M,ROSTO('He holds his index finger over his lips in a shushing gesture, calm eyes.')],
 ['respira',M,ROSTO('He has his eyes closed and both hands on his belly, taking a slow deep breath, calm and peaceful.')],
 // sentimentos (sempre o mesmo menino: ajuda a criança a reconhecer a expressão)
 ['feliz',M,ROSTO('Change his facial expression to clearly HAPPY: big open smile, bright eyes.')],
 ['triste',M,ROSTO('Change his facial expression to clearly SAD: absolutely no smile, mouth corners turned down, lower lip pushed out, eyebrows raised in the middle, watery eyes, one tear running down his cheek, head slightly lowered.')],
 ['bravo',M,ROSTO('Change his facial expression to clearly ANGRY: no smile, deep frown, eyebrows pulled down and together, lips pressed tight, arms crossed.')],
 ['medo',M,ROSTO('Change his facial expression to clearly SCARED: no smile, wide open eyes, eyebrows raised, mouth open, both hands near his mouth.')],
 ['cansado',M,ROSTO('Change his expression to clearly TIRED and sleepy: yawning widely with eyes closed, one hand covering his mouth.')],
 ['dor',M,ROSTO('Change his expression to clearly IN PAIN: no smile, wincing, eyes squeezed, holding his cheek with one hand because of a toothache.')],
 ['calor',M,ROSTO('He feels HOT on a sunny day: red cheeks, a drop of sweat on his forehead, fanning his face with a paper fan, a straw sun hat on his head.')],
 ['frio',M,ROSTO('Change his expression to clearly COLD: no smile, frowning, shivering with teeth chattering, hugging himself tightly; he wears a warm green coat and a red scarf, a few snowflakes falling around him.')],
 // Educação Infantil
 ['roda',MA,DOIS('The boy from the first image and the girl from the second image sit in a circle on a colorful round carpet with three other diverse smiling children, seen slightly from above.')],
 ['roda-historia',MP,DOIS('The woman teacher from the second image sits on a low chair showing a big colorful picture book; the boy from the first image and three other diverse small children sit on a round carpet in front of her, listening happily.')],
 ['guardar',MA,DOIS('The boy from the first image and the girl from the second image happily put toys into colorful baskets on a low wooden shelf.')],
 ['avisar',MP,DOIS('The boy from the first image raises one hand and talks to the woman teacher from the second image, who kneels down to listen kindly, in a bright classroom.')],
 // combinados: o que fazer
 ['carinho',MA,DOIS('The boy from the first image gently pats the arm of the girl from the second image, both smiling kindly.')],
 ['esperar-vez',MA,DOIS('The girl from the second image climbs a small indoor slide while the boy from the first image waits calmly behind her in line, smiling.')],
 ['abraco',MA,DOIS('The boy from the first image and the girl from the second image give each other a gentle hug, both smiling.')],
 ['emprestar',MA,DOIS('The boy from the first image holds out a yellow toy truck with both hands, offering it to the girl from the second image, who reaches to take it; both smiling.')],
 ['baixinho',MA,DOIS('Half body. The boy from the first image whispers softly into the ear of the girl from the second image, his hand cupped near his mouth, both calm and smiling.')],
 ['chamar-prof',MP,DOIS('The boy from the first image holds the hand of the woman teacher from the second image and points to something, asking for help; the teacher listens kindly.')],
 // combinados: o "não" (menino bravo)
 ['nao-bater',MB,NAO('Side view. The angry boy from the first image is hitting the girl from the second image on her arm with his open hand, his arm extended and his hand touching her arm. The girl is CRYING with tears, pulling away.')],
 ['nao-empurrar',MB,NAO('The angry boy from the first image pushes the girl from the second image with both hands on her back; she stumbles forward losing her balance, with a scared face.')],
 ['nao-cabelo',MB,NAO('Side view. The angry boy from the first image is pulling one of the braided pigtails of the girl from the second image with his hand. The girl is CRYING with tears and holding her head.')],
 ['nao-arrancar',MB,NAO('The angry boy from the first image grabs a yellow toy truck, yanking it out of the hands of the girl from the second image. The girl is CRYING with tears, reaching for the truck.')],
 ['nao-morder',MB,NAO('The angry boy from the first image is biting the forearm of the girl from the second image. The girl is CRYING with tears and pulling her arm away.')],
 ['nao-gritar',['menino-bravo'],'Change the image into a head and shoulders close-up of the same angry boy SHOUTING very loudly with his mouth wide open, hands beside his mouth, plain light cream background. Keep his face, curly hair and yellow t-shirt. '+FIM]];
