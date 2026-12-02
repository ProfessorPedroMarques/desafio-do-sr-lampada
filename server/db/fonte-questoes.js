// Fonte autoral do banco de questões. O script gerar-questoes.js transforma
// estes dados em server/data/questoes.json e server/db/seed-questoes.sql,
// calculando respostas de Matemática e variando a posição da resposta certa.
//
// Níveis: 1 = Aprendendo (fácil, 100 pontos), 2 = Praticando (intermediário,
// 200 pontos), 3 = Desafiando (difícil, 300 pontos).
// Cada disciplina tem 25 questões por nível, o suficiente para uma partida de
// 5 jogadores sem repetir nenhuma questão, mesmo com nível fixo.

// ---------------------------------------------------------------- MATEMÁTICA
// conta: expressão usada para calcular a resposta (+, −, ×, ÷).
// apoio: objetos desenhados na tela (só no nível 1).
// explicacao: opcional; sem ela, usa-se a explicação padrão da operação.
export const matematica = {
  adicao: {
    1: [
      { texto: 'Ana tem 2 maçãs. Ganhou mais 3. Quantas maçãs Ana tem agora?', conta: '2 + 3', objeto: 'maca' },
      { texto: 'Léo tem 1 bola. Ganhou mais 4 bolas. Quantas bolas Léo tem agora?', conta: '1 + 4', objeto: 'bola' },
      { texto: 'No vaso há 3 flores. Bia colocou mais 3. Quantas flores há no vaso?', conta: '3 + 3', objeto: 'flor' },
      { texto: 'Davi tem 4 lápis. A professora deu mais 2. Quantos lápis Davi tem?', conta: '4 + 2', objeto: 'lapis' },
      { texto: 'No aquário há 5 peixes. Chegou mais 1. Quantos peixes há agora?', conta: '5 + 1', objeto: 'peixe' },
      { texto: 'Nina desenhou 2 estrelas e depois mais 6. Quantas estrelas ela desenhou?', conta: '2 + 6', objeto: 'estrela' },
      { texto: 'Quanto é 3 + 4?', conta: '3 + 4', objeto: 'maca' },
    ],
    2: [
      { texto: 'Quanto é 12 + 5?', conta: '12 + 5' },
      { texto: 'Na sala há 14 meninas e 13 meninos. Quantas crianças há na sala?', conta: '14 + 13' },
      { texto: 'Pedro tinha 20 figurinhas e ganhou 15. Quantas figurinhas ele tem agora?', conta: '20 + 15' },
      { texto: 'Quanto é 23 + 6?', conta: '23 + 6' },
      { texto: 'Uma árvore tem 18 frutas e outra tem 11. Quantas frutas há nas duas árvores?', conta: '18 + 11' },
      { texto: 'Quanto é 25 + 14?', conta: '25 + 14' },
      { texto: 'No ônibus havia 31 pessoas. Entraram mais 17. Quantas pessoas há agora?', conta: '31 + 17' },
    ],
    3: [
      { texto: 'Na festa havia 15 balões azuis e 18 balões vermelhos. Quantos balões havia ao todo?', conta: '15 + 18' },
      { texto: 'Quanto é 27 + 15?', conta: '27 + 15' },
      { texto: 'Lucas leu 10 páginas na segunda, 12 na terça e 8 na quarta. Quantas páginas ele leu nos três dias?', conta: '10 + 12 + 8', explicacao: '10 + 12 + 8 = 30. Somamos as páginas dos três dias.' },
      { texto: 'Pedro tinha 24 figurinhas. Ganhou 9 de manhã e 7 à tarde. Quantas figurinhas ele tem agora?', conta: '24 + 9 + 7', explicacao: '24 + 9 + 7 = 40. Juntamos o que ele tinha com tudo o que ganhou.' },
      { texto: 'Quanto é 36 + 25?', conta: '36 + 25' },
      { texto: 'Uma escola tem 45 alunos de manhã e 28 alunos à tarde. Quantos alunos há ao todo?', conta: '45 + 28' },
      { texto: 'Um time fez 26 pontos no primeiro jogo e 17 pontos no segundo. Quantos pontos fez nos dois jogos?', conta: '26 + 17' },
    ],
  },
  subtracao: {
    1: [
      { texto: 'Rui tinha 5 maçãs. Comeu 2. Quantas maçãs sobraram?', conta: '5 − 2', objeto: 'maca' },
      { texto: 'Havia 6 bolas na caixa. Saíram 3. Quantas bolas ficaram na caixa?', conta: '6 − 3', objeto: 'bola' },
      { texto: 'Lia tinha 7 flores. Deu 4 para a mãe. Quantas flores Lia tem agora?', conta: '7 − 4', objeto: 'flor' },
      { texto: 'No aquário havia 8 peixes. 3 peixes foram para outro aquário. Quantos peixes ficaram?', conta: '8 − 3', objeto: 'peixe' },
      { texto: 'Caio tinha 4 lápis. Emprestou 1. Com quantos lápis ele ficou?', conta: '4 − 1', objeto: 'lapis' },
      { texto: 'Quanto é 9 − 5?', conta: '9 − 5', objeto: 'estrela' },
    ],
    2: [
      { texto: 'Quanto é 18 − 6?', conta: '18 − 6' },
      { texto: 'Havia 25 balões na festa. Estouraram 4. Quantos balões sobraram?', conta: '25 − 4' },
      { texto: 'Clara tinha 37 figurinhas e deu 12 para a irmã. Quantas figurinhas ficaram com Clara?', conta: '37 − 12' },
      { texto: 'Quanto é 49 − 23?', conta: '49 − 23' },
      { texto: 'A estante tinha 30 livros. Os alunos pegaram 10. Quantos livros ficaram na estante?', conta: '30 − 10' },
      { texto: 'Um pacote tinha 45 balas. Foram comidas 15. Quantas balas sobraram?', conta: '45 − 15' },
    ],
    3: [
      { texto: 'Quanto é 52 − 27?', conta: '52 − 27' },
      { texto: 'A turma tinha 40 lápis. Usou 18. Quantos lápis ainda restam?', conta: '40 − 18' },
      { texto: 'Um livro tem 63 páginas. Ana já leu 35. Quantas páginas faltam para ela terminar?', conta: '63 − 35' },
      { texto: 'Quanto é 71 − 45?', conta: '71 − 45' },
      { texto: 'Joana tinha 50 figurinhas. Deu 12 para Rui e 8 para Bia. Quantas figurinhas ficaram com Joana?', conta: '50 − 12 − 8', explicacao: '50 − 12 − 8 = 30. Primeiro tiramos 12 e sobram 38. Depois tiramos 8 e sobram 30.' },
      { texto: 'No estacionamento havia 34 carros. Saíram 19. Quantos carros ficaram?', conta: '34 − 19' },
    ],
  },
  multiplicacao: {
    1: [
      { texto: 'Há 2 pratos com 3 maçãs em cada um. Quantas maçãs há ao todo?', conta: '2 × 3', objeto: 'maca' },
      { texto: 'São 3 vasos com 2 flores em cada um. Quantas flores há ao todo?', conta: '3 × 2', objeto: 'flor' },
      { texto: 'Bia tem 2 caixas com 5 lápis em cada uma. Quantos lápis há ao todo?', conta: '2 × 5', objeto: 'lapis' },
      { texto: 'Há 4 aquários com 2 peixes em cada um. Quantos peixes há ao todo?', conta: '4 × 2', objeto: 'peixe' },
      { texto: 'Quanto é 3 × 3?', conta: '3 × 3', objeto: 'estrela' },
      { texto: 'São 5 crianças e cada uma tem 1 bola. Quantas bolas há ao todo?', conta: '5 × 1', objeto: 'bola' },
    ],
    2: [
      { texto: 'Quanto é 3 × 7?', conta: '3 × 7' },
      { texto: 'Uma mesa tem 4 pernas. Quantas pernas têm 6 mesas?', conta: '6 × 4' },
      { texto: 'Quanto é 5 × 8?', conta: '5 × 8' },
      { texto: 'Um par de meias tem 2 meias. Quantas meias há em 9 pares?', conta: '9 × 2' },
      { texto: 'Quanto é 4 × 8?', conta: '4 × 8' },
      { texto: 'Cada mão tem 5 dedos. Quantos dedos há em 7 mãos?', conta: '7 × 5' },
    ],
    3: [
      { texto: 'Uma caixa tem 6 ovos. Quantos ovos há em 4 caixas?', conta: '4 × 6' },
      { texto: 'Quanto é 5 × 7?', conta: '5 × 7' },
      { texto: 'Cada mesa da sala tem 4 cadeiras. São 9 mesas. Quantas cadeiras há ao todo?', conta: '9 × 4' },
      { texto: 'Quanto é 3 × 9?', conta: '3 × 9' },
      { texto: 'Rita comprou 3 pacotes com 5 balas em cada um e ganhou mais 4 balas. Quantas balas ela tem?', conta: '3 × 5 + 4', explicacao: '3 × 5 = 15 balas nos pacotes. Depois, 15 + 4 = 19 balas.' },
      { texto: 'Uma aranha tem 8 patas. Quantas patas têm 5 aranhas?', conta: '5 × 8' },
    ],
  },
  divisao: {
    1: [
      { texto: 'Ana quer dividir 6 maçãs igualmente entre 2 amigos. Quantas maçãs cada um ganha?', conta: '6 ÷ 2', objeto: 'maca' },
      { texto: 'São 8 bolas para guardar em 2 caixas, com a mesma quantidade em cada uma. Quantas bolas vão em cada caixa?', conta: '8 ÷ 2', objeto: 'bola' },
      { texto: 'Lia tem 9 flores para colocar em 3 vasos iguais. Quantas flores vão em cada vaso?', conta: '9 ÷ 3', objeto: 'flor' },
      { texto: 'São 10 lápis divididos igualmente entre 5 crianças. Quantos lápis cada criança recebe?', conta: '10 ÷ 5', objeto: 'lapis' },
      { texto: 'São 4 peixes divididos igualmente em 2 aquários. Quantos peixes ficam em cada aquário?', conta: '4 ÷ 2', objeto: 'peixe' },
      { texto: 'Quanto é 6 ÷ 3?', conta: '6 ÷ 3', objeto: 'estrela' },
    ],
    2: [
      { texto: 'Quanto é 20 ÷ 4?', conta: '20 ÷ 4' },
      { texto: 'Os 24 alunos formaram 3 grupos iguais. Quantos alunos há em cada grupo?', conta: '24 ÷ 3' },
      { texto: 'Quanto é 30 ÷ 5?', conta: '30 ÷ 5' },
      { texto: 'Foram colocadas 18 laranjas em 2 cestas iguais. Quantas laranjas há em cada cesta?', conta: '18 ÷ 2' },
      { texto: 'Quanto é 28 ÷ 4?', conta: '28 ÷ 4' },
      { texto: 'Foram repartidos 35 lápis entre 5 estojos iguais. Quantos lápis há em cada estojo?', conta: '35 ÷ 5' },
    ],
    3: [
      { texto: 'As 24 figurinhas foram divididas igualmente entre 4 amigos. Quantas figurinhas cada um recebeu?', conta: '24 ÷ 4' },
      { texto: 'Quanto é 36 ÷ 4?', conta: '36 ÷ 4' },
      { texto: 'Os 45 alunos vão sentar em 5 fileiras iguais. Quantos alunos ficam em cada fileira?', conta: '45 ÷ 5' },
      { texto: 'Quanto é 32 ÷ 4?', conta: '32 ÷ 4' },
      { texto: 'Foram guardados 40 lápis em caixas com 5 lápis cada. Quantas caixas foram usadas?', conta: '40 ÷ 5', explicacao: '40 ÷ 5 = 8. Fazendo grupos de 5 lápis, formamos 8 caixas.' },
      { texto: 'A mãe tinha 30 biscoitos e dividiu igualmente entre 3 filhos. Quantos biscoitos cada filho ganhou?', conta: '30 ÷ 3' },
    ],
  },
};

// ---------------------------------------------------------------- PORTUGUÊS
// [enunciado, resposta certa, [3 alternativas erradas], explicação, texto de apoio?]
export const portugues = {
  conjugacao: {
    1: [
      ['Na frase "O menino corre no parque", qual palavra mostra uma ação?', 'corre', ['menino', 'parque', 'no'], 'Correr é uma ação. Palavras que mostram ações são verbos.'],
      ['Qual destas palavras é uma ação?', 'pular', ['bola', 'casa', 'azul'], 'Pular é algo que a gente faz. Por isso, é um verbo.'],
      ['"Ontem eu brinquei." Quando isso aconteceu?', 'Já aconteceu (passado)', ['Está acontecendo (presente)', 'Ainda vai acontecer (futuro)', 'Nunca acontece'], 'A palavra "ontem" mostra que a ação já aconteceu. É o passado.'],
      ['"Amanhã eu vou nadar." Quando isso vai acontecer?', 'Ainda vai acontecer (futuro)', ['Já aconteceu (passado)', 'Está acontecendo (presente)', 'Nunca acontece'], 'A palavra "amanhã" mostra que a ação ainda vai acontecer. É o futuro.'],
      ['Complete: Hoje eu ___ suco.', 'bebo', ['bebi', 'beberei', 'beberam'], '"Hoje" pede o presente: eu bebo.'],
      ['Na frase "A gata dorme no sofá", qual palavra mostra uma ação?', 'dorme', ['gata', 'sofá', 'no'], 'Dormir é uma ação. "Dorme" é o verbo da frase.'],
      ['Complete: Ontem eu ___ bolo.', 'comi', ['como', 'comerei', 'comem'], '"Ontem" pede o passado: eu comi.'],
      ['Qual destas palavras é um verbo?', 'cantar', ['música', 'feliz', 'cadeira'], 'Cantar é uma ação. Verbos mostram ações.'],
    ],
    2: [
      ['Complete: Nós ___ na escola.', 'estudamos', ['estudo', 'estuda', 'estudam'], 'Com "nós", o verbo termina em -mos: nós estudamos.'],
      ['Complete: Eles ___ muito rápido.', 'correm', ['corro', 'corre', 'corremos'], 'Com "eles", o verbo termina em -m: eles correm.'],
      ['Complete: Ontem a professora ___ uma história.', 'contou', ['conta', 'contará', 'contaram'], '"Ontem" pede o passado, e "a professora" é uma pessoa só: ela contou.'],
      ['Complete: Amanhã eu ___ minha avó.', 'vou visitar', ['visitei', 'visitava', 'visitaram'], '"Amanhã" pede o futuro: eu vou visitar.'],
      ['Qual frase está no passado?', 'Eu dormi cedo.', ['Eu durmo cedo.', 'Eu vou dormir cedo.', 'Eu dormirei cedo.'], '"Dormi" mostra uma ação que já aconteceu.'],
      ['Qual frase está no futuro?', 'Nós vamos viajar.', ['Nós viajamos ontem.', 'Nós estamos viajando.', 'Nós viajávamos muito.'], '"Vamos viajar" mostra uma ação que ainda vai acontecer.'],
      ['Complete: Você ___ bem de bicicleta.', 'anda', ['ando', 'andam', 'andamos'], 'Com "você", usamos a mesma forma de "ele": você anda.'],
      ['Complete: Ontem eu ___ corda.', 'pulei', ['pulo', 'pularei', 'pulam'], '"Ontem" pede o passado: eu pulei.'],
    ],
    3: [
      ['Complete: Os alunos ___ a lição amanhã.', 'farão', ['fizeram', 'fez', 'faço'], '"Amanhã" pede o futuro, e "os alunos" são várias pessoas: eles farão.'],
      ['Qual é o verbo da frase "Minha irmã escreveu uma carta bonita"?', 'escreveu', ['carta', 'bonita', 'irmã'], '"Escreveu" é a ação que a irmã fez.'],
      ['Na frase "Minha irmã escreveu uma carta", o verbo está em qual tempo?', 'Passado', ['Presente', 'Futuro', 'A frase não tem verbo'], '"Escreveu" mostra que a ação já aconteceu.'],
      ['Complete: Ontem eu e meu pai ___ uma pipa.', 'fizemos', ['faremos', 'faz', 'fizeram'], '"Eu e meu pai" é o mesmo que "nós", e "ontem" pede o passado: nós fizemos.'],
      ['Complete: Tu ___ muito bem!', 'cantas', ['canto', 'cantamos', 'cantam'], 'Com "tu", o verbo termina em -s: tu cantas.'],
      ['Qual frase tem o verbo no presente?', 'A Lua brilha no céu.', ['A Lua brilhou ontem.', 'A Lua vai brilhar amanhã.', 'A Lua brilhará à noite.'], '"Brilha" mostra algo que acontece agora.'],
      ['Passe para o passado: "Eu corro no parque."', 'Eu corri no parque.', ['Eu correrei no parque.', 'Eu vou correr no parque.', 'Eu corremos no parque.'], 'No passado, "eu corro" vira "eu corri".'],
      ['Na frase "Nós plantaremos flores", quando a ação acontece?', 'No futuro', ['No passado', 'No presente', 'Nunca'], '"Plantaremos" mostra uma ação que ainda vai acontecer.'],
    ],
  },
  tonica: {
    1: [
      ['Qual é a sílaba mais forte em BOR-BO-LE-TA?', 'LE', ['BOR', 'BO', 'TA'], 'Fale devagar: bor-bo-LE-ta. A voz fica mais forte no LE.'],
      ['Qual é a sílaba mais forte em BRI-GA-DEI-RO?', 'DEI', ['BRI', 'GA', 'RO'], 'Fale devagar: bri-ga-DEI-ro. A voz fica mais forte no DEI.'],
      ['Qual é a sílaba mais forte em CHO-CO-LA-TE?', 'LA', ['CHO', 'CO', 'TE'], 'Fale devagar: cho-co-LA-te. A voz fica mais forte no LA.'],
      ['Qual é a sílaba mais forte em A-BA-CA-TE?', 'CA', ['A', 'BA', 'TE'], 'Fale devagar: a-ba-CA-te. A voz fica mais forte no CA.'],
      ['Qual é a sílaba mais forte em TAR-TA-RU-GA?', 'RU', ['TAR', 'TA', 'GA'], 'Fale devagar: tar-ta-RU-ga. A voz fica mais forte no RU.'],
      ['Qual é a sílaba mais forte em TE-LE-FO-NE?', 'FO', ['TE', 'LE', 'NE'], 'Fale devagar: te-le-FO-ne. A voz fica mais forte no FO.'],
      ['Qual é a sílaba mais forte em E-LE-FAN-TE?', 'FAN', ['E', 'LE', 'TE'], 'Fale devagar: e-le-FAN-te. A voz fica mais forte no FAN.'],
      ['Qual é a sílaba mais forte em COM-PU-TA-DOR?', 'DOR', ['COM', 'PU', 'TA'], 'Fale devagar: com-pu-ta-DOR. A voz fica mais forte no DOR, a última sílaba.'],
    ],
    2: [
      ['Em qual palavra a sílaba mais forte é a última?', 'café', ['bola', 'mesa', 'livro'], 'Em ca-FÉ, a sílaba mais forte é a última.'],
      ['Qual palavra é oxítona (sílaba mais forte no fim)?', 'sofá', ['casa', 'janela', 'gato'], 'Em so-FÁ, a sílaba mais forte é a última. Por isso, é oxítona.'],
      ['Em qual palavra a sílaba mais forte é a antepenúltima?', 'lâmpada', ['caneta', 'jacaré', 'sapato'], 'Em LÂM-pa-da, a sílaba mais forte é a antepenúltima, como no meu nome!'],
      ['A palavra JA-CA-RÉ tem a sílaba mais forte em RÉ, a última. Ela é:', 'Oxítona', ['Paroxítona', 'Proparoxítona', 'Monossílaba'], 'Quando a sílaba mais forte é a última, a palavra é oxítona.'],
      ['A palavra ME-NI-NO tem a sílaba mais forte em NI, a penúltima. Ela é:', 'Paroxítona', ['Oxítona', 'Proparoxítona', 'Monossílaba'], 'Quando a sílaba mais forte é a penúltima, a palavra é paroxítona.'],
      ['Qual é a sílaba mais forte em A-BA-CA-XI?', 'XI', ['A', 'BA', 'CA'], 'Fale devagar: a-ba-ca-XI. A voz fica mais forte no XI.'],
      ['Qual é a sílaba mais forte em PI-RU-LI-TO?', 'LI', ['PI', 'RU', 'TO'], 'Fale devagar: pi-ru-LI-to. A voz fica mais forte no LI.'],
      ['Qual destas palavras é proparoxítona?', 'música', ['jacaré', 'sapato', 'boneca'], 'Em MÚ-si-ca, a sílaba mais forte é a antepenúltima. Por isso, é proparoxítona.'],
    ],
    3: [
      ['A palavra LÂM-PA-DA é:', 'Proparoxítona', ['Oxítona', 'Paroxítona', 'Monossílaba'], 'Em LÂM-pa-da, a sílaba mais forte é a antepenúltima. Por isso, é proparoxítona.'],
      ['Qual grupo tem só palavras oxítonas?', 'café, sofá, jacaré', ['bola, casa, mesa', 'música, lâmpada, médico', 'café, bola, música'], 'Café, sofá e jacaré têm a sílaba mais forte no fim.'],
      ['Qual grupo tem só palavras paroxítonas?', 'escola, caderno, janela', ['você, avó, picolé', 'árvore, pássaro, número', 'sofá, caderno, árvore'], 'Es-CO-la, ca-DER-no e ja-NE-la têm a sílaba mais forte na penúltima.'],
      ['Qual destas palavras é paroxítona?', 'lápis', ['café', 'pássaro', 'robô'], 'Em LÁ-pis, a sílaba mais forte é a penúltima. Por isso, é paroxítona.'],
      ['Na palavra ÁR-VO-RE, a sílaba mais forte é a antepenúltima. Por isso, ela é:', 'Proparoxítona', ['Oxítona', 'Paroxítona', 'Monossílaba'], 'Sílaba mais forte na antepenúltima: proparoxítona.'],
      ['Em qual palavra a sílaba mais forte NÃO é a penúltima?', 'picolé', ['escola', 'menino', 'sapato'], 'Em pi-co-LÉ, a sílaba mais forte é a última.'],
      ['Qual palavra é oxítona, como CAFÉ?', 'robô', ['bola', 'pássaro', 'caneta'], 'Em ro-BÔ, assim como em ca-FÉ, a sílaba mais forte é a última.'],
      ['Qual é a sílaba mais forte em MA-TE-MÁ-TI-CA?', 'MÁ', ['MA', 'TE', 'TI'], 'Fale devagar: ma-te-MÁ-ti-ca. A voz fica mais forte no MÁ.'],
    ],
  },
  interpretacao: {
    1: [
      ['Qual é a cor do gato?', 'Branco', ['Preto', 'Cinza', 'Amarelo'], 'O texto diz que Lia tem um gato branco.', 'Lia tem um gato branco. O nome dele é Floco.'],
      ['Com quem Rafa foi ao parque?', 'Com a mãe', ['Com o pai', 'Com a avó', 'Sozinho'], 'O texto diz que Rafa foi ao parque com a mãe.', 'Rafa foi ao parque com a mãe. Ele andou de balanço.'],
      ['O que Bruno comeu no lanche?', 'Uma banana', ['Uma maçã', 'Um pão', 'Um bolo'], 'O texto diz que Bruno comeu uma banana.', 'Bruno comeu uma banana no lanche.'],
      ['Por que Nina pegou o guarda-chuva?', 'Porque está chovendo', ['Porque está calor', 'Porque vai à praia', 'Porque está com fome'], 'O texto conta que está chovendo. Por isso, Nina pegou o guarda-chuva.', 'Está chovendo. Nina pegou o guarda-chuva.'],
      ['Do que o cachorro Pipoca gosta?', 'De correr atrás da bola', ['De dormir na cama', 'De tomar banho', 'De comer bolo'], 'O texto diz que Pipoca gosta de correr atrás da bola.', 'O cachorro Pipoca gosta de correr atrás da bola.'],
      ['Quantos carrinhos Tiago tem?', 'Três', ['Dois', 'Quatro', 'Um'], 'Um azul, um verde e um vermelho: são três carrinhos.', 'Tiago tem três carrinhos: um azul, um verde e um vermelho.'],
      ['Em que dia foi a festa de Clara?', 'No sábado', ['No domingo', 'Na segunda-feira', 'Na sexta-feira'], 'O texto diz que a festa foi no sábado.', 'A festa de Clara foi no sábado. Teve bolo de chocolate.'],
      ['O que Paulo fazia todo dia?', 'Regava a terra', ['Colhia frutas', 'Pintava a casa', 'Lia um livro'], 'O texto diz que todo dia Paulo regava a terra.', 'Paulo plantou uma semente. Todo dia ele regava a terra.'],
      ['Como Sofia foi para a escola?', 'De ônibus', ['A pé', 'De bicicleta', 'De carro'], 'O texto diz que Sofia foi de ônibus.', 'Sofia acordou cedo e foi para a escola de ônibus.'],
    ],
    2: [
      ['O que Davi e Ana fizeram primeiro?', 'Misturaram os ovos e a farinha', ['Levaram o bolo ao forno', 'Comeram o bolo', 'Lavaram a louça'], 'A palavra "primeiro" mostra o que veio antes: misturar os ovos e a farinha.', 'Davi e Ana fizeram um bolo. Primeiro, misturaram os ovos e a farinha. Depois, levaram o bolo ao forno.'],
      ['Como era a tartaruga Tita?', 'Lenta, mas não desistia', ['Rápida e cansada', 'Brava e preguiçosa', 'Pequena e medrosa'], 'O texto diz que Tita era lenta, mas nunca desistia.', 'A tartaruga Tita era muito lenta, mas nunca desistia. Ela chegou ao fim da trilha depois de todos.'],
      ['Por que Júlia emprestou o lápis?', 'Porque Caio esqueceu o dele', ['Porque o lápis quebrou', 'Porque Caio pediu um caderno', 'Porque Júlia não gostava do lápis'], 'Caio tinha esquecido o lápis dele. Por isso, Júlia emprestou o seu.', 'Na escola, Júlia emprestou seu lápis para Caio, que tinha esquecido o dele.'],
      ['Onde o passarinho fez o ninho?', 'Na árvore do quintal', ['No telhado', 'Na janela', 'No jardim da escola'], 'O texto diz que o ninho foi feito na árvore do quintal.', 'O passarinho fez um ninho na árvore do quintal. Logo nasceram três filhotes.'],
      ['Onde Marcos achou a bola?', 'Embaixo da cama', ['Na sala', 'Na cozinha', 'No quintal'], 'Ele procurou na sala e na cozinha, mas achou embaixo da cama.', 'Marcos perdeu sua bola. Ele procurou na sala e na cozinha. Depois, achou a bola embaixo da cama.'],
      ['Como Lucas estava?', 'Triste', ['Feliz', 'Com raiva', 'Com sono'], 'O texto diz que Lucas estava triste porque o amigo mudou de cidade.', 'Lucas estava triste porque seu amigo mudou de cidade. Então, ele escreveu uma carta para o amigo.'],
      ['O que as crianças fizeram depois de comer?', 'Jogaram bola', ['Levaram suco', 'Foram dormir', 'Fizeram sanduíches'], 'A palavra "depois" mostra o que veio em seguida: jogaram bola.', 'No piquenique, as crianças levaram suco, frutas e sanduíches. Depois de comer, jogaram bola.'],
      ['Sobre o que era a história da professora?', 'Sobre um dragão gentil', ['Sobre uma princesa brava', 'Sobre um gato perdido', 'Sobre uma viagem à praia'], 'O texto diz que a história era sobre um dragão gentil.', 'A professora pediu silêncio porque ia contar uma história sobre um dragão gentil.'],
      ['Quem é mais velho?', 'Lia', ['Beto', 'Os dois têm a mesma idade', 'O texto não diz'], 'Lia tem 11 anos e Beto tem 8. Lia é mais velha.', 'Beto tem 8 anos. Sua irmã, Lia, é mais velha: tem 11 anos.'],
    ],
    3: [
      ['Por que os netos correm para a cozinha?', 'Por causa do cheiro gostoso do pão', ['Porque estão com sono', 'Porque a vovó chamou para lavar a louça', 'Porque querem brincar lá fora'], 'O pão deixa a casa com um cheiro gostoso, e os netos correm para a cozinha.', 'Todo sábado, vovó Rosa faz pão caseiro. A casa fica com um cheiro gostoso, e os netos correm para a cozinha.'],
      ['Qual é a ideia principal do texto?', 'O esforço de Pedro para a corrida', ['Pedro não gosta de correr', 'A escola de Pedro é grande', 'Pedro ganhou o primeiro lugar'], 'O texto conta como Pedro treinou e ficou orgulhoso do seu esforço.', 'Pedro queria ganhar a corrida da escola. Por isso, treinou todos os dias depois da aula. No dia da corrida, chegou em segundo lugar e ficou orgulhoso do seu esforço.'],
      ['O que o texto mostra?', 'Que o trabalho em grupo deu resultado', ['Que ninguém cuidou da horta', 'Que a horta não cresceu', 'Que a turma comprou verduras no mercado'], 'Cada aluno cuidou de uma parte, e todos colheram juntos.', 'A turma plantou uma horta. Cada aluno cuidou de uma parte. Depois de dois meses, colheram alfaces e cenouras para o lanche.'],
      ['O que Mia imaginou que ia acontecer?', 'Que ia chover', ['Que ia fazer muito calor', 'Que a escola estava fechada', 'Que ia ganhar um presente'], 'Céu escuro e cheio de nuvens é sinal de chuva. Por isso, ela pegou a capa.', 'Mia olhou pela janela: o céu estava escuro e cheio de nuvens. Ela pegou a capa de chuva antes de sair.'],
      ['Que atitude Caio teve?', 'Foi gentil e chamou o colega para brincar', ['Ignorou o colega', 'Brigou com o colega', 'Foi embora para casa'], 'Caio viu o colega sozinho e o convidou para brincar. Foi uma atitude gentil.', 'Na hora do recreio, Caio viu um colega sozinho. Ele se aproximou e chamou o colega para brincar.'],
      ['Quem ajudou o sapo Juca?', 'A garça', ['O peixe', 'A tartaruga', 'Ninguém'], 'A garça ofereceu ajuda e levou Juca nas costas.', 'O sapo Juca queria atravessar o rio, mas não sabia nadar bem. A garça ofereceu ajuda, e ele atravessou nas costas dela.'],
      ['O que aconteceu com o sorvete?', 'Derreteu por causa do calor', ['Congelou ainda mais', 'Alguém comeu tudo', 'Virou um bolo'], 'Fora da geladeira, na tarde quente, o sorvete virou líquido: derreteu.', 'Laura deixou o sorvete fora da geladeira durante a tarde quente. Quando voltou, o pote estava cheio de líquido.'],
      ['Por que os moradores agradeceram?', 'Porque os bombeiros apagaram o fogo', ['Porque os bombeiros chegaram atrasados', 'Porque houve uma festa', 'Porque a casa foi pintada'], 'Os bombeiros apagaram o fogo e ninguém se machucou.', 'Os bombeiros chegaram rápido, apagaram o fogo e ninguém se machucou. Os moradores agradeceram muito.'],
      ['Qual é a ideia principal do texto?', 'Juntar dinheiro com paciência ajudou Tom', ['Tom ganhou a bicicleta de presente', 'Tom perdeu o cofrinho', 'Tom não gostava de bicicleta'], 'Tom guardou moedas durante um ano e conseguiu comprar a bicicleta.', 'Tom guardou suas moedas no cofrinho durante um ano. No fim, comprou a bicicleta que tanto queria.'],
    ],
  },
};

// ---------------------------------------------------------------- COM IMAGENS
// Questões em que as alternativas são imagens (grupos de objetos desenhados)
// ou misturam texto e imagem. O narrador lê só o rótulo ("Alternativa B.")
// quando a alternativa é apenas imagem, e lê o texto quando ele existe.
// imagem: { objeto, grupos: [quantidade em cada grupo] }
const img = (objeto, ...grupos) => ({ objeto, grupos });

export const comImagens = [
  {
    conteudo: 'adicao',
    nivel: 1,
    texto: 'Qual imagem mostra 5 maçãs?',
    alternativas: [{ imagem: img('maca', 4) }, { imagem: img('maca', 5) }, { imagem: img('maca', 6) }, { imagem: img('maca', 3) }],
    correta: 1,
    explicacao: 'Contando uma por uma: 1, 2, 3, 4, 5. A imagem certa tem 5 maçãs.',
  },
  {
    conteudo: 'adicao',
    nivel: 1,
    texto: 'Lia tem 2 bolas e ganhou mais 2. Com quantas bolas ela ficou?',
    alternativas: [
      { texto: '3', imagem: img('bola', 3) },
      { texto: '5', imagem: img('bola', 5) },
      { texto: '2', imagem: img('bola', 2) },
      { texto: '4', imagem: img('bola', 4) },
    ],
    correta: 3,
    explicacao: '2 + 2 = 4. Juntando as 2 bolas com mais 2 bolas, ficamos com 4 bolas.',
  },
  {
    conteudo: 'adicao',
    nivel: 1,
    texto: 'Qual opção tem 3 lápis?',
    alternativas: [{ texto: '2 lápis' }, { imagem: img('lapis', 4) }, { imagem: img('lapis', 3) }, { texto: '5 lápis' }],
    correta: 2,
    explicacao: 'Contando os lápis da alternativa C: 1, 2, 3. São 3 lápis.',
  },
  {
    conteudo: 'subtracao',
    nivel: 1,
    texto: 'Havia 5 flores. Bia pegou 2. Qual imagem mostra as flores que sobraram?',
    alternativas: [{ imagem: img('flor', 3) }, { imagem: img('flor', 2) }, { imagem: img('flor', 5) }, { imagem: img('flor', 4) }],
    correta: 0,
    explicacao: '5 − 2 = 3. Tirando 2 das 5 flores, sobram 3 flores.',
  },
  {
    conteudo: 'multiplicacao',
    nivel: 1,
    texto: 'Qual imagem mostra 2 grupos com 3 estrelas em cada um?',
    alternativas: [{ imagem: img('estrela', 2, 2) }, { imagem: img('estrela', 3, 3, 3) }, { imagem: img('estrela', 3, 3) }, { imagem: img('estrela', 2, 2, 2) }],
    correta: 2,
    explicacao: '2 × 3 = 6. São 2 grupos, e cada grupo tem 3 estrelas.',
  },
  {
    conteudo: 'divisao',
    nivel: 1,
    texto: 'São 6 peixes para 2 aquários iguais. Quantos peixes ficam em cada aquário?',
    alternativas: [
      { texto: '2', imagem: img('peixe', 2) },
      { texto: '4', imagem: img('peixe', 4) },
      { texto: '6', imagem: img('peixe', 6) },
      { texto: '3', imagem: img('peixe', 3) },
    ],
    correta: 3,
    explicacao: '6 ÷ 2 = 3. Repartindo 6 peixes em 2 aquários iguais, cada um fica com 3.',
  },
];
