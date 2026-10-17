// ==========================================================
// Zombie Baseball — ball.js
// Responsável por: controlar a bola (posição própria, independente)
// Estados: Esperando -> Em movimento -> Rebatida / Fora da tela
// Vai conter: posição (x, y), velocidade, e checagem de colisão com o taco.
// ==========================================================
    // ==========================================================
// Zombie Baseball — ball.js
// Responsável por: controlar a bola (posição própria, independente)
// Estados: waiting -> moving -> hit -> out
// ==========================================================

class Ball {
  constructor() {
    this.x = 0;
    this.y = 0;

    // A bola tem 8x8 (diferente dos personagens, que são 16x16)
    this.frameWidth = 8;
    this.frameHeight = 8;
    this.scale = 2;

    // Velocidade em pixels por SEGUNDO (não por frame)
    this.speed = 250;

    // Fase atual da bola
    this.state = 'waiting';

    this.image = new Image();
    this.image.src = 'assets/sprites/ball.png';
  }

  // Lança a bola a partir de uma posição (quem chama decide de onde)
  throw(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.state = 'moving';
  }

  // limitY é o limite da tela: passou dele, a bola saiu
  update(deltaTime, limitY) {
    if (this.state === 'moving') {
      this.y += this.speed * (deltaTime / 1000);

      if (this.y > limitY) {
        this.state = 'out';
      }
    }
  } 

  // Retângulo de colisão da bola, em coordenadas do canvas
getHitbox() {
  return {
    x: this.x,
    y: this.y,
    width: this.frameWidth * this.scale,
    height: this.frameHeight * this.scale
  };
}

  draw(ctx) {
    // Só desenha enquanto está voando
    if (this.state !== 'moving') return;
    if (!this.image.complete || this.image.naturalWidth === 0) return; 
  


    

    // drawImage de 5 argumentos: imagem inteira, sem recorte de frame
    ctx.drawImage(
      this.image,
      this.x, this.y,
      this.frameWidth * this.scale,
      this.frameHeight * this.scale
    );
  }
} 



// TODO Etapa 6: movimentar a bola
// TODO Etapa 8: detectar colisão com o taco do jogador
