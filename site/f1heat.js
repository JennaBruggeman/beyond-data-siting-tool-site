 
 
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
      nb: [['Could go to neighbours', HEAT, 600], ['up to about ' + D.nb + ' MWh a year, at\u00a0about\u00a018\u00a0°C', GREY], ['if the cooling runs through water; less with outside air', GREY], [D.nbWhere, GREY, 400]],
      rej: [['Thrown away at the plant', REJ, 600], ['the losses, plus any server heat not sent on', GREY]]
    };
  }
  function lines(b, maxc) { var out = []; b.forEach(function (l) { wrap(l[0], maxc).forEach(function (t, j) { out.push([t, l[1], j ? 400 : l[2]]); }); }); return out; }
  function band(xa, ya0, ya1, xb, yb0, yb1, fill, ex) {   
    var xm = (xa + xb) / 2;
    return '<path d="M' + f(xa) + ' ' + f(ya0) + ' C' + f(xm) + ' ' + f(ya0) + ' ' + f(xm) + ' ' + f(yb0) + ' ' + f(xb) + ' ' + f(yb0) + ' L' + f(xb) + ' ' + f(yb1) +
      ' C' + f(xm) + ' ' + f(yb1) + ' ' + f(xm) + ' ' + f(ya1) + ' ' + f(xa) + ' ' + f(ya1) + ' Z" fill="' + fill + '"' + (ex || '') + '/>';
  }
  function optionA(W, narrow, D) {
    var sz = narrow ? 13 : 14, L = labs(D), s = '<defs>' + hatch('hA', HEAT) + '</defs>';
    var x0 = narrow ? 8 : 20, top = narrow ? 92 : 100, H = narrow ? 190 : 270, k = H / D.u.powerIn;
    var hs = D.u.servers * k, hl = H - hs, hp = Math.max(7, D.u.pub * k), he = Math.max(3, D.u.hpElec * k), g1 = narrow ? 22 : 30;
    var colEnd = narrow ? W - 10 : Math.round(W * 0.50), nw = 14, xP = x0, xS = x0 + (colEnd - x0) * (narrow ? 0.36 : 0.34), xH = xS + (colEnd - xS) * 0.38, hpw = narrow ? 56 : 70;
    var yPub = top - (narrow ? 34 : 40), yNb = top + hp + (narrow ? 8 : 14), yLs = top + hs + g1, yRej = yLs + (narrow ? 10 : 16);
    s += block(x0, top - (narrow ? 70 : 74), [['Power in', INK, 600], [D.powerIn + ' MWh a year', GREY]], sz)[0];
    
    s += R(xP, top, nw, H, POWER);
    s += band(xP + nw, top, top + hs, xS, top, top + hs, POWER, ' fill-opacity="0.88"');
    s += band(xP + nw, top + hs, top + H, xS, yLs, yLs + hl, REJF);
    s += R(xS, top, nw, hs, INK);
    s += (narrow ? T(xP + nw + 8, top + 22, 'Servers', sz, '#FFFFFF', 600) + T(xP + nw + 8, top + 22 + sz * 1.3, D.servers, sz, '#FFFFFF')
                 : T(xP + nw + 12, top + 26, 'Servers ' + D.servers, sz, '#FFFFFF', 600) + T(xP + nw + 12, top + 26 + sz * 1.3, 'every watt they use', sz, '#FFFFFF') + T(xP + nw + 12, top + 26 + sz * 2.55, 'becomes heat', sz, '#FFFFFF'));
    
    s += band(xS + nw, top, top + hp, xH, yPub, yPub + hp, HEAT);
    s += R(xH + hpw, yPub, colEnd - xH - hpw, hp, HEAT);
    s += band(xS + nw, top + hp + 1.5, top + hs, colEnd, yNb, yNb + hs - hp - 1.5, 'url(#hA)', ' stroke="' + HEAT + '" stroke-width="1.5" stroke-dasharray="5 3"');
    
    s += R(xS, yLs, nw, hl, REJ, ' fill-opacity="0.55"');
    s += band(xS + nw, yLs, yLs + hl, colEnd, yRej, yRej + hl, REJF) + R(colEnd - 6, yRej, 6, hl, REJ);
    s += T(xS + nw + 12, yLs + 24 + (yRej - yLs) / 2, narrow ? 'Losses' : 'Cooling and power losses', sz, INK, 600) + (narrow ? '' : T(xS + nw + 12, yLs + 24 + (yRej - yLs) / 2 + sz * 1.3, D.losses + ' MWh a year', sz, INK));
    
    var ex = xH + hpw / 2;
    s += R(ex - he / 2, yPub - 34, he, 26, POWER) + (narrow ? T(ex + he / 2 + 6, yPub - 22, 'electricity in', 11, GREY, 500, 'start') : T(ex - 8, yPub - 22, 'electricity in', 12, GREY, 500, 'end'));
    s += R(xH, yPub - 9, hpw, hp + 18, '#FFFFFF', ' stroke="' + HEAT + '" stroke-width="1.5" rx="3"') + T(xH + hpw / 2, yPub + hp / 2 + 4, 'heat pump', narrow ? 10.5 : 11.5, HEAT, 600, 'middle');
    var yb = yRej + hl + 18, out = '';
    if (!narrow) {
      var lx = colEnd + 24, maxc = Math.floor((W - lx - 6) / (sz * 0.53)), y = yPub - 10;
      [[L.pub, yPub + hp / 2], [L.nb, yNb + (hs - hp) / 2], [L.rej, yRej + hl / 2]].forEach(function (p) {
        var ls = lines(p[0], maxc), bh = block(0, 0, ls, sz)[1], yy = Math.max(y, p[1] - bh / 2 + sz * 0.35), r = block(lx, yy, ls, sz);
        out += R(colEnd + 4, yy - sz * 0.35, 14, 1.4, GREY2) + r[0]; y = yy + r[1] + 14; yb = Math.max(yb, y); });
    } else {
      var y2 = yb + 6;
      [L.pub, L.nb, L.rej].forEach(function (b) { var r = block(8, y2, lines(b, 46), sz); out += r[0]; y2 += r[1] + 10; });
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
    var note = '<div style="font:400 13px/1.45 IBM Plex Sans,sans-serif;color:' + GREY + ';margin-top:6px">Bands to scale in MWh a year at the upper end. The neighbour band is a possibility, so it is drawn as an outline. Rounded; parts may not add exactly.</div>';
    el.innerHTML = cap + '<svg viewBox="0 0 ' + W + ' ' + Math.ceil(r[1] + 8) + '" width="100%" role="img" aria-label="Where the heat goes: power in, the servers and the losses; heat to the public floors through a heat pump; heat that could go to neighbours; heat thrown away at the plant.">' + r[0] + '</svg>' + note;
  };
})();
