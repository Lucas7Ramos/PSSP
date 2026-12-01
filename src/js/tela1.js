// =====================================================================
// tela1.js — Tela 1: O problema. Aparece inteira, de uma vez:
//   - título, nome, disciplina e professora;
//   - as 60 primeiras letras da 1chd, coloridas pela estrutura real (H, E, C);
//   - a legenda e a pergunta;
//   - no canto superior direito, um modelo 3D ILUSTRATIVO de proteína,
//     girando (proteina3d.js), com as mesmas cores H/E/C da sequência.
// =====================================================================
PSSP.telas.tela1 = {
  passos: 1,

  montar: function (secao) {
    const ex = DADOS.exemplos[0]; // a 1chd-1-AS, primeira proteína do JSON
    const N = 60;                 // quantas letras mostrar

    // Uma <span> por resíduo. A letra é o aminoácido; a classe est-H / est-E / est-C
    // pinta o quadradinho com a cor da estrutura real daquele resíduo (base.css).
    let letras = "";
    for (let i = 0; i < N; i++) {
      letras += `<span class="t1-res est-${ex.real[i]}">${ex.seq[i]}</span>`;
    }

    secao.innerHTML = `
      <!-- Modelo 3D no canto superior direito. Não é a 1chd: é só ilustrativo,
           por isso a legenda diz isso. As cores H/E/C são as mesmas da sequência. -->
      <figure class="t1-modelo">
        <canvas class="t1-proteina3d" aria-label="Modelo 3D ilustrativo de uma proteína, girando"></canvas>
        <figcaption>Modelo ilustrativo</figcaption>
      </figure>

      <div class="t1-capa">
        <p class="t1-sigla mono">PSSP · Biologia Computacional · VA2 2026-2</p>
        <h1 class="t1-titulo">Predição de estrutura secundária de proteínas com rede neural</h1>
        <p class="t1-autor">Lucas Cavalcanti</p>
        <p class="secundario">DC/UFRPE · Prof. Jeane Melo</p>
      </div>

      <div class="t1-bloco">
        <p class="t1-rotulo">
          Sequência de aminoácidos da proteína <span class="mono">${PSSP.nomeCurto(ex.nome)}</span>
          (${N} primeiros resíduos, de ${ex.seq.length})<br>
          <span class="secundario">Sequências conhecidas se multiplicam; determinar a estrutura por raios X é demorado (Qian &amp; Sejnowski, 1988).</span>
        </p>
        <div class="t1-seq mono">${letras}</div>
        <div class="t1-legenda">
          <div class="legenda">
            <span class="legenda-item"><span class="chip est-H">H</span> hélice</span>
            <span class="legenda-item"><span class="chip est-E">E</span> folha-beta</span>
            <span class="legenda-item"><span class="chip est-C">C</span> coil</span>
          </div>
          <p class="secundario">Cor = estrutura secundária real de cada resíduo,
            uma etapa intermediária para prever a estrutura 3D (Ismi et al., 2022).</p>
        </div>
      </div>

      <p class="t1-pergunta">Só pela sequência, dá para prever as cores?</p>

      <!-- Rodapé pequeno da capa: link para o notebook do Colab (treino da rede). -->
      <p class="fonte t1-colab">Notebook no Colab:
        <a class="mono" href="https://colab.research.google.com/drive/1KxA-g6Yb3V-1YHMY7DY5itxBTEw_1-CM#scrollTo=0ac12d03"
           target="_blank" rel="noopener">colab.research.google.com/drive/1KxA-g6Yb3V-1YHMY7DY5itxBTEw_1-CM</a>
      </p>
    `;

    // Liga o modelo 3D. Ele só desenha quando a tela 1 está visível (não gasta CPU
    // nas outras telas). Arrastar com o mouse gira o modelo; o clique não troca de tela.
    PSSP.proteina3d(secao.querySelector(".t1-proteina3d"));
  },
};
