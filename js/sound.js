
// ==========================================================
// Zombie Baseball — sound.js
// Responsável por: tocar todos os sons do jogo
// ==========================================================

const Sound = {
  hit: new Audio('assets/audio/hit.wav'),
  gameover: new Audio('assets/audio/gameover.wav'),
  music: new Audio('assets/audio/ambient.wav'),

  // Efeito de rebatida. Usa uma CÓPIA do áudio a cada toque, assim duas
  // rebatidas seguidas não cortam uma à outra.
  playHit() {
    const s = this.hit.cloneNode();
    s.preservesPitch = false;                    // deixa a velocidade mudar o tom
    s.playbackRate = 0.9 + Math.random() * 0.2;  // varia o tom um pouco (0.9 a 1.1)
    s.volume = 0.8;
    s.play().catch(() => {});
  },
    

  playGameOver() {
    this.gameover.volume = 0.7;
    this.gameover.currentTime = 0;
    this.gameover.play().catch(() => {});
  },

  startMusic() {
    this.music.loop = true;
    this.music.volume = 0.35;
    if (this.music.paused) this.music.play().catch(() => {});
  },

  pauseMusic() {
    this.music.pause();
  },

  stopMusic() {
    this.music.pause();
    this.music.currentTime = 0;
  }
};