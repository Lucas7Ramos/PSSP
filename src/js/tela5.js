// =====================================================================
// tela5.js — Tela 5: Conclusão. Duas vistas, cada uma inteira de uma vez
// (a vista 2 aparece no lugar da 1 quando se aperta →):
//   Vista 1: régua das gerações (com "este trabalho" na 2ª geração),
//            os dois limites lado a lado (não misturar!), limitações
//            e próximo passo.
//   Vista 2: referências (em destaque) e a declaração de uso de IA.
// =====================================================================
PSSP.telas.tela5 = {
  passos: 2,

  montar: function (secao) {
    const este = PSSP.num(DADOS.q3.rede, 1) + "%"; // 62,3%

    // Gerações da Tab. 1 de Ismi et al. (2022), na ordem da régua.
    const geracoes = [
      { nome: "2ª geração", como: "janelas e redes, anos&nbsp;80–90", q3: "58–63%" }, // &nbsp; = espaço que não quebra
      { nome: "3ª geração", como: "perfis (PHD, PSIPRED)", q3: "77%" },
      { nome: "4ª geração", como: "entradas auxiliares", q3: "&lt; 80%" }, // &lt; = sinal "<"
      { nome: "5ª geração", como: "deep learning", q3: "&gt; 80%" },       // &gt; = sinal ">"
      { nome: "AlphaFold", como: "2021", q3: "" },
    ];
    // Uma "parada" por geração; a primeira (k = 0) é onde este trabalho fica.
    const paradas = geracoes.map((g, k) => `
      <div class="t5-parada">
        <span class="t5-ponto${k === 0 ? " t5-ponto-este" : ""}"></span>
        <div class="t5-nome">${g.nome}</div>
        <div class="t5-como secundario">${g.como}</div>
        <div class="t5-q3 mono">${g.q3}</div>
        ${k === 0 ? `<div class="t5-este">este trabalho: <span class="mono">${este}</span></div>` : ""}
      </div>`).join("");

    secao.innerHTML = `
      <div class="camadas t5-camadas">

        <div class="t5-conclusao" data-ate="1">
          <h1 class="titulo-tela">Conclusão: onde ${este} fica na história</h1>

          <div class="painel t5-regua">
            <h2 class="titulo-painel">Gerações de métodos e seu Q3 (Ismi et al., 2022)</h2>
            <div class="t5-trilho">${paradas}</div>
          </div>

          <div class="t5-limites">
            <div class="painel t5-limite">
              <span class="t5-limite-numero mono">~70%</span>
              <div>
                <div>Limite para métodos <strong>só com informação local</strong> (como uma janela; Qian &amp; Sejnowski, 1988).</div>
              </div>
            </div>
            <div class="painel t5-limite">
              <span class="t5-limite-numero mono">88–89%</span>
              <div>
                <div>Limite <strong>geral</strong> para 3 estados (Rost, 2001, citado por Ismi et al., 2022).</div>
              </div>
            </div>
          </div>

          <div class="t5-fim">
            <div class="painel">
              <h2 class="titulo-painel">Limitações</h2>
              <ul class="t5-lista">
                <li>Só uma sequência por proteína.</li>
                <li>Janela fixa de 13 resíduos.</li>
                <li>Uma única divisão treino/teste.</li>
              </ul>
            </div>
            <div class="painel">
              <h2 class="titulo-painel">Próximo passo</h2>
              <p class="t5-texto">Dar <strong>informação evolutiva</strong> (perfis PSI-BLAST), não uma rede maior.</p>
              <p class="t5-texto secundario">Só com a sequência, o melhor Q3 é 75,3% (S4PRED); com perfis, a 3ª geração já chegava a 77% (Ismi et al., 2022).</p>
            </div>
          </div>
        </div>

        <!-- Vista 2: as referências são o destaque (letra maior, no alto);
             a declaração de IA fica embaixo, menor e em cor secundária. -->
        <div class="t5-referencias" data-passo="2">
          <h1 class="titulo-tela">Referências</h1>
          <ul class="t5-refs">
            <li>Qian, N.; Sejnowski, T. J. Predicting the secondary structure of globular proteins using neural network models. <em>J. Mol. Biol.</em>, 202, 865–884, 1988.</li>
            <li>Ismi, D. P.; Pulungan, R.; Afiahayati. Deep learning for protein secondary structure prediction: Pre and post-AlphaFold. <em>Comput. Struct. Biotechnol. J.</em>, 20, 6271–6286, 2022.</li>
            <li>Cuff, J. A.; Barton, G. J. Evaluation and improvement of multiple sequence methods for protein secondary structure prediction. <em>Proteins</em>, 34(4), 508–519, 1999.</li>
          </ul>
          <div class="t5-ia">
            <h2 class="titulo-painel secundario">Declaração de uso de IA</h2>
            <p class="secundario">Claude (Anthropic), modelos Claude Opus 5.5 e Claude Sonnet 5.5 (organização de ideias, revisão das leituras e construção da apresentação)</p>
          </div>
        </div>

      </div>
    `;
  },
};
