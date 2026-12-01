// =====================================================================
// tela2.js — Tela 2: Os dados. Aparece inteira, de uma vez:
//   - CB396: 396 proteínas, 62.189 resíduos;
//   - trecho de um arquivo .all (linhas RES e DSSP alinhadas) e a
//     redução de 8 para 3 estados logo embaixo;
//   - proporção H / E / C;
//   - divisão por proteína: 317 treino × 79 teste.
// =====================================================================
PSSP.telas.tela2 = {
  passos: 1,

  montar: function (secao) {
    const ex = DADOS.exemplos[0]; // 1chd-1-AS
    // Trecho de 30 resíduos escolhido porque tem todos os casos da redução:
    // H, G, E, B e o "resto" (T, S, _). Posições 95 a 124 (contando de 1).
    const INICIO = 94;
    const TAMANHO = 30;

    // Redução 8 → 3 ("Method A"): H e G viram H; E e B viram E; todo o resto vira C.
    function reduzir(estado8) {
      if (estado8 === "H" || estado8 === "G") return "H";
      if (estado8 === "E" || estado8 === "B") return "E";
      return "C";
    }

    // Monta as três linhas do trecho, uma célula por resíduo (assim ficam alinhadas).
    let res = "", dssp = "", tres = "";
    for (let k = 0; k < TAMANHO; k++) {
      const i = INICIO + k;
      const novo = reduzir(ex.dssp8[i]);
      if (novo !== ex.real[i]) console.warn("Redução diferente do JSON na posição", i); // conferência
      res += `<span class="t2-cel t2-neutra">${ex.seq[i]}</span>`;
      dssp += `<span class="t2-cel t2-neutra">${ex.dssp8[i]}</span>`;
      tres += `<span class="t2-cel est-${novo}">${novo}</span>`;
    }

    // Proporções dos 3 estados (do JSON) e números da divisão (do plano).
    const p = DADOS.proporcao;
    const pct = (v) => PSSP.num(100 * v, 1) + "%";

    secao.innerHTML = `
      <h1 class="titulo-tela">Os dados: CB396</h1>

      <div class="t2-numeros">
        <div><span class="t2-grande mono">396</span> proteínas não redundantes</div>
        <div><span class="t2-grande mono">62.189</span> resíduos</div>
        <div class="secundario t2-origem">Base CB396 (Cuff &amp; Barton, 1999),<br>do pacote <span class="mono">513_distribute</span> do Jpred</div>
      </div>

      <div class="painel t2-arquivo">
        <h2 class="titulo-painel">Trecho do arquivo <span class="mono">${ex.nome}</span>
          <span class="secundario">(resíduos ${INICIO + 1} a ${INICIO + TAMANHO})</span></h2>
        <div class="t2-linhas mono">
          <span class="t2-rotulo">RES</span>  <div class="t2-linha">${res}</div>
          <span class="t2-rotulo">DSSP</span> <div class="t2-linha">${dssp}</div>
          <span class="t2-rotulo">3 estados</span>
          <div class="t2-linha">${tres}</div>
        </div>
        <div class="t2-regras">
          <span class="t2-regra"><span class="mono">H, G →</span> <span class="chip est-H">H</span></span>
          <span class="t2-regra"><span class="mono">E, B →</span> <span class="chip est-E">E</span></span>
          <span class="t2-regra"><span class="mono">T, S, I, _, ? →</span> <span class="chip est-C">C</span></span>
          <span class="secundario">Method A (Rost &amp; Sander, 1993, citado por Cuff &amp; Barton, 1999)</span>
        </div>
        <p class="t2-nota secundario">É a regra usada por Cuff &amp; Barton (1999): regras de redução diferentes
          mudam o Q3 aparente em mais de 3 pontos.</p>
      </div>

      <div class="t2-baixo">
        <div class="painel">
          <h2 class="titulo-painel">Proporção dos 3 estados</h2>
          <div class="t2-barra mono">
            <span class="est-H" style="flex-grow:${p.H}">H ${pct(p.H)}</span>
            <span class="est-E" style="flex-grow:${p.E}">E ${pct(p.E)}</span>
            <span class="est-C" style="flex-grow:${p.C}">C ${pct(p.C)}</span>
          </div>
          <div class="legenda t2-legenda">
            <span class="legenda-item"><span class="chip est-H">H</span> hélice</span>
            <span class="legenda-item"><span class="chip est-E">E</span> folha-beta</span>
            <span class="legenda-item"><span class="chip est-C">C</span> coil</span>
          </div>
        </div>

        <div class="painel">
          <h2 class="titulo-painel">Divisão por proteína <span class="secundario">(semente 42)</span></h2>
          <div class="t2-barra t2-divisao mono">
            <span class="t2-treino" style="flex-grow:317">317 treino</span>
            <span class="t2-teste" style="flex-grow:79">79 teste</span>
          </div>
          <p class="t2-detalhe">Treino: 48.835 resíduos · Teste: 13.354 resíduos.<br>
            <span class="secundario">Cada proteína fica inteira de um lado só. 10% do treino viram validação.</span></p>
        </div>
      </div>
    `;
  },
};
