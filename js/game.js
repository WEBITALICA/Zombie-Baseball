// ==========================================================
// Zombie Baseball — game.js
// Responsável por: controlar toda a partida (o "maestro")
// Vai conter: game loop, estados (jogando/pausado/game over),
// e a orquestração de Player, Zombie, Ball, UI, Score e Sound.
// ==========================================================

// TODO Etapa 5+: inicializar canvas, contexto 2D e o loop principal
// const canvas = document.getElementById('gameCanvas');
// const ctx = canvas.getContext('2d');



// Pega o elemento <canvas> do HTML e seu contexto de desenho 2D
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled =false;
// Cria o jogador numa posição inicial (vamos ajustar depois visualmente)
const player = new Player(350, 380);
const zombie= new Zombie(370,120); 

const ball = new Ball();
// Teclado: o navegador chama esta função a cada tecla apertada
window.addEventListener('keydown', function(event) {
  if (event.code === 'Space') {
    event.preventDefault(); // impede a página de rolar / apertar o botão focado
    if (gameState === 'playing') {
      player.swing(); // com o jogo parado, o Espaço não faz nada
    }
  } 
   if (event.code === 'KeyH') {
     showHitboxes = !showHitboxes;
   }
if (event.code === 'KeyR') {
  resetGame();
}

if (event.code === 'Escape') {
  togglePause();
}


  });
     
// Quando o zumbi soltar a bola, lança ela a partir da posição dele//
  // Quando o zumbi soltar a bola, lança ela a partir da posição dele

zombie.onThrow = function() {
  ball.throw(zombie.x + 16, zombie.y + 50);
};
 // Quando a bola passa direto, conta um strike
ball.onMiss = function() {
  strikes++;
  updateHud(); 

   if (strikes >= MAX_STRIKES) { 
        gameOver(); 

     
       
       }
};

       

   


// Loop principal do jogo: roda ~60x por segundo, agendado pelo navegador
// Guarda o timestamp do frame anterior, pra calcular quanto tempo passou
let lastTime = 0;
 


// Modo depuração: desenha as caixas de colisão. Liga/desliga com a tecla H.
let showHitboxes = false;

function drawHitbox(box, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.width, box.height);
}

// Placar
let score = 0;
let strikes = 0; 
const MAX_STRIKES = 3; 
const POINTS = { normal: 50, perfect: 100, homerun: 300 };
let gameState = 'playing'; // 'playing' ou 'gameover'

// Encerra a partida: congela a lógica e mostra a tela de Game Over
function gameOver() {
  gameState = 'gameover';
  document.getElementById('finalScore').textContent = 'Pontuação final: ' + score;
  document.getElementById('gameOverScreen').classList.remove('hidden');
}
// Reinicia a partida: zera o placar e devolve todo mundo ao estado inicial
function resetGame() {
  score = 0;
  strikes = 0;
  gameState = 'playing';

  ball.reset();
  zombie.changeAnimation('idle');
  player.changeAnimation('idle');

  updateHud();
  document.getElementById('gameOverScreen').classList.add('hidden');
  document.getElementById('pauseScreen').classList.add('hidden');

  // Tira o foco do botão clicado, pra o Espaço não "apertar" ele de novo
  document.activeElement.blur();
}

// Pausa ou retoma. Não faz nada se a partida já acabou.
function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    document.getElementById('pauseScreen').classList.remove('hidden');
  } else if (gameState === 'paused') {
    gameState = 'playing';
    document.getElementById('pauseScreen').classList.add('hidden');
  }
}

// Botões da página: passamos a função, sem parênteses
document.getElementById('restartBtn').addEventListener('click', resetGame);
document.getElementById('restartFromGameOver').addEventListener('click', resetGame);



// Escreve os números atuais nos elementos do HUD (os spans do index.html)
function updateHud() {
  document.getElementById('score').textContent = 'Pontuação: ' + score;
  document.getElementById('strikes').textContent = 'Strikes: ' + strikes;
}

// Teste AABB: true se os dois retângulos se sobrepõem
function overlaps(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}


// Loop principal do jogo: roda ~60x por segundo, agendado pelo navegador.
// "timestamp" é passado automaticamente pelo requestAnimationFrame — é o
// tempo (em milissegundos) desde que a página carregou.
function gameLoop(timestamp) {
  // Quanto tempo passou desde o frame anterior (em ms)
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp; 
  ctx.clearRect(0, 0, canvas.width, canvas.height);
   
 // Desenha uma camada de cenário SEM distorcer: calcula um único fator de
// escala (baseado na altura desejada) e aplica esse mesmo fator na
// largura também. Isso mantém a proporção original da imagem.
// Sobra de espaço na largura é centralizada.
function drawBackgroundLayer(img, destY, destHeight) {
  if (!img.complete || img.naturalWidth === 0) return;


  const scale = destHeight / img.naturalHeight;
  const destWidth = img.naturalWidth * scale;
  const destX = (canvas.width - destWidth) / 2; // centraliza horizontalmente

  ctx.drawImage(img, destX, destY, destWidth, destHeight);
} 
drawBackgroundLayerTiled(backgroundStands, 0, 220);
drawBackgroundLayer(backgroundField, 220, canvas.height - 220);
drawMound(); 




// Desenha o monte do zumbi, centralizado horizontalmente em relação a ele,
// e posicionado na altura dos pés dele.
function drawMound() {
  if (!mound.complete || mound.naturalWidth === 0) return;

  const scale = 4;
  const destWidth = mound.naturalWidth * scale;
  const destHeight = mound.naturalHeight * scale;

  const destX = zombie.x + (zombie.frameWidth * zombie.scale - destWidth) / 2;
  const destY = zombie.y + (zombie.frameHeight * zombie.scale) - destHeight * 0.3;

  ctx.drawImage(mound, destX, destY, destWidth, destHeight);
} 

    

   if (gameState === 'playing') {
  zombie.update(deltaTime);
  player.update(deltaTime);
  ball.update(deltaTime, canvas.height);


if (player.isHitting() && ball.state === 'moving' &&
    overlaps(player.getBatHitbox(), ball.getHitbox())) {
  const quality = player.getHitQuality();
  ball.hit(quality);
  score += POINTS[quality];
  updateHud();

  // TEMPORÁRIO: ajuda a afinar as janelas de tempo. Apague depois dos testes.
console.log(quality, '| bola y =', Math.round(ball.y), '| caixa do taco y =', Math.round(player.getBatHitbox().y));
}

   }

// Desenha uma imagem repetida horizontalmente até cobrir o canvas inteiro,
// sem distorcer (mesmo princípio de escala uniforme da função acima).
function drawBackgroundLayerTiled(img, destY, destHeight) {
  if (!img.complete || img.naturalWidth === 0) return;

  const scale = destHeight / img.naturalHeight;
  const destWidth = img.naturalWidth * scale;

  // Quantas cópias cabem (arredondando pra cima + 1, garante cobertura total nas bordas)
  const copies = Math.ceil(canvas.width / destWidth) + 1;
  const totalWidth = copies * destWidth;
  const startX = (canvas.width - totalWidth) / 2; // centraliza o conjunto de cópias

  for (let i = 0; i < copies; i++) {
    ctx.drawImage(img, startX + i * destWidth, destY, destWidth, destHeight);
  }
} 


  // Atualiza o estado de animação de cada personagem...
  zombie.update(deltaTime);
  player.update(deltaTime);
  ball.update(deltaTime, canvas.height); 
   
  // Colisão: taco ativo + bola voando + caixas se tocando = rebatida
if (player.isHitting() && ball.state === 'moving' &&
    overlaps(player.getBatHitbox(), ball.getHitbox())) {
  ball.hit();
  score += 50;
  updateHud();
} 



  // ...e então desenha (zumbi mais ao fundo, jogador mais à frente)
  zombie.draw(ctx);
  player.draw(ctx);
   ball.draw(ctx); 

  // Modo depuração: caixas de colisão por cima de tudo
if (showHitboxes) {
  // lime enquanto o taco está ativo (swing2), cyan no resto do tempo
  drawHitbox(player.getBatHitbox(), player.isHitting() ? 'lime' : 'cyan');

  // Só desenha a caixa da bola enquanto ela voa, senão aparece um
  // quadrado parado no canto da tela (a bola espera em x=0, y=0)
  if (ball.state === 'moving') {
    drawHitbox(ball.getHitbox(), 'yellow');
  }
}

  // Agenda a PRÓXIMA execução deste mesmo loop (ciclo contínuo)
  requestAnimationFrame(gameLoop);
} 

 // Cenário dividido em 2 camadas: arquibancada (topo) e campo (parte de baixo)
const backgroundStands = new Image();
backgroundStands.src = 'assets/sprites/background_stands.png';

const backgroundField = new Image();
backgroundField.src = 'assets/sprites/background_taleset.png'; 

 // Monte do arremessador: "chão" visual específico para o zumbi
const mound = new Image();
mound.src = 'assets/sprites/mound TT.png'; 



// Primeira chamada: dá a largada no loop.
// Repare: chamamos via requestAnimationFrame (não gameLoop() direto),
// assim o navegador já entrega um "timestamp" válido logo de cara.
requestAnimationFrame(gameLoop);