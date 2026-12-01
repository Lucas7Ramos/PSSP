// =====================================================================
// main.js — liga tudo, na ordem certa.
// É o ÚLTIMO <script> do index.html: quando ele roda, a página e todos
// os outros arquivos (dados, rede, navegação, telas) já foram carregados.
// =====================================================================
(function () {
  // 1. Pede as fontes do Google SEM travar a página. Sem internet, o pedido
  //    falha em silêncio e ficam as fontes reservas (system-ui e monospace).
  const fontes = document.createElement("link");
  fontes.rel = "stylesheet";
  fontes.href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700" +
                "&family=Space+Grotesk:wght@400;500;700&display=swap";
  document.head.appendChild(fontes);

  // 2. Cada telaN.js escreve o HTML da sua <section> (tela1 ... tela5).
  document.querySelectorAll("section.tela").forEach(function (secao) {
    PSSP.telas[secao.id].montar(secao);
  });

  // 3. Liga o teclado e a escala, e mostra a primeira tela.
  PSSP.nav.iniciar();
})();
