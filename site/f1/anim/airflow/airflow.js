 
(function () {
  'use strict';
  var BD = window.BD = window.BD || {};
  var NS = 'http://www.w3.org/2000/svg', FONT = 'IBM Plex Sans, sans-serif';
  var K = {
    INK: '#1E2A47', NAVY: '#1E2A47', SKY: '#EEF0F4', GROUND: '#E9E5DA', EARTH: '#DAD3C3', CUT: '#2F3640', WALL: '#4A4F57',
    GREY: '#6B7180', GREY2: '#9AA0A8', GREY3: '#C3C7CD', LIGHT: '#E3E5E8', WHITE: '#FFFFFF', ROAD: '#5E6066', WALK: '#C9CCD1',
    SHELL: '#B9C5DA', HALL: '#8C9DBD', DCB: '#3D5185', ORANGE: '#F28C38', PMID: '#F5A462', SUP: '#FDE5D0', POOL: '#69A7DC',
    LEAF: '#B7C79A', WOOD: '#C9A27E', CREAM: '#F4F1E8', ROOM: '#F7F8FA',
    POWER: '#1E2A47', PULSE: '#F5A462', FIBRE: '#E2B93B', CHILLED: '#2F7FD1', WARM: '#D64534', REUSE: '#7A4FE0', COLD: '#2F7FD1', HOT: '#D64534',
    FUEL: '#8C5A2B', SPRINK: '#8CC8F0', FIRE: '#C0262D', SMOKE: '#8A8F99'
  };
  var MEDIA = {
    power: ['Power: cable or busway', 'band'], fibre: ['Fibre (data as light)', 'fibre'], chilled: ['Chilled water', 'pipeC'], warm: ['Warm water to be cooled', 'pipeW'],
    reuse: ['Heat sent on for reuse', 'pipeR'], cold: ['Cold air', 'airC'], hot: ['Hot air', 'airH'], fuel: ['Fuel', 'fuel'], sprink: ['Sprinkler water', 'sprink'],
    fire: ['Red wall: fire separation', 'firewall'], cooled: ['Cooled water back to the hall', 'pipeC'], mains: ['Mains water in', 'mains'], fibreA: ['Network A (fibre)', 'fibreA'], fibreB: ['Network B (fibre)', 'fibreB'], drain: ['Water to the drain', 'drain'], smoke: ['Smoke', 'smoke']
  };
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function f2(v) { return (+v).toFixed(3); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  
  var W = {
    R: function (x, y, w, h, f, ex) { return '<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(Math.max(0, w)) + '" height="' + f2(Math.max(0, h)) + '" fill="' + f + '"' + (ex || '') + '/>'; },
    B: function (u, h, w, hh, f, ex) { return W.R(u, -(h + hh), w, hh, f, ex); },
    C: function (u, h, r, f, ex) { return '<circle cx="' + f2(u) + '" cy="' + f2(-h) + '" r="' + f2(r) + '" fill="' + f + '"' + (ex || '') + '/>'; },
    P: function (pts, f, ex) { return '<polygon points="' + pts.map(function (p) { return f2(p[0]) + ',' + f2(-p[1]); }).join(' ') + '" fill="' + f + '"' + (ex || '') + '/>'; },
    d: function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(-p[1]); }).join(' '); },
    line: function (pts, col, w, ex) { return '<path d="' + W.d(pts) + '" stroke="' + col + '" stroke-width="' + f2(w) + '" fill="none" stroke-linejoin="round"' + (ex || '') + '/>'; },
    
    power: function (pts, t, on) {   
      var s = W.line(pts, on === false ? K.GREY3 : K.POWER, 0.16, ' stroke-linecap="butt"');
      if (on !== false) s += W.line(pts, K.PULSE, 0.07, ' stroke-linecap="butt" stroke-dasharray="0.35 1.6" stroke-dashoffset="' + f2(-(t || 0) * 2.4) + '"');
      return s;
    },
    pipe: function (pts, col, t, flow) {   
      var s = W.line(pts, col, 0.2, ' stroke-linecap="round"') + W.line(pts, '#FFFFFF', 0.05, ' stroke-linecap="round" stroke-opacity="0.45" transform="translate(0 -0.04)"');
      if (flow !== false) s += W.line(pts, '#FFFFFF', 0.06, ' stroke-linecap="round" stroke-opacity="0.8" stroke-dasharray="0.12 1.1" stroke-dashoffset="' + f2(-(t || 0) * 1.2) + '"');
      return s;
    },
    fibre: function (pts, t, col) { return W.line(pts, col || K.FIBRE, 0.06, ' stroke-linecap="round"') + W.line(pts, '#FFFFFF', 0.035, ' stroke-linecap="round" stroke-opacity="0.9" stroke-dasharray="0.08 2.4" stroke-dashoffset="' + f2(-(t || 0) * 6) + '"'); },
    air: function (pts, col, t, op) { return W.line(pts, col, 0.045, ' stroke-linecap="round" stroke-dasharray="0.3 0.22" stroke-dashoffset="' + f2(-(t || 0) * 1.1) + '"' + (op != null ? ' opacity="' + f2(op) + '"' : '')); },
    fuel: function (pts, t) { return W.line(pts, K.FUEL, 0.08, ' stroke-linecap="round"'); },
    sprink: function (pts, t, full) { return W.line(pts, full ? K.SPRINK : K.GREY3, 0.08, ' stroke-linecap="round"'); },
    arrow: function (u, h, dir, col, sz) {   
      sz = sz || 0.3; var a = dir * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      return W.P([[u + c * sz, h + s * sz], [u - c * sz * 0.6 - s * sz * 0.55, h - s * sz * 0.6 + c * sz * 0.55], [u - c * sz * 0.6 + s * sz * 0.55, h - s * sz * 0.6 - c * sz * 0.55]], col);
    },
    
    ribbon: function (pts, col, t, o) {
      o = o || {}; var w = o.w || 0.34, r = o.r != null ? o.r : 0.45, op = o.op != null ? o.op : 1, P = pts.map(function (p) { return [p[0], p[1]]; });
      var n = P.length, a = P[n - 2], b = P[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L0 = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L0, uy = dy / L0;
      var al = o.noArrow ? 0 : w * 1.0, tip = [b[0], b[1]]; P[n - 1] = [b[0] - ux * al * 0.7, b[1] - uy * al * 0.7];
      var d = 'M' + f2(P[0][0]) + ' ' + f2(-P[0][1]);
      for (var i = 1; i < n - 1; i++) {
        var p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), rr = Math.min(r, l1 / 2, l2 / 2);
        var q1 = [p1[0] - (p1[0] - p0[0]) / l1 * rr, p1[1] - (p1[1] - p0[1]) / l1 * rr], q2 = [p1[0] + (p2[0] - p1[0]) / l2 * rr, p1[1] + (p2[1] - p1[1]) / l2 * rr];
        d += ' L' + f2(q1[0]) + ' ' + f2(-q1[1]) + ' Q' + f2(p1[0]) + ' ' + f2(-p1[1]) + ' ' + f2(q2[0]) + ' ' + f2(-q2[1]);
      }
      d += ' L' + f2(P[n - 1][0]) + ' ' + f2(-P[n - 1][1]);
      var s = '<g opacity="' + f2(op) + '"><path d="' + d + '" stroke="' + col + '" stroke-opacity="' + f2(o.bo || 0.32) + '" stroke-width="' + f2(w) + '" fill="none" stroke-linejoin="round" stroke-linecap="butt"/>';
      s += '<path d="' + d + '" stroke="' + col + '" stroke-opacity="0.35" stroke-width="' + f2(w * 0.38) + '" fill="none" stroke-linejoin="round"/>';
      
      var segs = [], tot = 0; for (var k = 1; k < n; k++) { var sl = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); segs.push(sl); tot += sl; }
      var gap = o.gap || 0.7, off = ((t || 0) * (o.speed || 0.45)) % gap;
      for (var q = off; q < tot - 0.05; q += gap) {
        var acc = 0, j = 0; while (j < segs.length - 1 && acc + segs[j] < q) { acc += segs[j]; j++; }
        var fr = (q - acc) / segs[j], px = lerp(P[j][0], P[j + 1][0], fr), py = lerp(P[j][1], P[j + 1][1], fr), fade = Math.min(1, q / 0.4, (tot - q) / 0.4);
        s += '<circle cx="' + f2(px) + '" cy="' + f2(-py) + '" r="' + f2(w * 0.13) + '" fill="#FFFFFF" fill-opacity="' + f2(0.85 * fade) + '"/>';
      }
      if (al) { var bx = tip[0] - ux * al, by = tip[1] - uy * al, nx = -uy, ny = ux, hw = w * 0.78;
        s += '<polygon points="' + f2(tip[0]) + ',' + f2(-tip[1]) + ' ' + f2(bx + nx * hw) + ',' + f2(-(by + ny * hw)) + ' ' + f2(bx - nx * hw) + ',' + f2(-(by - ny * hw)) + '" fill="' + col + '" fill-opacity="0.8"/>'; }
      return s + '</g>';
    },
    
    fig: function (u, h, w, pose) {
      var y = -h, x = u, R = W.R, s = '', lg = 0.12 * Math.sin(w || 0);
      if (pose === 'reach') {
        s += R(x - 0.2, y - 0.86, 0.14, 0.86, '#FFFFFF') + R(x + 0.06, y - 0.86, 0.14, 0.86, '#E3E7EC') + R(x - 0.22, y - 1.46, 0.44, 0.62, '#FFFFFF');
        s += R(x + 0.15, y - 1.36, 0.55, 0.11, '#F2F4F7') + R(x + 0.15, y - 1.18, 0.55, 0.11, '#DDE2E8') + '<circle cx="' + f2(x) + '" cy="' + f2(y - 1.62) + '" r="0.13" fill="#FFFFFF"/>';
        return '<g stroke="#8A94AA" stroke-width="0.03">' + s + '</g>';
      }
      s += R(x - 0.2 + lg, y - 0.86, 0.14, 0.86, '#FFFFFF') + R(x + 0.06 - lg, y - 0.86, 0.14, 0.86, '#E3E7EC');
      s += R(x - 0.22, y - 1.46, 0.44, 0.62, '#FFFFFF') + R(x + 0.1, y - 1.46, 0.12, 0.62, '#E3E7EC');
      s += R(x - 0.34 - lg * 0.6, y - 1.44, 0.11, 0.6, '#F2F4F7') + R(x + 0.23 + lg * 0.6, y - 1.44, 0.11, 0.6, '#DDE2E8');
      s += '<circle cx="' + f2(x) + '" cy="' + f2(y - 1.62) + '" r="0.13" fill="#FFFFFF"/>';
      return '<g stroke="#8A94AA" stroke-width="0.03">' + s + '</g>';
    }
  };
  
  var EQ = {
    rack: function (u, h, lit) {        
      var s = W.B(u, h, 0.6, 2.2, K.DCB) + W.B(u + 0.05, h + 0.08, 0.5, 2.04, '#2C3A63');
      for (var y = 0.15; y < 2.15; y += 0.12) s += W.B(u + 0.07, h + y, 0.46, 0.035, '#8C9DBD', ' fill-opacity="0.7"');
      if (lit !== false) for (var k = 0; k < 6; k++) s += W.B(u + 0.44, h + 0.3 + k * 0.3, 0.05, 0.04, '#9BE0A0');
      return s;
    },
    battery: function (u, h) {          
      return W.B(u, h, 0.6, 2.0, '#5C6478') + W.B(u + 0.08, h + 1.55, 0.44, 0.12, '#9BE0A0') + W.B(u + 0.08, h + 0.2, 0.44, 1.2, '#6B7389') + W.B(u + 0.08, h + 1.75, 0.15, 0.08, K.GREY3);
    },
    ups: function (u, h, w) {           
      w = w || 2.4; return W.B(u, h, w, 2.0, '#7A8294') + W.B(u + 0.2, h + 1.4, 0.5, 0.3, '#CFE8F7') + W.B(u + 0.85, h + 1.45, 0.25, 0.08, '#9BE0A0') + W.B(u, h + 1.95, w, 0.05, K.GREY3);
    },
    switchgear: function (u, h, n) {    
      var s = ''; n = n || 3; for (var i = 0; i < n; i++) { var x = u + i * 0.8; s += W.B(x, h, 0.76, 2.3, '#8D94A3') + W.B(x + 0.6, h + 1.0, 0.06, 0.35, K.INK) + W.B(x + 0.12, h + 1.8, 0.3, 0.2, K.GREY3); }
      return s;
    },
    transformer: function (u, h) {      
      var s = W.B(u - 0.2, h, 2.6, 0.2, K.GREY3) + W.B(u, h + 0.2, 2.2, 1.9, '#5E8C6A');
      for (var i = 0; i < 5; i++) s += W.B(u + 2.2 + 0.02, h + 0.4 + i * 0.3, 0.16, 0.1, '#4E7A5B');
      return s + W.B(u + 0.2, h + 1.6, 0.4, 0.25, '#F5E7A0');
    },
    vault: function (u, h, w, d) {      
      return W.B(u - 0.15, h - d - 0.15, w + 0.3, d + 0.15, K.CUT) + W.B(u, h - d, w, d, '#B8BEC8') + W.B(u + 0.3, h - 0.08, w - 0.6, 0.08, K.GREY);
    },
    pole: function (u, h) {             
      return W.B(u - 0.08, h, 0.16, 6.0, K.GREY) + W.B(u - 0.08, h + 5.9, 1.4, 0.12, K.GREY) + W.B(u + 1.0, h + 5.75, 0.5, 0.18, '#F5E7A0');
    },
    tray: function (u0, u1, h) {        
      return W.B(u0, h, u1 - u0, 0.04, K.GREY2) + W.B(u0, h, 0.04, 0.12, K.GREY2) + W.B(u1 - 0.04, h, 0.04, 0.12, K.GREY2);
    },
    light: function (u, h) { return W.B(u - 0.4, h, 0.8, 0.08, '#F5E7A0') + W.B(u - 0.02, h + 0.08, 0.04, 0.4, K.GREY2); },
    genset: function (u, h, run) {      
      var s = W.B(u - 0.1, h - 0.9, 3.8, 0.9, '#7A6A55') + W.B(u, h, 3.6, 2.4, '#C9CED6') + W.B(u, h + 2.35, 3.6, 0.1, K.GREY2);
      for (var y = 0.4; y < 2.1; y += 0.22) s += W.B(u + 0.15, h + y, 0.7, 0.06, K.GREY2) + W.B(u + 2.75, h + y, 0.7, 0.06, K.GREY2);
      s += W.B(u + 1.2, h + 0.8, 1.2, 0.9, '#B3B9C3') + W.B(u + 2.9, h + 2.45, 0.22, 1.4, K.GREY) + W.B(u + 2.85, h + 3.8, 0.32, 0.12, K.GREY);
      return s;
    },
    cooler: function (u, h) {           
      var s = W.B(u, h, 0.3, 2.2, '#3E4656') + W.B(u + 0.03, h + 0.2, 0.24, 1.8, '#4A5366');
      for (var y = 0.3; y < 1.9; y += 0.25) s += W.C(u + 0.15, h + y, 0.08, '#6B7389');
      return s;
    }
  };

  function make(SC) {
    
    
    var STEPS = SC.steps, DUR = SC.dur || STEPS.length * 6;
    var ovG, el, svg, worldG, dynG, labG, capG, keyG, raf = 0, t0 = 0, playing = false, tNow = 0, reduced = false, stepNow = -1, onStepCb = null,
        narrow = false, VW = 1200, VH = 675, fs = 15, CAMS = [], LAB = [], CAP = [], HMIN = SC.hmin, HMAX = SC.hmax, TOP = 0, BOT = 0;
    function wrapT(s, maxc) { var w = String(s).split(' '), L = [''], i = 0; w.forEach(function (x) { if ((L[i] + ' ' + x).trim().length > maxc) { i++; L[i] = ''; } L[i] = (L[i] + ' ' + x).trim(); }); return L; }
    function tw(s) { return String(s).length * fs * 0.56; }
    function txt(x, y, s, anchor, w, col, size) {
      return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + f2(size || fs) + '" font-weight="' + (w || 500) + '" font-family="' + FONT + '" fill="' + (col || K.INK) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') +
        ' stroke="#FFFFFF" stroke-width="' + f2((size || fs) * 0.25) + '" stroke-linejoin="round" paint-order="stroke">' + esc(s) + '</text>';
    }
    function ln(x1, y1, x2, y2, col) { return '<line x1="' + f2(x1) + '" y1="' + f2(y1) + '" x2="' + f2(x2) + '" y2="' + f2(y2) + '" stroke="' + (col || K.INK) + '" stroke-width="' + f2(Math.max(1.4, fs / 10)) + '"/>'; }
    function camFor(i) {
      var c = (narrow && STEPS[i].camN) || STEPS[i].cam, k = Math.min(VW * 0.94 / (c[1] - c[0]), (BOT - TOP) / (HMAX - HMIN));
      var hm = (c[2] != null ? c[2] : HMIN), hx = (c[3] != null ? c[3] : HMAX); k = Math.min(VW * 0.94 / (c[1] - c[0]), (BOT - TOP) / (hx - hm));
      return { k: k, tx: VW / 2 - k * (c[0] + c[1]) / 2, y0: BOT - (BOT - TOP - (hx - hm) * k) / 2 + hm * k };
    }
    function capFor(i) {                
      var cs = fs * (narrow ? 1.25 : 1.45), maxc = Math.floor((VW - 60) / (cs * 0.54)), L = wrapT(STEPS[i].caption, maxc), s = '';
      L.forEach(function (l, j) { s += txt(30, 30 + cs + j * cs * 1.3, l, 'start', 600, K.INK, cs); });
      return { svg: s, h: 30 + cs * 0.4 + L.length * cs * 1.3 };
    }
    function layoutStep(i) {            
      var c = CAMS[i], s = '', items = SC.labels.filter(function (L) { return L.steps.indexOf(i) >= 0; });
      function X(u) { return c.tx + c.k * u; } function Y(h) { return c.y0 - c.k * h; }
      items.forEach(function (L) {
        var x = X(L.at[0]), y = Y(L.at[1]), len = L.lenM ? L.lenM * c.k : fs * (L.len || 1.3), col = L.col || K.INK, tc = L.tcol || K.INK, wt = L.big ? 600 : 500; if (narrow && L.nname) L = Object.assign({}, L, { name: L.nname });
        if (L.side === 'r') s += ln(x, y, x + len, y, col) + txt(x + len + fs * 0.35, y + fs * 0.36, L.name, 'start', wt, tc);
        else if (L.side === 'l') s += ln(x - len, y, x, y, col) + txt(x - len - fs * 0.35, y + fs * 0.36, L.name, 'end', wt, tc);
        else if (L.side === 't') s += ln(x, y - len, x, y, col) + txt(x, y - len - fs * 0.4, L.name, 'middle', wt, tc);
        else if (L.side === 'on') s += txt(x, y + fs * 0.36, L.name, L.anchor || 'middle', wt, tc);
      });
      return s;
    }
    function keyFor(i) {
      var media = (STEPS[i].key || SC.key || []), kx = 30, ky = BOT + fs * 1.8, ks = '';
      media.forEach(function (m) {
        var w = fs * 2.2 + tw(MEDIA[m][0]); if (kx + w > VW - 20) { kx = 30; ky += fs * 1.6; }
        var col = { band: K.POWER, firewall: K.FIRE, fuel: K.FUEL, airC: K.COLD, airH: K.HOT, pipeC: K.CHILLED, pipeW: K.WARM, pipeR: K.REUSE, fibre: K.FIBRE, sprink: K.SPRINK, smoke: K.SMOKE, mains: '#5FB3E8', drain: K.GREY, fibreA: '#E2B93B', fibreB: '#2BA39B' }[MEDIA[m][1]] || K.INK;
        ks += '<rect x="' + f2(kx) + '" y="' + f2(ky - fs * 0.38 - 3) + '" width="' + f2(fs * 1.6) + '" height="6" fill="' + col + '"/>' + txt(kx + fs * 2.0, ky, MEDIA[m][0], 'start', 500); kx += w + fs * 1.4;
      });
      return { svg: ks, bottom: ky + fs * 1.0 };
    }
    function build() {
      var cw = Math.max(1, el.clientWidth || 1200);
      narrow = cw < 700; VW = 1200; fs = narrow ? Math.max(30, 13 * VW / cw) : Math.max(17, 13 * VW / cw);
      CAP = STEPS.map(function (s, i) { return capFor(i); });
      TOP = Math.max.apply(null, CAP.map(function (c) { return c.h; })) + fs * 2.6;
      BOT = TOP + (narrow ? (SC.areaN || 620) : (SC.area || 470));
      CAMS = STEPS.map(function (s, i) { return camFor(i); });
      var KEYS = STEPS.map(function (s, i) { return keyFor(i); });
      VH = Math.ceil(Math.max.apply(null, KEYS.map(function (k) { return k.bottom; })) + fs * 0.8);
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '100%'); svg.style.display = 'block'; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', SC.aria);
      svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
      var uid = 'hf' + Math.floor(Math.random() * 1e6);
      svg.innerHTML = '<defs><clipPath id="' + uid + '"><rect y="' + f2(TOP - fs * 1.2) + '" width="' + VW + '" height="' + f2(BOT - TOP + fs * 1.2) + '"/></clipPath></defs><rect width="' + VW + '" height="' + VH + '" fill="#FFFFFF"/>' +
        '<g clip-path="url(#' + uid + ')"><rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="' + K.SKY + '"/><g class="world"><g class="dyn"></g></g></g><g class="lab"></g><g class="ov"></g><g class="cap"></g><g class="key"></g>';
      el.appendChild(svg);
      worldG = svg.querySelector('.world'); dynG = svg.querySelector('.dyn'); labG = svg.querySelector('.lab'); capG = svg.querySelector('.cap'); keyG = svg.querySelector('.key'); ovG = svg.querySelector('.ov');
      labG.innerHTML = STEPS.map(function (s, i) { return '<g opacity="0">' + layoutStep(i) + '</g>'; }).join('');
      capG.innerHTML = CAP.map(function (c) { return '<g opacity="0">' + c.svg + '</g>'; }).join('');
      keyG.innerHTML = KEYS.map(function (k) { return '<g opacity="0">' + k.svg + '</g>'; }).join('');
    }
    function at(T) {
      T = +T || 0; if (!(T > 0)) T = 0;
      var end = reduced || T >= DUR - 0.05; if (end) T = DUR;
      var i = 0; for (var k = 0; k < STEPS.length; k++) if (T >= STEPS[k].t) i = k;
      if (i !== stepNow) { stepNow = i; if (onStepCb) try { onStepCb(i, STEPS[i]); } catch (x) {} }
      draw(T, i); tNow = T;
    }
    function draw(t, i) {
      var a = CAMS[Math.max(0, i - 1)], b = CAMS[i], u = i === 0 ? 1 : ease((t - STEPS[i].t) / 1.4);
      var k = lerp(a.k, b.k, u), tx = lerp(a.tx, b.tx, u), y0 = lerp(a.y0, b.y0, u);
      worldG.setAttribute('transform', 'translate(' + f2(tx) + ' ' + f2(y0) + ') scale(' + f2(k) + ')');
      var lit = STEPS[i].lit || [], all = lit.indexOf('all') >= 0, fade = i === 0 ? 1 : clamp((t - STEPS[i].t) / 0.8), s = SC.context ? SC.context(W, EQ, K, t, i) : '';
      Object.keys(SC.parts).forEach(function (id) {
        var on = all || lit.indexOf(id) >= 0, wasOn = i > 0 && ((STEPS[i - 1].lit || []).indexOf(id) >= 0 || (STEPS[i - 1].lit || []).indexOf('all') >= 0);
        var op = on ? lerp(wasOn ? 1 : 0.2, 1, fade) : lerp(wasOn ? 1 : 0.2, 0.2, fade);
        if (i === 0 && !all) op = SC.zeroOpacity != null ? SC.zeroOpacity : 0.55;
        s += '<g opacity="' + f2(op) + '">' + SC.parts[id](W, EQ, K, t, on, i) + '</g>';
      });
      if (SC.intro && i === 0 && !reduced) {      
        var ip = ease((t - SC.intro.from) / (SC.intro.to - SC.intro.from)), cy = -SC.intro.cy;
        s = '<g opacity="' + f2(1 - ip) + '" transform="translate(0 ' + f2(cy) + ') scale(1 ' + f2(1 - 0.75 * ip) + ') translate(0 ' + f2(-cy) + ')">' + SC.intro.cut(W, EQ, K, t) + '</g>' +
            '<g opacity="' + f2(ip) + '" transform="translate(0 ' + f2(cy) + ') scale(1 ' + f2(0.25 + 0.75 * ip) + ') translate(0 ' + f2(-cy) + ')">' + s + '</g>';
      }
      dynG.innerHTML = s;
      if (SC.overlay) ovG.innerHTML = SC.overlay(i, t, { narrow: narrow, VW: VW, TOP: TOP, BOT: BOT, fs: fs, txt: txt, W: W, K: K, EQ: EQ, f2: f2, reduced: reduced });
      var la = clamp((t - STEPS[i].t - (i === 0 ? (SC.intro && !reduced ? SC.intro.to : 0.2) : 1.2)) / 0.5);
      [labG, capG, keyG].forEach(function (G, n) { Array.prototype.forEach.call(G.children, function (g, j) { g.setAttribute('opacity', j === i ? f2(n === 0 ? la : 1) : '0'); }); });
    }
    function loop(ts) { if (!playing) return; var t = (ts - t0) / 1000; if (t >= DUR) { at(DUR); playing = false; return; } at(t); raf = requestAnimationFrame(loop); }
    return {
      mount: function (host, ctx) { el = host; reduced = !!(ctx && ctx.reduced); onStepCb = (ctx && ctx.onStep) || null; stepNow = -1; build(); at(reduced ? DUR : 0); },
      steps: function () { return STEPS.map(function (s) { return { t: s.t, caption: s.caption }; }); },
      play: function () { if (reduced) { at(DUR); return; } if (playing) return; playing = true; t0 = performance.now() - (tNow >= DUR ? 0 : tNow) * 1000; raf = requestAnimationFrame(loop); },
      replay: function () { this.stop(); tNow = 0; at(0); this.play(); },
      stop: function () { playing = false; cancelAnimationFrame(raf); },
      seek: function (t) { at(t); },
      destroy: function () { this.stop(); if (svg) svg.remove(); svg = null; }
    };
  }
  BD.anim = BD.anim || { _reg: {}, register: function (n, f) { this._reg[n] = f; } };
  var SCENE = (function () {




var RA = [0, 0.6, 1.2, 1.8, 2.4, 3.3, 3.9, 4.5, 5.1, 5.7, 6.3];          
var CX = 3.0, CW = 0.3, YA = 1.6, YB = 4.0, D = 1.2, WY = 1.0, END = 6.88;   
function M(y) { return 6.8 - y; }                                           
function rackTop(W, K, x, y0, frontLow) {                                   
  var s = W.B(x, y0, 0.58, D, K.DCB) + W.B(x + 0.05, y0 + 0.18, 0.48, D - 0.36, '#2C3A63');
  var fy = frontLow ? y0 : y0 + D - 0.14, by = frontLow ? y0 + D - 0.14 : y0;
  s += W.B(x, fy, 0.58, 0.14, '#9DB0D3');
  for (var k = 0; k < 6; k++) s += W.B(x + 0.04 + k * 0.09, fy + 0.02, 0.04, 0.1, '#6F86B5');
  s += W.B(x, by, 0.58, 0.14, '#E4A08F') + W.B(x + 0.08, by + 0.05, 0.42, 0.04, '#C9705C');
  return s;
}
function coolerTop(W, K, y0, frontLow) {                                    
  var s = W.B(CX, y0, CW, D, '#3E4656'), fy = frontLow ? y0 : y0 + D - 0.12, by = frontLow ? y0 + D - 0.12 : y0;
  s += W.B(CX, fy, CW, 0.12, '#8FC1EE') + W.B(CX, by, CW, 0.12, '#E4A08F');
  [0.36, 0.84].forEach(function (q) { var cy = y0 + q * D * (frontLow ? 1 : 1);
    s += W.C(CX + CW / 2, cy, 0.12, '#596276') + W.C(CX + CW / 2, cy, 0.035, '#C3C7CD');
    s += W.line([[CX + CW / 2 - 0.1, cy], [CX + CW / 2 + 0.1, cy]], '#C3C7CD', 0.025) + W.line([[CX + CW / 2, cy - 0.1], [CX + CW / 2, cy + 0.1]], '#C3C7CD', 0.025); });
  return s;
}
function door(W, K, x) {                                                     
  var y0 = YA + D, y1 = YB, h = (y1 - y0) / 2;
  return W.B(x - 0.05, y0, 0.1, h - 0.02, '#8D94A3') + W.B(x - 0.05, y0 + h + 0.02, 0.1, h - 0.02, '#8D94A3') + W.B(x - 0.09, y0 + h - 0.18, 0.04, 0.12, K.INK) + W.B(x + 0.05, y0 + h + 0.06, 0.04, 0.12, K.INK);
}
function cut(W, EQ, K, t) {                                                  
  var F = 1.4, s = W.B(-1.4, -0.2, 13.4, 7.0, '#F4F6FA') + W.B(-0.4, F - 0.25, 7.4, 0.25, K.CUT) + W.B(-0.4, 5.6, 7.4, 0.2, K.CUT) + W.B(-0.4, F - 0.25, 0.2, 4.65, K.WALL) + W.B(6.8, F - 0.25, 0.2, 4.65, K.WALL);
  [[YA, true], [YB, false]].forEach(function (r) { var u = r[0];
    s += W.B(u, F, D, 2.2, K.DCB) + W.B(u + 0.08, F + 0.1, D - 0.16, 2.0, '#2C3A63');
    var fu = r[1] ? u : u + D - 0.1, bu = r[1] ? u + D - 0.1 : u; s += W.B(fu, F, 0.1, 2.2, '#9DB0D3') + W.B(bu, F, 0.1, 2.2, '#E4A08F'); });
  s += W.B(YA + D, F + 2.2, YB - YA - D, 0.08, '#8D94A3');
  s += W.fig(0.5, F, 0) + W.fig(6.2, F, 0);
  return s;
}
return {
  dur: 42, hmin: -0.2, hmax: 6.8, area: 560, areaN: 1100, zeroOpacity: 0.9,
  aria: 'The data hall seen from above, like a map: two rows of racks back to back with a closed-in hot aisle between them, doors at each end, and a walkway on each side. A cooler in each row blows broad streams of cold air along the walkway and into the fronts of the racks; the air comes out of the backs hot into the closed-in aisle and flows back into the back of the cooler, where cold water takes the heat out.',
  key: ['cold', 'hot'],
  intro: { from: 0.4, to: 2.6, cy: 3.3, cut: cut },
  context: function (W, EQ, K) {
    var s = W.B(-1.4, -0.2, 10.0, 7.0, '#F4F6FA') + W.B(-1.4, -0.2, 10.0, 0.1, K.GREY2) + W.B(-1.4, 6.7, 10.0, 0.1, K.GREY2);
    return s + W.B(7.55, 0.58, 0.5, 0.24, '#FFFFFF', ' stroke="#8A94AA" stroke-width="0.03" rx="0.1"') + W.C(7.8, 0.7, 0.11, '#FFFFFF', ' stroke="#8A94AA" stroke-width="0.03"');   
  },
  parts: {
    back: function (W, EQ, K, t, on, i) {               
      if (i === 0) return '';
      return W.pipe([[CX + 0.04, YA + 0.6], [CX + 0.04, -0.15]], K.CHILLED, t) + W.pipe([[CX + CW - 0.04, YA + 0.6], [CX + CW - 0.04, -0.15]], K.WARM, t) +
        W.pipe([[CX + 0.04, M(YA + 0.6)], [CX + 0.04, 6.75]], K.CHILLED, t) + W.pipe([[CX + CW - 0.04, M(YA + 0.6)], [CX + CW - 0.04, 6.75]], K.WARM, t); },
    racks: function (W, EQ, K) { var s = ''; RA.forEach(function (x) { s += rackTop(W, K, x, YA, true) + rackTop(W, K, x, YB, false); }); return s; },
    hotaisle: function (W, EQ, K) { return W.B(0, YA + D, END, YB - YA - D, '#F8DCD6') + door(W, K, -0.04) + door(W, K, END + 0.04); },
    cooler: function (W, EQ, K) { return coolerTop(W, K, YA, true) + coolerTop(W, K, YB, false); },
    cold: function (W, EQ, K, t) {
      var s = '';
      [false, true].forEach(function (m) { var Y = m ? M : function (y) { return y; };
        s += W.ribbon([[3.06, Y(YA)], [3.06, Y(WY)], [0.29, Y(WY)], [0.29, Y(YA - 0.02)]], K.COLD, t, { w: 0.36, r: 0.4 });
        s += W.ribbon([[3.24, Y(YA)], [3.24, Y(WY)], [6.59, Y(WY)], [6.59, Y(YA - 0.02)]], K.COLD, t, { w: 0.36, r: 0.4 });
        RA.forEach(function (x) { if (x > 0.1 && x < 6.2) s += W.ribbon([[x + 0.29, Y(WY + 0.12)], [x + 0.29, Y(YA - 0.02)]], K.COLD, t, { w: 0.2, gap: 0.5 }); });
      });
      return s; },
    through: function (W, EQ, K, t) { var s = '';
      [false, true].forEach(function (m) { var Y = m ? M : function (y) { return y; };
        RA.forEach(function (x) { var c = x + 0.29;
          s += W.ribbon([[c, Y(YA + 0.05)], [c, Y(YA + D * 0.5)]], K.COLD, t, { w: 0.16, noArrow: true, bo: 0.8, gap: 0.4 });
          s += W.ribbon([[c, Y(YA + D * 0.5)], [c, Y(YA + D + 0.24)]], K.HOT, t, { w: 0.16, bo: 0.8, gap: 0.4 }); }); });
      return s; },
    hot: function (W, EQ, K, t) { var s = '';
      [[3.2, 2.82], [3.6, 3.98]].forEach(function (p) {
        s += W.ribbon([[0.3, p[0]], [3.06, p[0]], [3.06, p[1]]], K.HOT, t, { w: 0.3, r: 0.3 });
        s += W.ribbon([[6.58, p[0]], [3.24, p[0]], [3.24, p[1]]], K.HOT, t, { w: 0.3, r: 0.3 }); });
      return s; }
  },
  overlay: function (i, t, c) {                          
    var s = '', fs = c.fs, tag = 'View from above', tw = tag.length * fs * 0.56 + fs * 1.6, x1 = c.VW - 22, y0 = c.TOP - fs * 1.0;
    s += '<rect x="' + c.f2(x1 - tw) + '" y="' + c.f2(y0) + '" width="' + c.f2(tw) + '" height="' + c.f2(fs * 1.7) + '" rx="' + c.f2(fs * 0.85) + '" fill="#FFFFFF" stroke="#1E2A47" stroke-width="1.5"/>';
    s += c.txt(x1 - tw / 2, y0 + fs * 1.18, tag, 'middle', 600, '#1E2A47');
    if (i !== 0) return s;
    var op = c.reduced ? 1 : Math.max(0, Math.min(1, (t - 2.6) / 0.6)); if (op <= 0) return s;
    var sc = c.narrow ? 52 : 40, bw = 6.2 * sc, x0 = c.narrow ? (c.VW - bw) / 2 : c.VW - 24 - bw, yb = c.narrow ? c.BOT - fs * 2.2 : c.TOP + fs * 2.4 + 4.6 * sc;
    var W = c.W, K = c.K, F = 0, g = '';
    g += W.B(-0.3, -0.12, 6.2, 0.12, K.CUT);
    [[0.9, true], [3.3, false]].forEach(function (r) { var u = r[0]; g += W.B(u, F, 1.2, 2.2, K.DCB); var fu = r[1] ? u : u + 1.1, bu = r[1] ? u + 1.1 : u; g += W.B(fu, F, 0.1, 2.2, '#9DB0D3') + W.B(bu, F, 0.1, 2.2, '#E4A08F'); });
    g += W.B(2.1, 2.2, 1.2, 0.07, '#8D94A3') + W.fig(0.3, F, 0) + W.fig(5.3, F, 0);
    
    g += '<ellipse cx="2.7" cy="-4.15" rx="0.42" ry="0.22" fill="#FFFFFF" stroke="#1E2A47" stroke-width="0.06"/>' + W.C(2.7, 4.15, 0.12, '#1E2A47');
    g += W.line([[2.7, 3.85], [2.7, 2.75]], '#1E2A47', 0.06) + W.P([[2.7, 2.5], [2.52, 2.8], [2.88, 2.8]], '#1E2A47');
    s += '<g opacity="' + c.f2(op) + '"><rect x="' + c.f2(x0 - 10) + '" y="' + c.f2(yb - 4.7 * sc) + '" width="' + c.f2(bw + 20) + '" height="' + c.f2(4.7 * sc + fs * 2.1) + '" fill="#FFFFFF" stroke="#C3C7CD" stroke-width="1.5" rx="6"/>';
    s += '<g transform="translate(' + c.f2(x0 + 0.3 * sc) + ' ' + c.f2(yb) + ') scale(' + sc + ')">' + g + '</g>';
    s += c.txt(x0 + bw / 2, yb + fs * 1.4, 'We look down from here', 'middle', 500, '#1E2A47') + '</g>';
    return s;
  },
  steps: [
    { t: 0, cam: [-1.4, 12.0], camN: [-0.6, 9.4, -3.8, 6.8], lit: [], key: [], caption: "Now we're looking down from above, like a map of the room." },
    { t: 6, cam: [1.0, 5.6, 0.8, 6.8], lit: ['cooler'], key: [], caption: 'This narrow cabinet between the racks is a cooler. Its fans blow out cold air.' },
    { t: 12, cam: [-1.4, 8.6], lit: ['cold'], key: ['cold'], caption: 'The cold air comes out of its front and fills the walkway in front of the racks, at 18 to 27 °C.' },
    { t: 18, cam: [-0.6, 7.6], camN: [-0.6, 9.4], lit: ['racks', 'through'], key: ['cold', 'hot'], caption: 'Fans in each computer pull the cold air in at the front. The computers heat it up, and it comes out the back, hot.' },
    { t: 24, cam: [-1.4, 8.6], camN: [-0.6, 9.4], lit: ['hotaisle', 'hot'], key: ['hot'], caption: "The hot air is trapped in the closed-in space behind the racks, so it can't mix with the cold air. (hot aisle)" },
    { t: 30, cam: [1.0, 5.6, -0.2, 5.4], lit: ['cooler', 'hot', 'back'], key: ['hot', 'chilled', 'warm'], caption: 'The cooler pulls the hot air in at its back. Inside, a coil of cold water takes the heat out. The water comes in at about 13 °C and leaves at about 18 °C.' },
    { t: 36, cam: [-1.4, 8.6], lit: ['all'], key: ['cold', 'hot', 'chilled', 'warm'], caption: 'Round and round: cold air in the front, hot air out the back, back to the cooler, cold again.' }
  ],
  labels: [
    { name: 'Rack of computers', nname: 'Rack', at: [6.88, 2.2], side: 'r', len: 1.0, steps: [0] },
    { name: 'Closed-in aisle', nname: 'Closed-in', at: [6.96, 3.4], side: 'r', len: 1.0, steps: [0] },
    { name: 'Walkway', at: [1.6, 0.4], side: 'on', anchor: 'middle', steps: [0] },
    { name: 'Cooler', at: [3.15, 5.2], side: 't', len: 1.0, steps: [1] },
    { name: 'Cold side: front grilles', nname: 'Front', at: [6.88, 1.67], side: 'r', len: 0.8, steps: [3] },
    { name: 'Warm side: backs', nname: 'Back', at: [6.88, 2.73], side: 'r', len: 0.8, steps: [3] },
    { name: 'Hot aisle', at: [6.96, 3.25], side: 'r', len: 1.0, steps: [4], tcol: '#D64534' },
    { name: 'Doors at each end', nname: 'Door', at: [6.96, 3.75], side: 'r', len: 1.0, steps: [4] },
    { name: 'Cold water in', nname: 'Cold water in', at: [3.04, 0.3], side: 'l', len: 1.0, steps: [5] },
    { name: 'Warm water out', at: [3.26, 0.3], side: 'r', len: 1.0, steps: [5] }
  ]
};

  })();
  BD.anim.register('airflow', make(SCENE));
})();
