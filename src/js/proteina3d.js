/* js/proteina3d.js
   Modelo 3D ILUSTRATIVO de uma proteína (não é uma proteína real da base).
   Desenha uma folha-beta de 4 fitas e 2 hélices ligadas por coil, no estilo
   "cartoon" usado em biologia estrutural, girando devagar.

   Sem bibliotecas e sem módulos ES (funciona em file://).
   Uso:  const p = PSSP.proteina3d(document.querySelector("canvas"));
         p.parar();   // para a animação

   Cores: lê as variáveis CSS --cor-h, --cor-e e --cor-c do site (acompanha
   o tema escuro/claro). Sem elas, usa amarelo, azul e cinza. */
(function () {
  "use strict";
  var PSSP = (window.PSSP = window.PSSP || {});

  // ---------- vetores 3D ----------
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return mul(a, 1 / l); }
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  // Curva suave (Catmull-Rom) que passa por todos os pontos de controle.
  function curva(pts, porTrecho) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      for (var s = 0; s < porTrecho; s++) {
        var t = s / porTrecho, t2 = t * t, t3 = t2 * t, p = [];
        for (var k = 0; k < 3; k++) {
          p[k] = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t +
            (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
            (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        }
        out.push(p);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // ---------- geometria (unidades ~ angstrom) ----------
  // Cada elemento vira uma lista de "amostras": posição p, normal da face n,
  // direção da largura w, meia-largura hl e meia-espessura he.

  var TORCAO = 0.035; // a folha-beta real é torcida; isto imita a torção

  function torcer(x, y, z) {
    var a = TORCAO * y;
    return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  }

  // Fita da folha (E): faixa larga e plana, com ponta de seta no fim.
  function fita(x, y0, y1) {
    var am = [], passo = 0.4, ys = [], y;
    var seta = 3.6, base = y1 - seta;
    for (y = y0; y < base; y += passo) ys.push([y, false]);
    ys.push([base, false]);
    ys.push([base, true]); // degrau: mesma posição, largura maior (base da seta)
    for (y = base + passo; y < y1; y += passo) ys.push([y, false]);
    ys.push([y1, false]);
    for (var i = 0; i < ys.length; i++) {
      var yy = ys[i][0], degrau = ys[i][1];
      var a = TORCAO * yy;
      var d = y1 - yy, hl;
      if (yy < base || (yy === base && !degrau)) hl = 0.45 + 0.65 * suave((yy - y0) / 1.2);
      else hl = 1.85 * (d / seta);
      am.push({ p: torcer(x, yy, 0), n: [Math.sin(a), 0, Math.cos(a)], hl: hl, he: 0.28, degrau: degrau });
    }
    return molduraPorNormal(am);
  }

  // Hélice (H): fita enrolada para a direita, 3,6 resíduos por volta.
  function helice(A, B) {
    var eixo = sub(B, A), L = Math.hypot(eixo[0], eixo[1], eixo[2]), d = norm(eixo);
    var u = norm(cross(d, Math.abs(d[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u);
    var nres = L / 1.5, porRes = 12, total = Math.round(nres * porRes), am = [];
    for (var k = 0; k <= total; k++) {
      var i = k / porRes, th = i * 100 * Math.PI / 180;
      var rampa = suave(Math.min(i, nres - i) / 1.6);
      var radial = add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
      var p = add(add(A, mul(d, 1.5 * i)), mul(radial, 2.3 * rampa));
      am.push({ p: p, n: radial, hl: 0.42 + 0.6 * rampa, he: 0.26 });
    }
    return molduraPorNormal(am);
  }

  // Largura perpendicular ao caminho e à normal da face.
  function molduraPorNormal(am) {
    for (var i = 0; i < am.length; i++) {
      var a = am[Math.max(i - 1, 0)].p, b = am[Math.min(i + 1, am.length - 1)].p;
      var t = sub(b, a);
      if (Math.hypot(t[0], t[1], t[2]) < 1e-6) t = sub(am[Math.min(i + 2, am.length - 1)].p, am[Math.max(i - 2, 0)].p);
      t = norm(t);
      am[i].t = t;
      am[i].w = norm(cross(t, am[i].n));
      am[i].n = norm(cross(am[i].w, t));
    }
    return am;
  }

  // Coil (C): tubo fino e arredondado passando pelos pontos de controle.
  function coil(pts) {
    var c = curva(pts, 9), am = [], n = null;
    for (var i = 0; i < c.length; i++) {
      var t = norm(sub(c[Math.min(i + 1, c.length - 1)], c[Math.max(i - 1, 0)]));
      if (!n) n = norm(cross(t, Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
      n = norm(sub(n, mul(t, dot(n, t)))); // transporte paralelo: o tubo não torce
      am.push({ p: c[i], t: t, n: n, w: cross(t, n) });
    }
    return am;
  }

  // ---------- monta a cadeia: β-α-β-(volta por baixo)-β-α-β ----------
  function montar() {
    var Sa = fita(-2.4, -8, 8), Sb = fita(-7.2, -8, 8), Sc = fita(2.4, -8, 8), Sd = fita(7.2, -8, 8);
    var H1 = helice([-4.9, 9.5, 9], [-4.9, -10, 9]);
    var H2 = helice([4.9, 9.5, 9], [4.9, -10, 9]);
    function ini(e) { return e[0].p; }
    function fim(e) { return e[e.length - 1].p; }
    var C0 = coil([[-1.8, -12.8, -3.2], [-2.5, -10.8, -1.2], ini(Sa)]);
    var C1 = coil([fim(Sa), [-2.8, 11.5, 2.2], [-4.3, 12.4, 6.5], ini(H1)]);
    var C2 = coil([fim(H1), [-6.4, -12.6, 6], [-7.4, -11.5, 2], ini(Sb)]);
    var C3 = coil([fim(Sb), [-7.8, 11.5, -2.5], [-5, 9, -6.2], [-1, 2, -7.4], [2.4, -6, -6.6], [3.4, -11.4, -2.8], ini(Sc)]);
    var C4 = coil([fim(Sc), [2.8, 11.5, 2.2], [4.3, 12.4, 6.5], ini(H2)]);
    var C5 = coil([fim(H2), [6.4, -12.6, 6], [7.4, -11.5, 2], ini(Sd)]);
    var C6 = coil([fim(Sd), [7.8, 11.2, -1.6], [6.6, 12.8, -3.4]]);
    return [
      { tipo: "C", am: C0, tampaIni: true }, { tipo: "E", am: Sa }, { tipo: "C", am: C1 },
      { tipo: "H", am: H1 }, { tipo: "C", am: C2 }, { tipo: "E", am: Sb }, { tipo: "C", am: C3 },
      { tipo: "E", am: Sc }, { tipo: "C", am: C4 }, { tipo: "H", am: H2 }, { tipo: "C", am: C5 },
      { tipo: "E", am: Sd }, { tipo: "C", am: C6, tampaFim: true }
    ];
  }

  // ---------- transforma as amostras em polígonos ----------
  function malha(elementos) {
    var vs = [], faces = [];
    function v(p) { vs.push(p); return vs.length - 1; }
    function face(ids, n, tipo) { faces.push({ ids: ids, n: n, tipo: tipo }); }

    elementos.forEach(function (el) {
      var am = el.am, tipo = el.tipo, i, j;
      if (tipo === "C") {
        var LADOS = 10, R = 0.42, aneis = [];
        for (i = 0; i < am.length; i++) {
          var anel = [];
          for (j = 0; j < LADOS; j++) {
            var a = 2 * Math.PI * j / LADOS;
            var r = add(mul(am[i].n, Math.cos(a)), mul(am[i].w, Math.sin(a)));
            anel.push({ id: v(add(am[i].p, mul(r, R))), r: r });
          }
          aneis.push(anel);
        }
        for (i = 0; i < aneis.length - 1; i++) {
          for (j = 0; j < LADOS; j++) {
            var k = (j + 1) % LADOS, A = aneis[i], B = aneis[i + 1];
            var nn = norm(add(add(A[j].r, A[k].r), add(B[j].r, B[k].r)));
            face([A[j].id, A[k].id, B[k].id, B[j].id], nn, tipo);
          }
        }
        if (el.tampaIni) face(aneis[0].map(function (x) { return x.id; }), mul(am[0].t, -1), tipo);
        if (el.tampaFim) face(aneis[aneis.length - 1].map(function (x) { return x.id; }), am[am.length - 1].t, tipo);
        return;
      }
      // Fita com espessura (hélice ou folha): caixa achatada.
      var cs = am.map(function (s) {
        var W = mul(s.w, s.hl), N = mul(s.n, s.he);
        return [v(add(add(s.p, W), N)), v(add(sub(s.p, W), N)), v(sub(sub(s.p, W), N)), v(sub(add(s.p, W), N))];
      });
      for (i = 0; i < am.length - 1; i++) {
        var a0 = am[i], b0 = am[i + 1], c = cs[i], d = cs[i + 1];
        if (b0.degrau) { // base da seta: faces viradas para trás
          face([c[0], d[0], d[3], c[3]], mul(a0.t, -1), tipo);
          face([c[1], d[1], d[2], c[2]], mul(a0.t, -1), tipo);
          continue;
        }
        var n = norm(add(a0.n, b0.n)), w = norm(add(a0.w, b0.w));
        face([c[0], c[1], d[1], d[0]], n, tipo);
        face([c[3], c[2], d[2], d[3]], mul(n, -1), tipo);
        face([c[0], c[3], d[3], d[0]], w, tipo);
        face([c[1], c[2], d[2], d[1]], mul(w, -1), tipo);
      }
      face(cs[0], mul(am[0].t, -1), tipo);
      face(cs[cs.length - 1], am[am.length - 1].t, tipo);
    });

    // Centraliza o modelo na origem e mede o raio.
    var cen = [0, 0, 0];
    vs.forEach(function (p) { cen = add(cen, p); });
    cen = mul(cen, 1 / vs.length);
    var raio = 0;
    vs = vs.map(function (p) { var q = sub(p, cen); raio = Math.max(raio, Math.hypot(q[0], q[1], q[2])); return q; });
    return { vs: vs, faces: faces, raio: raio };
  }

  // ---------- cores ----------
  function hexParaRgb(s, padrao) {
    s = (s || "").trim();
    var m = /^#?([0-9a-f]{6})$/i.exec(s);
    if (!m) return padrao;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // ---------- componente ----------
  PSSP.proteina3d = function (canvas, opcoes) {
    opcoes = opcoes || {};
    var ctx = canvas.getContext("2d");
    var M = malha(montar());
    var nV = M.vs.length, cam = new Float32Array(nV * 3), tela = new Float32Array(nV * 2);
    var giro = 0.6, incl = -0.42, velocidade = opcoes.velocidade || 0.25; // rad/s
    var arrastando = false, ultX = 0, ultY = 0, tAnt = null, id = null, cores = null, quadro = 0;
    var LUZ = norm([-0.45, 0.65, 0.75]), LUZ2 = norm([0.6, -0.25, 0.55]), MEIO = norm(add(LUZ, [0, 0, 1]));

    function lerCores() {
      var cs = getComputedStyle(canvas);
      cores = {
        H: hexParaRgb(cs.getPropertyValue("--cor-h"), [245, 196, 40]),
        E: hexParaRgb(cs.getPropertyValue("--cor-e"), [59, 130, 246]),
        C: hexParaRgb(cs.getPropertyValue("--cor-c"), [160, 168, 178])
      };
    }

    function desenhar() {
      var dpr = window.devicePixelRatio || 1;
      var L = canvas.clientWidth, A = canvas.clientHeight;
      if (!L || !A) return;
      if (canvas.width !== Math.round(L * dpr) || canvas.height !== Math.round(A * dpr)) {
        canvas.width = Math.round(L * dpr); canvas.height = Math.round(A * dpr);
      }
      if (quadro++ % 30 === 0) lerCores(); // troca de tema é percebida em ~0,5 s

      var cg = Math.cos(giro), sg = Math.sin(giro), ci = Math.cos(incl), si = Math.sin(incl);
      function rot(p) { // gira em torno de y (giro) e depois de x (inclinação)
        var x = p[0] * cg + p[2] * sg, z = -p[0] * sg + p[2] * cg, y = p[1];
        return [x, y * ci - z * si, y * si + z * ci];
      }
      var R = M.raio, D = R * 3.4, F = Math.min(L, A) * 0.5 * 0.98 * (D - R * 0.35) / R;
      var cx = L / 2, cy = A / 2, i, p;
      for (i = 0; i < nV; i++) {
        p = rot(M.vs[i]);
        cam[3 * i] = p[0]; cam[3 * i + 1] = p[1]; cam[3 * i + 2] = p[2];
        var s = F / (D - p[2]);
        tela[2 * i] = cx + p[0] * s; tela[2 * i + 1] = cy - p[1] * s;
      }

      var vis = [];
      M.faces.forEach(function (f) {
        var n = rot(f.n), ids = f.ids, z = 0, mx = 0, my = 0, k;
        for (k = 0; k < ids.length; k++) { z += cam[3 * ids[k] + 2]; mx += cam[3 * ids[k]]; my += cam[3 * ids[k] + 1]; }
        z /= ids.length; mx /= ids.length; my /= ids.length;
        if (n[0] * -mx + n[1] * -my + n[2] * (D - z) <= 0) return; // face de costas
        vis.push({ f: f, n: n, z: z });
      });
      vis.sort(function (a, b) { return a.z - b.z; }); // do fundo para a frente

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, L, A);
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.7;
      vis.forEach(function (o) {
        var n = o.n, base = cores[o.f.tipo];
        var dif = Math.max(0, dot(n, LUZ));
        var dif2 = Math.max(0, dot(n, LUZ2)); // luz de preenchimento: nenhuma face fica preta
        var esp = Math.pow(Math.max(0, dot(n, MEIO)), 22) * (o.f.tipo === "C" ? 0.2 : 0.32);
        var prof = 0.7 + 0.3 * Math.max(0, Math.min(1, (o.z + R) / (2 * R))); // longe = mais escuro
        var luz = (0.42 + 0.62 * dif + 0.28 * dif2) * prof;
        var r = Math.min(255, base[0] * luz + 255 * esp) | 0;
        var g = Math.min(255, base[1] * luz + 255 * esp) | 0;
        var b = Math.min(255, base[2] * luz + 255 * esp) | 0;
        var cor = "rgb(" + r + "," + g + "," + b + ")", ids = o.f.ids;
        ctx.beginPath();
        ctx.moveTo(tela[2 * ids[0]], tela[2 * ids[0] + 1]);
        for (var k = 1; k < ids.length; k++) ctx.lineTo(tela[2 * ids[k]], tela[2 * ids[k] + 1]);
        ctx.closePath();
        ctx.fillStyle = cor; ctx.strokeStyle = cor; // contorno da mesma cor: sem frestas
        ctx.fill(); ctx.stroke();
      });
    }

    function passo(t) {
      id = requestAnimationFrame(passo);
      if (canvas.offsetParent === null) { tAnt = t; return; } // tela escondida: não gasta CPU
      if (tAnt !== null && !arrastando) giro += velocidade * Math.min(0.05, (t - tAnt) / 1000);
      tAnt = t;
      desenhar();
    }

    // Arrastar com o mouse gira o modelo (não troca de tela).
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", function (e) {
      arrastando = true; ultX = e.clientX; ultY = e.clientY;
      canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing";
      e.stopPropagation();
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!arrastando) return;
      giro += (e.clientX - ultX) * 0.01;
      incl = Math.max(-1.3, Math.min(1.3, incl + (e.clientY - ultY) * 0.01));
      ultX = e.clientX; ultY = e.clientY;
    });
    function soltar() { arrastando = false; canvas.style.cursor = "grab"; }
    canvas.addEventListener("pointerup", soltar);
    canvas.addEventListener("pointercancel", soltar);
    canvas.addEventListener("click", function (e) { e.stopPropagation(); });

    lerCores();
    id = requestAnimationFrame(passo);
    return {
      parar: function () { cancelAnimationFrame(id); },
      desenhar: desenhar // usado para gerar uma imagem estática
    };
  };
})();
