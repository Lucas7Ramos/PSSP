// =====================================================================
// tela4.js — Tela 4: Resultados e demo. Duas vistas, cada uma inteira de uma vez
// (a vista 2 aparece no lugar da 1 quando se aperta →):
//   Vista 1: Q3 no teste, comparação com o chute e com a rede sem camada
//            escondida, acerto por classe, matriz de confusão e 2 cartões.
//   Vista 2: demo — a rede (rede.js, ao vivo) prevê uma proteína inteira.
// Os números vêm do JSON (q3, q_classe, matriz); os textos, do plano.
// =====================================================================
PSSP.telas.tela4 = {
  passos: 2,

  montar: function (secao) {
    const CLASSES = ["H", "E", "C"];
    const m = DADOS.matriz;                       // linha = real, coluna = previsto (H, E, C)
    const somaLinha = m.map((linha) => linha[0] + linha[1] + linha[2]);
    const total = somaLinha[0] + somaLinha[1] + somaLinha[2];   // 13.354 resíduos de teste
    const acertos = m[0][0] + m[1][1] + m[2][2];                // 8.316 acertos
    const pct = (v, casas) => PSSP.num(v, casas) + "%";

    // Barra horizontal numa escala de 0 a 100%, com o número ao lado. "classe" escolhe a cor.
    function barra(valor, classe) {
      return `<span class="t4-barra-linha">
                <span class="t4-trilho"><span class="t4-preenche ${classe}" style="width:${valor}%"></span></span>
                <span class="t4-valor mono">${pct(valor, 1)}</span>
              </span>`;
    }

    // Comparação de Q3: o chute, a rede sem camada escondida e a nossa rede.
    const comparacao = [
      ['Chute "sempre coil"', DADOS.q3.piso, "t4-cinza"],
      ["Sem camada escondida (273 → 3)", DADOS.q3.linear, "t4-cinza"],
      ["Rede 273 → 40 → 3", DADOS.q3.rede, "t4-forte"],
    ].map(([nome, valor, classe]) =>
      `<div class="t4-item"><div>${nome}</div>${barra(valor, classe)}</div>`).join("");

    // Acerto por classe (Q_H, Q_E, Q_C), cada barra na cor da sua estrutura.
    const porClasse = CLASSES.map((c) =>
      `<div class="t4-classe"><span class="chip est-${c}">${c}</span>${barra(DADOS.q_classe[c], "est-" + c)}</div>`).join("");

    // Matriz de confusão em % da linha (cada linha soma 100%). A linha E fica destacada.
    let matriz = `<span></span>` + CLASSES.map((c) => `<span class="t4-m-topo"><span class="chip est-${c}">${c}</span></span>`).join("");
    m.forEach(function (linha, r) {
      matriz += `<span class="t4-m-rotulo"><span class="chip est-${CLASSES[r]}">${CLASSES[r]}</span></span>`;
      linha.forEach(function (n, c) {
        const classes = "t4-m-cel mono" + (r === c ? " acerto" : "") + (CLASSES[r] === "E" ? " linha-e" : "");
        matriz += `<span class="${classes}">${pct((100 * n) / somaLinha[r], 1)}</span>`;
      });
    });
    const e = m[1].map((n) => pct((100 * n) / somaLinha[1], 1)); // linha E: [vira H, certo, vira C]

    const opcoes = DADOS.exemplos.map((p, k) =>
      `<option value="${k}">${PSSP.nomeCurto(p.nome)} (${p.seq.length} resíduos)</option>`).join("");

    secao.innerHTML = `
      <div class="camadas t4-camadas">

        <div class="t4-resultados" data-ate="1">
          <h1 class="titulo-tela">Resultados no teste <span class="secundario t4-sub">79 proteínas que a rede nunca viu</span></h1>
          <div class="t4-colunas">
            <div class="t4-coluna">
              <div class="painel">
                <h2 class="titulo-painel">Q3 (acerto geral)</h2>
                <div class="t4-q3 mono">${pct(DADOS.q3.rede, 2)}</div>
                <div class="secundario">${PSSP.num(acertos)} de ${PSSP.num(total)} resíduos</div>
              </div>
              <div class="painel">
                <h2 class="titulo-painel">Acerto por classe</h2>
                ${porClasse}
              </div>
            </div>

            <div class="t4-coluna">
              <div class="painel">
                <h2 class="titulo-painel">Q3 comparado</h2>
                ${comparacao}
              </div>
              <div class="painel">
                <h2 class="titulo-painel">Rede maior não ajudou</h2>
                <ul class="t4-lista">
                  <li>Sem camada escondida: ${pct(DADOS.q3.linear, 2)} também. Discordam em 552 resíduos, mas acertam o mesmo tanto.</li>
                  <li>Qian &amp; Sejnowski: 62,7% com 40 escondidos e 62,5% sem. O comum entre proteínas não homólogas é de 1ª ordem.</li>
                  <li>Eles escolheram os pesos olhando o teste; eu usei validação separada.</li>
                </ul>
                <p class="fonte-cartao">Fonte: Qian &amp; Sejnowski (1988), p. 871; Tab. 7 e p. 875.</p>
              </div>
            </div>

            <div class="t4-coluna">
              <div class="painel">
                <h2 class="titulo-painel">Matriz de confusão <span class="secundario">(% da linha)</span></h2>
                <div class="secundario">linha = real · coluna = previsto</div>
                <div class="t4-matriz">${matriz}</div>
                <div class="t4-nota">Folha (E): só ${e[1]} certo; ${e[0]} vira H e ${e[2]} vira C.</div>
              </div>
              <div class="painel">
                <h2 class="titulo-painel">Folha é a mais difícil</h2>
                <div>A folha depende de resíduos distantes, que ficam fora da janela de 13.</div>
                <p class="fonte-cartao">Fonte: Ismi et al. (2022), p. 6277.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="t4-demo" data-passo="2">
          <h1 class="titulo-tela">Demo: a rede prevendo uma proteína inteira</h1>
          <div class="t4-barra-demo">
            <label class="t4-escolha">Proteína <select class="t4-proteina">${opcoes}</select></label>
            <span class="t4-q3-proteina"></span>
            <span class="legenda">
              <span class="legenda-item"><span class="chip est-H">H</span> hélice</span>
              <span class="legenda-item"><span class="chip est-E">E</span> folha</span>
              <span class="legenda-item"><span class="chip est-C">C</span> coil</span>
              <span class="legenda-item"><span class="t4-amostra-erro"></span> erro</span>
            </span>
          </div>
          <div class="t4-blocos mono"></div>
          <div class="t4-paginas">
            <button type="button" class="t4-pag-anterior">← trecho anterior</button>
            <span class="t4-pag-texto mono"></span>
            <button type="button" class="t4-pag-proximo">próximo trecho →</button>
          </div>
        </div>

      </div>
    `;

    // ---------- Demo (vista 2) ----------
    const POR_LINHA = 50;    // resíduos por bloco (uma "linha" de Sequência/Real/Previsto)
    const POR_PAGINA = 200;  // 4 blocos por vez (a 1chd, com 198, cabe numa página)
    const $ = (seletor) => secao.querySelector(seletor);
    let ex = DADOS.exemplos[0];
    let previsto = "";       // a previsão da rede para a proteína inteira
    let pagina = 0;

    // Roda a rede em cada resíduo da proteína (a mesma conta da tela 3).
    function preverProteina(proteina) {
      let s = "";
      for (let i = 0; i < proteina.seq.length; i++) {
        s += PSSP.rede.prever(PSSP.rede.codificar(proteina.seq, i)).classe;
      }
      return s;
    }

    function desenharDemo() {
      // Q3 desta proteína: quantos resíduos a rede acertou.
      let certos = 0;
      for (let i = 0; i < ex.seq.length; i++) if (previsto[i] === ex.real[i]) certos++;
      $(".t4-q3-proteina").innerHTML =
        `Q3 desta proteína: <strong class="mono">${pct((100 * certos) / ex.seq.length, 1)}</strong>
         <span class="secundario">(${certos} de ${ex.seq.length})</span>`;

      // Blocos de 50 resíduos: Sequência, Real e Previsto, e uma marca embaixo de cada erro.
      const inicio = pagina * POR_PAGINA;
      const fim = Math.min(ex.seq.length, inicio + POR_PAGINA);
      let html = "";
      for (let b = inicio; b < fim; b += POR_LINHA) {
        let seq = "", real = "", prev = "", marcas = "";
        for (let i = b; i < Math.min(fim, b + POR_LINHA); i++) {
          seq += `<span>${ex.seq[i]}</span>`;
          real += `<span class="est-${ex.real[i]}">${ex.real[i]}</span>`;
          prev += `<span class="est-${previsto[i]}">${previsto[i]}</span>`;
          marcas += `<span class="${previsto[i] === ex.real[i] ? "" : "t4-marca"}"></span>`;
        }
        html += `<div class="t4-bloco">
          <span class="t4-rot">Sequência</span><div class="t4-linha">${seq}</div>
          <span class="t4-rot">Real</span><div class="t4-linha">${real}</div>
          <span class="t4-rot">Previsto</span><div class="t4-linha">${prev}</div>
          <span></span><div class="t4-linha t4-marcas">${marcas}</div>
        </div>`;
      }
      $(".t4-blocos").innerHTML = html;

      // Páginas (só aparecem em proteínas com mais de 200 resíduos).
      const paginas = Math.ceil(ex.seq.length / POR_PAGINA);
      $(".t4-paginas").classList.toggle("so-uma", paginas === 1);
      $(".t4-pag-texto").textContent = `resíduos ${inicio + 1}–${fim} de ${ex.seq.length}`;
      $(".t4-pag-anterior").disabled = pagina === 0;
      $(".t4-pag-proximo").disabled = pagina === paginas - 1;
    }

    function escolherProteina(k) {
      ex = DADOS.exemplos[k];
      previsto = preverProteina(ex);
      pagina = 0;
      desenharDemo();
    }

    $(".t4-proteina").addEventListener("change", (evento) => escolherProteina(Number(evento.target.value)));
    $(".t4-pag-anterior").addEventListener("click", () => { pagina--; desenharDemo(); });
    $(".t4-pag-proximo").addEventListener("click", () => { pagina++; desenharDemo(); });

    escolherProteina(0); // começa pela 1chd
  },
};
