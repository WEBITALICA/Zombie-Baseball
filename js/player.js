// ==========================================================
// Zombie Baseball — player.js
// Responsável por: controlar o jogador (sobrevivente)
// Vai conter: posição, sprite atual (Idle/Swing1/Swing2/SwingFinal),
// troca de frames de animação, e a ação de rebater (tecla ESPAÇO).
// ==========================================================

// ==========================================================
// Zombie Baseball — player.js
// Responsável por: controlar o jogador (sobrevivente)
// ==========================================================

class Player {
  constructor(x, y) {
    // Posição do jogador no canvas (canto superior esquerdo do sprite)
    this.x = x;
    this.y = y;

    // Cada frame original tem 16x16px (definido lá na arte).
    // scale = 4 porque o documento define exibição em x4 (64x64 na tela).
    this.frameWidth = 16;
    this.frameHeight = 16;
    this.scale = 4;

    // Estado de animação: qual "conjunto" está tocando e em qual frame dele
    this.currentAnimation = 'idle';
    this.currentFrame = 0;
    // quantos frames cada animação tem (necessário pro loop saber quando voltar ao frame 0) 
     this.frameCounts={
      idle:3, 
      swing1:2, 
      swing2:3, 
      swingFinal:2,
     }; 
       //Controle de tempo de animação: troca de frame a cada X milissegundos,// 
       // independente da taxa de atualização do monitor da pessoa.// 

      // Quanto tempo (ms) cada frame dura, por animação.
// O idle é calmo; os swings são rápidos pra dar sensação de golpe.
this.frameDurations = { idle: 150, swing1: 60, swing2: 150, swingFinal: 200 };

// Qual animação vem depois de qual
this.nextAnimation = { idle: 'idle', swing1: 'swing2', swing2: 'swingFinal', swingFinal: 'idle' };

// Quais animações repetem em loop (só o idle) e quais tocam uma vez
this.loops = { idle: true, swing1: false, swing2: false, swingFinal: false }; 
// Zona onde o taco acerta a bola, relativa ao canto do sprite do jogador.
// Valores de ajuste fino: mexa aqui até a caixa ficar onde você quer.
this.batBox = { offsetX: -8, offsetY: 8, width: 80, height: 48 };
      this.frameTimer= 0; // acumulador de tempo desde a última troca
      
     // Janela do home run: nos primeiros ms do frame de impacto (em milissegundos).
// Quanto maior, mais fácil o home run.
this.homeRunWindow = 60;

    // Objeto que vai guardar as imagens já carregadas, indexadas por nome.
    // Pensa nisso como um Map/Dictionary: { idle: Image, swing1: Image, ... }
    this.sprites = {};

    this.loadSprites();
  }

  // Carrega todas as spritesheets do jogador em memória
  loadSprites() {
    const sources = {
        idle: 'assets/sprites/player_idle.png',
      swing1: 'assets/sprites/player_swing1.png',
      swing2: 'assets/sprites/player_swing2.png',
      swingFinal: 'assets/sprites/player_swing_final.png'
    };

    // "for...in" percorre as CHAVES de um objeto (idle, swing1, swing2, swingFinal)
    for (const key in sources) {
      const img = new Image();
      img.src = sources[key];
      this.sprites[key] = img;
    }
  } 
    // Atualiza o estado de animação. Chamado a cada frame do game loop,
// recebendo quantos milissegundos passaram desde a última chamada.
update(deltaTime) {
  this.frameTimer += deltaTime;

  const duration = this.frameDurations[this.currentAnimation];

  if (this.frameTimer >= duration) {
    this.frameTimer = 0;
    const totalFrames = this.frameCounts[this.currentAnimation];

    if (this.currentFrame < totalFrames - 1) {
      // Ainda há frames nessa animação: avança
      this.currentFrame++;
    } else if (this.loops[this.currentAnimation]) {
      // Último frame de uma animação em loop: volta ao início
      this.currentFrame = 0;
    } else {
      // Último frame de uma animação única: passa pra próxima fase
      this.changeAnimation(this.nextAnimation[this.currentAnimation]);
    }
  }
} 
  // Troca de fase e zera os contadores, pra a nova começar do início
changeAnimation(name) {
  this.currentAnimation = name;
  this.currentFrame = 0;
  this.frameTimer = 0;
}

// Inicia a tacada. Só funciona se o jogador estiver parado (idle),
// o que ignora Espaço apertado no meio de um swing.
swing() {
  if (this.currentAnimation !== 'idle') return;
  this.changeAnimation('swing1');
} 

 // O taco só "vale" enquanto o golpe está na fase swing2
isHitting() {
  return this.currentAnimation === 'swing2';
} 

  // Classifica o acerto pelo momento do golpe: 'normal', 'perfect' ou 'homerun'.
// Só faz sentido ser chamado durante o swing2.
getHitQuality() {
  // Frames 0 e 1 do swing2: o taco ainda está chegando
  if (this.currentFrame < 2) return 'normal';

  // Frame 2 (pose de impacto): os primeiros ms são o ponto doce
  if (this.frameTimer < this.homeRunWindow) return 'homerun';

  return 'perfect';
}

// Retângulo de colisão do taco, em coordenadas do canvas
getBatHitbox() {
  return {
    x: this.x + this.batBox.offsetX,
    y: this.y + this.batBox.offsetY,
    width: this.batBox.width,
    height: this.batBox.height
  };
}

  // Desenha o frame atual do jogador no canvas
  draw(ctx) {
    const img = this.sprites[this.currentAnimation];

    // img.complete é true quando o navegador terminou de carregar a imagem.
    // Evita tentar desenhar algo que ainda não existe em memória.
    if (!img.complete) return;

    // Ponto de origem do "recorte" dentro da spritesheet (qual frame pegar)
    const sourceX = this.currentFrame * this.frameWidth;

    ctx.drawImage(
      img,                                  // imagem de origem (a spritesheet)
      sourceX, 0,                           // x, y de ONDE recortar na spritesheet
      this.frameWidth, this.frameHeight,    // largura/altura do recorte (16x16)
      this.x, this.y,                       // x, y de ONDE desenhar no canvas
      this.frameWidth * this.scale,         // largura final na tela (16*4=64)
      this.frameHeight * this.scale         // altura final na tela (16*4=64)
    );
  }
}
