// BANCO DE IMAGENS da Central de AEE (desenho 3D, turma fixa). Montado pelo build-aee.js em const BANCO=[[arquivo,rótulo,tema,busca]].
// Fase 1 (29/11/2026): estrutura + rotina de casa e da escola. As próximas fases só acrescentam itens aqui
// (e as cenas em cenas-3d.js ou os objetos em fotos.js).
// "existentes" = desenhos que já estavam na central (o rótulo vem da figura; ROTULO corrige quando precisa).
module.exports={
 temas:[['casa','🏠 Rotina de casa'],['escola','🏫 Rotina da escola'],['sent','😀 Sentimentos'],['comun','💬 Comunicação e ações'],
  ['pessoas','👨‍👩‍👦 Pessoas'],['higiene','🧼 Higiene'],['conv','🤝 Convivência'],['coisas','🍎 Comida e objetos'],['animais','🐶 Animais e natureza']],
 // novos da fase 1: arquivo: [rótulo, tema, palavras extras para a busca]
 novos:{
  'b-acordar':['Acordar','casa','manhã levantar cama'],'b-arrumar-cama':['Arrumar a cama','casa','quarto'],'b-vestir':['Vestir a roupa','casa','casaco blusa'],
  'b-calcar':['Calçar o tênis','casa','sapato cadarço'],'b-pentear':['Pentear o cabelo','casa','espelho pente'],'b-cafe':['Tomar café da manhã','casa','comer leite pão'],
  'b-mochila-casa':['Arrumar a mochila','casa','material'],'b-tchau-mae':['Dar tchau','casa','despedida mãe sair'],'b-ir-escola':['Ir para a escola','casa','caminhar mãe rua'],
  'b-voltar-casa':['Voltar para casa','casa','chegar pai abraço'],'b-licao':['Fazer a lição de casa','casa','tarefa dever estudar'],'b-brincar-casa':['Brincar em casa','casa','carrinho'],
  'b-ajudar':['Ajudar em casa','casa','pôr a mesa pai'],'b-banho':['Hora do banho','casa','banheira tomar banho'],'b-pijama':['Vestir o pijama','casa','noite dormir'],
  'b-jantar':['Jantar','casa','comer noite família'],'b-tv':['Ver televisão','casa','tv desenho sofá'],'b-historia-cama':['História antes de dormir','casa','ler mãe noite'],
  'b-dormir-cama':['Dormir','casa','cama noite sono'],
  'b-fila':['Fazer fila','escola','esperar'],'b-recreio':['Recreio','escola','brincar pega-pega intervalo'],'b-lanche-escola':['Hora do lanche','escola','comer sanduíche'],
  'b-refeitorio':['Almoço no refeitório','escola','comer almoçar bandeja'],'b-bebedouro':['Beber água no bebedouro','escola','sede'],'b-edfisica':['Educação física','escola','correr quadra esporte'],
  'b-biblioteca':['Biblioteca','escola','livro escolher'],'b-informatica':['Informática','escola','computador'],'b-pintar':['Pintar','escola','arte tinta pincel'],
  'b-recortar':['Recortar','escola','tesoura papel'],'b-colar':['Colar','escola','cola papel'],'b-escrever':['Escrever','escola','caderno lápis'],
  'b-ler':['Ler','escola','livro leitura'],'b-desenhar':['Desenhar','escola','giz de cera desenho'],'b-atencao':['Prestar atenção','escola','ouvir professora explicar'],
  'b-cantar':['Cantar','escola','música'],'b-dancar':['Dançar','escola','música'],'b-jogo-mesa':['Jogos de mesa','escola','tabuleiro dado brincar'],
  'b-parquinho':['Parquinho','escola','escorregador brincar'],'b-areia':['Tanque de areia','escola','brincar balde pá'],'b-saida':['Hora da saída','escola','tchau ir embora'],
  'b-buscar':['Buscar na escola','escola','mãe saída'],'b-onibus-escolar':['Ônibus escolar','escola','transporte']},
 existentes:{
  escola:['escola','roda','musica','livro-aberto','arte','atividade','lanche','parque','bola','computador','brinquedos','dormir','biblioteca','quebra-cabeca','mochila','onibus','festa','calendario','aee','roda-historia','massinha','trocador','guardar','estojo','caderno','cadeira','pendurar','casaco','sentar','juntar','cesto','estante'],
  casa:['casa','comer','beber-agua'],
  sent:['feliz','triste','bravo','medo','cansado','dor','calor','frio'],
  comun:['eu','voce','quero','mais','nao','sim','obrigado','porfavor','acabou','agoranao','oi','ajuda','silencio','respira','parar','ir','ver','ouvir','espera','pausa'],
  pessoas:['professora','mae','pai','amigos'],
  higiene:['lavar-maos','torneira','sabao','esfregar','enxaguar','secar','escova','escovar-dentes','pasta','cuspir','bochechar','porta','vaso','penico','papel','descarga','abaixar','levantar','avisar'],
  conv:['nao-bater','carinho','nao-empurrar','esperar-vez','nao-cabelo','abraco','nao-arrancar','emprestar','nao-gritar','baixinho','nao-morder','chamar-prof'],
  coisas:['agua','comida','livro','lapis','maca','banana','uva','morango','carro','premio','estrela'],
  animais:['cachorro','gato','vaca','porco','sapo','leao','elefante','peixe','sol','flor']},
 ROTULO:{'escola':'Chegar na escola','livro-aberto':'Hora da história','bola':'Bola','quebra-cabeca':'Quebra-cabeça','mochila':'Mochila','brinquedos':'Brinquedos',
  'dormir':'Descanso','vaso':'Vaso sanitário','agua':'Água','computador':'Computador','avisar':'Pedir para ir ao banheiro','onibus':'Ônibus'}};
