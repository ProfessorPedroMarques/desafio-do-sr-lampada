<div align="center">

<img src="client/public/img/logo-ary-gomes.jpg" alt="Logo PEI Ary Gomes" width="140">

# Desafio do Sr. Lâmpada

**Jogo educacional presencial de Matemática e Língua Portuguesa, criado para a culminância do PEI Ary Gomes.**

Até cinco crianças jogam em sequência diante de uma tela compartilhada, guiadas pelo Sr. Lâmpada: um personagem em 3D que lê as perguntas, comemora os acertos e incentiva depois dos erros.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-3C873A)
![React](https://img.shields.io/badge/React-19-4E3D7A)
![Three.js](https://img.shields.io/badge/Three.js-3D-2E4A6B)
![Testes](https://img.shields.io/badge/testes-24%20passando-6FA585)

### [Jogar agora: desafio-do-sr-lampada.onrender.com](https://desafio-do-sr-lampada.onrender.com)

<img src="docs/imagens/01-inicio.jpg" alt="Tela inicial do Desafio do Sr. Lâmpada" width="720">

</div>

---

## Sumário

- [Jogue na web](#jogue-na-web)
- [Fotos do jogo](#fotos-do-jogo)
- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Como a partida funciona](#como-a-partida-funciona)
- [Tecnologias](#tecnologias)
- [Instalação no Windows](#instalação-no-windows)
- [Usando na culminância](#usando-na-culminância)
- [Publicar na internet (Render)](#publicar-na-internet-render)
- [Painel do professor](#painel-do-professor)
- [Banco de questões](#banco-de-questões)
- [Resultados e banco de dados](#resultados-e-banco-de-dados)
- [Voz do Sr. Lâmpada](#voz-do-sr-lâmpada)
- [Acessibilidade](#acessibilidade)
- [Privacidade (LGPD)](#privacidade-lgpd)
- [Desenvolvimento e testes](#desenvolvimento-e-testes)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Solução de problemas](#solução-de-problemas)
- [Próximos passos](#próximos-passos)

## Jogue na web

O jogo está publicado e pode ser aberto em qualquer computador, no Microsoft Edge ou no Google Chrome:

**https://desafio-do-sr-lampada.onrender.com**

> No plano gratuito do Render, o serviço "dorme" depois de 15 minutos sem uso, e o acesso seguinte pode levar cerca de 1 minuto para abrir. Abra o link alguns minutos antes da apresentação.

## Fotos do jogo

| Tela inicial | Cadastro dos jogadores |
|---|---|
| <img src="docs/imagens/01-inicio.jpg" alt="Tela inicial com o Sr. Lâmpada e o botão Começar" width="420"> | <img src="docs/imagens/02-participantes.png" alt="Cadastro de quatro jogadores, cada um com nome e avatar" width="420"> |
| **Pergunta** | **Resposta certa** |
| <img src="docs/imagens/03-pergunta.jpg" alt="Pergunta de Matemática com quatro alternativas e cronômetro" width="420"> | <img src="docs/imagens/04-acerto.jpg" alt="Tela de acerto com pontos, bônus de rapidez e placar" width="420"> |
| **Painel do professor** | **Pódio final** |
| <img src="docs/imagens/05-painel-professor.jpg" alt="Painel do professor com o progresso de cada aluno" width="420"> | <img src="docs/imagens/06-podio.jpg" alt="Pódio em 3D com os três primeiros colocados" width="420"> |

## Sobre o projeto

O **Desafio do Sr. Lâmpada** foi pensado para crianças que estão abaixo do nível básico em Matemática e Língua Portuguesa. O jogo usa linguagem simples, perguntas curtas, exemplos do dia a dia, apoio visual e narração por voz.

O objetivo principal é a aprendizagem. A competição é saudável: nenhum erro tira pontos, não há telas vermelhas nem sons de reprovação, e o personagem valoriza a participação de todos.

O Sr. Lâmpada nasceu da logo da escola:

| Na logo | No jogo |
|---|---|
| Lâmpada com traço azul | Cabeça do personagem e cor de todos os contornos e ícones |
| Filamento em laço | O topete do Sr. Lâmpada |
| Lápis como base | O corpo dele, que se equilibra na ponta do lápis |
| Pincelada laranja | Anel de luz pintado à mão, atrás do personagem e no cronômetro |
| "Ary Gomes" em roxo | Cor dos títulos e do botão principal |

A proposta visual aprovada está na pasta [`proposta/`](proposta/).

## Funcionalidades

- Cadastro de **1 a 5 jogadores**, cada um com nome e um **avatar** escolhido numa galeria de 12 bichinhos (um avatar por criança).
- **Perguntas alternadas** entre os jogadores, rodada por rodada.
- **Matemática e Português intercalados** e garantidos pelo sistema.
- **Cronômetro de 20 segundos**, que só começa depois da leitura da pergunta.
- **Pontuação por dificuldade** (100, 200 e 300) com **bônus de rapidez** opcional.
- **Voz de desenho animado do Sr. Lâmpada**: original do jogo, mais aguda e animada, em português do Brasil, gerada **sem internet** pelo Piper. Há também a voz natural, e jeitos de falar diferentes para receber, ensinar e comemorar.
- **Voz sempre igual**: a voz nunca troca no meio do jogo. Se uma fala ainda estiver sendo preparada, o Sr. Lâmpada mostra "Só um instante" e o tempo da pergunta não corre.
- **Animações e transições suaves**: as telas se desfazem umas nas outras, o Sr. Lâmpada desliza entre as posições, as alternativas surgem em sequência, os pontos sobem como num programa de TV e o placar troca de posição deslizando.
- **Leitura completa, ágil e sincronizada**: o enunciado e as quatro alternativas (A, B, C e D) são lidos na ordem, com destaque na tela do que está sendo lido. O tempo só começa depois.
- **Leitura inteligente das alternativas**: alternativas que são imagens são anunciadas só pela letra ("Alternativa B."); imagens, nomes de arquivos e descrições técnicas nunca são narrados.
- **Sr. Lâmpada iluminado**: a cabeça brilha nas cores da logo, pulsa devagar enquanto espera, acompanha a voz quando fala e acende com partículas de luz nos acertos e no fim de cada rodada.
- **Trilha sonora original**: abertura, música das perguntas, suspense leve no tempo de resposta (fica mais intenso no final), vinheta de fim de rodada e música de encerramento. A música abaixa sozinha quando o Sr. Lâmpada fala.
- **Efeitos sonoros** suaves, que nunca tocam por cima da fala nem um por cima do outro.
- **Volumes separados** para voz, música e efeitos, além do volume geral. Dá para desligar a música e manter a narração.
- **Sr. Lâmpada em 3D** com seis expressões e versão 2D automática.
- **Pódio 3D** com números e letras em relevo.
- **Resultado individual**: pontos, acertos, erros, sem resposta, pontos por disciplina e aproveitamento.
- **Painel do professor**: pausar, retomar, reiniciar a rodada e acompanhar cada aluno sem interromper o jogo.
- **Modo Tranquilo** para alunos com sensibilidade sensorial.
- **Recuperação automática**: se a página recarregar, a partida volta pausada, com todos os pontos.
- **Funciona sem internet** depois de instalado.

## Como a partida funciona

1. O professor cadastra de 1 a 5 jogadores.
2. O Sr. Lâmpada apresenta os jogadores e chama um de cada vez: "Agora é a vez de Maria!". O avatar da criança aparece na chamada, na pergunta, ao lado do Sr. Lâmpada, na pontuação, no placar e no pódio.
3. Todos respondem a pergunta 1, cada um na sua vez. Depois todos respondem a pergunta 2, e assim até a 10.

   ```
   Rodada 1 (Matemática):  Jogador 1 -> Jogador 2 -> Jogador 3 -> Jogador 4 -> Jogador 5
   Rodada 2 (Português):   Jogador 1 -> Jogador 2 -> Jogador 3 -> Jogador 4 -> Jogador 5
   ...
   Rodada 10 (Português):  Jogador 1 -> Jogador 2 -> Jogador 3 -> Jogador 4 -> Jogador 5
   ```

4. As rodadas ímpares são de Matemática e as pares de Português. Cada criança responde **5 perguntas de cada**.
5. As alternativas têm letra (A, B, C, D) e forma colorida. Algumas questões do nível fácil usam imagens nas alternativas, por exemplo "Qual imagem mostra 5 maçãs?".
6. Na mesma rodada, cada criança recebe uma pergunta **diferente**, para ninguém aproveitar a resposta do colega. Mas todas são da mesma disciplina, do mesmo conteúdo e do mesmo nível. Nenhuma pergunta se repete na partida.
7. Depois da leitura, a criança tem **20 segundos**. Se não responder, a pergunta fecha sozinha e vale 0.

### Pontuação

| Situação | Pontos |
|---|---|
| Acerto em pergunta fácil | 100 + bônus |
| Acerto em pergunta intermediária | 200 + bônus |
| Acerto em pergunta difícil | 300 + bônus |
| Erro | 0 |
| Tempo esgotado | 0 |

- **Bônus de rapidez** = (tempo restante / 20) x 50, ou seja, até 50 pontos. Exemplo: pergunta intermediária respondida com 10 segundos restantes vale 200 + 25 = 225. O professor pode desligar o bônus.
- **Modo progressivo** (padrão): cada criança responde 4 perguntas fáceis, 4 intermediárias e 2 difíceis.
- **Ranking final**: mais pontos. No empate, mais acertos. Se ainda empatar, menor tempo total de resposta. A velocidade nunca é o único critério. No placar durante a partida, o tempo não desempata, porque cada criança respondeu uma quantidade diferente de perguntas.

Uma partida com 5 jogadores tem 50 respostas e dura de **40 a 50 minutos** com a narração completa.

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Jogo | React 19, Vite, CSS |
| 3D | Three.js (personagem e pódio feitos em código, sem arquivos pesados) |
| Letras 3D | Fonte Fredoka convertida no navegador com opentype.js |
| Voz | Piper (voz neural offline `pt_BR-faber-medium`) e Web Speech API como alternativa |
| Música e efeitos | Web Audio API: trilhas originais compostas em código e sintetizadas na hora, sem arquivos de áudio |
| Servidor | Node.js e Express |
| Dados | Arquivos JSON ou PostgreSQL (opcional) |
| Testes | `node:test` |
| Fontes | Fredoka, Atkinson Hyperlegible e Nunito, instaladas com o jogo |

## Instalação no Windows

Você precisa do **Node.js 20 ou mais novo**. Baixe a versão LTS em https://nodejs.org.

Depois de baixar o projeto, abra o PowerShell na pasta dele e rode:

```powershell
npm install
```

```powershell
npm run build
```

Depois, instale a voz do Sr. Lâmpada (cerca de 90 MB, baixados do GitHub e do Hugging Face oficiais do Piper):

```powershell
npm run voz:instalar
```

E prepare as falas com antecedência. Na primeira vez, leva de 20 a 60 minutos, conforme o computador. Pode ser interrompido e retomado depois:

```powershell
npm run voz:preparar
```

> Se o PowerShell disser que a execução de scripts está desabilitada, veja [Solução de problemas](#solução-de-problemas).

## Usando na culminância

**Jeito mais fácil:** dê dois cliques no arquivo `Iniciar-Desafio-Sr-Lampada.cmd`, na pasta do projeto. Ele instala o que faltar, prepara o jogo, liga o servidor e abre o navegador em tela cheia. Deixe a janela preta aberta durante o evento; para desligar, feche-a.

Para ter um atalho com a logo da escola na área de trabalho:

```powershell
npm run atalho
```

Na primeira vez, o Windows pode perguntar se o Node.js pode usar a rede: clique em **Permitir**, para os tablets da escola conseguirem entrar.

**Pelo PowerShell**, inicie o servidor:

```powershell
npm start
```

Abra **http://localhost:3000** no Microsoft Edge ou no Google Chrome e aperte **F11** para tela cheia.

O servidor também mostra um endereço para outros aparelhos na rede da escola, como `http://192.168.0.10:3000`.

**Antes do evento:**
- Abra o painel do professor (ícone de ajustes, no canto superior direito) e clique em **Testar a voz**.
- Confira no painel se a voz em uso é a "voz offline do Sr. Lâmpada". Se não for, rode `npm run voz:instalar` e `npm run voz:preparar`.
- Confira o volume da caixa de som.
- O navegador só libera o áudio depois do primeiro clique. O botão **Começar** já cuida disso.

## Publicar na internet (Render)

O jogo também pode ficar num endereço na internet, para ser acessado de qualquer lugar. O arquivo [`render.yaml`](render.yaml) já traz a configuração.

1. Crie uma conta gratuita em https://render.com, entrando com a sua conta do GitHub.
2. No painel do Render, clique em **New** e depois em **Blueprint**.
3. Escolha o repositório `desafio-do-sr-lampada`. O Render lê o `render.yaml` e mostra o serviço que vai criar.
4. Quando ele pedir `PROFESSOR_SENHA`, escreva uma senha só sua. Ela protege o painel e os resultados, que têm os nomes das crianças. Deixe `DATABASE_URL` em branco, ou veja o item 7.
5. Clique em **Apply**. A primeira montagem leva alguns minutos. No fim, o Render mostra o endereço. O deste projeto é **https://desafio-do-sr-lampada.onrender.com**.
6. A cada novo envio para o GitHub (`git push`), o Render atualiza o jogo sozinho.
7. *(Opcional)* Para guardar os resultados de forma permanente, crie no Render um **PostgreSQL** e cole o endereço dele (*Internal Database URL*) em `DATABASE_URL`, nas configurações do serviço. Sem banco, os resultados se perdem quando o serviço reinicia.

**Como fica na internet:**
- **Voz:** as 902 falas de desenho já vão prontas na pasta `server/vozes/`. Os nomes das crianças são gerados lá na hora.
- **Plano gratuito:**
  - o site "dorme" depois de 15 minutos parado, e o primeiro acesso seguinte leva cerca de 1 minuto;
  - a máquina é pequena, então o nome de cada criança pode demorar alguns segundos para ser falado na primeira vez.
- **Segurança:**
  - painel e resultados só com senha;
  - número de tentativas de senha limitado;
  - limites de uso por visitante para a geração de voz e o envio de resultados.

> Para o evento, prefira o computador da escola: funciona sem internet e responde na hora.

**Depois de mudar perguntas ou falas**, gere e empacote as vozes de novo antes de enviar ao GitHub:

```powershell
npm run voz:preparar
```

```powershell
npm run voz:empacotar
```

## Painel do professor

Abre pelo ícone de ajustes, em qualquer tela, sem interromper a partida.

| Seção | O que faz |
|---|---|
| Partida | Pausar, retomar, pular a leitura, reiniciar a rodada (com confirmação), cancelar e editar os jogadores |
| Progresso dos alunos | Perguntas feitas, acertos, erros, sem resposta e pontos de cada criança, ao vivo |
| Regras da partida | Bônus de rapidez e dificuldade (progressiva, só fáceis, só intermediárias ou só difíceis). Valem a partir da próxima partida |
| Voz e sons | Narração, música e efeitos (liga/desliga), volumes geral, da voz, da música e dos efeitos, escolha da voz, voz em uso e botão de teste |
| Acessibilidade | Modo Tranquilo, marcação do tempo no Modo Tranquilo e personagem em 2D |

## Banco de questões

São **156 questões** originais, em [`server/data/questoes.json`](server/data/questoes.json):

| Disciplina | Conteúdos | Fácil | Intermediária | Difícil |
|---|---|---|---|---|
| Matemática | Adição, subtração, multiplicação, divisão | 31 (6 com imagens) | 25 | 25 |
| Português | Verbos, sílaba tônica, interpretação de texto | 25 | 25 | 25 |

São pelo menos 25 questões por nível em cada disciplina: o suficiente para uma partida de 5 jogadores sem repetição, mesmo com a dificuldade fixa. As questões fáceis de Matemática têm desenhos de apoio (maçãs, bolas, flores, lápis, peixes, estrelas). Cada questão traz enunciado, quatro alternativas, resposta, explicação e texto de narração.

**Para editar ou acrescentar questões**, altere [`server/db/fonte-questoes.js`](server/db/fonte-questoes.js) e rode:

```powershell
npm run questoes
```

O gerador calcula as respostas de Matemática, cria as alternativas erradas, varia a posição da resposta certa e prepara o texto da narração. Depois, rode `npm run build` e reinicie o servidor.

## Resultados e banco de dados

Ao fim de cada partida, o resultado é enviado ao servidor uma única vez.

**Sem configuração nenhuma**, os resultados ficam em `server/data/partidas.json`. Esse arquivo não vai para o GitHub.

**Para usar o PostgreSQL:**

1. Crie o banco:

   ```powershell
   createdb -U postgres sr_lampada
   ```

2. Copie o arquivo de exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Abra o `.env` e preencha a linha `DATABASE_URL` com o seu usuário e senha.
4. Rode `npm start`. As tabelas e as 150 questões são criadas na primeira execução.

A estrutura das tabelas está em [`server/db/schema.sql`](server/db/schema.sql).

## Voz do Sr. Lâmpada

A voz padrão é a **voz de desenho animado do Sr. Lâmpada**, original do jogo. Ela é **neural e offline**: o [Piper](https://github.com/rhasspy/piper), um programa livre de síntese de voz, com a voz `pt_BR-faber-medium`. Ela roda no computador do jogo, sem internet e sem custo.

**Instalação.** `npm run voz:instalar` baixa o Piper e a voz para a pasta `ferramentas/`, que fica fora do Git.

**Voz de desenho animado.** O Piper gera a fala um pouco mais lenta, e o arquivo é marcado para tocar 30% mais rápido (só o cabeçalho do WAV muda). O ritmo fica normal, mas a voz fica mais aguda e com jeito de personagem. Não há filtros nem processamento extra. No painel do professor dá para trocar para a **voz natural**.

> Vozes de personagens de terceiros (por exemplo, de desenhos famosos) não são usadas: elas pertencem aos estúdios e aos dubladores. O Sr. Lâmpada tem voz própria.

**Velocidade.** A fala é mais ágil, mas sem acelerar o áudio: o próprio modelo pronuncia cada som em menos tempo (`length_scale` entre 0,92 e 1,0). As pausas entre frases são curtas (0,15 a 0,25 s), e o próximo trecho já fica carregado enquanto o anterior toca, para não haver intervalo entre o enunciado e as alternativas.

**Jeitos de falar.** O Sr. Lâmpada fala de três jeitos, ajustados nos parâmetros do próprio modelo neural (ritmo, variação e pausas), sem filtros sobre o som:

| Estilo | Quando |
|---|---|
| Acolhedor | Boas-vindas, chamada do jogador, respostas a erros e tempo esgotado |
| Didático | Perguntas, alternativas e explicações (claro e ágil) |
| Animado | Acertos e comemoração final |

**Falas preparadas.** Gerar uma fala leva mais ou menos o tempo dela, ou mais num computador lento. Por isso:
- o servidor do jogo, ao ligar, gera sozinho e em segundo plano as falas que faltam. O painel do professor mostra quantas já estão prontas;
- `npm run voz:preparar` gera tudo de uma vez, mais rápido, com o jogo fechado (para a voz natural, use `npm run voz:preparar -- --timbre=natural`). Os áudios ficam em `server/cache-voz/`;
- Os nomes das crianças são preparados enquanto são digitados.
- ao começar a partida, todas as perguntas dela entram na fila de preparação, e as duas próximas têm prioridade.

**A voz nunca troca no meio do jogo.** Se um áudio ainda não estiver pronto, o Sr. Lâmpada espera (a tela mostra "Só um instante") e o cronômetro não corre. A voz do navegador só é usada se o professor escolher no painel, ou se a voz offline não estiver instalada.

**Outras vozes.** No painel do professor dá para escolher uma voz do navegador. No Microsoft Edge, a voz **Antonio (neural)** é muito natural, mas precisa de internet.

**Leitura inteligente.** Antes de ir para a voz, cada pergunta é separada em enunciado, letra de cada alternativa, texto que pode ser falado e elementos visuais. Uma alternativa só com imagem vira "Alternativa B."; com texto, vira "Alternativa B: 25 graus.". Só restos técnicos são retirados (nomes de arquivos, endereços, marcações de imagem). Palavras de verdade, como "triângulo" numa resposta escrita, continuam sendo lidas.

**Garantias da leitura:**
- O enunciado e as quatro alternativas são lidos inteiros, na ordem, com destaque na tela do que está sendo lido.
- Uma fala só começa quando a anterior termina, e uma fala interrompida nunca volta a tocar.
- O tempo de 20 segundos só começa quando a última alternativa termina.
- A voz espera os efeitos sonoros acabarem.
- Sem voz disponível, o jogo continua funcionando com o texto na tela.

**Gravações próprias (opcional).** As falas fixas (boas-vindas, acerto, erro, tempo esgotado, encerramento etc.) podem ser trocadas por áudios gravados:

1. Coloque os arquivos em `client/public/audio/falas/`.
2. Liste-os em [`manifest.json`](client/public/audio/falas/manifest.json), por exemplo `"acerto": "acerto.mp3"`.
3. Rode `npm run build`.

As falas com o nome das crianças continuam com a voz sintetizada.

## Trilha sonora e efeitos

Todas as músicas foram compostas para o jogo e são sintetizadas na hora pelo navegador: não há arquivos de música nem direitos de terceiros. Os instrumentos são suaves (sininhos, cordas dedilhadas, baixo redondo e percussão leve), sem vocais.

| Momento | O que toca |
|---|---|
| Início da partida | Fanfarra curta de abertura, que emenda na música das perguntas |
| Chamada e leitura da pergunta | Música instrumental alegre, em volume baixo |
| Tempo de resposta | Suspense leve, com mais camadas e um pouco mais de ritmo conforme o tempo acaba |
| Acerto | A música sai; som de conquista, luz e estrelas no Sr. Lâmpada |
| Erro ou tempo esgotado | A música sai; som suave de orientação e fala de incentivo |
| Fim de rodada | Vinheta curta e celebração de luz |
| Encerramento | Música de celebração nos resultados e no pódio |

**Mesa de som.** O arquivo [`mixer.js`](client/src/audio/mixer.js) controla tudo:
- três canais (voz, música e efeitos), cada um com seu volume, mais o volume geral;
- a música abaixa para 20% enquanto o Sr. Lâmpada fala;
- só uma música por vez, com transições suaves;
- um efeito nunca toca por cima de outro;
- um compressor leve no fim evita picos de volume.

Nada toca antes do primeiro clique, como exigem os navegadores. No Modo Tranquilo, a música e os efeitos ficam mais baixos, o suspense não aumenta e não há partículas.

## Acessibilidade

Pensado também para alunos com TEA:

- Interface limpa, poucos elementos por tela e botões sempre nos mesmos lugares.
- Cores suaves com contraste de leitura adequado.
- Nada pisca. Não há tremores nem telas vermelhas.
- As alternativas têm cor **e** forma (círculo, triângulo, quadrado e estrela), para não depender só da cor.
- Botão **Ouvir de novo** em todas as perguntas.
- Navegação por teclado: as teclas 1 a 4 respondem.
- Foco visível e textos para leitores de tela.
- **Modo Tranquilo**: menos movimento, sem marcação do tempo e sons mais baixos, com a mesma disposição da tela.
- O jogo respeita a opção "reduzir movimento" do sistema operacional.

## Privacidade (LGPD)

- Só o primeiro nome ou apelido digitado é guardado. Não há sobrenome, foto nem dado de contato.
- Os resultados ficam apenas no computador da escola. O arquivo de resultados e o `.env` estão no `.gitignore` e não vão para o GitHub.
- Não há publicidade nem rastreadores. As fontes e as bibliotecas são instaladas com o jogo.

## Desenvolvimento e testes

Modo de desenvolvimento, com recarga automática:

```powershell
npm run dev
```

O jogo abre em http://localhost:5173 e o servidor em http://localhost:3000.

Testes automáticos:

```powershell
npm test
```

São 60 testes. Eles cobrem:
- partidas com 1, 2, 3, 4 e 5 jogadores, com 10 perguntas cada;
- alternância de jogadores e de disciplinas;
- cronômetro, pausa e recarga da página;
- pontuação de 100, 200 e 300, bônus e bônus desligado;
- respostas duplicadas ou fora do prazo;
- ranking e desempates;
- validação dos nomes;
- banco de questões e API do servidor;
- narrador: leitura completa e na ordem, sem sobreposição, cancelamento, perda do aviso de fim da fala, voz que não começa e voz que nunca troca;
- voz offline: rotas, validação, timbres separados, cabeçalho da voz de desenho e geração real de áudio com o Piper (quando instalado);
- leitura inteligente: figuras geométricas, alternativas mistas, restos técnicos e todas as 156 questões;
- modo internet: senha do professor, resultados protegidos e limite de tentativas;
- mesa de som e trilhas: uma música por vez, música abaixando na fala, volumes independentes, efeitos sem sobreposição e volume baixo das trilhas.

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run build` | Gera a versão final do jogo |
| `npm start` | Inicia o servidor em http://localhost:3000 |
| `npm run dev` | Modo de desenvolvimento |
| `npm test` | Roda os testes |
| `npm run questoes` | Gera o banco de questões a partir da fonte |
| `npm run voz:instalar` | Baixa a voz offline do Sr. Lâmpada (Piper) |
| `npm run voz:preparar` | Gera com antecedência as falas fixas e das questões |
| `npm run voz:empacotar` | Copia as falas prontas para `server/vozes/`, que vai para o GitHub |
| `npm run atalho` | Cria o atalho do jogo na área de trabalho |

## Estrutura de pastas

```
desafio-do-sr-lampada/
  client/                      jogo (React + Vite + Three.js)
    public/
      audio/falas/             gravações opcionais do Sr. Lâmpada
      img/                     logo da escola
    src/
      jogo/motor.js            regras da partida (funções puras e testadas)
      audio/                   narrador, falas, mesa de som, trilhas e efeitos
      tres-d/                  Sr. Lâmpada 3D e 2D, pódio 3D, letras 3D
      telas/                   início, participantes, partida, pódio, painel
      componentes/             botões, cronômetro, avatares, ícones
      estado/                  salvamento local e comunicação com o servidor
      estilos/                 identidade visual
  server/                      Node.js + Express
    src/app.js                 API: /api/questoes e /api/partidas
    src/armazenamento.js       PostgreSQL ou arquivos JSON
    src/voz.js                 voz neural offline (Piper), timbres, fila e cache
    src/preparacao.js          preparação automática das falas que faltam
    cache-voz/                 falas já geradas (fora do Git)
    vozes/                     falas de desenho prontas, que vão junto para a internet
    src/seguranca.js           senha do professor e limites de uso
    db/                        estrutura, questões e gerador
    data/questoes.json         banco de questões
  scripts/                     instalar e preparar a voz
  ferramentas/                 Piper e voz (baixados, fora do Git)
  tests/                       testes automáticos
  proposta/                    proposta de identidade visual
  .env.example                 modelo de configuração
  render.yaml                  configuração do deploy no Render
  Iniciar-Desafio-Sr-Lampada.cmd  liga o jogo com dois cliques
```

## Solução de problemas

**"A execução de scripts foi desabilitada neste sistema" ao rodar `npm`.** Libere scripts só para o seu usuário:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Ou use `npm.cmd` no lugar de `npm` (por exemplo, `npm.cmd start`).

**"Não consegui carregar as perguntas".** O servidor não está rodando. Abra o PowerShell na pasta do projeto e rode `npm start`.

**Porta 3000 ocupada.** Crie um `.env` com `PORT=3001` e acesse http://localhost:3001.

**O Sr. Lâmpada não fala.** Clique em qualquer lugar da tela, confira se a narração está ligada (ícone de alto-falante) e teste a voz no painel.

**A voz está robótica.** A voz offline não está instalada ou ainda não foi preparada. Rode `npm run voz:instalar` e `npm run voz:preparar`, e reinicie o servidor. O painel do professor mostra qual voz está em uso.

**"Concluído com falhas" no `voz:preparar`.** Rode o comando de novo: ele continua de onde parou.

**O `voz:preparar` está demorando.** Feche o jogo e outros programas enquanto ele roda. Num computador mais lento, preparar as falas leva cerca de 1 hora. Faça isso antes do evento.

**Computador lento.** Ative **Personagem em 2D** no painel do professor.

## Próximos passos

- Salas com código (PIN) para cada aluno jogar no próprio tablet, em tempo real.
- Login do professor.
- Relatórios por conteúdo e evolução individual ao longo das partidas.
- Cadastro de questões pela área do professor.

---

<div align="center">
Feito com carinho para os alunos do PEI Ary Gomes.
</div>
