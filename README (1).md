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
- [ ] **Arte pendente**: gramado para substituir o fundo preto do canvas (depois da mecânica funcionando)
- [x] Movimento da bola
- [x] Sprite da bola
- [x] Tacada
- [x] Colisão
- [ ] Pontuação
- [ ] Game Over
- [ ] Sons
- [ ] Efeitos
- [ ] Polimento final
- [x] animações sendo executadas com bugs 
- [x]    bugs colisões técnicas 
- [x] Game Over em strikes,com a tela de game over do html  
- [x] Teclas R (reiniciar) e ESC (pausar)   
- [ ] **Bug**: a bola some antes de chegar no jogador (às vezes sem pontuar, às vezes pontuando)
  - Já descartado: POINTS não definido, draw do estado hit, batBox alto demais (a colisão dispara em y ≈ 374, coerente), lançamento sobreposto (a trava nunca imprimiu a mensagem)
  - Próximo: ler game.js, player.js, zombie.js e ball.js juntos e testar uma variável por vez
- [ ] Recorde,sons,efeitos,polimento   
- [ ] Limpeza;mover as funções de cenário pra fora do gameLoop
- [ ] teste unitário de código final
- [ ] análise de desenvolvimento e testes finais 