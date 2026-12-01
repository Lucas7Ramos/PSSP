// =====================================================================
// tela3.js — Tela 3: A técnica (a tela principal).
//   - faixa da sequência com a janela de 13 em destaque e a cor real embaixo;
//   - grade one-hot 13 × 21 (o que a rede recebe de verdade);
//   - desenho da rede 273 → 40 → 3, com a saída prevista acesa;
//   - painel "Resíduo do meio": previsto × real e as 3 probabilidades.
// Tudo é recalculado AO VIVO pelo PSSP.rede (rede.js) a cada movimento.
// A janela anda pelos botões e pelo controle deslizante (as setas do
// teclado continuam trocando de tela).
// =====================================================================
PSSP.telas.tela3 = {
  passos: 1,

  montar: function (secao) {
    const AA = DADOS.aminoacidos;        // as 20 letras, na ordem das linhas do one-hot
    const MEIO = (DADOS.janela - 1) / 2; // 6 vizinhos de cada lado
    const MARGEM = 13;                   // a faixa mostra 13 resíduos de cada lado do central

    let ex = DADOS.exemplos[0];          // proteína escolhida (começa na 1chd)
    let i = 0;                           // posição do resíduo central (começa no primeiro)

    // Opções do seletor: as 15 proteínas de teste exportadas do Colab.
    const opcoes = DADOS.exemplos.map((p, k) =>
      `<option value="${k}">${PSSP.nomeCurto(p.nome)} (${p.seq.length})</option>`).join("");

    secao.innerHTML = `
      <div class="t3-topo">
        <h1 class="titulo-tela">A técnica: janela de 13 + rede neural</h1>
        <label class="t3-escolha">Proteína <select class="t3-proteina">${opcoes}</select></label>
      </div>
      <p class="t3-sub secundario">Janela de 13 resíduos (a melhor entre as de 1 a 21 testadas por Qian &amp; Sejnowski, 1988)
        × 21 unidades por posição = 273 entradas</p>

      <div class="t3-linha-faixa">
        <button type="button" class="t3-anterior">← anterior</button>
        <div class="t3-faixa mono"></div>
        <button type="button" class="t3-proximo">próximo →</button>
      </div>
      <input type="range" class="t3-controle" min="0" value="0" aria-label="Posição da janela">

      <div class="t3-meio">
        <div class="painel">
          <h2 class="titulo-painel">Entrada one-hot: 13 × 21 = 273</h2>
          <div class="t3-grade mono"></div>
        </div>
        <div class="painel">
          <h2 class="titulo-painel">Rede 273 → 40 → 3</h2>
          ${desenhoDaRede()}
        </div>
        <div class="painel t3-resultado">
          <h2 class="titulo-painel">Resíduo do meio</h2>
          <div class="t3-res-topo">
            <span class="t3-letra mono"></span>
            <div>
              <div class="t3-posicao mono"></div>
              <div class="t3-veredito"></div>
            </div>
          </div>
          <div class="t3-comparacao"></div>
          <div class="t3-probs-titulo secundario">Probabilidades (softmax):</div>
          <div class="t3-probs"></div>
        </div>
      </div>
    `;

    // Atalho para achar elementos dentro desta tela.
    const $ = (seletor) => secao.querySelector(seletor);
    const seletor = $(".t3-proteina");
    const controle = $(".t3-controle");

    // ---------- Desenho fixo da rede (SVG). Só as cores mudam depois. ----------
    function desenhoDaRede() {
      const X_ENT = 50, X_ESC = 196, X_SAI = 318;       // colunas: entrada, escondida, saída
      const yEnt = (j) => 22 + j * 21;                  // 13 caixinhas da janela
      const xEsc = (k) => X_ESC + (k < 20 ? -9 : 9);    // 40 neurônios escondidos, em 2 colunas de 20
      const yEsc = (k) => 24 + (k % 20) * 13.4;
      const ySai = (c) => 80 + c * 74;                  // 3 saídas: H, E, C
      let linhas = "", entradas = "", escondidos = "", saidas = "";
      for (let j = 0; j < 13; j++) {
        for (let k = 0; k < 40; k++) linhas += `<line x1="${X_ENT + 14}" y1="${yEnt(j)}" x2="${xEsc(k)}" y2="${yEsc(k)}"/>`;
        entradas += `<rect class="t3-r-ent" x="${X_ENT - 14}" y="${yEnt(j) - 10}" width="28" height="20" rx="4"/>` +
                    `<text class="t3-r-letra" x="${X_ENT}" y="${yEnt(j) + 6}"></text>`;
      }
      for (let k = 0; k < 40; k++) {
        for (let c = 0; c < 3; c++) linhas += `<line x1="${xEsc(k)}" y1="${yEsc(k)}" x2="${X_SAI - 22}" y2="${ySai(c)}"/>`;
        escondidos += `<circle class="t3-r-esc" cx="${xEsc(k)}" cy="${yEsc(k)}" r="5.5"/>`;
      }
      "HEC".split("").forEach(function (classe, c) {
        saidas += `<circle class="t3-r-sai" data-classe="${classe}" cx="${X_SAI}" cy="${ySai(c)}" r="22"/>` +
                  `<text class="t3-r-rotulo" x="${X_SAI}" y="${ySai(c) + 7}">${classe}</text>`;
      });
      const legenda = (x, a, b) =>
        `<text class="t3-r-texto" x="${x}" y="312">${a}</text><text class="t3-r-texto secundario" x="${x}" y="334">${b}</text>`;
      return `<svg class="t3-rede" width="376" height="342" viewBox="0 0 376 342" aria-hidden="true">
        <g class="t3-r-linhas">${linhas}</g>${entradas}${escondidos}${saidas}
        ${legenda(X_ENT, "273", "entradas")}${legenda(X_ESC, "40", "sigmoide")}${legenda(X_SAI, "3", "softmax")}
      </svg>`;
    }

    // ---------- 1. Faixa da sequência ----------
    function desenharFaixa() {
      let esquerda = "", janela = "", direita = "";
      for (let p = i - MARGEM; p <= i + MARGEM; p++) {
        const naProteina = p >= 0 && p < ex.seq.length;
        const naJanela = Math.abs(p - i) <= MEIO;
        // fora da proteína: dentro da janela vira "–" (o "vazio"); fora da janela fica em branco
        const letra = naProteina ? ex.seq[p] : (naJanela ? "–" : "");
        const tipo = p === i ? "central" : (naJanela ? "dentro" : "fora");
        const cor = naProteina ? `est-${ex.real[p]}` : "";
        const celula = `<span class="t3-cel ${tipo}">${letra}<span class="t3-cor ${cor}"></span></span>`;
        if (p < i - MEIO) esquerda += celula;
        else if (p > i + MEIO) direita += celula;
        else janela += celula;
      }
      $(".t3-faixa").innerHTML = esquerda + `<div class="t3-janela">${janela}</div>` + direita;
    }

    // ---------- 2. Grade one-hot: 13 colunas (posições) × 21 linhas (letras + vazio) ----------
    function desenharGrade(x) {
      let html = "<span></span>"; // canto vazio
      for (let j = 0; j < DADOS.janela; j++) {   // cabeçalho: a letra que está em cada posição
        const p = i - MEIO + j;
        const letra = p >= 0 && p < ex.seq.length ? ex.seq[p] : "–";
        html += `<span class="t3-g-topo${j === MEIO ? " central" : ""}">${letra}</span>`;
      }
      for (let linha = 0; linha < 21; linha++) {
        html += `<span class="t3-g-rotulo">${linha < 20 ? AA[linha] : "–"}</span>`;
        for (let j = 0; j < DADOS.janela; j++) {
          const aceso = x[j * 21 + linha] === 1;   // o mesmo índice que o rede.js usa
          html += `<span class="t3-g-cel${aceso ? " aceso" : ""}"></span>`;
        }
      }
      $(".t3-grade").innerHTML = html;
    }

    // ---------- 3. Rede: neurônios escondidos acendem conforme a ativação; a saída vencedora acende ----------
    function pintarRede(r) {
      secao.querySelectorAll(".t3-r-letra").forEach(function (texto, j) {
        const p = i - MEIO + j;
        texto.textContent = p >= 0 && p < ex.seq.length ? ex.seq[p] : "–";
        texto.classList.toggle("central", j === MEIO);
      });
      secao.querySelectorAll(".t3-r-ent").forEach((caixa, j) => caixa.classList.toggle("central", j === MEIO));
      secao.querySelectorAll(".t3-r-esc").forEach((bola, k) => bola.style.setProperty("--ativacao", r.h[k]));
      secao.querySelectorAll(".t3-r-sai").forEach(function (bola) {
        const classe = bola.dataset.classe;
        bola.setAttribute("class", "t3-r-sai" + (classe === r.classe ? " aceso est-" + classe : ""));
      });
      secao.querySelectorAll(".t3-r-rotulo").forEach(function (texto) {
        texto.classList.toggle("aceso", texto.textContent === r.classe);
        texto.classList.toggle("sobre-" + texto.textContent, texto.textContent === r.classe);
      });
    }

    // ---------- 4. Painel do resíduo do meio ----------
    function preencherResultado(r) {
      const real = ex.real[i];
      const acertou = r.classe === real;
      $(".t3-letra").textContent = ex.seq[i];
      $(".t3-posicao").textContent = `posição ${i + 1} de ${ex.seq.length}`;
      $(".t3-veredito").className = "t3-veredito " + (acertou ? "acerto" : "erro");
      $(".t3-veredito").textContent = acertou ? "✓ acerto" : "✗ erro";
      $(".t3-comparacao").innerHTML =
        `Previsto <span class="chip est-${r.classe}">${r.classe}</span>
         <span class="secundario">×</span>
         Real <span class="chip est-${real}">${real}</span>`;
      $(".t3-probs").innerHTML = "HEC".split("").map((classe, c) => `
        <div class="t3-prob">
          <span class="chip est-${classe}">${classe}</span>
          <span class="t3-trilho"><span class="t3-barra est-${classe}" style="width:${100 * r.probs[c]}%"></span></span>
          <span class="t3-valor mono">${PSSP.num(100 * r.probs[c], 1)}%</span>
        </div>`).join("");
    }

    // ---------- Recalcula tudo para a posição i ----------
    function atualizar() {
      const x = PSSP.rede.codificar(ex.seq, i); // 273 números (one-hot da janela)
      const r = PSSP.rede.prever(x);            // { h: 40 ativações, probs: [H, E, C], classe }
      desenharFaixa();
      desenharGrade(x);
      pintarRede(r);
      preencherResultado(r);
      controle.max = ex.seq.length - 1;
      controle.value = i;
      $(".t3-anterior").disabled = i === 0;
      $(".t3-proximo").disabled = i === ex.seq.length - 1;
    }

    // ---------- Controles ----------
    $(".t3-anterior").addEventListener("click", () => { i = Math.max(0, i - 1); atualizar(); });
    $(".t3-proximo").addEventListener("click", () => { i = Math.min(ex.seq.length - 1, i + 1); atualizar(); });
    controle.addEventListener("input", () => { i = Number(controle.value); atualizar(); });
    seletor.addEventListener("change", function () {
      ex = DADOS.exemplos[Number(seletor.value)];
      i = 0;
      atualizar();
    });

    atualizar();
  },
};
