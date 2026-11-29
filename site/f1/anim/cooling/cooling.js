 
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



var ROW = []; for (var x = 1.0, n = 0; x < 15.2; n++) { if (n % 4 === 3) { ROW.push(['c', x]); x += 0.32; } else { ROW.push(['r', x]); x += 0.62; } }
var COOL = ROW.filter(function (r) { return r[0] === 'c'; }).map(function (r) { return r[1]; });
var U0 = 5.5, CHW = 5.0, RH = 5.35;                          
var UP = U0 + 3.9, DN = U0 + 1.1;                            
return {
  dur: 48, hmin: -1.2, hmax: 11.0, area: 500,
  aria: 'A cut through a data hall with a chiller on the roof. Warm water from the coolers in the hall is pumped up to the chiller in red pipes. The chiller\'s fans blow outside air across it and carry the heat away into the air. On cold days the outside air does all the work; on warmer days a compressor in the chiller switches on. Cold water flows back down to the coolers in blue pipes.',
  key: ['warm', 'chilled', 'cold', 'hot'],
  context: function (W, EQ, K) {
    var s = W.B(-6, -6, 32, 6, K.EARTH) + W.B(-6, -0.2, 32, 0.2, '#D8D2C2');
    s += W.B(0, 0, 16.2, 5, '#F4F6FA') + W.B(-0.3, -0.4, 16.8, 0.4, K.CUT) + W.B(-0.3, 5, 16.8, 0.35, K.CUT) + W.B(-0.3, 0, 0.3, 5, K.CUT) + W.B(16.2, 0, 0.3, 5, K.CUT);
    ROW.forEach(function (r) { if (r[0] === 'r') s += EQ.rack(r[1], 0); });
    return s + W.fig(15.4, 0, 0);
  },
  parts: {
    coolers: function (W, EQ, K) { var s = ''; COOL.forEach(function (u) { s += EQ.cooler(u, 0); }); return s; },
    warm: function (W, EQ, K, t) {
      var s = W.pipe([[COOL[0] + 0.22, 4.2], [UP, 4.2]], K.WARM, t) + W.pipe([[UP, 4.2], [UP, RH + 0.3]], K.WARM, t);
      COOL.forEach(function (u) { s += W.pipe([[u + 0.22, 2.2], [u + 0.22, 4.2]], K.WARM, t); });
      return s; },
    cold: function (W, EQ, K, t) {
      var s = W.pipe([[DN, RH + 0.3], [DN, 3.6]], K.CHILLED, t) + W.pipe([[COOL[0] + 0.08, 3.6], [COOL[COOL.length - 1] + 0.08, 3.6]], K.CHILLED, t);
      COOL.forEach(function (u) { s += W.pipe([[u + 0.08, 3.6], [u + 0.08, 2.2]], K.CHILLED, t); });
      return s; },
    chiller: function (W, EQ, K, t, on, i) {
      var s = W.B(U0, RH, CHW, 2.3, '#C9CED6') + W.B(U0, RH + 2.3, CHW, 0.12, K.GREY2);
      for (var k = 0; k < 3; k++) s += W.B(U0 + 0.4 + k * 1.55, RH + 2.42, 1.2, 0.35, K.GREY);              
      s += W.B(U0 + 0.1, RH + 0.25, 0.25, 1.9, '#8DA9C4') + W.B(U0 + CHW - 0.35, RH + 0.25, 0.25, 1.9, '#8DA9C4');   
      for (var y = RH + 0.35; y < RH + 2.1; y += 0.2) s += W.B(U0 + 0.1, y, 0.25, 0.05, '#6F8BA8') + W.B(U0 + CHW - 0.35, y, 0.25, 0.05, '#6F8BA8');
      var run = (i === 5);
      return s + W.B(U0 + 1.6, RH + 0.1, 1.8, 0.9, run ? K.ORANGE : K.GREY3) + W.B(U0 + 1.9, RH + 0.3, 1.2, 0.5, run ? K.PMID : '#D5D8DD');
    },
    fanair: function (W, EQ, K, t) { var s = '';
      for (var k = 0; k < 3; k++) { var x = U0 + 1.0 + k * 1.55; s += W.ribbon([[x, RH + 2.8], [x, 10.4]], K.HOT, t, { w: 0.42 }); }
      return s; },
    outside: function (W, EQ, K, t) { var s = '';
      [6.6, 7.3].forEach(function (y) {
        s += W.ribbon([[U0 - 2.6, y], [U0 + 0.05, y]], K.COLD, t, { w: 0.36 }) + W.ribbon([[U0 + CHW + 2.6, y], [U0 + CHW - 0.05, y]], K.COLD, t, { w: 0.36 }); });
      return s; }
  },
  steps: [
    { t: 0, cam: [-3, 19], lit: [], key: [], caption: 'The data hall below, the roof above, the outside air all around.' },
    { t: 6, cam: [-0.6, 16.8, -1.0, 5.8], lit: ['coolers'], key: [], caption: 'The coolers in the hall have taken the heat out of the air. Now that heat is in water.' },
    { t: 12, cam: [-0.6, 16.8, -0.6, 8.2], lit: ['warm'], key: ['warm'], caption: 'The warm water is pumped up to the roof, at about 18 °C.' },
    { t: 18, cam: [1.4, 14.6, 4.4, 11.0], lit: ['chiller', 'fanair'], key: ['hot'], caption: 'On the roof sits a big machine called a chiller. Its fans blow outside air across the warm water and carry the heat away.' },
    { t: 24, cam: [1.4, 14.6, 4.4, 11.0], lit: ['outside', 'fanair', 'chiller'], key: ['cold', 'hot'], caption: 'Most of the year, Vancouver and Edmonton are cool enough that the outside air does all the work: about 7,100 hours a year in Vancouver, 7,600 in Edmonton.' },
    { t: 30, cam: [1.4, 14.6, 4.4, 11.0], lit: ['chiller', 'fanair'], key: ['hot'], caption: "On warmer days the chiller switches on a compressor, like a fridge's, to make the water cold enough: about 1,650 hours a year in Vancouver, 1,150 in Edmonton." },
    { t: 36, cam: [-0.6, 16.8, -0.6, 8.2], lit: ['cold'], key: ['chilled'], caption: 'The cold water flows back down to the coolers, ready to pick up more heat.' },
    { t: 42, cam: [-3, 19], lit: ['all'], key: ['warm', 'chilled', 'cold', 'hot'], caption: 'Here the heat is just thrown away into the air. The next piece shows how it can be used instead.' }
  ],
  labels: [
    { name: 'Chiller on the roof', nname: 'Chiller', at: [U0 + CHW, RH + 1.2], side: 'r', len: 1.2, steps: [0] },
    { name: 'Data hall', at: [16.5, 2.5], side: 'r', len: 1.0, steps: [0] },
    { name: 'Coolers between the racks', nname: 'Coolers', at: [8.0, -0.75], side: 'on', anchor: 'middle', steps: [1] },
    { name: 'Warm water up, about 18 °C', nname: 'Warm water up', at: [UP, 4.8], side: 'r', len: 1.6, steps: [2], tcol: '#D64534' },
    { name: 'Chiller', at: [U0, RH + 1.6], side: 'l', len: 1.2, steps: [3] },
    { name: 'Fans', at: [U0 + 0.4, RH + 2.6], side: 'l', len: 1.6, steps: [3] },
    { name: 'Heat carried away', nname: 'Heat out', at: [U0 + 4.36, 9.6], side: 'r', len: 1.0, steps: [3, 7] },
    { name: 'Cold outside air', nname: 'Outside air', at: [U0 + CHW + 2.6, 7.3], side: 'r', len: 0.8, steps: [4] },
    { name: 'Compressor: off', nname: 'Compressor off', at: [U0 + 1.6, RH + 0.4], side: 'l', len: 2.6, steps: [4] },
    { name: 'Compressor: running', nname: 'Compressor on', at: [U0 + 1.6, RH + 0.4], side: 'l', len: 2.6, steps: [5] },
    { name: 'Cold water down', at: [DN, 4.8], side: 'l', len: 1.6, steps: [6], tcol: '#2F7FD1' }
  ]
};

  })();
  BD.anim.register('cooling', make(SCENE));
})();
