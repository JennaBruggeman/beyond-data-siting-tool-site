 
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




function door(W, K, u) { return W.B(u - 0.06, 0, 0.12, 2.1, '#6B5E4E'); }
var VIS = { 0: 39.0, 3: 38.0, 4: 31.1, 5: 28.4, 6: 20.92 };      
return {
  dur: 48, hmin: -0.9, hmax: 4.4, area: 420,
  aria: 'One building cut through from one street to the other. On the left the public walks in through the public door straight into their own room. A red wall with no door separates it from the data centre. On the right, the data centre\'s way in from the other street: short posts keep cars from driving up to the building, a sliding gate opens only for expected people, a guard checks ID through a window and a badge opens the door, and a glass booth lets one person through at a time. Inside, clients\' computers are locked away in shared cabinets, locked cabinets, wire cages or a private room.',
  key: ['fire'],
  context: function (W, EQ, K, t, i) {
    var s = W.B(-12, -0.9, 60, 0.9, K.EARTH);
    s += W.B(-12, -0.4, 11.7, 0.25, K.ROAD) + W.B(-0.3, -0.4, 0.3, 0.4, K.GREY2) + W.B(-0.3, -0.2, 0.3, 0.2, K.WALK);
    s += W.B(36.8, -0.4, 11.2, 0.25, K.ROAD) + W.B(36.5, -0.4, 0.3, 0.4, K.GREY2) + W.B(29.2, -0.2, 7.3, 0.2, '#D8D2C2');
    s += W.B(0, 0, 7, 3.6, '#FDE5D0') + W.B(7.3, 0, 21.7, 3.6, '#F4F6FA');
    s += W.B(-0.3, 3.6, 29.6, 0.3, K.CUT) + W.B(-0.3, -0.3, 29.6, 0.3, K.CUT) + W.B(-0.3, 2.1, 0.3, 1.5, K.CUT) + W.B(29.0, 2.1, 0.3, 1.5, K.CUT);
    s += W.B(25.5, 2.1, 0.2, 1.5, K.CUT) + door(W, K, 25.6) + door(W, K, 29.15);
    if (VIS[i] != null) s += W.fig(VIS[i], 0, 0);
    return s;
  },
  parts: {
    public: function (W, EQ, K) { return door(W, K, -0.15) + W.B(1.2, 0, 1.8, 0.75, K.WOOD) + W.B(4.2, 0, 1.8, 0.75, K.WOOD) + W.fig(2.1, 0, 0) + W.fig(5.6, 0, 0); },
    wall: function (W, EQ, K) { return W.B(7.0, 0, 0.3, 3.6, K.FIRE); },
    bollards: function (W, EQ, K) { var s = ''; [35.6, 36.2].forEach(function (b) { s += W.B(b, 0, 0.2, 0.9, K.GREY) + W.B(b, 0.6, 0.2, 0.08, '#F5E7A0'); }); return s; },
    gate: function (W, EQ, K, t, on, i) {
      var off = i === 4 ? -2.0 : 0, s = W.B(30.0, 0, 0.08, 2.0, K.GREY2) + W.B(30.0, 1.95, 5.2, 0.05, K.GREY2) + W.B(30.2 - off, 0, 2.9, 1.9, K.GREY2, ' fill-opacity="0.85"');
      for (var k = 0; k < 6; k++) s += W.B(30.4 - off + k * 0.45, 0.1, 0.04, 1.7, K.GREY);
      return s; },
    guard: function (W, EQ, K, t, on, i) { return W.B(26.4, 0.9, 1.4, 1.1, '#CFE8F7') + W.B(26.4, 0, 1.4, 0.9, '#8D94A3') + W.fig(27.1, 0, 0) + W.B(29.03, 1.0, 0.1, 0.2, i === 5 ? '#9BE0A0' : K.GREY); },
    tube: function (W, EQ, K, t, on, i) {
      return W.B(20.05, 0, 0.15, 3.6, K.CUT) + W.B(21.65, 0, 0.15, 3.6, K.CUT) + W.B(20.2, 0, 1.45, 2.6, '#DCEBF5', ' rx="0.5" fill-opacity="0.75"') + W.B(20.2, 2.6, 1.45, 0.1, K.GREY2) + W.B(21.3, 1.3, 0.12, 0.2, i === 6 ? '#9BE0A0' : K.GREY); },
    enclosures: function (W, EQ, K) {
      var s = W.B(7.3, 0, 4.0, 3.6, '#E9ECF2') + W.B(11.3, 0, 0.25, 3.6, K.WALL) + door(W, K, 11.4); for (var q = 7.7; q < 10.9; q += 0.62) s += EQ.rack(q, 0);
      for (var r = 12.0; r < 14.4; r += 0.62) s += EQ.rack(r, 0);
      for (var c = 11.8; c <= 14.55; c += 0.3) s += W.B(c, 0, 0.03, 2.6, K.GREY2); s += W.B(11.8, 2.57, 2.78, 0.03, K.GREY2);
      for (var v = 14.9; v < 17.2; v += 0.62) s += W.B(v, 0, 0.6, 2.2, '#3E4656') + W.B(v + 0.45, 1.0, 0.06, 0.2, '#F5E7A0');
      for (var u = 17.5; u < 19.8; u += 0.62) s += EQ.rack(u, 0);
      return s; }
  },
  steps: [
    { t: 0, cam: [-6, 43], lit: [], key: [], caption: 'One building from one street to the other: the public at one end, the data centre at the other.' },
    { t: 6, cam: [-6, 9], lit: ['public'], key: [], caption: 'The public walks in here, straight into their own space.' },
    { t: 12, cam: [-1, 14, -0.9, 4.6], lit: ['wall'], key: ['fire'], caption: 'A solid wall with no door keeps the public side and the data centre apart.' },
    { t: 18, cam: [31, 42], lit: ['bollards'], key: [], caption: 'On the data centre side, short posts keep cars from driving up to the building.' },
    { t: 24, cam: [27, 39], lit: ['gate'], key: [], caption: 'A sliding gate opens only for people who are expected.' },
    { t: 30, cam: [23, 34], lit: ['guard'], key: [], caption: 'A guard checks your ID through a window, and your badge opens the door.' },
    { t: 36, cam: [16, 26], lit: ['tube'], key: [], caption: 'A glass booth lets only one person through at a time, after checking a badge and a fingerprint or face.' },
    { t: 42, cam: [6, 21], lit: ['enclosures'], key: [], caption: "Inside, each client's computers are locked away: in shared cabinets, locked cabinets, wire cages, or a private room." }
  ],
  labels: [
    { name: 'Public side', at: [3.5, 3.9], side: 't', len: 1.0, steps: [0] },
    { name: 'Data centre', at: [16.0, 3.9], side: 't', len: 1.0, steps: [0] },
    { name: 'Street', at: [-4.0, -0.65], side: 'on', steps: [0] },
    { name: 'Other street', at: [40.0, -0.65], side: 'on', steps: [0] },
    { name: 'Public door', at: [-0.15, 3.9], side: 't', len: 1.0, steps: [1] },
    { name: 'Fire wall: 2 hours', nname: 'Fire wall', at: [7.15, 3.9], side: 't', len: 1.0, steps: [2], col: '#C0262D', tcol: '#C0262D' },
    { name: 'Short posts', at: [35.95, 0.9], side: 't', len: 1.6, steps: [3] },
    { name: 'Sliding gate', at: [31.6, 2.0], side: 't', len: 1.6, steps: [4] },
    { name: 'Guard window', at: [27.1, 2.0], side: 't', len: 1.4, steps: [5] },
    { name: 'Badge reader', at: [29.13, 1.1], side: 'r', len: 1.4, steps: [5] },
    { name: 'Glass booth', at: [20.92, 2.7], side: 't', len: 1.2, steps: [6] },
    { name: 'Private room', at: [9.3, 3.9], side: 't', len: 1.0, steps: [7] },
    { name: 'Wire cage', at: [13.2, 2.6], side: 't', len: 1.0, steps: [7] },
    { name: 'Locked cabinets', nname: 'Locked', at: [16.0, 2.2], side: 't', len: 1.0, steps: [7] },
    { name: 'Shared cabinets', nname: 'Shared', at: [18.6, 2.2], side: 't', len: 2.6, steps: [7] }
  ]
};

  })();
  BD.anim.register('security', make(SCENE));
})();
