// ==========================================================
// Zombie Baseball — utils.js
// Funções puras (só recebem dados e devolvem um resultado).
// Ficam separadas do game.js para poderem ser testadas na tests.html.
// ==========================================================

// Teste AABB: true se os dois retângulos se sobrepõem
function overlaps(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}
