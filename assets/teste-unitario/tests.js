// ==========================================================
// Zombie Baseball — tests/tests.js
// Testes unitários rodando no navegador (abra a tests.html).
// Usa as classes REAIS do jogo (Ball, Player, Zombie) e a função overlaps.
// Os testes leem os valores de balanceamento dos próprios objetos,
// então ajustar a dificuldade não quebra nada sem motivo.
// ==========================================================


// ----------------------------------------------------------
// 1) MINI EXECUTOR DE TESTES
// ----------------------------------------------------------
const results = [];       // { group, name, ok, error }
let currentGroup = '';

// Define um grupo de testes (só serve para organizar a tela)
function group(title, fn) {
  currentGroup = title;
  fn();
}

// Roda UM teste. Se a função lançar um erro, o teste falhou.
function test(name, fn) {
  try {
    fn();
    results.push({ group: currentGroup, name: name, ok: true });
  } catch (e) {
    results.push({ group: currentGroup, name: name, ok: false, error: e.message });
  }
}

// Verificações: lançam erro quando o resultado não é o esperado
function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg ? msg + ': ' : '') +
      'esperado ' + JSON.stringify(expected) + ', veio ' + JSON.stringify(actual));
  }
}

function assertTrue(value, msg) {
  if (!value) throw new Error(msg || 'esperado verdadeiro, veio falso');
}

function assertFalse(value, msg) {
  if (value) throw new Error(msg || 'esperado falso, veio verdadeiro');
}

// Para números com pequena margem de erro (ex.: contas com decimais)
function assertClose(actual, expected, tolerance, msg) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error((msg ? msg + ': ' : '') +
      'esperado perto de ' + expected + ' (±' + tolerance + '), veio ' + actual);
  }
}

// Faz o tempo passar: chama update(1) uma vez por milissegundo
function stepMs(obj, ms) {
  for (let i = 0; i < ms; i++) obj.update(1);
}


// ----------------------------------------------------------
// 2) overlaps() — colisão entre retângulos
// ----------------------------------------------------------
group('overlaps (colisão)', function () {
  const base = { x: 0, y: 0, width: 10, height: 10 };

  test('retângulos que se cruzam colidem', function () {
    assertTrue(overlaps(base, { x: 5, y: 5, width: 10, height: 10 }));
  });

  test('retângulos separados não colidem', function () {
    assertFalse(overlaps(base, { x: 50, y: 50, width: 10, height: 10 }));
  });

  test('só encostar na borda não conta como colisão (nos 4 lados)', function () {
    assertFalse(overlaps(base, { x: 10, y: 0, width: 10, height: 10 }), 'lado direito');
    assertFalse(overlaps(base, { x: -10, y: 0, width: 10, height: 10 }), 'lado esquerdo');
    assertFalse(overlaps(base, { x: 0, y: 10, width: 10, height: 10 }), 'embaixo');
    assertFalse(overlaps(base, { x: 0, y: -10, width: 10, height: 10 }), 'em cima');
  });

  test('um retângulo inteiro dentro do outro colide', function () {
    assertTrue(overlaps(base, { x: 2, y: 2, width: 3, height: 3 }));
  });

  test('colide nos dois sentidos (a,b ou b,a)', function () {
    const other = { x: 5, y: 5, width: 10, height: 10 };
    assertEqual(overlaps(base, other), overlaps(other, base));
  });
});


// ----------------------------------------------------------
// 3) Ball — a bola
// ----------------------------------------------------------
group('Ball (bola)', function () {

  test('bola nova começa esperando', function () {
    assertEqual(new Ball().state, 'waiting');
  });

  test('throw() coloca a bola em movimento, caindo reto', function () {
    const b = new Ball();
    b.throw(100, 50);
    assertEqual(b.state, 'moving');
    assertEqual(b.x, 100);
    assertEqual(b.y, 50);
    assertEqual(b.vx, 0);
    assertEqual(b.vy, b.speed);
  });

  test('em 0,5 s a bola desce metade da velocidade', function () {
    const b = new Ball();
    b.throw(100, 0);
    b.update(500, 10000);
    assertClose(b.y, b.speed * 0.5, 0.001);
  });

  test('bola que passa do limite chama onMiss UMA vez e vira "out"', function () {
    const b = new Ball();
    let misses = 0;
    b.onMiss = function () { misses++; };
    b.throw(0, 0);
    b.update(1000, 100);                 // desce speed px, passa do limite de 100
    assertEqual(b.state, 'out');
    assertEqual(misses, 1);
    b.update(1000, 100);                 // continua passando o tempo
    assertEqual(misses, 1, 'não pode contar strike de novo');
  });

  test('rebater antes do limite NÃO conta strike', function () {
    const b = new Ball();
    let misses = 0;
    b.onMiss = function () { misses++; };
    b.throw(100, 0);
    b.hit('normal');
    b.update(100, 1000);
    assertEqual(misses, 0);
  });

  test('hit() muda o estado para "hit" e a bola sobe', function () {
    const b = new Ball();
    b.throw(100, 100);
    b.hit('normal');
    assertEqual(b.state, 'hit');
    assertTrue(b.vy < 0, 'vy deveria ser negativo (subindo)');
  });

  test('hit() só vale uma vez', function () {
    const b = new Ball();
    b.throw(100, 100);
    b.hit('normal');
    const vyDepoisDoPrimeiro = b.vy;
    b.hit('homerun');
    assertEqual(b.vy, vyDepoisDoPrimeiro);
  });

  test('hit() é ignorado se a bola não está em movimento', function () {
    const b = new Ball();               // está "waiting"
    b.hit('perfect');
    assertEqual(b.state, 'waiting');
  });

  test('quanto melhor o acerto, mais forte sobe: normal < perfect < homerun', function () {
    function forca(quality) {
      const b = new Ball();
      b.throw(100, 100);
      b.hit(quality);
      return Math.abs(b.vy);
    }
    assertTrue(forca('normal') < forca('perfect'), 'normal deveria ser menor que perfect');
    assertTrue(forca('perfect') < forca('homerun'), 'perfect deveria ser menor que homerun');
  });

  test('rebatida que sai por cima vira "out" sem contar strike', function () {
    const b = new Ball();
    let misses = 0;
    b.onMiss = function () { misses++; };
    b.throw(100, 100);
    b.hit('homerun');
    b.update(5000, 1000);
    assertEqual(b.state, 'out');
    assertEqual(misses, 0);
  });

  test('reset() devolve a bola ao estado inicial', function () {
    const b = new Ball();
    b.throw(100, 100);
    b.hit('normal');
    b.reset();
    assertEqual(b.state, 'waiting');
    assertEqual(b.vx, 0);
    assertEqual(b.vy, 0);
  });

  test('getHitbox() usa a posição e o tamanho (frame x escala)', function () {
    const b = new Ball();
    b.throw(10, 20);
    const box = b.getHitbox();
    assertEqual(box.x, 10);
    assertEqual(box.y, 20);
    assertEqual(box.width, b.frameWidth * b.scale);
    assertEqual(box.height, b.frameHeight * b.scale);
  });
});


// ----------------------------------------------------------
// 4) Player — o jogador
// ----------------------------------------------------------
group('Player (jogador)', function () {

  test('jogador novo começa parado (idle)', function () {
    const p = new Player(350, 380);
    assertEqual(p.currentAnimation, 'idle');
    assertEqual(p.currentFrame, 0);
  });

  test('swing() no idle inicia a tacada (swing1)', function () {
    const p = new Player(350, 380);
    p.swing();
    assertEqual(p.currentAnimation, 'swing1');
  });

  test('swing() no meio de uma tacada é ignorado', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    p.swing();
    assertEqual(p.currentAnimation, 'swing2');
  });

  test('a tacada percorre swing1 -> swing2 -> swingFinal -> idle', function () {
    const p = new Player(350, 380);
    p.swing();
    const sequencia = [p.currentAnimation];
    for (let i = 0; i < 5000; i++) {
      p.update(1);
      if (p.currentAnimation !== sequencia[sequencia.length - 1]) {
        sequencia.push(p.currentAnimation);
      }
    }
    assertEqual(sequencia.join(' > '), 'swing1 > swing2 > swingFinal > idle');
  });

  test('isHitting() é verdadeiro SÓ no swing2', function () {
    const p = new Player(350, 380);
    ['idle', 'swing1', 'swing2', 'swingFinal'].forEach(function (nome) {
      p.changeAnimation(nome);
      assertEqual(p.isHitting(), nome === 'swing2', 'animação ' + nome);
    });
  });

  test('o taco fica ativo pelo tempo do swing2 (frames x duração)', function () {
    const p = new Player(350, 380);
    p.swing();
    let ativoMs = 0;
    for (let i = 0; i < 5000; i++) {
      p.update(1);
      if (p.isHitting()) ativoMs++;
    }
    const esperado = p.frameDurations.swing2 * p.frameCounts.swing2;
    assertClose(ativoMs, esperado, 3);
  });

  test('parado, o idle continua em loop sem estourar os frames', function () {
    const p = new Player(350, 380);
    stepMs(p, 3000);
    assertEqual(p.currentAnimation, 'idle');
    assertTrue(p.currentFrame < p.frameCounts.idle);
  });

  test('qualidade: frames iniciais do swing2 são "normal"', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    p.currentFrame = 1;
    assertEqual(p.getHitQuality(), 'normal');
  });

  test('qualidade: começo do frame de impacto é "homerun"', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    p.currentFrame = 2;
    p.frameTimer = 0;
    assertEqual(p.getHitQuality(), 'homerun');
  });

  test('qualidade: depois da janela do home run é "perfect"', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    p.currentFrame = 2;
    p.frameTimer = p.homeRunWindow;
    assertEqual(p.getHitQuality(), 'perfect');
  });

  test('getBatHitbox() acompanha a posição do jogador', function () {
    const p = new Player(350, 380);
    const box = p.getBatHitbox();
    assertEqual(box.x, 350 + p.batBox.offsetX);
    assertEqual(box.y, 380 + p.batBox.offsetY);
    assertEqual(box.width, p.batBox.width);
    assertEqual(box.height, p.batBox.height);
  });
});


// ----------------------------------------------------------
// 5) Zombie — o arremessador
// ----------------------------------------------------------
group('Zombie (arremessador)', function () {

  // duração de um ciclo completo: idle + ready + throw
  function duracaoDoCiclo(z) {
    return z.durations.idle + z.durations.ready + z.durations.throw;
  }

  test('zumbi novo começa parado (idle)', function () {
    assertEqual(new Zombie(370, 120).currentAnimation, 'idle');
  });

  test('o ciclo é idle -> ready -> throw -> idle', function () {
    const z = new Zombie(370, 120);
    const sequencia = [z.currentAnimation];
    for (let i = 0; i < duracaoDoCiclo(z) + 20; i++) {
      z.update(1);
      if (z.currentAnimation !== sequencia[sequencia.length - 1]) {
        sequencia.push(z.currentAnimation);
      }
    }
    assertEqual(sequencia.join(' > '), 'idle > ready > throw > idle');
  });

  test('onThrow dispara UMA vez por ciclo', function () {
    const z = new Zombie(370, 120);
    let arremessos = 0;
    z.onThrow = function () { arremessos++; };
    stepMs(z, duracaoDoCiclo(z) + 20);
    assertEqual(arremessos, 1);
  });

  test('em dois ciclos, onThrow dispara duas vezes', function () {
    const z = new Zombie(370, 120);
    let arremessos = 0;
    z.onThrow = function () { arremessos++; };
    stepMs(z, duracaoDoCiclo(z) * 2 + 20);
    assertEqual(arremessos, 2);
  });

  test('onThrow dispara enquanto o zumbi está na animação "throw"', function () {
    const z = new Zombie(370, 120);
    let animacaoNoArremesso = null;
    z.onThrow = function () { animacaoNoArremesso = z.currentAnimation; };
    stepMs(z, duracaoDoCiclo(z) + 20);
    assertEqual(animacaoNoArremesso, 'throw');
  });

  test('sem onThrow registrado, o zumbi não quebra', function () {
    const z = new Zombie(370, 120);
    z.onThrow = null;
    stepMs(z, duracaoDoCiclo(z) + 20);
    assertEqual(z.currentAnimation, 'idle');
  });

  test('changeAnimation() zera os contadores', function () {
    const z = new Zombie(370, 120);
    stepMs(z, 500);
    z.changeAnimation('ready');
    assertEqual(z.currentAnimation, 'ready');
    assertEqual(z.currentFrame, 0);
    assertEqual(z.frameTimer, 0);
    assertEqual(z.stateTimer, 0);
  });
});


// ----------------------------------------------------------
// 6) INTEGRAÇÃO — jogador + bola + colisão, como no game.js
// ----------------------------------------------------------
group('Integração (jogador + bola)', function () {

  // Põe a bola EM CIMA do centro da zona do taco
  function bolaNoTaco(player) {
    const bat = player.getBatHitbox();
    const b = new Ball();
    b.throw(bat.x + bat.width / 2 - 8, bat.y + bat.height / 2 - 8);
    return b;
  }

  // A mesma condição que o update() do game.js usa para validar uma rebatida
  function acertou(player, ball) {
    return player.isHitting() && ball.state === 'moving' &&
           overlaps(player.getBatHitbox(), ball.getHitbox());
  }

  test('taco no swing2 + bola na zona do taco = acerto', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    assertTrue(acertou(p, bolaNoTaco(p)));
  });

  test('taco parado (idle) + bola na zona do taco = sem acerto', function () {
    const p = new Player(350, 380);
    assertFalse(acertou(p, bolaNoTaco(p)));
  });

  test('taco no swing2 + bola longe = sem acerto', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    const b = new Ball();
    b.throw(p.getBatHitbox().x, p.getBatHitbox().y - 200);
    assertFalse(acertou(p, b));
  });

  test('depois do acerto a bola vira "hit" e para de contar como acerto', function () {
    const p = new Player(350, 380);
    p.changeAnimation('swing2');
    const b = bolaNoTaco(p);
    assertTrue(acertou(p, b));
    b.hit(p.getHitQuality());
    assertEqual(b.state, 'hit');
    assertFalse(acertou(p, b), 'a mesma bola não pode pontuar duas vezes');
  });
});


// ----------------------------------------------------------
// 7) MOSTRAR O RESULTADO NA PÁGINA
// ----------------------------------------------------------
function renderResults() {
  const container = document.getElementById('results');
  const summary = document.getElementById('summary');

  const passed = results.filter(function (r) { return r.ok; }).length;
  const total = results.length;
  const allOk = passed === total;

  summary.textContent = passed + ' de ' + total + ' testes passaram' +
                        (allOk ? ' ✔' : ' — há falhas ✘');
  summary.className = allOk ? 'ok' : 'fail';
  document.title = (allOk ? '✔ ' : '✘ ') + 'Zombie Baseball — Testes';

  let lastGroup = null;
  results.forEach(function (r) {
    if (r.group !== lastGroup) {
      const h = document.createElement('h2');
      h.textContent = r.group;
      container.appendChild(h);
      lastGroup = r.group;
    }
    const line = document.createElement('div');
    line.className = 'test ' + (r.ok ? 'ok' : 'fail');
    line.textContent = (r.ok ? '✔ ' : '✘ ') + r.name + (r.ok ? '' : '  →  ' + r.error);
    container.appendChild(line);
  });
}

renderResults();
