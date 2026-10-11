// ==========================================================
// Zombie Baseball — zombie.js
// Responsável por: controlar o arremessador (zumbi)
// Vai conter: posição fixa, troca de frames (Idle/Preparando/Arremesso),
// e o "gatilho" que cria a bola no momento certo do arremesso.
// ==========================================================

// TODO Etapa 5: movimentar/animar o zumbi

class Zombie {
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
    // quantos frames cada animação tem (necassário pro loop saber quando voltar ao frame 0 ) 
      this.frameCounts ={
         idle:4, 
         ready:2, 
         throw:2,
      }; 
       this.frameDuration = 150; 
       this.frameTimer =0; 

      // Quanto tempo (ms) o zumbi fica em cada fase antes de passar pra próxima
this.durations = { idle: 2000, ready: 700, throw: 400 };

// Qual fase vem depois de qual (o ciclo se repete sozinho)
this.nextAnimation = { idle: 'ready', ready: 'throw', throw: 'idle' };

// Quais animações repetem em loop e quais param no último frame
this.loops = { idle: true, ready: false, throw: false };

// Acumulador de tempo da fase atual
this.stateTimer = 0;

// Callback: quem criou o zumbi registra aqui o que fazer ao soltar a bola
this.onThrow = null;

    // Objeto que vai guardar as imagens já carregadas, indexadas por nome.
    // Pensa nisso como um Map/Dictionary: { idle: Image, swing1: Image, ... }
    this.sprites = {};

    this.loadSprites();
  }

  // Carrega todas as spritesheets do jogador em memória
  loadSprites() {
    const sources = {
        idle:'assets/sprites/zombie_idle.png', 
         ready:'assets/sprites/zombie_ready.png', 
         throw: 'assets/sprites/zombie_throw.png',
    };

    // "for...in" percorre as CHAVES de um objeto (idle, swing1, swing2, swingFinal)
    for (const key in sources) {
      const img = new Image();
      img.src = sources[key];
      this.sprites[key] = img;
    }
  } 
    //=====// 
   update(deltaTime) {
  // --- 1) Troca de frames da animação ---
  this.frameTimer += deltaTime;

  if (this.frameTimer >= this.frameDuration) {
    this.frameTimer = 0;
    const totalFrames = this.frameCounts[this.currentAnimation];
    const previousFrame = this.currentFrame;

    if (this.loops[this.currentAnimation]) {
      // Animação em loop: volta ao frame 0 depois do último
      this.currentFrame = (this.currentFrame + 1) % totalFrames;
    } else {
      // Animação única: avança até o último frame e segura ali
      this.currentFrame = Math.min(this.currentFrame + 1, totalFrames - 1);
    }

    // Soltou a bola: o frame do arremesso ACABOU de mudar do 0 pro 1
    if (this.currentAnimation === 'throw' && previousFrame === 0 && this.currentFrame === 1) {
      if (this.onThrow) this.onThrow(); // só chama se alguém registrou algo
    }
  }

  // --- 2) Máquina de estados: passa pra próxima fase quando o tempo acaba ---
  this.stateTimer += deltaTime;

  if (this.stateTimer >= this.durations[this.currentAnimation]) {
    this.changeAnimation(this.nextAnimation[this.currentAnimation]);
  }
}  
   
 // Troca de fase e zera os contadores, pra a nova começar do início
changeAnimation(name) {
  this.currentAnimation = name;
  this.currentFrame = 0;
  this.frameTimer = 0;
  this.stateTimer = 0;
}

  // Desenha o frame atual do jogador no canvas
  draw(ctx) {
    const img = this.sprites[this.currentAnimation];
     if (!img.complete || img.naturalWidth === 0) return;
    // img.complete é true quando o navegador terminou de carregar a imagem.
    // Evita tentar desenhar algo que ainda não existe em memória.
     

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
