# Zombie Baseball

Mini jogo de beisebol com temática de zumbis, feito em HTML5, CSS3 e JavaScript puro (sem frameworks, sem bibliotecas externas).

Um jogo da **New Fox Games**.

## Conceito

Em um estádio abandonado durante um apocalipse zumbi, um sobrevivente precisa rebater bolas lançadas por um zumbi arremessador. Cada rebatida aumenta a pontuação. O jogador perde após três strikes.

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6)

## Estrutura do projeto

```
Zombie-Baseball/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── game.js      (controla toda a partida)
│   ├── player.js     (controla o jogador)
│   ├── zombie.js     (controla o arremessador)
│   ├── ball.js       (controla a bola)
│   ├── ui.js         (atualiza a interface)
│   ├── score.js      (controla os pontos)
│   └── sound.js      (controla todos os sons)
├── assets/
│   ├── sprites/
│   ├── img/          (logo da New Fox Games)
│   └── audio/
└── README.md
```

## Controles

| Tecla | Ação |
|---|---|
| Espaço | Rebater |
| R | Reiniciar |
| ESC | Pausar |

## Status de desenvolvimento

- [x] Arte e animações (jogador, zumbi, cenário)
- [x] Estrutura HTML
- [x] Layout CSS
- [x] Cenário no canvas (arquibancada + campo, em camadas separadas)
- [x] Sprites do jogador e zumbi no jogo (carregando, desenhando, animando)
- [x] **Arte pendente**: sprite de grama/monte extra para o zumbi ter "chão" (hoje ele flutua na faixa vazia entre arquibancada e campo)
- [x]   **Ajuste de cenário**: tiling da arquibancada nas laterais sem costura visível
- [x] **Ajuste de posição**: mover o jogador mais para trás no campo (área marrom escura), aguardando referência visual 
- [x] zumbi trazer mais para frente pois está dentro da arquibancada 
- [x] Movimento do zumbi (animação já existe; falta lógica de acionamento/gatilho) 
- [x] **Arte pendente**:gramado para substituir o fundo preto do canvas (depois da mecânica funcionando) 
- [x] gramado implementar no cenário
- [x] Movimento da bola
- [x] Sprite da bola
- [x] Tacada
- [x] Colisão
- [x] Pontuação
- [x] Game Over 
- [x] **Ajuste de cenário**: falha na arquibancada, percebida depois de colocar o gramado
- [x] animações sendo executadas com bugs 
- [x]    bugs colisões técnicas 
- [x] Game Over em strikes,com a tela de game over do html  
- [x] Teclas R (reiniciar) e ESC (pausar)   
- [x] **Bug**: a bola some antes de chegar no jogador (às vezes sem pontuar, às vezes pontuando)
  - Já descartado: POINTS não definido, draw do estado hit, batBox alto demais (a colisão dispara em y ≈ 374, coerente), lançamento sobreposto (a trava nunca imprimiu a mensagem)
  - Próximo: ler game.js, player.js, zombie.js e ball.js juntos e testar uma variável por vez
- [x] Sons (rebatida, música ambiente e game over)  
- [ ] pontuação final, definir se alcançou bronze prata ou ouro (ouro zera o game!!)  
- [ ] desenhar logo de bronze prata e ouro para aparecer a cada game over 
- [x] Efeitos (tremor no home run, flash vermelho no strike, partículas na rebatida) 
- [x] Limpeza;mover as funções de cenário pra fora do gameLoop
- [ ] teste unitário de código 
- [ ] análise de desenvolvimento e testes finais (FECHAR BETA navegador) 
- [x] Recorde (salvo com localStorage)
- [x] Velocidade progressiva (sobe a cada 2 rebatidas, de 1x até 2.5x)
- [x] Balanceamento da rebatida (swing2: 60 ms, batBox altura 28, homeRunWindow 30) 
- [x] Efeitos (tremor no home run, flash vermelho no strike, partículas na rebatida)
 ### Balanceamento de jogabilidade (a fazer, testar com jogadores)
| O que | Onde | Valor atual |
|---|---|---|
| Velocidade da bola | ball.js, `this.speed` | 400 |
| Força da rebatida | ball.js, `power` no `hit()` | normal 0.9 / perfeito 1.3 / home run 2.0 |
| Pausa entre arremessos | zombie.js, `durations.idle` | 2000 |
| Aviso do zumbi | zombie.js, `durations.ready` | 700 |
| Velocidade do golpe | player.js, `frameDurations` | swing1 80 / swing2 150 / swingFinal 200 |
| Tamanho da zona do taco | player.js, `batBox` | 80 x 48 |
| Janela do home run | player.js, `homeRunWindow` | 60 ms |
| Pontos | game.js, `POINTS` | 50 / 100 / 300 |
| Strikes permitidos | game.js, `MAX_STRIKES` | 3 |