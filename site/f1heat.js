 
 
(function () {
  var INK = '#1E2A47', GREY = '#6B7180', GREY2 = '#9AA0A8', POWER = '#2E3F6E', HEAT = '#7A4FE0', REJ = '#C0262D', REJF = '#E7A6A9', FONT = 'IBM Plex Sans, sans-serif';
  function f(v) { return (+v).toFixed(1); }
  function R(x, y, w, h, fill, ex) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(Math.max(0, w)) + '" height="' + f(Math.max(0, h)) + '" fill="' + fill + '"' + (ex || '') + '/>'; }
  function T(x, y, s, sz, col, wt, anchor) { return '<text x="' + f(x) + '" y="' + f(y) + '" font-family="' + FONT + '" font-size="' + f(sz) + '" font-weight="' + (wt || 400) + '" fill="' + (col || INK) + '" text-anchor="' + (anchor || 'start') + '">' + s.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>'; }
  function wrap(s, max) { var w = s.split(' '), L = [''], i = 0; w.forEach(function (x) { if ((L[i] + ' ' + x).trim().length > max) { i++; L[i] = ''; } L[i] = (L[i] + ' ' + x).trim(); }); return L; }
  function block(x, y, lines, sz, gap) { 
    var s = '', yy = y; lines.forEach(function (l, k) { s += T(x, yy, l[0], l[3] || sz, l[1], l[2]); yy += (l[3] || sz) * (k === 0 ? 1.3 : 1.25); }); return [s, yy - y];
  }
  function hatch(id, col) { return '<pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F3EEFD"/><rect width="2.4" height="8" fill="' + col + '" fill-opacity="0.55"/></pattern>'; }
  function labs(D) {
    return {
      pin: [['Power in', INK, 600], [D.powerIn + ' MWh a year', GREY]],
      srv: [['Servers ' + D.servers, INK, 600], ['every watt they use becomes heat', GREY]],
      loss: [['Cooling and power losses', INK, 600], [D.losses + ' MWh a year', GREY]],
      pub: [['To the public floors', HEAT, 600], [D.pub + ' MWh a year, all of their heat need', GREY], ['through a heat pump, which adds ' + D.hpElec + '\u00a0MWh of electricity', GREY]],
      nb: [['Could go to neighbours', HEAT, 600], ['up to about ' + D.nb + ' MWh a year', GREY]].concat(D.wet ? [] : [['if the cooling runs through water; less with outside air', GREY]], [[D.nbWhere, GREY, 400]]),
      rej: [['Thrown away at the plant', REJ, 600], ['the losses, plus any server heat not sent on', GREY]]
    };
  }
  function lines(b, maxc) { var out = []; b.forEach(function (l) { wrap(l[0], maxc).forEach(function (t, j) { out.push([t, l[1], j ? 400 : l[2]]); }); }); return out; }
  function band(xa, ya0, ya1, xb, yb0, yb1, fill, ex) {   
    var xm = (xa + xb) / 2;
    return '<path d="M' + f(xa) + ' ' + f(ya0) + ' C' + f(xm) + ' ' + f(ya0) + ' ' + f(xm) + ' ' + f(yb0) + ' ' + f(xb) + ' ' + f(yb0) + ' L' + f(xb) + ' ' + f(yb1) +
      ' C' + f(xm) + ' ' + f(yb1) + ' ' + f(xm) + ' ' + f(ya1) + ' ' + f(xa) + ' ' + f(ya1) + ' Z" fill="' + fill + '"' + (ex || '') + '/>';
  }
   
  var NAVY = '#1E2A47', SLOT = '#34425F', LED = '#6BD48A', VIO = '#7A4FE0', HFILL = '#F1ECFD', HLINE = '#B9A3F2', LOSS = '#C5CAD3', SUB = '#4A5672';
  function hatch2(id) { return '<pattern id="' + id + '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="' + HFILL + '"/><line x1="0" y1="0" x2="0" y2="10" stroke="' + HLINE + '" stroke-width="4"/></pattern>'; }
  function rack(x, y, h, sc) { var rw = 27 * sc, g = 4 * sc, sh = 12.3 * sc, sp = 2 * sc, o = '';
    for (var i = 0; i < 4; i++) { var rx = x + i * (rw + g); o += R(rx, y, rw, h, NAVY);
      for (var yy = y + 5 * sc; yy + sh <= y + h - 3 * sc; yy += sh + sp) o += R(rx + 3 * sc, yy, rw - 6 * sc, sh, SLOT) + '<circle cx="' + f(rx + 20 * sc) + '" cy="' + f(yy + sh / 2) + '" r="' + f(1.6 * sc) + '" fill="' + LED + '"/>'; }
    return o; }
  function rackW(sc) { return 4 * 27 * sc + 3 * 4 * sc; }
  function endBlock(xr, y, ls, sz, up) {   
    var lh = function (k) { return k === 0 ? sz * 1.3 : sz * 0.82 * 1.35; }, n = ls.length, hgt = 0, k; for (k = 1; k < n; k++) hgt += lh(k);
    var yy = up ? y - hgt : y, o = '';
    for (k = 0; k < n; k++) { if (k) yy += lh(k); o += T(xr, yy, ls[k][0], k === 0 ? sz : sz * 0.82, k === 0 ? NAVY : SUB, k === 0 ? 500 : 400, 'end'); }
    return [o, hgt + sz]; }
  function wrapR(b, maxc) { var out = []; b.forEach(function (l, i) { wrap(l, maxc).forEach(function (t) { out.push([t]); }); }); return out; }
  function optionA(W, narrow, D) {
    var sz = narrow ? 14 : 16, s = '<defs>' + hatch2('hA') + '</defs>', x0 = narrow ? 8 : 20, xE = W - (narrow ? 8 : 20), sc = narrow ? 0.62 : 1, rw = rackW(sc);
    var H = narrow ? 160 : 230, k = H / D.u.powerIn, hs = D.u.servers * k, hl = H - hs, hp = Math.max(6, D.u.pub * k), he = Math.max(3, D.u.hpElec * k), pad = narrow ? 10 : 16;
    var txt = {
      pub: ['To the public floors', D.pub + ' MWh a year, all of their heat need', 'through a heat pump, which adds ' + D.hpElec + '\u00a0MWh\u00a0of\u00a0electricity'],
      nb: ['Could go to neighbours or a district network', 'if the building is designed to send it', 'up to about ' + D.nb + ' MWh a year'].concat(D.wet ? [] : ['if the cooling runs through water; less with outside air'], D.nbWhere ? [D.nbWhere] : []),
      rej: ['Thrown away at the plant', 'cooling and power losses, ' + D.losses + ' MWh a year', 'plus any server heat not sent on'] };
    var xA = x0 + (xE - x0) * (narrow ? 0.14 : 0.13), xR = x0 + (xE - x0) * (narrow ? 0.30 : 0.24), xP = xR + rw + (narrow ? 16 : 34), xQ = xP + (narrow ? 44 : 84);
    var hpw = narrow ? 72 : 76, xH = xQ + (narrow ? 10 : 22);
    
    var maxR = Math.max(24, Math.floor((xE - (xH + hpw + 16)) / (sz * 0.82 * 0.5))), pubL = narrow ? [] : wrapR(txt.pub, maxR), pubH = narrow ? 0 : (pubL.length - 1) * sz * 1.12 + sz;
    var yPub = (narrow ? 44 : Math.max(96, 30 + pubH + 14)), top = yPub + hp + (narrow ? 46 : 64);
    
    s += T(x0, top - pad - (narrow ? 12 : 30), 'Electricity in', sz, NAVY, 500) + (narrow ? '' : T(x0, top - pad - 30 + sz * 1.15, D.powerIn + ' MWh a year', sz * 0.82, SUB));
    s += T(xR + rw / 2, top - pad - (narrow ? 12 : 30), narrow ? 'Servers' : 'Servers ' + D.servers, sz, NAVY, 500, 'middle') + (narrow ? '' : T(xR + rw / 2, top - pad - 30 + sz * 1.15, 'every watt they use becomes heat', sz * 0.82, SUB, 400, 'middle'));
    
    var gapN = narrow ? 18 : 0, nbL = narrow ? [] : wrapR(txt.nb, Math.max(30, Math.floor((xE - xP) / (sz * 0.82 * 0.5)))), nbH = narrow ? 0 : (nbL.length - 1) * sz * 1.12 + sz;
    var yL = top + hs + Math.max(pad + 18, (narrow ? gapN : nbH + 30));
    s += R(x0, top, xA - x0, H, NAVY) + R(xA - 0.5, top, xR - xA + 1, hs, NAVY);
    s += band(xA - 0.5, top + hs, top + H, xR + rw, yL, yL + hl, NAVY) + R(xR + rw - 0.5, yL, xE - xR - rw + 0.5, hl, LOSS);
    s += rack(xR, top - pad, hs + 2 * pad, sc);
    
    s += R(xR + rw, top, xP - xR - rw + 0.5, hs, VIO);
    s += band(xP, top, top + hp, xQ, yPub, yPub + hp, VIO) + R(xQ - 0.5, yPub, xE - xQ + 0.5, hp, VIO);
    s += R(xP, top + hp + 1.5, xE - xP, hs - hp - 1.5, 'url(#hA)', ' stroke="' + VIO + '" stroke-width="1.4" stroke-dasharray="6 4"');
    
    var ex = xH + hpw / 2;
    s += R(ex - he / 2, yPub - 36, he, 28, NAVY) + (narrow ? T(ex - he / 2 - 5, yPub - 24, '+ heat pump electricity', 12, SUB, 400, 'end') : T(ex - he / 2 - 6, yPub - 24, '+ heat pump electricity', 12.5, SUB, 400, 'end'));
    s += R(xH, yPub - 8, hpw, hp + 16, '#FFFFFF', ' stroke="' + VIO + '" stroke-width="1.4" rx="2"') + T(ex, yPub + hp / 2 + 4, 'heat pump', 12, VIO, 500, 'middle');
    var yb = yL + hl, out = '';
    if (!narrow) {
      out += endBlock(xE, yPub - 12, pubL, sz, true)[0];
      out += endBlock(xE, top + hs + sz * 1.35, nbL, sz, false)[0];
      var rejL = wrapR(txt.rej, Math.max(30, Math.floor((xE - xR) / (sz * 0.82 * 0.5)))), r3 = endBlock(xE, yL + hl + sz * 1.35, rejL, sz, false); out += r3[0]; yb = yL + hl + sz * 0.35 + r3[1];
    } else {   
      var y2 = yb + 26, sw = function (kind, y) { return kind === 'v' ? R(8, y - 11, 16, 11, VIO) : kind === 'h' ? R(8, y - 11, 16, 11, 'url(#hA)', ' stroke="' + VIO + '" stroke-width="1.2" stroke-dasharray="3 2"') : kind === 'n' ? R(8, y - 11, 16, 11, NAVY) : kind === 'r' ? R(8, y - 12, 16, 13, NAVY) + R(10, y - 10, 12, 4, SLOT) : R(8, y - 11, 16, 11, LOSS); };
      [['n', ['Electricity in', D.powerIn + ' MWh a year']], ['r', ['Servers ' + D.servers, 'every watt they use becomes heat']], ['v', txt.pub], ['h', txt.nb], ['l', txt.rej]].forEach(function (p) {
        out += sw(p[0], y2); var ls = []; p[1].forEach(function (l, i) { wrap(l, 40).forEach(function (t, j) { ls.push([t, i ? SUB : NAVY, i ? 400 : 500, i ? 12.5 : 14]); }); }); var r = block(32, y2, ls, 14); out += r[0]; y2 += r[1] + 12; });
      yb = y2;
    }
    return [s + out, yb];
  }
  function optionB(W, narrow, D) {
    var sz = narrow ? 13 : 14, L = labs(D), s = '<defs>' + hatch('hB', HEAT) + '</defs>', x0 = narrow ? 8 : 20, bw = W - 2 * x0, bh = narrow ? 42 : 56;
    var y1 = narrow ? 34 : 38, y2 = y1 + bh + (narrow ? 58 : 70);
    var wl = bw * D.u.losses / D.u.powerIn, ws = bw - wl;
    s += T(x0, y1 - 12, 'Power in: ' + D.powerIn + ' MWh a year', sz, INK, 600);
    s += R(x0, y1, ws - 2, bh, POWER) + R(x0 + ws, y1, wl, bh, REJF);
    s += T(x0 + 10, y1 + bh / 2 + 5, 'Servers ' + D.servers, sz, '#FFFFFF', 600) + T(x0 + ws + 10, y1 + bh / 2 + 5, narrow ? 'Losses' : 'Cooling and power losses', sz, INK, 600);
    s += T(x0, y2 - 12, 'All of it becomes heat. Where the heat goes:', sz, INK, 600);
    var tot = D.u.pub + D.u.nb + D.u.rej, k = bw / tot, wp = Math.max(9, D.u.pub * k), wr = D.u.rej * k, wn = bw - wp - wr;
    var xp = x0, xn = x0 + wp + 2, xr = x0 + wp + wn;
    s += R(xp, y2, wp, bh, HEAT) + R(xn, y2, wn - 4, bh, 'url(#hB)', ' stroke="' + HEAT + '" stroke-width="1.5" stroke-dasharray="5 3"') + R(xr, y2, wr, bh, REJF) + R(x0 + bw - 6, y2, 6, bh, REJ);
    var out = '', y = y2 + bh + 14;
    if (!narrow) {                                
      [[xr, L.rej], [xn + 2, L.nb], [xp, L.pub]].forEach(function (p) {
        var maxc = Math.floor((x0 + bw - p[0] - 8) / (sz * 0.55)), ls = lines(p[1], Math.max(30, maxc)), yy = y + sz, r = block(p[0] + 8, yy, ls, sz);
        out += R(p[0] + 1, y2 + bh, 1.4, yy - y2 - bh - sz * 0.35, GREY2) + R(p[0] + 1, yy - sz * 0.35 - 0.7, 6, 1.4, GREY2) + r[0]; y = yy + r[1] + 4; });
    } else {
      [L.pub, L.nb, L.rej].forEach(function (b) { var r = block(8, y + sz, lines(b, 46), sz); out += r[0]; y += r[1] + 10 + sz * 0.3; });
    }
    return [s + out, y + 6];
  }
  window.heatDiagram = function (el, opt, D) {
    var W = Math.max(320, el.clientWidth || 960), narrow = W < 600;
    var r = (opt === 'B' ? optionB : optionA)(W, narrow, D);
    var cap = '<div style="font:600 ' + (narrow ? 18 : 22) + 'px/1.3 IBM Plex Sans,sans-serif;color:' + INK + ';margin:0 0 ' + (narrow ? 10 : 14) + 'px">Every watt the servers use ends up as heat. Here is where it goes.</div>';
    var note = '<div style="font:400 13px/1.45 IBM Plex Sans,sans-serif;color:' + GREY + ';margin-top:6px">Bands to scale in MWh a year at the upper end. The neighbour band is a possibility, so it is hatched with a dashed edge. Rounded; parts may not add exactly.</div>';
    el.innerHTML = cap + '<svg viewBox="0 0 ' + W + ' ' + Math.ceil(r[1] + 8) + '" width="100%" style="display:block;width:100%;height:auto' + (narrow ? '' : ';max-height:calc(100vh - 372px)') + '" role="img" aria-label="Where the heat goes: electricity in, the servers and the losses; heat to the public floors through a heat pump; heat that could go to neighbours or a district network; heat thrown away at the plant.">' + r[0] + '</svg>' + note;
  };
})();
