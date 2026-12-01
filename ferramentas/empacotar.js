// =====================================================================
// empacotar.js — junta todo o src/ num arquivo só: index.html (na raiz)
//
// Lê o src/index.html e troca:
//   <link rel="stylesheet" href="css/base.css">  →  <style> ...o CSS... </style>
//   <script src="js/rede.js"></script>          →  <script> ...o JS... </script>
// O resultado abre com dois cliques, sem internet e sem os outros arquivos:
// é ele que vai para o pen drive e é o que o GitHub Pages publica.
//
// Como rodar (na pasta do projeto):   node ferramentas/empacotar.js
// =====================================================================

const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const src = path.join(raiz, "src");
const saida = path.join(raiz, "index.html"); // o GitHub Pages abre este arquivo

// Aviso: se o JSON mudou depois do último gerar_dados.js, o dados.js está velho.
const json = fs.statSync(path.join(raiz, "dados", "pssp_web.json"));
const dadosJs = fs.statSync(path.join(src, "js", "dados.js"));
if (json.mtimeMs > dadosJs.mtimeMs) {
  console.log("ATENÇÃO: dados/pssp_web.json é mais novo que src/js/dados.js.");
  console.log("         Rode antes:  node ferramentas/gerar_dados.js");
}

let html = fs.readFileSync(path.join(src, "index.html"), "utf8");
let embutidos = 0;

// 1. Cada CSS local vira um bloco <style>.
//    (Usamos uma FUNÇÃO no replace: assim um "$" dentro do arquivo não vira código especial.)
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, function (tag, arquivo) {
  if (/^https?:/.test(arquivo)) return tag; // externo: deixa como está
  embutidos++;
  return "<style>/* " + arquivo + " */\n" + fs.readFileSync(path.join(src, arquivo), "utf8") + "</style>";
});

// 2. Cada JS local vira um bloco <script>.
//    Um "</script" dentro do código fecharia o bloco antes da hora, então vira "<\/script".
html = html.replace(/<script src="([^"]+)"><\/script>/g, function (tag, arquivo) {
  embutidos++;
  const codigo = fs.readFileSync(path.join(src, arquivo), "utf8").replace(/<\/script/gi, "<\\/script");
  return "<script>/* " + arquivo + " */\n" + codigo + "</script>";
});

// 3. Marca o arquivo como gerado e grava.
html = html.replace("<!DOCTYPE html>",
  "<!DOCTYPE html>\n<!-- ARQUIVO GERADO por ferramentas/empacotar.js a partir de src/. NÃO EDITE À MÃO. -->");
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.writeFileSync(saida, html, "utf8");

// 4. Conferência: não pode sobrar nenhuma referência a arquivo local.
const sobrou = html.match(/(src|href)="(?!https?:)[^"#]+"/g);
console.log("Gerado:", path.relative(raiz, saida), "(" + Math.round(html.length / 1024) + " KB,", embutidos, "arquivos embutidos)");
if (sobrou) {
  console.log("ERRO: ainda há referências a arquivos locais:", sobrou);
  process.exit(1);
}
console.log("OK: nenhum arquivo local referenciado; abre com dois cliques, sem internet.");
