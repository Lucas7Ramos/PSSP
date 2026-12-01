// =====================================================================
// verificar.js — prova que a rede do site é a MESMA rede do Colab.
//
// Para cada uma das 15 proteínas de exemplo, e para cada resíduo, roda o
// src/js/rede.js (o mesmo arquivo que a página usa) com os pesos do
// src/js/dados.js (o mesmo arquivo que a página usa) e compara com o
// campo "prev", que é a previsão feita pelo Python (scikit-learn).
// Tem que dar 100% de concordância. Se não der, sai com erro (código 1).
//
// Como rodar (na pasta do projeto):   node ferramentas/verificar.js
// =====================================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.join(__dirname, "..");

// 1. Carrega o dados.js como o navegador faria: ele escreve em "window.DADOS".
//    No Node não existe window, então criamos um de mentira só para isso.
const falsoNavegador = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(raiz, "src", "js", "dados.js"), "utf8"), falsoNavegador);
const D = falsoNavegador.window.DADOS;

// 2. Carrega o rede.js (no Node ele exporta criarRede) e monta a rede com os pesos.
const { criarRede } = require(path.join(raiz, "src", "js", "rede.js"));
const rede = criarRede(D);

// 3. Compara, resíduo por resíduo, a previsão do JS com a do Python.
let iguais = 0;
let total = 0;
console.log("Proteína                 resíduos   iguais ao Python");
for (const ex of D.exemplos) {
  let iguaisAqui = 0;
  for (let i = 0; i < ex.seq.length; i++) {
    const resultado = rede.prever(rede.codificar(ex.seq, i));
    if (resultado.classe === ex.prev[i]) iguaisAqui++;
  }
  iguais += iguaisAqui;
  total += ex.seq.length;
  const marca = iguaisAqui === ex.seq.length ? "ok" : "DIFERENTE";
  console.log(
    ex.nome.padEnd(24) + String(ex.seq.length).padStart(9) +
    String(iguaisAqui).padStart(10) + "   " + marca
  );
}

// 4. Conferências extras: os números da tela 4 saem da matriz de confusão?
const m = D.matriz; // linha = real, coluna = previsto, ordem H, E, C
const acertos = m[0][0] + m[1][1] + m[2][2];
const residuos = m.flat().reduce((a, b) => a + b, 0);
const perto = (a, b) => Math.abs(a - b) < 1e-9;
const extras = [
  ["Q3 da matriz = q3.rede", perto((100 * acertos) / residuos, D.q3.rede)],
  ["Q_H, Q_E, Q_C da matriz = q_classe", ["H", "E", "C"].every((c, k) =>
    perto((100 * m[k][k]) / (m[k][0] + m[k][1] + m[k][2]), D.q_classe[c]))],
];

const diferentes = total - iguais;
console.log("-".repeat(60));
console.log("Concordância JS × Python: " + iguais + " de " + total + " resíduos (" +
  ((100 * iguais) / total).toFixed(2) + "%), " + diferentes + " diferentes.");
console.log("Teste (matriz): " + acertos + " acertos de " + residuos + " resíduos.");
extras.forEach(([nome, ok]) => console.log((ok ? "  ok   " : "  FALHOU ") + nome));

if (diferentes === 0 && extras.every(([, ok]) => ok)) {
  console.log("RESULTADO: 100% — a rede do site é a mesma do Colab.");
} else {
  console.log("RESULTADO: FALHOU — a rede do site NÃO é a mesma do Colab. Corrija antes de seguir.");
  process.exit(1);
}
