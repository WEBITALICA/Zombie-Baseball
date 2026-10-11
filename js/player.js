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

      this.frameDuration= 150; //ms pro frame
      this.frameTimer= 0; // acumulador de tempo desde a última troca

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

  if (this.frameTimer >= this.frameDuration) {
    this.frameTimer = 0; // zera o acumulador
    const totalFrames = this.frameCounts[this.currentAnimation];
    // % (módulo) faz o contador voltar a 0 depois do último frame -> efeito de loop
    this.currentFrame = (this.currentFrame + 1) % totalFrames;
  }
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
