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
- [ ] análise de desenvolvimento e testes finais (FECHAR BETA navegador) 
- [x] Recorde (salvo com localStorage)
- [x] Velocidade progressiva (sobe a cada 2 rebatidas, de 1x até 2.5x)
- [x] Balanceamento da rebatida (swing2: 60 ms, batBox altura 28, homeRunWindow 30) 
- [x] Efeitos (tremor no home run, flash vermelho no strike, partículas na rebatida) 
- [x] Teste unitário (39 testes: overlaps, Ball, Player, Zombie e integração) 
- [x] Limpeza final do código (console.log, tacada duplicada, limite do deltaTime)
- [x] Teste unitário: 39 de 39 passando
- [ ] Checklist manual de jogo (visual, som, efeitos, pontuação, recorde)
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
| Strikes permitidos | game.js, `MAX_STRIKES` | 3 |## Checklist manual de jogo (v1.0) 

## Checklist manual de jogo (v1.0)
### 1. Abertura
- [ ] A página abre sem tela preta e sem erros vermelhos no console (F12)
- [ ] Cenário completo: gramado, arquibancada, monte, zumbi e jogador
- [ ] HUD mostra Pontuação 0, Recorde, Strikes 0 e Velocidade 1.0x
- [ ] Sem som até a primeira tecla (normal, o navegador bloqueia)

### 2. Jogabilidade
- [ ] Espaço rebate, e a música começa na primeira tacada
- [ ] Segurar o Espaço rebate uma vez só
- [ ] Apertar cedo demais ou tarde demais erra (a rebatida exige timing)
- [ ] Rebatida certa: a bola sobe, os pontos somam e o HUD atualiza
- [ ] Pontos por tipo: normal 50, perfect 100, home run 300
- [ ] Deixar a bola passar: +1 strike, e o flash vermelho aparece
- [ ] No 3º strike: tela de Game Over com a pontuação final

### 3. Velocidade
- [ ] A cada 2 rebatidas o HUD sobe 0.1x e a bola fica mais rápida
- [ ] A pausa do zumbi entre arremessos encurta, mas nunca fica injusta
- [ ] A velocidade para em 2.5x (30 rebatidas seguidas, ou teste com HITS_PER_LEVEL = 1)
- [ ] Ao reiniciar, volta para 1.0x

### 4. Efeitos
- [ ] Partículas na rebatida: brancas (normal), amarelas (perfect), laranjas (home run)
- [ ] Home run: tela treme e o tremor vai diminuindo até parar
- [ ] O tremor nunca fica preso (teste perder ou pausar durante ele)
- [ ] O flash vermelho some sozinho, e não sobra vermelho após reiniciar

### 5. Sons
- [ ] Estalo da rebatida, com tom levemente diferente a cada tacada
- [ ] Música ambiente em loop, sem corte ou estalo na emenda (espere 16 s)
- [ ] Game Over: a música para e toca o som de derrota
- [ ] R reinicia a música do começo
- [ ] Volumes confortáveis, com a música sem encobrir o estalo

### 6. Pausa e reinício
- [ ] ESC pausa: aparece a tela de pausa, o jogo e a música param
- [ ] ESC de novo retoma exatamente de onde parou
- [ ] ESC na tela de Game Over não faz nada estranho
- [ ] R no meio da partida zera tudo (pontos, strikes, velocidade, efeitos)
- [ ] Os botões "Reiniciar" (do jogo e do Game Over) funcionam
- [ ] Depois de clicar num botão, o Espaço ainda rebate (e não aperta o botão de novo)

### 7. Recorde
- [ ] Bater o recorde: HUD atualiza na hora e o Game Over diz "Novo recorde!"
- [ ] F5: o recorde continua salvo
- [ ] Fazer menos pontos que o recorde: ele não muda e a mensagem não aparece
- [ ] Zerar para testar (console): localStorage.removeItem('zombieBaseball.highScore')

### 8. Situações estranhas
- [ ] Trocar de aba por ~10 s e voltar: sem strike injusto, o jogo retoma
- [ ] Perder logo depois de uma rebatida: as partículas terminam de cair
- [ ] Apertar Espaço, R e ESC em sequência rápida: nada quebra
- [ ] Tecla H liga e desliga as caixas de colisão (modo depuração)
- [ ] Deixar o jogo aberto 5 minutos: sem lentidão e sem travar

### 9. Navegadores
- [ ] Chrome
- [ ] Firefox
- [ ] Edge
- [ ] Safari (se algum amigo usar)

### 10. Publicação (GitHub Pages)
- [ ] O link abre em janela anônima
- [ ] Nenhum 404 no console (maiúsculas e minúsculas nos nomes dos arquivos)
- [ ] Imagens, sons e música carregam todos
- [ ] A página de testes abre no site e mostra 39 de 39 (opcional)