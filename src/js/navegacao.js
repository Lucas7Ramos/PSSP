// =====================================================================
// navegacao.js — anda entre as telas (só pelo teclado), tela cheia e a
// escala 16:9. Também guarda duas ajudas usadas por todas as telas.
//
// Cada telaN.js se registra em PSSP.telas assim:
//   PSSP.telas.tela1 = { passos: 1, montar(secao) {...} }
//   - passos: quantas "vistas" a tela tem. Quase todas têm 1 (aparece
//     inteira de uma vez). As telas 4 e 5 têm 2: a segunda vista
//     SUBSTITUI a primeira inteira (resultados → demo; conclusão → referências);
//   - montar: escreve o HTML da tela (chamado uma vez pelo main.js).
// =====================================================================
window.PSSP = window.PSSP || {}; // o ÚNICO objeto global do site
PSSP.telas = {};

// ---------- Ajudas comuns ----------

// Número no formato brasileiro: PSSP.num(62.2734, 2) → "62,27"; PSSP.num(62189) → "62.189".
PSSP.num = function (valor, casas) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas || 0,
    maximumFractionDigits: casas || 0,
  });
};

// Nome curto da proteína: "1chd-1-AS.all" → "1chd-1-AS".
PSSP.nomeCurto = function (nome) {
  return nome.replace(/\.all$/, "");
};

// ---------- Navegação ----------
PSSP.nav = (function () {
  let telas = [];  // as 5 <section class="tela">
  let atual = 0;   // qual tela está na frente (0 = tela 1)
  let passo = 1;   // qual vista da tela atual está na frente (1 ou 2)

  function passosDa(i) {
    return PSSP.telas[telas[i].id].passos || 1;
  }

  // Mostra a tela "atual" na vista "passo". Tudo aparece de uma vez, sem efeito.
  function mostrar() {
    telas.forEach((secao, i) => secao.classList.toggle("ativa", i === atual));

    // data-passo="n": aparece a partir da vista n. data-ate="m": some depois da vista m.
    const secao = telas[atual];
    secao.querySelectorAll("[data-passo], [data-ate]").forEach(function (el) {
      const aparece = Number(el.dataset.passo || 1);
      const some = Number(el.dataset.ate || 99);
      el.classList.toggle("escondido", passo < aparece || passo > some);
    });

    // Guarda a posição no endereço (#4-2 = tela 4, vista 2): recarregar volta ao mesmo lugar.
    try { history.replaceState(null, "", "#" + (atual + 1) + "-" + passo); } catch (e) { /* sem problema */ }
  }

  function proximo() {
    if (passo < passosDa(atual)) passo++;                     // ainda há outra vista nesta tela
    else if (atual < telas.length - 1) { atual++; passo = 1; } // vai para a próxima tela
    mostrar();
  }

  function anterior() {
    if (passo > 1) passo--;                                   // volta para a vista anterior
    else if (atual > 0) { atual--; passo = passosDa(atual); } // tela anterior, na última vista
    mostrar();
  }

  function alternarTelaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  }

  // Escala o palco de 1280 × 720 para caber na janela, mantendo 16:9.
  function ajustarEscala() {
    const palco = document.getElementById("palco");
    const escala = Math.min(window.innerWidth / palco.offsetWidth, window.innerHeight / palco.offsetHeight);
    document.body.style.setProperty("--escala", escala);
  }

  function iniciar() {
    telas = Array.from(document.querySelectorAll("section.tela"));

    // A navegação é SÓ pelo teclado (clicar na tela não troca de tela).
    // As setas sempre navegam, também na tela 3, onde a janela anda por botões.
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; // não atrapalha atalhos do navegador
      const tecla = e.key.toLowerCase();
      if (tecla === "arrowright" || tecla === "pagedown") { e.preventDefault(); proximo(); }
      else if (tecla === "arrowleft" || tecla === "pageup") { e.preventDefault(); anterior(); }
      else if (tecla === "f") alternarTelaCheia();
    });

    window.addEventListener("resize", ajustarEscala);
    ajustarEscala();

    // Começa onde o endereço mandar (#4-2), ou na tela 1.
    const pedido = location.hash.match(/^#(\d+)(?:-(\d+))?/);
    if (pedido) {
      atual = Math.min(Math.max(Number(pedido[1]) - 1, 0), telas.length - 1);
      passo = Math.min(Math.max(Number(pedido[2] || 1), 1), passosDa(atual));
    }
    mostrar();
  }

  return { iniciar: iniciar, proximo: proximo, anterior: anterior };
})();
