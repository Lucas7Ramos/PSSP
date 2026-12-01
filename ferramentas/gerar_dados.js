// =====================================================================
// gerar_dados.js — transforma dados/pssp_web.json em src/js/dados.js
//
// Por que isso existe?
//   Abrindo o site com dois cliques (endereço file://), o navegador
//   PROÍBE ler um .json com fetch(). Mas ele deixa carregar um .js
//   com <script src="...">. Então copiamos o JSON para dentro de um
//   arquivo .js que só faz:   window.DADOS = { ...o JSON... };
//
// Como rodar (na pasta do projeto):   node ferramentas/gerar_dados.js
// =====================================================================

const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const entrada = path.join(raiz, "dados", "pssp_web.json");
const saida = path.join(raiz, "src", "js", "dados.js");

// 1. Lê o JSON exportado do Colab (pesos da rede + resultados + 15 exemplos).
const dados = JSON.parse(fs.readFileSync(entrada, "utf8"));

// 2. Escreve um campo por linha, e as matrizes (W1, W2, matriz) e os
//    exemplos com UM item por linha, para o arquivo ficar legível.
//    JSON.stringify guarda todos os dígitos de cada número: os pesos
//    ficam idênticos aos do Python (o verificar.js confere isso).
const linhas = Object.keys(dados).map(function (chave) {
  const valor = dados[chave];
  const umPorLinha = Array.isArray(valor) && typeof valor[0] === "object";
  const texto = umPorLinha
    ? "[\n    " + valor.map((item) => JSON.stringify(item)).join(",\n    ") + "\n  ]"
    : JSON.stringify(valor);
  return "  " + JSON.stringify(chave) + ": " + texto;
});

const conteudo =
  "// ARQUIVO GERADO por ferramentas/gerar_dados.js a partir de dados/pssp_web.json.\n" +
  "// NÃO EDITE À MÃO: rode de novo  node ferramentas/gerar_dados.js\n" +
  "window.DADOS = {\n" + linhas.join(",\n") + "\n};\n";

fs.writeFileSync(saida, conteudo, "utf8");

// 3. Um resumo, para conferir que veio tudo.
console.log("Gerado:", path.relative(raiz, saida), "(" + Math.round(conteudo.length / 1024) + " KB)");
console.log("  W1:", dados.W1.length, "x", dados.W1[0].length, "| W2:", dados.W2.length, "x", dados.W2[0].length);
console.log("  exemplos:", dados.exemplos.length, "proteínas (a primeira é", dados.exemplos[0].nome + ")");
