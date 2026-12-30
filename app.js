(function () {
  'use strict';
  var D = window.DADOS;
  var SVGNS = 'http://www.w3.org/2000/svg';

  var ESTADOS = [
    ['documentado', 'documentado', 'lido num assento, em imagem'],
    ['provável', 'provavel', 'os dados batem, mas o assento não o diz por inteiro'],
    ['hipótese', 'hipotese', 'pista por confirmar'],
    ['informação', 'informacao', 'memória da família, sem assento lido'],
    ['não sei', 'naosei', 'por encontrar']
  ];
  var CLASSE = {};
  ESTADOS.forEach(function (e) { CLASSE[e[0]] = e[1]; });
  CLASSE['bloqueado'] = 'bloqueado';
  CLASSE['descartado'] = 'descartado';
  var COR = { documentado: '#2f7d4f', provavel: '#2b62a8', hipotese: '#b0700a', informacao: '#7a3fa0', naosei: '#7d7d7d' };

  // Uma só árvore a partir da pessoa de partida (n.º 1). O lado de cada antepassado sai do número:
  // descende do pai (2) ou da mãe (3).
  function ladoDe(sosa) { while (sosa > 3) sosa = Math.floor(sosa / 2); return sosa === 2 ? 'paterno' : sosa === 3 ? 'materno' : ''; }
  var pessoas = {}, porSosa = {};
  D.pessoas.forEach(function (p) { pessoas[p.id] = p; porSosa[p.sosa] = p; p.lado = ladoDe(p.sosa); });
  D.documentos.forEach(function (d) {
    var lados = {};
    d.pessoas.forEach(function (id) { if (pessoas[id] && pessoas[id].lado) lados[pessoas[id].lado] = 1; });
    d.lado = Object.keys(lados).length === 1 ? Object.keys(lados)[0] : 'ambos';
  });
  function nomeLado(lado) { return lado === 'paterno' ? 'Lado paterno' : lado === 'materno' ? 'Lado materno' : lado === 'ambos' ? 'Os dois lados' : 'Pessoa de partida'; }
  var docs = {};
  D.documentos.forEach(function (d) { docs[d.id] = d; });
  var docsDe = {};
  D.documentos.forEach(function (d) {
    d.pessoas.forEach(function (id) { (docsDe[id] = docsDe[id] || []).push(d); });
  });
  var parentesDe = {};
  D.parentes.forEach(function (r) {
    r.ancora.forEach(function (id) { (parentesDe[id] = parentesDe[id] || []).push(r); });
  });
  var docsDeParente = {};
  D.documentos.forEach(function (d) {
    d.parentes.forEach(function (id) { (docsDeParente[id] = docsDeParente[id] || []).push(d); });
  });

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rotulo(estado) {
    return '<span class="rotulo ' + (CLASSE[estado] || 'naosei') + '">' + esc(estado) + '</span>';
  }
  // Um parágrafo pode começar por um ou mais rótulos entre parênteses retos: «[provável, forte] …».
  function paragrafo(t) {
    var html = esc(t).replace(/\[(documentado|provável(?:, forte)?|hipótese(?: fraca)?|não sei|informação|bloqueado|descartado)\]/g, function (m, r) {
      var base = r.split(/[ ,]/)[0];
      if (r.indexOf('não sei') === 0) base = 'não sei';
      return '<span class="rotulo ' + (CLASSE[base] || 'naosei') + '">' + r + '</span>';
    });
    return '<p>' + html + '</p>';
  }
  function geracao(sosa) { return Math.floor(Math.log2(sosa)); }
  function imagem(f, mini) { return 'imagens/' + (mini ? 'mini/' : '') + f; }

  // ---------------- Navegação por endereço (#/…) ----------------
  var ORIENTACOES = ['horizontal', 'vertical'];
  var estado = { sel: null, orient: 'horizontal' };
  try { if (ORIENTACOES.indexOf(localStorage.getItem('arvore-orientacao')) >= 0) estado.orient = localStorage.getItem('arvore-orientacao'); } catch (e) {}
  function ir(h) { if (location.hash !== h) location.hash = h; else rota(); }
  window.addEventListener('hashchange', rota);

  function mostrarVista(nome) {
    $$('.vista').forEach(function (v) { v.hidden = v.id !== 'vista-' + nome; });
    $$('.abas a').forEach(function (a) {
      if (a.getAttribute('data-aba') === nome) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  var vistaAnterior = '#/arvore';
  function rota() {
    var partes = location.hash.replace(/^#\/?/, '').split('/');
    var r = partes[0] || 'arvore';
    if (r !== 'doc') fecharVisor(true);
    if (r === 'arvore') {
      if (ORIENTACOES.indexOf(partes[1]) >= 0) estado.orient = partes[1];
      estado.sel = null;
      mostrarVista('arvore'); desenharArvore(true); fecharPainel();
      vistaAnterior = location.hash;
    } else if (r === 'pessoa' && pessoas[partes[1]]) {
      var p = pessoas[partes[1]];
      var mudou = !arvoreDesenhada;
      estado.sel = p.id;
      mostrarVista('arvore');
      desenharArvore(mudou);
      abrirPainel(p);
      centrarEm(p.id);
      vistaAnterior = location.hash;
    } else if (r === 'documentos') {
      mostrarVista('documentos'); desenharDocs(); vistaAnterior = location.hash;
    } else if (r === 'doc' && docs[partes[1]]) {
      if (!$('.vista:not([hidden])')) { mostrarVista('documentos'); desenharDocs(); vistaAnterior = '#/documentos'; }
      abrirVisor(docs[partes[1]], parseInt(partes[2] || '0', 10) || 0);
    } else if (r === 'pesquisa') {
      mostrarVista('pesquisa'); desenharPesquisa(); vistaAnterior = location.hash;
    } else if (r === 'sobre') {
      mostrarVista('sobre'); desenharSobre(); vistaAnterior = location.hash;
    } else {
      ir('#/arvore');
    }
  }

  // ---------------- Árvore ----------------
  // LINHA é o afastamento mínimo entre irmãos no eixo em que a geração se espalha: na horizontal é a altura
  // de uma linha; na vertical, a largura de um nó mais a folga.
  var GEOMETRIA = { horizontal: { larg: 212, alt: 52, linha: 62 }, vertical: { larg: 156, alt: 62, linha: 168 } };
  var LARG, ALT, LINHA, FILA = 120, COL = 252, MARGEM = 40, TOPO = 40, ESPACO = 120, ESPACO_H = 90;
  var svg = $('#arvore');
  var camada, vista = { x: 0, y: 0, k: 1 }, limites = null, posicoes = {}, arvoreDesenhada = false;
  var TITULOS = ['pessoa de partida', 'pais', 'avós', 'bisavós', 'trisavós', 'tetravós', 'pentavós', 'hexavós', 'heptavós', 'octavós', 'eneavós', 'decavós', 'undecavós'];

  function criar(tag, attrs, pai) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(el);
    return el;
  }
  // Os textos SVG não quebram linha: encurta-se até caberem na largura dada, medida no próprio desenho.
  function encaixar(el, t, larg) {
    el.textContent = t;
    if (el.getComputedTextLength() <= larg) return;
    var n = t.length;
    while (n > 4) { n--; el.textContent = t.slice(0, n).trim() + '…'; if (el.getComputedTextLength() <= larg) return; }
  }

  // O nome ocupa até duas linhas: as palavras que cabem vão para a primeira e o resto, encurtado, para a segunda.
  function quebrar(el1, el2, t, larg) {
    el1.textContent = t;
    if (el1.getComputedTextLength() <= larg) { el1.setAttribute('y', 26); return; }
    var pal = t.split(' '), n = pal.length - 1;
    while (n > 1) { el1.textContent = pal.slice(0, n).join(' '); if (el1.getComputedTextLength() <= larg) break; n--; }
    if (n < 1) n = 1;
    encaixar(el1, pal.slice(0, n).join(' '), larg);
    encaixar(el2, pal.slice(n).join(' '), larg);
  }

  function desenharArvore(reajustar) {
    var horiz = estado.orient === 'horizontal', geo = GEOMETRIA[estado.orient];
    LARG = geo.larg; ALT = geo.alt; LINHA = geo.linha;
    posicoes = {};
    var maxG = 0;
    // Disposição compacta (Reingold–Tilford): cada geração tem a sua coluna, por isso um ramo curto pode
    // ficar à altura de um ramo comprido do vizinho. Junta-se o ramo do pai e o da mãe com o mínimo de
    // afastamento que, em cada coluna comum, deixa uma linha entre eles; a pessoa fica a meio dos pais.
    function ramo(n, mapa) {
      var g = geracao(n); if (g > maxG) maxG = g;
      var r = { nos: [[n, 0]], cima: {}, baixo: {} };
      r.cima[g] = 0; r.baixo[g] = 0;
      var pai = mapa[2 * n] ? ramo(2 * n, mapa) : null, mae = mapa[2 * n + 1] ? ramo(2 * n + 1, mapa) : null;
      if (pai && mae) {
        var d = LINHA;
        Object.keys(pai.baixo).forEach(function (k) { if (k in mae.cima) d = Math.max(d, pai.baixo[k] - mae.cima[k] + LINHA); });
        juntar(r, pai, -d / 2); juntar(r, mae, d / 2);
      } else if (pai || mae) {
        juntar(r, pai || mae, 0);
      }
      return r;
    }
    function juntar(r, sub, dy) {
      sub.nos.forEach(function (x) { r.nos.push([x[0], x[1] + dy]); });
      Object.keys(sub.cima).forEach(function (k) {
        r.cima[k] = k in r.cima ? Math.min(r.cima[k], sub.cima[k] + dy) : sub.cima[k] + dy;
        r.baixo[k] = k in r.baixo ? Math.max(r.baixo[k], sub.baixo[k] + dy) : sub.baixo[k] + dy;
      });
    }
    var tudo = ramo(1, porSosa);
    var ini = Math.min.apply(null, tudo.nos.map(function (x) { return x[1]; }));
    // Horizontal: cada geração é uma coluna, com a pessoa de partida à esquerda, o lado paterno por cima
    // e o materno por baixo. Vertical: cada geração é uma fila, a pessoa de partida em baixo, o lado
    // paterno à esquerda e o materno à direita.
    tudo.nos.forEach(function (x) {
      var g = geracao(x[0]);
      posicoes[porSosa[x[0]].id] = horiz ? { x: MARGEM + g * COL, y: TOPO + 20 + x[1] - ini, g: g, n: x[0] }
        : { x: MARGEM + x[1] - ini, g: g, n: x[0] };
    });
    if (!horiz) Object.keys(posicoes).forEach(function (id) { posicoes[id].y = TOPO + (maxG - posicoes[id].g) * FILA; });
    var chao = TOPO + maxG * FILA + ALT;
    svg.innerHTML = '';
    camada = criar('g', {}, svg);
    for (var g = 0; g <= maxG; g++) {
      var t = criar('text', horiz ? { x: MARGEM + g * COL, y: 18, 'class': 'col-titulo' } : { x: MARGEM, y: TOPO + (maxG - g) * FILA - 12, 'class': 'col-titulo' }, camada);
      t.textContent = 'Geração ' + (g + 1) + ' · ' + (TITULOS[g] || '');
    }
    var linhaDireta = {};
    if (estado.sel && pessoas[estado.sel]) {
      for (var s = pessoas[estado.sel].sosa; s >= 1; s = Math.floor(s / 2)) if (porSosa[s]) linhaDireta[porSosa[s].id] = true;
    }
    var ramos = criar('g', {}, camada);
    Object.keys(posicoes).forEach(function (id) {
      var p = pessoas[id], a = posicoes[id];
      if (p.sosa === 1) return;
      var mapa = porSosa;
      var filho = posicoes[mapa[Math.floor(p.sosa / 2)].id];
      var d;
      if (horiz) {
        var hx1 = filho.x + LARG, hy1 = filho.y + ALT / 2, hx2 = a.x, hy2 = a.y + ALT / 2, xm = hx1 + (hx2 - hx1) / 2;
        d = 'M' + hx1 + ',' + hy1 + 'H' + xm + 'V' + hy2 + 'H' + hx2;
      } else {
        var x1 = filho.x + LARG / 2, y1 = filho.y, x2 = a.x + LARG / 2, y2 = a.y + ALT, ym = y2 + (y1 - y2) / 2;
        d = 'M' + x1 + ',' + y1 + 'V' + ym + 'H' + x2 + 'V' + y2;
      }
      criar('path', { d: d, 'class': 'ramo' + (linhaDireta[id] && linhaDireta[mapa[Math.floor(p.sosa / 2)].id] ? ' linha' : '') }, ramos);
    });
    var largura = 0, altura = 0;
    Object.keys(posicoes).forEach(function (id) {
      var p = pessoas[id], a = posicoes[id];
      largura = Math.max(largura, a.x + LARG); altura = Math.max(altura, a.y + ALT);
      var cls = 'no ' + (CLASSE[p.estado] || '') + (id === estado.sel ? ' sel' : '') + (linhaDireta[id] ? ' linha' : '');
      var nd = (docsDe[id] || []).length;
      var g = criar('g', { 'class': cls, transform: 'translate(' + a.x + ',' + a.y + ')', tabindex: '0', role: 'treeitem',
        'aria-label': p.nome + (p.viva ? ', ' + p.viva : '') + (p.anos ? ', ' + p.anos : '') + ', ' + p.estado + ', ' + nd + ' documentos', 'data-id': id }, camada);
      criar('rect', { 'class': 'caixa', width: LARG, height: ALT, rx: 7 }, g);
      criar('rect', { x: 0, y: 0, width: 6, height: ALT, rx: 3, fill: COR[CLASSE[p.estado]] || '#999' }, g);
      if (horiz) {
        encaixar(criar('text', { x: 14, y: 21, 'class': 'nome' }, g), p.nome, LARG - 46);
      } else {
        var nome = criar('text', { x: 14, y: 20, 'class': 'nome' }, g);
        var nome2 = criar('text', { x: 14, y: 34, 'class': 'nome' }, g);
        quebrar(nome, nome2, p.nome, LARG - 40);
      }
      var info = criar('text', { x: 14, y: horiz ? 39 : 51, 'class': 'info' }, g);
      encaixar(info, [p.viva ? (p.papel && horiz ? p.papel + ' · ' : '') + p.viva : p.anos, p.lugar && p.lugar.split(/[;(]/)[0].trim()].filter(Boolean).join(' · '), LARG - (nd ? 54 : 22));
      var so = criar('text', { x: LARG - 8, y: 15, 'class': 'sosa', 'text-anchor': 'end' }, g);
      so.textContent = p.sosa;
      if (nd) {
        var dd = criar('text', { x: LARG - 8, y: horiz ? 41 : 51, 'class': 'ndocs', 'text-anchor': 'end' }, g);
        dd.textContent = '▤ ' + nd;
      }
      var tt = criar('title', {}, g); tt.textContent = p.nome + (p.anos ? ' (' + p.anos + ')' : '') + ' — ' + p.estado;
    });
    limites = { w: largura + MARGEM, h: horiz ? altura + MARGEM : chao + MARGEM };
    arvoreDesenhada = true;
    $$('[data-orient]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-orient') === estado.orient ? 'true' : 'false'); });
    if (reajustar) inicial(); else aplicar();
  }
  $$('[data-orient]').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.orient = b.getAttribute('data-orient');
      try { localStorage.setItem('arvore-orientacao', estado.orient); } catch (e) {}
      desenharArvore(!estado.sel);
      if (estado.sel) centrarEm(estado.sel);
    });
  });

  // Ao abrir mostram-se as cinco primeiras gerações se couberem legíveis; senão, o início da árvore, com a
  // pessoa de partida. A roda do rato percorre o resto e «Ver tudo» mostra a árvore inteira.
  function inicial() {
    var r = svg.getBoundingClientRect();
    if (!r.width || !limites) return;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    Object.keys(posicoes).forEach(function (id) {
      var a = posicoes[id];
      if (a.g > 4) return;
      x0 = Math.min(x0, a.x); y0 = Math.min(y0, a.y); x1 = Math.max(x1, a.x + LARG); y1 = Math.max(y1, a.y + ALT);
    });
    var raiz = posicoes[porSosa[1].id];
    if (estado.orient === 'horizontal') {
      y0 = Math.min(y0, 0);
      var kh = Math.min((r.width - 24) / x1, (r.height - 24) / (y1 - y0), 1);
      vista.k = Math.max(kh, 0.65);
      vista.x = 12;
      if (kh >= 0.65) vista.y = (r.height - (y1 + y0) * vista.k) / 2;
      else vista.y = r.height / 2 - (raiz.y + ALT / 2) * vista.k;
      aplicar();
      return;
    }
    var k = Math.min(1, Math.max(0.3, (r.width - 2 * MARGEM) / (x1 - x0)));
    vista.k = k;
    vista.x = r.width / 2 - ((x0 + x1) / 2) * k;
    vista.y = r.height - limites.h * k;
    aplicar();
  }

  function aplicar() { if (camada) camada.setAttribute('transform', 'translate(' + vista.x + ',' + vista.y + ') scale(' + vista.k + ')'); }
  function ajustar() {
    var r = svg.getBoundingClientRect();
    if (!r.width || !limites) return;
    var k = Math.min(r.width / limites.w, r.height / limites.h, 1.1);
    k = Math.max(k, 0.08);
    vista.k = k; vista.x = (r.width - limites.w * k) / 2; vista.y = Math.max(0, (r.height - limites.h * k) / 2);
    aplicar();
  }
  function zoomEm(f, cx, cy) {
    var r = svg.getBoundingClientRect();
    if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
    var k = Math.min(3, Math.max(0.08, vista.k * f));
    vista.x = cx - (cx - vista.x) * (k / vista.k); vista.y = cy - (cy - vista.y) * (k / vista.k); vista.k = k;
    aplicar();
  }
  function centrarEm(id) {
    var a = posicoes[id]; if (!a) return;
    var r = svg.getBoundingClientRect();
    var painelAberto = !$('#painel').hidden && r.width > 640;
    var largUtil = painelAberto ? r.width - Math.min(420, r.width) : r.width;
    var altUtil = (!$('#painel').hidden && r.width <= 640) ? r.height * 0.38 : r.height;
    if (vista.k < 0.7) vista.k = 0.85;
    vista.x = largUtil / 2 - (a.x + LARG / 2) * vista.k;
    vista.y = altUtil / 2 - (a.y + ALT / 2) * vista.k;
    aplicar();
  }

  // Arrastar, roda do rato e pinça com dois dedos.
  var ponteiros = {}, arrasto = null, moveu = false;
  svg.addEventListener('pointerdown', function (e) {
    ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
    moveu = false;
    arrasto = { x: e.clientX, y: e.clientY, vx: vista.x, vy: vista.y };
    svg.classList.add('agarrado');
  });
  window.addEventListener('pointermove', function (e) {
    if (!ponteiros[e.pointerId]) return;
    var ids = Object.keys(ponteiros);
    if (ids.length === 2) {
      var o = ponteiros[ids[0] == e.pointerId ? ids[1] : ids[0]];
      var antes = Math.hypot(ponteiros[e.pointerId].x - o.x, ponteiros[e.pointerId].y - o.y);
      var depois = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      var r = svg.getBoundingClientRect();
      if (antes > 0) zoomEm(depois / antes, (e.clientX + o.x) / 2 - r.left, (e.clientY + o.y) / 2 - r.top);
      ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
      moveu = true; arrasto = null;
      return;
    }
    ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (!arrasto) return;
    var dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moveu = true;
    if (moveu) { vista.x = arrasto.vx + dx; vista.y = arrasto.vy + dy; aplicar(); }
  });
  function soltar(e) {
    delete ponteiros[e.pointerId];
    if (!Object.keys(ponteiros).length) { arrasto = null; svg.classList.remove('agarrado'); }
  }
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);
  svg.addEventListener('wheel', function (e) {
    e.preventDefault();
    var r = svg.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) { zoomEm(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); return; }
    // Não deixa a árvore sair toda do ecrã: o topo e o fundo ficam sempre ao alcance.
    var alto = limites.h * vista.k;
    vista.y = Math.min(80, Math.max(r.height - alto - 80, vista.y - e.deltaY));
    vista.x -= e.deltaX;
    aplicar();
  }, { passive: false });
  svg.addEventListener('click', function (e) {
    if (moveu) return;
    var g = e.target.closest && e.target.closest('.no');
    if (g) ir('#/pessoa/' + g.getAttribute('data-id'));
  });
  svg.addEventListener('keydown', function (e) {
    var g = e.target.closest && e.target.closest('.no');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ir('#/pessoa/' + g.getAttribute('data-id')); }
  });
  $$('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      var z = b.getAttribute('data-zoom');
      if (z === 'mais') zoomEm(1.25); else if (z === 'menos') zoomEm(0.8); else ajustar();
    });
  });
  window.addEventListener('resize', function () { if (!$('#vista-arvore').hidden) aplicar(); });

  // Procura de pessoas
  var dl = $('#lista-pessoas'), porNome = {};
  D.pessoas.forEach(function (p) {
    var rotuloP = p.nome + (p.anos ? ' (' + p.anos + ')' : '') + ' — ' + (p.papel || nomeLado(p.lado).toLowerCase()) + ', n.º ' + p.sosa;
    porNome[rotuloP] = p.id;
    var o = document.createElement('option'); o.value = rotuloP; dl.appendChild(o);
  });
  $('#procura-pessoa').addEventListener('change', function () {
    var id = porNome[this.value];
    if (id) { this.value = ''; ir('#/pessoa/' + id); }
  });

  // ---------------- Ficha da pessoa ----------------
  function fecharPainel() { $('#painel').hidden = true; }
  function botaoPessoa(id) {
    var p = pessoas[id];
    return '<button type="button" data-pessoa="' + id + '">' + esc(p.nome) + '</button>' + (p.anos ? ' <span class="chip">' + esc(p.anos) + '</span>' : '');
  }
  function miniDoc(d) {
    var im = d.imagens[0];
    return '<button type="button" class="mini-doc" data-doc="' + d.id + '"><img src="' + imagem(im.f, true) + '" alt="" loading="lazy">' +
      '<span><span class="t">' + esc(d.titulo) + '</span><br><span class="d">' + esc(d.data) + ' · ' + esc(d.local) + '</span> ' + (d.estado !== 'documentado' ? rotulo(d.estado) : '') + '</span></button>';
  }
  function abrirPainel(p) {
    var mapa = porSosa;
    var h = '<button type="button" class="fechar" aria-label="Fechar ficha">×</button>';
    h += '<h2>' + esc(p.nome) + '</h2>';
    if (p.aka) h += '<p class="aka">Também: ' + esc(p.aka) + '</p>';
    h += '<div class="meta">' + rotulo(p.estado) + (p.papel ? '<span class="chip">' + esc(p.papel) + '</span>' : '') + (p.viva ? '<span class="chip">' + esc(p.viva) + '</span>' : '') + '<span class="chip">N.º ' + p.sosa + '</span>' +
      (p.anos ? '<span class="chip">' + esc(p.anos) + '</span>' : '') + (p.lugar ? '<span class="chip">' + esc(p.lugar) + '</span>' : '') + '</div>';
    h += p.texto.map(paragrafo).join('');
    var fam = [];
    if (mapa[2 * p.sosa]) fam.push(['Pai', mapa[2 * p.sosa].id]);
    if (mapa[2 * p.sosa + 1]) fam.push(['Mãe', mapa[2 * p.sosa + 1].id]);
    if (p.sosa > 1) {
      var conj = mapa[p.sosa % 2 ? p.sosa - 1 : p.sosa + 1];
      if (conj) fam.push([p.sosa % 2 ? 'Marido' : 'Mulher', conj.id]);
      var filho = mapa[Math.floor(p.sosa / 2)];
      // Sosa: pares são homens e ímpares mulheres; a pessoa de partida (n.º 1) é a Ana.
      if (filho) fam.push([filho.sosa === 1 || filho.sosa % 2 ? 'Filha' : 'Filho', filho.id]);
    }
    if (fam.length) {
      h += '<h3>Família na linha direta</h3><ul class="familia">' + fam.map(function (f) {
        return '<li><span class="rel">' + f[0] + '</span><span>' + botaoPessoa(f[1]) + '</span></li>';
      }).join('') + '</ul>';
    }
    var par = parentesDe[p.id] || [];
    if (par.length) {
      h += '<h3>Irmãos e outros parentes</h3>' + par.map(function (r) {
        var ds = docsDeParente[r.id] || [];
        return '<div class="parente"><strong>' + esc(r.nome) + '</strong><span class="rel">' + esc(r.relacao) + '</span> ' +
          (r.estado !== 'documentado' ? rotulo(r.estado) : '') + '<p>' + esc(r.texto) + '</p>' +
          (ds.length ? '<p>' + ds.map(function (d) { return '<button type="button" class="ligacao" data-doc="' + d.id + '">' + esc(d.titulo) + '</button>'; }).join(' · ') + '</p>' : '') + '</div>';
      }).join('');
    }
    var ds = (docsDe[p.id] || []).slice().sort(function (a, b) { return a.ano - b.ano; });
    h += '<h3>Documentos onde aparece (' + ds.length + ')</h3>' + (ds.length ? '<div class="lista-docs">' + ds.map(miniDoc).join('') + '</div>' : '<p class="aka">Ainda nenhum documento lido.</p>');
    var painel = $('#painel');
    painel.innerHTML = h; painel.hidden = false; painel.scrollTop = 0;
  }
  $('#painel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('fechar')) { ir('#/arvore/' + estado.orient); return; }
    if (b.hasAttribute('data-pessoa')) ir('#/pessoa/' + b.getAttribute('data-pessoa'));
    if (b.hasAttribute('data-doc')) ir('#/doc/' + b.getAttribute('data-doc'));
  });

  // ---------------- Visor de documento ----------------
  var visor = $('#visor'), docAberto = null;
  function legendaDoc(d) {
    return d.titulo + ', ' + d.data + ', em ' + d.local + '. Assento no livro ' + d.cota + '.';
  }
  function linhaTranscricao(l) {
    var marg = /^(\[(Margem|Averbamento|Início|Nova|Página)|À margem|Averbamentos)/i.test(l);
    return '<p' + (marg ? ' class="marg"' : '') + '>' + esc(l) + '</p>';
  }
  function abrirVisor(d, idx) {
    docAberto = d;
    idx = Math.min(Math.max(0, idx), d.imagens.length - 1);
    var lista = D.documentos, i = lista.indexOf(d);
    var ant = lista[i - 1], seg = lista[i + 1];
    var im = d.imagens[idx];
    var h = '<div class="caixa-visor">';
    h += '<figure class="imagens" style="margin:0"><div class="imagem-grande"><img src="' + imagem(im.f) + '" alt="' + esc(im.legenda) + '"></div>' +
      '<figcaption><span>' + esc(im.legenda) + (d.imagens.length > 1 ? ' (' + (idx + 1) + ' de ' + d.imagens.length + ')' : '') + '</span>' +
      '<a href="' + imagem(im.f) + '" target="_blank" rel="noopener">Abrir imagem</a></figcaption>';
    if (d.imagens.length > 1) {
      h += '<div class="tiras">' + d.imagens.map(function (m, j) {
        return '<button type="button" data-img="' + j + '" aria-current="' + (j === idx) + '" title="' + esc(m.legenda) + '"><img src="' + imagem(m.f, true) + '" alt="' + esc(m.legenda) + '"></button>';
      }).join('') + '</div>';
    }
    h += '</figure><div class="texto-doc"><button type="button" class="fechar" aria-label="Fechar documento">×</button>';
    h += '<h2 id="visor-titulo">' + esc(d.titulo) + '</h2>';
    h += '<div class="meta">' + rotulo(d.estado) + '<span class="chip">' + esc(d.tipo) + '</span><span class="chip">' + esc(d.data) + '</span><span class="chip">' + esc(d.local) + '</span><span class="chip">' + nomeLado(d.lado) + '</span></div>';
    h += '<h3>Legenda</h3><p class="legenda-doc">' + esc(legendaDoc(d)) + '</p>';
    h += '<p class="cota">' + (d.link ? '<a href="' + esc(d.link) + '" target="_blank" rel="noopener">Abrir no arquivo</a>' : 'Este livro não tem ligação direta em linha; procure-o pela cota.') + '</p>';
    if (d.nota) h += '<p class="nota-doc">' + esc(d.nota) + '</p>';
    h += '<h3>Transcrição</h3><div class="transcricao">' + d.transcricao.map(linhaTranscricao).join('') + '</div>';
    if (d.duvidas) h += '<h3>Leituras com dúvida</h3><p class="duvidas">' + esc(d.duvidas) + '</p>';
    h += '<h3>Pessoas da árvore neste documento</h3><div class="pessoas-doc">' + d.pessoas.map(function (id) {
      var p = pessoas[id]; return '<button type="button" data-pessoa="' + id + '">' + esc(p.nome) + ' · ' + p.sosa + '</button>';
    }).join('') + '</div>';
    h += '<div class="navega">' + (ant ? '<button type="button" class="botao" data-ir-doc="' + ant.id + '">← ' + ant.ano + '</button>' : '<span></span>') +
      (seg ? '<button type="button" class="botao" data-ir-doc="' + seg.id + '">' + seg.ano + ' →</button>' : '') + '</div>';
    h += '</div></div>';
    visor.innerHTML = h; visor.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.fechar', visor).focus({ preventScroll: true });
  }
  function fecharVisor(semNavegar) {
    if (visor.hidden) return;
    visor.hidden = true; visor.innerHTML = ''; docAberto = null; document.body.style.overflow = '';
    if (!semNavegar) ir(vistaAnterior);
  }
  visor.addEventListener('click', function (e) {
    if (e.target === visor) { fecharVisor(); return; }
    var img = e.target.closest('.imagem-grande img');
    if (img) { img.parentNode.classList.toggle('ampliada'); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('fechar')) fecharVisor();
    else if (b.hasAttribute('data-img')) ir('#/doc/' + docAberto.id + '/' + b.getAttribute('data-img'));
    else if (b.hasAttribute('data-ir-doc')) ir('#/doc/' + b.getAttribute('data-ir-doc'));
    else if (b.hasAttribute('data-pessoa')) ir('#/pessoa/' + b.getAttribute('data-pessoa'));
  });
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') fecharVisor();
    var i = D.documentos.indexOf(docAberto);
    if (e.key === 'ArrowRight' && D.documentos[i + 1]) ir('#/doc/' + D.documentos[i + 1].id);
    if (e.key === 'ArrowLeft' && D.documentos[i - 1]) ir('#/doc/' + D.documentos[i - 1].id);
  });

  // ---------------- Documentos ----------------
  var filtro = { lado: '', tipo: '', texto: '' };
  function desenharDocs() {
    var q = filtro.texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var lista = D.documentos.filter(function (d) {
      if (filtro.lado && d.lado !== filtro.lado && d.lado !== 'ambos') return false;
      if (filtro.tipo && d.tipo !== filtro.tipo) return false;
      if (!q) return true;
      var t = (d.titulo + ' ' + d.local + ' ' + d.data + ' ' + d.cota + ' ' + d.transcricao.join(' ')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return t.indexOf(q) >= 0;
    });
    $('#contagem-docs').textContent = D.documentos.length ? lista.length + ' de ' + D.documentos.length + ' documentos, do mais antigo para o mais recente. Cada um tem a imagem, a legenda e a transcrição.'
      : 'Ainda não há documentos lidos. Cada assento que a pesquisa encontrar entra aqui com a imagem, a legenda e a transcrição.';
    $('#grelha-docs').innerHTML = lista.map(function (d) {
      return '<button type="button" class="cartao-doc" data-doc="' + d.id + '"><img src="' + imagem(d.imagens[0].f, true) + '" alt="" loading="lazy">' +
        '<span class="corpo"><span class="t">' + esc(d.titulo) + '</span><span class="d">' + esc(d.data) + '</span><span class="d">' + esc(d.local) + ' · ' + nomeLado(d.lado).toLowerCase() +
        ' · ' + d.imagens.length + (d.imagens.length > 1 ? ' imagens' : ' imagem') + '</span><span>' + rotulo(d.estado) + '</span></span></button>';
    }).join('') || (D.documentos.length ? '<p>Nenhum documento corresponde à procura.</p>' : '');
    $$('[data-filtro-lado]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filtro-lado') === filtro.lado); });
    $$('[data-filtro-tipo]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filtro-tipo') === filtro.tipo); });
  }
  $('#grelha-docs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-doc]'); if (b) ir('#/doc/' + b.getAttribute('data-doc'));
  });
  $$('[data-filtro-lado]').forEach(function (b) { b.addEventListener('click', function () { filtro.lado = b.getAttribute('data-filtro-lado'); desenharDocs(); }); });
  $$('[data-filtro-tipo]').forEach(function (b) { b.addEventListener('click', function () { filtro.tipo = b.getAttribute('data-filtro-tipo'); desenharDocs(); }); });
  $('#procura-docs').addEventListener('input', function () { filtro.texto = this.value.trim(); desenharDocs(); });

  // ---------------- Pesquisa ----------------
  function tabela(cab, linhas) {
    return '<table><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function lista(itens) { return '<ul>' + itens.map(function (t) { return '<li>' + paragrafo(t).slice(3, -4) + '</li>'; }).join('') + '</ul>'; }
  function desenharPesquisa() {
    var el = $('#vista-pesquisa'); if (el.dataset.feito) return;
    var P = D.pesquisa;
    var h = '<div><h2>Estado da pesquisa</h2><p>O que ainda falta encontrar, as pistas por confirmar, onde se procurou e que livros existem. A página vai sendo atualizada à medida que cada descoberta fica concluída; a lista de alterações está no fim.</p></div>';
    h += '<div>';
    if (P.estado) h += '<h3>Onde está a pesquisa</h3><p class="nota-doc">' + esc(P.estado) + '</p>';
    if (P.retomar && P.retomar.length) h += '<h3>Como retomar</h3>' + lista(P.retomar);
    h += '<h3>O que falta</h3>' + lista(P.falta);
    if (P.pistas && P.pistas.length) h += '<h3>Pistas (ainda não entram na árvore)</h3>' + lista(P.pistas);
    if (P.territorio && P.territorio.length) h += '<h3>Terras em estudo</h3>' + tabela(['Terra', 'Freguesia, concelho e distrito hoje', 'Livros conhecidos'], P.territorio.map(function (r) { return r.map(esc); }));
    h += '<h3>Procuras feitas</h3>' + tabela(['Data', 'O que se procurou', 'Onde', 'Resultado'], P.procuras.map(function (r) { return r.map(esc); }));
    if (P.livros && P.livros.length) h += '<h3>Livros lidos</h3>' + tabela(['Freguesia', 'Livro', 'Em linha'], P.livros.map(function (r) {
      return [esc(r[0]), esc(r[1]), r[2] ? '<a href="' + esc(r[2]) + '" target="_blank" rel="noopener">abrir</a>' : '—'];
    }));
    h += '</div><div><h2>Alterações</h2>' + tabela(['Data', 'O que mudou'], D.alteracoes.slice().reverse().map(function (r) { return r.map(esc); })) + '</div>';
    el.innerHTML = h; el.dataset.feito = '1';
  }

  // ---------------- Sobre ----------------
  function desenharSobre() {
    var el = $('#vista-sobre'); if (el.dataset.feito) return;
    var vistas = {}; D.documentos.forEach(function (d) { d.imagens.forEach(function (m) { vistas[m.f] = 1; }); }); var nImg = Object.keys(vistas).length;
    var h = '<div><h2>Sobre esta árvore</h2>' +
      '<p>Pesquisa genealógica dos antepassados de ' + esc(porSosa[1].nome) + ', feita com o método <a href="https://tomasvsantos.github.io/genealogia-pt/" target="_blank" rel="noopener">genealogia-pt</a>. Tem ' + D.pessoas.length + ' pessoas, ' + D.documentos.length +
      ' documentos e ' + nImg + ' imagens. Está publicada desde o início e cresce aos poucos: cada descoberta entra quando fica concluída. Atualizada a ' + esc(D.atualizado) + '.</p>' +
      '<h3>Como ler a árvore</h3><p>Cada pessoa tem um número (numeração de Sosa): a pessoa de partida é o n.º 1; o pai de uma pessoa com o número n tem o número 2n e a mãe 2n+1. Assim, o pai é o 2, a mãe o 3, os avós paternos o 4 e o 5.</p>' +
      '<p>A árvore abre da esquerda para a direita, com a pessoa de partida à esquerda, o lado paterno por cima e o materno por baixo. O botão «Vertical» mostra-a de baixo para cima. Clicar numa pessoa abre a ficha dela.</p>' +
      '<h3>Rótulos</h3><dl>' + ESTADOS.map(function (e) { return '<dt>' + rotulo(e[0]) + '</dt><dd>' + esc(e[2]) + '</dd>'; }).join('') +
      '<dt>' + rotulo('bloqueado') + '</dt><dd>a fonte existe mas não está acessível em linha</dd></dl>' +
      '<p>Um nome só passa a documentado com um assento lido. O que a família conta fica como informação; uma pista por confirmar fica como hipótese e não entra na árvore enquanto o ramo não estiver certo.</p>' +
      '<h3>Pessoas vivas</h3><p>' + esc(D.privacidade) + '</p>' +
      '<h3>Imagens e reprodução</h3><p>As imagens de assentos que vierem a entrar são reproduções de livros de arquivos públicos portugueses, consultados em linha. A reutilização está sujeita às condições de cada arquivo (no caso do DigitArq, o Despacho n.º 6852/2015). Cada documento indica o livro e, quando existe, a ligação para o abrir.</p>' +
      '<h3>Correções</h3><p>Se encontrar um erro de leitura ou de ligação, ou se alguma pessoa aqui referida preferir não aparecer, diga-o a quem lhe enviou esta página para ser corrigido.</p></div>';
    el.innerHTML = h; el.dataset.feito = '1';
  }

  $('#legenda-estados').innerHTML = ESTADOS.map(function (e) { return '<li><i style="background:' + COR[e[1]] + '"></i>' + e[0] + '</li>'; }).join('');
  rota();
})();
