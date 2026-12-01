// =====================================================================
// rede.js — a rede neural JÁ TREINADA no Colab, refeita em JavaScript.
//   273 entradas → 40 neurônios escondidos (sigmoide) → 3 saídas (softmax)
// Só faz contas: não mexe na página. Roda no navegador (o site usa) e no
// Node (o ferramentas/verificar.js usa), então os dois testam o MESMO código.
// =====================================================================
(function () { // "caixa" para as variáveis daqui não vazarem para a página

  // D = dados do Colab: alfabeto, tamanho da janela e os pesos W1, b1, W2, b2.
  function criarRede(D) {
    const AA = D.aminoacidos;          // "ACDEFGHIKLMNPQRSTVWY": a posição da letra é o índice no one-hot
    const POR_POSICAO = AA.length + 1; // 21 = 20 aminoácidos + 1 "vazio" (fora da proteína)
    const MEIO = (D.janela - 1) / 2;   // janela 13 → 6 vizinhos de cada lado

    // Codificação one-hot: transforma a janela centrada no resíduo i em 273 números (13 × 21).
    function codificar(seq, i) {
      const x = new Array(D.janela * POR_POSICAO).fill(0);  // 273 zeros
      for (let j = 0; j < D.janela; j++) {                  // j = 0..12, as posições da janela
        const p = i - MEIO + j;                             // posição correspondente na proteína
        const letra = AA.indexOf(seq[p]);                   // -1 se não for um dos 20 (X, B, Z)
        if (p < 0 || p >= seq.length) x[j * POR_POSICAO + 20] = 1; // fora da proteína: liga o "vazio"
        else if (letra >= 0) x[j * POR_POSICAO + letra] = 1;       // liga a linha do aminoácido
        // X, B, Z: não liga nada, ficam os 21 zeros
      }
      return x;
    }

    // Passa as 273 entradas pela rede e devolve as 3 probabilidades e a classe vencedora.
    function prever(x) {
      // Camada escondida: cada neurônio k soma entrada × peso, mais o viés, e aplica a sigmoide.
      const h = D.b1.map(function (vies, k) {
        let soma = vies;
        for (let e = 0; e < x.length; e++) soma += x[e] * D.W1[e][k];
        return 1 / (1 + Math.exp(-soma));                   // sigmoide: espreme a soma entre 0 e 1
      });
      // Camada de saída: mesma conta (sem sigmoide), um valor para H, um para E, um para C.
      const o = D.b2.map(function (vies, c) {
        let soma = vies;
        for (let k = 0; k < h.length; k++) soma += h[k] * D.W2[k][c];
        return soma;
      });
      // Softmax: e^valor de cada saída, dividido pela soma → 3 probabilidades que somam 1.
      const maior = Math.max(...o);                         // (subtrair o maior só evita números gigantes)
      const exps = o.map((v) => Math.exp(v - maior));
      const total = exps[0] + exps[1] + exps[2];
      const probs = exps.map((v) => v / total);
      const vencedor = probs.indexOf(Math.max(...probs));   // argmax: a maior probabilidade ganha
      return { h: h, probs: probs, classe: D.classes[vencedor] }; // D.classes = "HEC"
    }

    return { codificar: codificar, prever: prever };
  }

  // No Node (verificar.js) exporta a fábrica; no navegador cria PSSP.rede com os dados da página.
  if (typeof module !== "undefined") module.exports = { criarRede: criarRede };
  else (window.PSSP = window.PSSP || {}).rede = criarRede(window.DADOS);
})();
