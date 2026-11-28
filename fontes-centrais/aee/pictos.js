// Biblioteca de pictogramas da Central de AEE (OpenMoji 15.1.0, CC BY-SA 4.0).
// [chave, rótulo, emoji, grupo]. Grupos da prancha (cores de Fitzgerald adaptadas):
// pes=pessoas (amarelo) · aca=ações (verde) · coi=coisas (laranja) · sen=sentimentos e descrição (azul) · soc=social (rosa)
module.exports=[
 // rotina
 ['chegada','Chegada','🏫','rot'],['roda','Roda de conversa','💬','rot'],['musica','Música','🎵','rot'],['historia','Hora da história','📖','rot'],
 ['arte','Arte','🎨','rot'],['atividade','Atividade','✏️','rot'],['lanche','Lanche','🥪','rot'],['agua','Beber água','🚰','rot'],
 ['banheiro','Banheiro','🚽','rot'],['parque','Parque','🛝','rot'],['edfisica','Educação física','⚽','rot'],['computador','Computador','💻','rot'],
 ['brincar','Brincar','🧸','rot'],['descanso','Descanso','😴','rot'],['biblioteca','Biblioteca','📚','rot'],['quebracabeca','Jogos','🧩','rot'],
 ['lavarmaos','Lavar as mãos','🧼','rot'],['escovar','Escovar os dentes','🪥','rot'],['mochila','Arrumar a mochila','🎒','rot'],['onibus','Ônibus','🚌','rot'],
 ['casa','Ir para casa','🏠','rot'],['festa','Festa','🎉','rot'],['calendario','Calendário','📅','rot'],['aee','Atendimento (AEE)','🧑‍🏫','rot'],
 // prancha de comunicação
 ['eu','Eu','🙋','pes'],['voce','Você','👉','pes'],['professora','Professora','👩‍🏫','pes'],['mae','Mãe','👩','pes'],['pai','Pai','👨','pes'],['amigo','Amigo','👫','pes'],
 ['quero','Quero','🫴','aca'],['ir','Ir','🚶','aca'],['comer','Comer','🍽️','aca'],['beber','Beber','🥛','aca'],['brincarv','Brincar','🧸','aca'],['ver','Ver','👀','aca'],['ouvir','Ouvir','👂','aca'],['dormir','Dormir','😴','aca'],['parar','Parar','✋','aca'],
 ['aguac','Água','💧','coi'],['banheiroc','Banheiro','🚽','coi'],['comida','Comida','🍎','coi'],['bola','Bola','⚽','coi'],['livro','Livro','📖','coi'],['lapis','Lápis','✏️','coi'],
 ['feliz','Feliz','😀','sen'],['triste','Triste','😢','sen'],['bravo','Bravo','😠','sen'],['medo','Medo','😨','sen'],['cansado','Cansado','😫','sen'],['dor','Dor','🤕','sen'],['calor','Calor','🥵','sen'],['frio','Frio','🥶','sen'],['mais','Mais','➕','sen'],
 ['sim','Sim','👍','soc'],['nao','Não','👎','soc'],['oi','Oi','👋','soc'],['obrigado','Obrigado','🙏','soc'],['porfavor','Por favor','🥺','soc'],['ajuda','Ajuda','🆘','soc'],
 // cartões de apoio
 ['espera','Espera','⏳','apo'],['acabou','Acabou','✅','apo'],['agoranao','Agora não','🚫','apo'],['silencio','Silêncio','🤫','apo'],['pausa','Pausa','🛋️','apo'],['respira','Respirar fundo','🌬️','apo'],
 // sequências de vida diária (passos)
 ['torneira','Abrir a torneira','🚰','seq'],['molhar','Molhar as mãos','💧','seq'],['sabao','Passar sabão','🧼','seq'],['esfregar','Esfregar as mãos','👐','seq'],['enxaguar','Enxaguar','💦','seq'],['secar','Secar as mãos','🧻','seq'],
 ['escova','Pegar a escova','🪥','seq'],['pasta','Colocar a pasta','🧴','seq'],['escovardentes','Escovar os dentes','😁','seq'],['cuspir','Cuspir a espuma','🫧','seq'],['bochechar','Enxaguar a boca','🥛','seq'],
 ['porta','Entrar no banheiro','🚪','seq'],['abaixar','Abaixar a roupa','👖','seq'],['vaso','Usar o vaso','🚽','seq'],['papel','Limpar-se com papel','🧻','seq'],['descarga','Dar descarga','🌀','seq'],['levantar','Levantar a roupa','👖','seq'],
 ['estojo','Guardar o lápis no estojo','✏️','seq'],['caderno','Fechar o caderno','📕','seq'],['guardarmochila','Guardar na mochila','🎒','seq'],['cadeira','Arrumar a cadeira','🪑','seq'],
 ['bomdia','Dar bom-dia','👋','seq'],['pendurar','Pendurar a mochila','🎒','seq'],['casaco','Tirar o casaco','🧥','seq'],['sentar','Sentar no meu lugar','🪑','seq'],
 // pareamento
 ['cachorro','Cachorro','🐶','par'],['gato','Gato','🐱','par'],['vaca','Vaca','🐮','par'],['porco','Porco','🐷','par'],['sapo','Sapo','🐸','par'],['leao','Leão','🦁','par'],['elefante','Elefante','🐘','par'],['peixe','Peixe','🐟','par'],
 ['maca','Maçã','🍎','par'],['banana','Banana','🍌','par'],['uva','Uva','🍇','par'],['morango','Morango','🍓','par'],['carro','Carro','🚗','par'],['busao','Ônibus','🚌','par'],['sol','Sol','☀️','par'],['flor','Flor','🌸','par'],
 // reforço (quadro de fichas)
 ['estrela','Estrela','⭐','ref'],['premio','Prêmio','🏆','ref'],
 // educação infantil (0 a 4 anos): rotina
 ['rodahist','Roda de história','📖','inf'],['massinha','Massinha','🟠','inf'],['almoco','Almoço','🍽️','inf'],['soninho','Hora do soninho','😴','inf'],['trocar','Trocar a fralda','🧷','inf'],['guardar','Guardar os brinquedos','🧺','inf'],
 // desfralde e guardar os brinquedos (passos)
 ['avisar','Pedir para ir ao banheiro','🙋','seq'],['penico','Usar o penico ou o vaso','🚽','seq'],
 ['juntar','Juntar os brinquedos','🧸','seq'],['cesto','Colocar no cesto','🧺','seq'],['estante','Levar para a estante','🗄️','seq'],
 // combinados de convivência (o não e o que fazer no lugar)
 ['naobater','Não bater','👊','com'],['carinho','Fazer carinho','🤗','com'],['naoempurrar','Não empurrar','🫸','com'],['vez','Esperar a vez','🧍','com'],
 ['naocabelo','Não puxar o cabelo','💇','com'],['abraco','Abraçar com cuidado','🫂','com'],['naoarrancar','Não arrancar o brinquedo do colega','🧸','com'],['emprestar','Pedir emprestado','🤝','com'],
 ['naogritar','Não gritar','🗣️','com'],['baixinho','Falar baixinho','🤫','com'],['naomorder','Não morder','🦷','com'],['chamarprof','Chamar a professora','🙋','com']];
