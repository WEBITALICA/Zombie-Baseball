// ==========================================================
// Zombie Baseball — game.js
// Responsável por: controlar toda a partida (o "maestro")
// Orquestra: Player, Zombie, Ball, HUD, placar e estados do jogo.
// ==========================================================


// ----------------------------------------------------------
// 1) CANVAS E OBJETOS DO JOGO
// ----------------------------------------------------------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const player = new Player(350, 380);
const zombie = new Zombie(370, 120);
const ball = new Ball();


// ----------------------------------------------------------
// 2) IMAGENS DO CENÁRIO
// Arquibancada (topo), campo (parte de baixo), monte e gramado
// ----------------------------------------------------------
const backgroundStands = new Image();
backgroundStands.src = 'assets/sprites/background_stands.png';

const backgroundField = new Image();
backgroundField.src = 'assets/sprites/background_taleset.png';

const mound = new Image();
mound.src = 'assets/sprites/mound TT.png';

// Gramado: tile de 32x32 que se repete e substitui o fundo preto do canvas
const grassTile = new Image();
grassTile.src = 'assets/sprites/grass_tile.png';


// ----------------------------------------------------------
// 3) ESTADO DA PARTIDA
// ----------------------------------------------------------
let score = 0;
let strikes = 0;
const MAX_STRIKES = 3;
const POINTS = { normal: 50, perfect: 100, homerun: 300 };
let gameState = 'playing'; // 'playing' | 'paused' | 'gameover'

// Velocidade: a cada HITS_PER_LEVEL rebatidas o jogo acelera.
// Os valores base vêm dos próprios objetos (ball.js e zombie.js).
const BASE_BALL_SPEED = ball.speed;           // 400
const BASE_IDLE_PAUSE = zombie.durations.idle; // 2000
const MIN_IDLE_PAUSE = 900;                    // a pausa nunca fica menor que isso
const HITS_PER_LEVEL = 2;   // rebatidas para subir de nível
const SPEED_STEP = 0.1;     // quanto sobe a cada nível
const MAX_SPEED = 2.5;      // teto de velocidade
let speedLevel = 1;
let hits = 0;               // rebatidas na partida atual

let lastTime = 0;          // timestamp do frame anterior
let showHitboxes = false;  // modo depuração (tecla H)

// Tremor de tela (efeito do home run)
let shakeTime = 0;           // quanto tempo (ms) ainda falta de tremor
const SHAKE_DURATION = 300;  // duração total do tremor
const SHAKE_STRENGTH = 6;    // deslocamento máximo, em pixels 
 
// Flash vermelho (efeito do strike)
let flashTime = 0;           // tempo (ms) que ainda falta de flash
const FLASH_DURATION = 250;  // duração total do flash
const FLASH_MAX_ALPHA = 0.35; // opacidade máxima (0 = invisível, 1 = vermelho total)

// Partículas (efeito da rebatida)
let particles = [];                 // lista das partículas vivas
const PARTICLE_GRAVITY = 700;       // quanto elas caem (px/s²)
const PARTICLE_STYLE = {            // quantidade e cor por qualidade de rebatida
  normal:  { count: 8,  color: '#ffffff' },
  perfect: { count: 12, color: '#ffe14d' },
  homerun: { count: 22, color: '#ff8a1f' }
};
// Recorde: guardado no navegador (localStorage). O try/catch evita erro
// se o navegador bloquear o armazenamento (ex.: modo anônimo).
const HIGH_SCORE_KEY = 'zombieBaseball.highScore';
let newRecord = false; // true se a partida atual bateu o recorde

function loadHighScore() {
  try {
    return parseInt(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch (e) {
    return 0;
  }
}

function saveHighScore() {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, highScore);
  } catch (e) {}
}

let highScore = loadHighScore();


// ----------------------------------------------------------
// 4) FUNÇÕES DE CENÁRIO (desenho)
// ----------------------------------------------------------

// Desenha uma camada SEM distorcer: um único fator de escala (pela altura)
// é aplicado na largura também. Sobra de espaço é centralizada.
function drawBackgroundLayer(img, destY, destHeight) {
  if (!img.complete || img.naturalWidth === 0) return;

  const scale = destHeight / img.naturalHeight;
  const destWidth = img.naturalWidth * scale;
  const destX = (canvas.width - destWidth) / 2;

  ctx.drawImage(img, destX, destY, destWidth, destHeight);
}

// Mesmo princípio, mas repetindo a imagem na horizontal até cobrir o canvas.
// (Sem uso no momento: guardada caso precise de outra camada repetida.)
function drawBackgroundLayerTiled(img, destY, destHeight) {
  if (!img.complete || img.naturalWidth === 0) return;

  const scale = destHeight / img.naturalHeight;
  const destWidth = img.naturalWidth * scale;

  // Cópias suficientes para cobrir as bordas
  const copies = Math.ceil(canvas.width / destWidth) + 1;
  const totalWidth = copies * destWidth;
  const startX = (canvas.width - totalWidth) / 2;

  for (let i = 0; i < copies; i++) {
    ctx.drawImage(img, startX + i * destWidth, destY, destWidth, destHeight);
  }
}

// Monte do zumbi: centralizado nele e na altura dos pés.
function drawMound() {
  if (!mound.complete || mound.naturalWidth === 0) return;

  const scale = 4;
  const destWidth = mound.naturalWidth * scale;
  const destHeight = mound.naturalHeight * scale;

  const destX = zombie.x + (zombie.frameWidth * zombie.scale - destWidth) / 2;
  const destY = zombie.y + (zombie.frameHeight * zombie.scale) - destHeight * 0.3;

  ctx.drawImage(mound, destX, destY, destWidth, destHeight);
}

// Gramado: repete o tile (32x32 na arte, x4 na tela = 128x128, mesma
// escala dos personagens) cobrindo o canvas inteiro. Fica atrás de tudo.
function drawGrass() {
  if (!grassTile.complete || grassTile.naturalWidth === 0) return;

  const tileSize = grassTile.naturalWidth * 4;

  for (let y = 0; y < canvas.height; y += tileSize) {
    for (let x = 0; x < canvas.width; x += tileSize) {
      ctx.drawImage(grassTile, x, y, tileSize, tileSize);
    }
  }
}

// Junta todas as camadas do cenário, de trás pra frente.
function drawScenery() {
  drawGrass();
  drawBackgroundLayer(backgroundStands, 0, 220);
  drawBackgroundLayer(backgroundField, 220, canvas.height - 220);
  drawMound();
}


// ----------------------------------------------------------
// 5) DEPURAÇÃO
// ----------------------------------------------------------
function drawHitbox(box, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.width, box.height);
}

function drawHitboxes() {
  // lime enquanto o taco está ativo (swing2), cyan no resto do tempo
  drawHitbox(player.getBatHitbox(), player.isHitting() ? 'lime' : 'cyan');

  // Só desenha a caixa da bola enquanto ela voa
  if (ball.state === 'moving') {
    drawHitbox(ball.getHitbox(), 'yellow');
  }
}


// ----------------------------------------------------------
// 6) REGRAS DA PARTIDA
// ----------------------------------------------------------

// Teste AABB: true se os dois retângulos se sobrepõem
function overlaps(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}

// Escreve os números atuais nos elementos do HUD.
// O "if" em cada um evita erro caso algum id não exista no HTML.
function updateHud() {
  const scoreEl = document.getElementById('score');
  const strikesEl = document.getElementById('strikes');
  const highScoreEl = document.getElementById('highScore');
  const speedEl = document.getElementById('speed');

  if (scoreEl) scoreEl.textContent = 'Pontuação: ' + score;
  if (strikesEl) strikesEl.textContent = 'Strikes: ' + strikes;
  if (highScoreEl) highScoreEl.textContent = 'Recorde: ' + highScore;
  if (speedEl) speedEl.textContent = 'Velocidade: ' + speedLevel.toFixed(1) + 'x';
}

// Aplica o nível de velocidade atual na bola e no zumbi
function applySpeed() {
  ball.speed = BASE_BALL_SPEED * speedLevel;
  zombie.durations.idle = Math.max(BASE_IDLE_PAUSE / speedLevel, MIN_IDLE_PAUSE);
}
// Cria uma explosão de partículas no centro da bola
function spawnParticles(quality) {
  const box = ball.getHitbox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const style = PARTICLE_STYLE[quality];

  for (let i = 0; i < style.count; i++) {
    const angle = Math.random() * Math.PI * 2;      // direção aleatória (360°)
    const speed = 80 + Math.random() * 180;         // velocidade entre 80 e 260 px/s
    const life = 300 + Math.random() * 300;         // vive de 300 a 600 ms

    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: life,
      maxLife: life,
      size: Math.random() < 0.5 ? 4 : 8,
      color: style.color
    });
  }
}   // ← esta chave fecha a spawnParticles

// Move cada partícula e remove as que já acabaram
function updateParticles(deltaTime) {
  const seconds = deltaTime / 1000;

  for (const p of particles) {
    p.vy += PARTICLE_GRAVITY * seconds;   // gravidade puxa pra baixo
    p.x += p.vx * seconds;
    p.y += p.vy * seconds;
    p.life -= deltaTime;                  // a vida vai acabando
  }

  particles = particles.filter(p => p.life > 0);   // mantém só as vivas
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = p.life / p.maxLife;    // some aos poucos
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;   // volta ao normal, senão o resto fica transparente
}
 
  

// Encerra a partida: congela a lógica e mostra a tela de Game Over
function gameOver() {
  gameState = 'gameover';
   Sound.stopMusic();
  Sound.playGameOver();
  let text = 'Pontuação final: ' + score;
  if (newRecord) text += ' - Novo recorde!';

  document.getElementById('finalScore').textContent = text;
  document.getElementById('gameOverScreen').classList.remove('hidden');
}

// Reinicia a partida: zera o placar e devolve todo mundo ao estado inicial
function resetGame() {
  score = 0;
  strikes = 0; 
   shakeTime = 0; 
   flashTime = 0; 
   particles = [];
  newRecord = false;
  hits = 0;
  speedLevel = 1;
  applySpeed();
  gameState = 'playing';
  Sound.stopMusic();    
  Sound.startMusic();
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
    Sound.pauseMusic();
    gameState = 'paused';
    document.getElementById('pauseScreen').classList.remove('hidden');
  } else if (gameState === 'paused') {
    gameState = 'playing'; 
    Sound.startMusic();
    document.getElementById('pauseScreen').classList.add('hidden');
  }
}


// ----------------------------------------------------------
// 7) EVENTOS (callbacks dos objetos, teclado e botões)
// ----------------------------------------------------------

// Zumbi soltou a bola: lança a partir da posição dele
zombie.onThrow = function () {
  ball.throw(zombie.x + 16, zombie.y + 50);
};

// Bola passou direto: conta um strike
ball.onMiss = function () {
     strikes++; 
     flashTime = FLASH_DURATION;   // ← linha nova
     updateHud(); 


  if (strikes >= MAX_STRIKES) {
    gameOver();
  }
};

window.addEventListener('keydown', function (event) {
  if (event.code === 'Space') {
    event.preventDefault(); 
     if (event.repeat) return;
    if (gameState === 'playing') { 
 Sound.startMusic();   // ← linha nova (se já está tocando, não faz nada)
      player.swing();
      player.swing(); // repetida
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

document.getElementById('restartBtn').addEventListener('click', resetGame);
document.getElementById('restartFromGameOver').addEventListener('click', resetGame);


// ----------------------------------------------------------
// 8) LOOP PRINCIPAL
// ----------------------------------------------------------

// Lógica: só roda com o jogo em andamento
function update(deltaTime) {
  if (gameState !== 'playing') return;

  zombie.update(deltaTime);
  player.update(deltaTime);
  ball.update(deltaTime, canvas.height);

  if (player.isHitting() && ball.state === 'moving' &&
      overlaps(player.getBatHitbox(), ball.getHitbox())) {
    const quality = player.getHitQuality();
    ball.hit(quality); 
    Sound.playHit();  
    spawnParticles(quality); // <- nova
    if (quality === 'homerun') shakeTime = SHAKE_DURATION;   // ← linha nova
    score += POINTS[quality];

    // Bateu o recorde? Guarda no navegador
    if (score > highScore) {
      highScore = score;
      newRecord = true;
      saveHighScore();
    }

    // Rebatidas contam pra subir a velocidade
    hits++;
    if (hits % HITS_PER_LEVEL === 0 && speedLevel < MAX_SPEED) {
      speedLevel = Math.min(speedLevel + SPEED_STEP, MAX_SPEED);
      applySpeed();
    }

    updateHud();

    // TEMPORÁRIO: ajuda a afinar as janelas de tempo. Apague depois dos testes.
    console.log(quality, '| bola y =', Math.round(ball.y), '| caixa do taco y =', Math.round(player.getBatHitbox().y));
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();   // guarda a posição normal do "pincel"

  if (shakeTime > 0) {
    // A força diminui conforme o tempo acaba: o tremor "morre" suavemente
    const force = SHAKE_STRENGTH * (shakeTime / SHAKE_DURATION);
    const offsetX = Math.round((Math.random() * 2 - 1) * force);
    const offsetY = Math.round((Math.random() * 2 - 1) * force);
    ctx.translate(offsetX, offsetY);   // desloca TUDO que for desenhado depois
  }

  drawScenery();

  zombie.draw(ctx);
  player.draw(ctx);
  ball.draw(ctx);
  drawParticles(); // <- nova
  if (showHitboxes) drawHitboxes();

  ctx.restore();   // devolve o pincel ao normal

  // Flash vermelho por cima de tudo (fora do save/restore: não treme junto)
  if (flashTime > 0) {
    const alpha = FLASH_MAX_ALPHA * (flashTime / FLASH_DURATION);
    ctx.fillStyle = 'rgba(200, 0, 0, ' + alpha + ')';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
} 
 
// timestamp = ms desde que a página carregou (entregue pelo requestAnimationFrame)
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;
     if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - deltaTime); 
      if (flashTime > 0) flashTime = Math.max(0, flashTime - deltaTime);  
          updateParticles(deltaTime); // nova
  update(deltaTime);
  draw();

  requestAnimationFrame(gameLoop);
}

// Largada: mostra o recorde salvo no HUD e inicia o loop
updateHud();
requestAnimationFrame(gameLoop);
