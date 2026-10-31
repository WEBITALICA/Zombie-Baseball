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

   // Velocidade em cada eixo (pixels por segundo)
this.vx = 0;
this.vy = 0;

// Callback: quem criou a bola registra aqui o que fazer quando ela é errada
this.onMiss = null;


    this.image = new Image();
    this.image.src = 'assets/sprites/ball.png';
  }

  throw(startX, startY) {
  this.x = startX;
  this.y = startY;
  this.vx = 0;
  this.vy = this.speed; // cai reto, pra baixo
  this.state = 'moving';
}

  update(deltaTime, limitY) {
  // Só se move enquanto está voando ou foi rebatida
  if (this.state !== 'moving' && this.state !== 'hit') return;

  const seconds = deltaTime / 1000;
  this.x += this.vx * seconds;
  this.y += this.vy * seconds;

  // Passou pelo jogador sem ser rebatida: errou
  if (this.state === 'moving' && this.y > limitY) {
    this.state = 'out';
    if (this.onMiss) this.onMiss();
  }

  // Rebatida que saiu da tela por cima: acabou
  if (this.state === 'hit' && this.y < -this.frameHeight * this.scale) {
    this.state = 'out';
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

// Rebatida: a bola volta pra cima. Quanto melhor o acerto, mais forte ela sobe.
hit(quality) {
  if (this.state !== 'moving') return; // guarda: só rebate uma vez
  this.state = 'hit';

  const power = { normal: 0.9, perfect: 1.3, homerun: 2.0 };

  this.vx = (Math.random() * 2 - 1) * 150;
  this.vy = -this.speed * power[quality];
} 
 




 // Volta a bola pro estado inicial (usado ao reiniciar a partida)
reset() {
  this.state = 'waiting';
  this.vx = 0;
  this.vy = 0;
}
  draw(ctx) {
    // Só desenha enquanto está voando
    if (this.state !=='moving'&& this.state !=='hit') return;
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
