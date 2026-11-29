 
(function () {
  'use strict';
  var BD = window.BD = window.BD || {};
  var C = {"theme": "warm", "deep": 43.5, "h1": 6.1, "h2": 10.1, "roof": 16.1, "dcu": 17.0, "wide": 34, "door": 4.5, "face": "#D9B48F", "faceTop": "#B48C68", "roofChillers": [], "rooms": [[0, 3, "lob", "", "sup"], [3, 5, "aid", "", "light"], [5, 7, "off", "", "light"], [7, 16.5, "hall", "", "water", 0, "glasswall"], [16.5, 19, "bplant", "", "pmid"], [19, 21.5, "rest", "", "sup"], [21.5, 23.5, "treat", "", "light"], [23.5, 26.5, "chg", "", "sup"], [26.5, 28, "cp", "", "light"], [28, 29.3, "chem", "", "grey"], [29.3, 31.8, "hrr", "", "hrr"], [31.8, 38, "dcg", "", "dc"], [38, 43.5, "load", "", "dcl"]], "tanks": [[7.8, 12.8, 1.4]], "equip": [["desk", 0.4, 1.5], ["desk", 3.3, 1.4], ["desk", 5.3, 1.4], ["loungers", 13.1, 2.6], ["pumpfilter", 16.6], ["tank", 18.0], ["sofa", 19.3, 1.9], ["bench", 21.8, 1.4], ["showers", 23.6, 1.4], ["sauna", 25.1, 1.3], ["wc", 26.5, 1.5], ["drums", 28.05, 1.2], ["hx", 29.55], ["pallets", 32.5, 5.0], ["pallets", 39.0, 3.4]], "people": [[1.4], [2.4], [6.2], [13.95, 0.45, "lie"], [15.8], [20.0, 0, "sit"], [21.0, 0, "sit"], [22.6], [24.4]], "swimmers": [[8.8, 0], [10.3, 0], [11.8, 0]], "warm": [[8.6, -0.3], [10.2, -0.3], [11.8, -0.3]], "fire": {"slab": [[17, 29.3]], "walls": [29.3]}, "pipes": [[[32.5, 11.5], [31.65, 11.5], [31.65, 2.75], [30.15, 2.75], [30.15, 2.42]], [[29.55, 0.45], [29.4, 0.45], [29.4, -0.9], [18.45, -0.9], [18.45, 0.05]], [[16.92, 0.14], [16.92, -0.6], [12.8, -0.6]]], "labels": [{"id": "lob", "name": "Lobby and attendant position", "at": [1.5, 0], "side": "b"}, {"id": "aid", "name": "First aid", "at": [4, 3.4], "side": "k"}, {"id": "off", "name": "Therapy office", "at": [6, 3.4], "side": "k"}, {"id": "hall", "name": "Warm pool hall: pool, deck and loungers", "at": [10.3, 0], "side": "b", "from": "tank"}, {"id": "bplant", "name": "Bath plant: filters, pumps, heaters", "at": [17.75, 0], "side": "b"}, {"id": "rest", "name": "Dry rest lounge", "at": [20.25, 0], "side": "b"}, {"id": "treat", "name": "Treatment and salt rooms", "at": [22.5, 3.4], "side": "k"}, {"id": "chg", "name": "Change rooms, sauna and showers", "at": [25, 0], "side": "b"}, {"id": "cp", "name": "Changing Places room", "at": [27.25, 3.4], "side": "k"}, {"id": "chem", "name": "Chemical stores", "at": [28.65, 3.4], "side": "k"}, {"id": "hrr", "name": "Heat-recovery room", "at": [30.55, 4.3], "side": "k"}, {"id": "dcg", "name": "Data-centre storage and support", "at": [35, 0], "side": "b"}, {"id": "load", "name": "Loading", "at": [43.5, 1.9], "side": "r", "from": 42.6}, {"id": "dcs", "name": "Data-centre support", "at": [43.5, 8.1], "side": "r"}, {"id": "dh", "name": "Data hall", "at": [43.5, 13.1], "side": "r"}, {"id": "heat", "name": "Heat link: server heat to the bath plant, then the warm pool", "at": [24.0, -0.9], "side": "b", "heat": true, "from": "pipe"}], "steps": [{"t": 0, "caption": "A warm bath: a pool of warm water, a sauna and rooms to rest in. The data centre over the back keeps the water warm with its spare heat. A bath like this uses about 142 to 331 MWh of heat a year."}], "aria": "A flat, themed street elevation between a row of gabled houses and a park with trees and a bench, with trees and people: a timber-clad warm bath with four tall glass bays, the water and bathers seen through them and steam rising, and the data centre behind it, drawn smaller and lighter with its lower part hidden behind the roof line.", "cardLabels": {"building": "Warm bath", "dc": "Data centre (computers)"}};
  var DUR = 30, NS = 'http://www.w3.org/2000/svg';
  var HEAT = '#7A4FE0', DCB = '#3D5185', SHELL = '#B9C5DA', HALL = '#8C9DBD', ORANGE = '#F28C38', PMID = '#F5A462', SUP = '#FDE5D0',
      POOL = '#69A7DC', INK = '#1E2A47', ROAD = '#5E6066', WALK = '#C9CCD1', SKY = '#EEF0F4', GREY = '#6B7180', GREY2 = '#9AA0A8',
      CREAM = '#F4F1E8', CUT = '#2F3640', GROUND = '#E9E5DA', GLASSC = '#D9E7F2', LEAF = '#B7C79A', LEAF2 = '#8FA872', WOOD = '#C9A27E',
      FIRE = '#C0262D', FONT = 'IBM Plex Sans, sans-serif';
  var FILLS = { sup: SUP, pmid: PMID, light: '#FBEFE3', water: '#EAF2F8', glass: '#E6F0E4', dc: SHELL, dcl: '#D5D8DD', hrr: '#E4DCF8', grey: '#E3E5E8', gym: '#F9CDA4' };
  var DEEP = C.deep, ST1 = C.h1, ST2 = C.h2, ROOF = C.roof, DCU = C.dcu, WIDE = C.wide;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function f2(v) { return (+v).toFixed(2); }
  function R(x, y, w, h, f, extra) { return '<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(Math.max(0, w)) + '" height="' + f2(Math.max(0, h)) + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  
  function fig(x, y, w, pose) {
    if (pose === 'swim') return '<g>' + R(x - 0.25, y - 0.18, 0.5, 0.18, '#FFFFFF') + '<circle cx="' + f2(x) + '" cy="' + f2(y - 0.32) + '" r="0.15" fill="#FFFFFF"/></g>';
    if (pose === 'lie') return '<g stroke="#8A94AA" stroke-width="0.04">' + R(x - 0.8, y - 0.3, 1.45, 0.3, '#FFFFFF') + '<circle cx="' + f2(x + 0.8) + '" cy="' + f2(y - 0.2) + '" r="0.14" fill="#FFFFFF"/></g>';
    if (pose === 'sit') return '<g stroke="#8A94AA" stroke-width="0.04">' + R(x - 0.2, y - 0.45, 0.5, 0.14, '#FFFFFF') + R(x + 0.16, y - 0.45, 0.14, 0.45, '#E3E7EC') +
      R(x - 0.22, y - 1.05, 0.44, 0.62, '#FFFFFF') + '<circle cx="' + f2(x) + '" cy="' + f2(y - 1.2) + '" r="0.13" fill="#FFFFFF"/></g>';
    var s = '', lg = 0.12 * Math.sin(w || 0);
    s += R(x - 0.2 + lg, y - 0.86, 0.14, 0.86, '#FFFFFF') + R(x + 0.06 - lg, y - 0.86, 0.14, 0.86, '#E3E7EC');
    s += R(x - 0.22, y - 1.46, 0.44, 0.62, '#FFFFFF') + R(x + 0.1, y - 1.46, 0.12, 0.62, '#E3E7EC');
    s += R(x - 0.34 - lg * 0.6, y - 1.44, 0.11, 0.6, '#F2F4F7') + R(x + 0.23 + lg * 0.6, y - 1.44, 0.11, 0.6, '#DDE2E8');
    s += '<circle cx="' + f2(x) + '" cy="' + f2(y - 1.62) + '" r="0.13" fill="#FFFFFF"/>';
    return '<g stroke="#8A94AA" stroke-width="0.04">' + s + '</g>';
  }
  function tree(x, y, r) { return R(x - 0.2, y - r * 1.9, 0.4, r * 1.9, '#8C7358') + '<circle cx="' + f2(x) + '" cy="' + f2(y - r * 2.4) + '" r="' + f2(r) + '" fill="' + LEAF + '"/>'; }

  function make() {
    var STEPS = C.steps;
    var el, svg, elevG, worldG, secG, peopleG, swimG, warmG, labG, raf = 0, t0 = 0, playing = false, tNow = 0, reduced = false,
        stepNow = -1, onStepCb = null, narrow = false, VW = 1200, VH = 675, labs = [], fs = 15, pipes = [], S = 18, X0 = 70, Y0 = 400;

    
    var BX0 = 50, BX1 = BX0 + WIDE, DOORX = BX0 + C.door;
    function front() {                            
      var s = '', T = C.theme, h1 = ST1, gx0 = BX0 + 1.2, gw = WIDE - 2.4, i, n, k, x, LIT = '#FFE7A8', LITF = '#FFF3D9';
      function skipDoor(x0, w) { return x0 < DOORX + 1.7 && x0 + w > DOORX - 1.7; }
      function steam(x0, y0, hh) { return '<path d="M' + f2(x0) + ' ' + f2(y0) + ' q0.5 -0.6 0 -1.2 q-0.5 -0.6 0 -1.2' + (hh > 2.4 ? ' q0.5 -0.6 0 -1.2' : '') + '" stroke="#FFFFFF" stroke-width="0.22" stroke-linecap="round" fill="none" opacity="0.95"/>'; }
      function washer(x0, y0, w) { return R(x0, y0, w, w, '#FFFFFF') + R(x0, y0, w, w * 0.16, GREY2) + '<circle cx="' + f2(x0 + w / 2) + '" cy="' + f2(y0 + w * 0.58) + '" r="' + f2(w * 0.32) + '" fill="' + POOL + '" stroke="' + GREY + '" stroke-width="' + f2(w * 0.06) + '"/>'; }
      if (T === 'pool') {                         
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.7, C.faceTop);
        s += R(gx0, -h1 + 0.9, gw, h1 - 1.0, GLASSC) + R(gx0, -1.9, gw, 1.0, POOL);
        for (i = 1; i < 6; i++) s += R(gx0, -1.9 + i * 0.16, gw, 0.05, i % 2 ? '#FFFFFF' : FIRE, ' fill-opacity="0.75"');
        [0.15, 0.32, 0.55, 0.78].forEach(function (q) { s += fig(gx0 + gw * q, -1.35, 0, 'swim'); });
        s += R(gx0 + gw * 0.88, -3.6, 0.9, 0.1, '#FFFFFF') + R(gx0 + gw * 0.88, -3.6, 0.1, 1.7, '#FFFFFF') + R(gx0 + gw * 0.88 + 0.8, -3.6, 0.1, 1.7, '#FFFFFF');
        n = Math.round(gw / 2.2); for (i = 0; i <= n; i++) s += R(gx0 + i * gw / n - 0.1, -h1 + 0.9, 0.2, h1 - 1.0, '#FFFFFF', ' fill-opacity="0.95"');
        s += R(DOORX - 3.2, -3.4, 6.4, 0.35, C.faceTop);
      } else if (T === 'cons') {                  
        var eave = h1 - 1.6; s += R(BX0, -eave, WIDE, eave, GLASSC);
        n = Math.round(WIDE / 3.2); var rw = WIDE / n;
        for (i = 0; i < n; i++) s += '<path d="M' + f2(BX0 + i * rw) + ' ' + f2(-eave) + ' L' + f2(BX0 + (i + 0.5) * rw) + ' ' + f2(-h1) + ' L' + f2(BX0 + (i + 1) * rw) + ' ' + f2(-eave) + ' Z" fill="' + GLASSC + '" stroke="#FFFFFF" stroke-width="0.14"/>';
        for (i = 0; i < 7; i++) s += tree(BX0 + 2.5 + i * (WIDE - 5) / 6, 0, 1.3 + (i % 3) * 0.4);
        for (i = 0; i <= n * 2; i++) s += R(BX0 + i * rw / 2 - 0.07, -eave, 0.14, eave, '#FFFFFF', ' fill-opacity="0.9"');
        s += R(BX0, -eave - 0.1, WIDE, 0.22, '#FFFFFF') + R(BX0, -0.5, WIDE, 0.5, C.faceTop);
      } else if (T === 'food') {                  
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.6, C.faceTop) + R(gx0, -4.6, gw, 4.6, GLASSC);
        for (i = 0; i < 4; i++) { x = gx0 + 1 + i * gw / 4; if (skipDoor(x, 4)) continue; s += R(x, -1.5, 3.2, 0.12, WOOD) + R(x + 0.3, -2.9, 2.6, 0.08, WOOD); for (k = 0; k < 5; k++) s += '<circle cx="' + f2(x + 0.5 + k * 0.55) + '" cy="-3.1" r="0.24" fill="' + (k % 2 ? ORANGE : LEAF2) + '"/>'; }
        s += R(BX0 - 2.5, -4.9, WIDE + 5, 0.5, C.faceTop);
        for (i = 0; i < 16; i++) s += '<path d="M' + f2(BX0 - 2.5 + i * (WIDE + 5) / 16) + ' -4.4 h' + f2((WIDE + 5) / 16) + ' l-' + f2((WIDE + 5) / 32) + ' 0.7 Z" fill="' + (i % 2 ? ORANGE : '#FFFFFF') + '"/>';
        s += R(BX0 - 2.3, -4.4, 0.18, 4.4, GREY) + R(BX0 + WIDE + 2.1, -4.4, 0.18, 4.4, GREY);
        [-2.0, 3.2, 8.8, WIDE - 8.5, WIDE - 3.2, WIDE + 0.6].forEach(function (u) { x = BX0 + u; if (skipDoor(x, 2.6)) return;
          s += R(x, -1.0, 2.4, 1.0, WOOD) + R(x + 0.1, -1.0, 0.1, 1.0, '#8C7358') + R(x + 2.2, -1.0, 0.1, 1.0, '#8C7358');
          for (k = 0; k < 4; k++) s += '<circle cx="' + f2(x + 0.35 + k * 0.56) + '" cy="-1.22" r="0.28" fill="' + [LEAF2, ORANGE, PMID, LEAF][k] + '"/>'; });
      } else if (T === 'laundry') {               
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.5, C.faceTop);
        for (i = 0; i < 5; i++) { x = gx0 + 0.5 + i * gw / 5; var ww = gw / 5 - 1.4; if (skipDoor(x, ww)) continue;
          s += R(x - 0.2, -4.9, ww + 0.4, 3.9, C.faceTop) + R(x, -4.7, ww, 3.5, LITF);
          var wsz = Math.min(1.2, (ww - 0.4) / 2 - 0.1); for (k = 0; k < 2; k++) { s += washer(x + 0.2 + k * (wsz + 0.15), -2.55, wsz) + washer(x + 0.2 + k * (wsz + 0.15), -2.55 - wsz - 0.1, wsz); }
          s += R(x - 0.3, -1.0, ww + 0.6, 0.12, '#FFFFFF') + R(x, -0.9, ww, 0.6, '#8C7358') + '<circle cx="' + f2(x + ww * 0.3) + '" cy="-1.15" r="0.35" fill="' + LEAF2 + '"/><circle cx="' + f2(x + ww * 0.7) + '" cy="-1.15" r="0.3" fill="' + LEAF + '"/>'; }
        s += '<path d="M' + f2(DOORX - 2.4) + ' -2.9 L' + f2(DOORX) + ' -4.0 L' + f2(DOORX + 2.4) + ' -2.9 Z" fill="' + C.faceTop + '"/>' + R(DOORX - 1.4, -2.9, 2.8, 0.3, LIT);
        s += R(DOORX + 2.6, -0.45, 1.8, 0.1, WOOD) + R(DOORX + 2.7, -0.45, 0.1, 0.45, WOOD) + R(DOORX + 4.3, -0.45, 0.1, 0.45, WOOD);
      } else if (T === 'hub') {                   
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.6, C.faceTop);
        s += R(gx0 - 0.4, -5.3, gw + 0.8, 4.9, '#FFE7A8', ' fill-opacity="0.35"');                     
        s += R(gx0, -5.0, gw, 4.6, LIT);
        for (k = gx0 + 0.6; k + 2.0 <= gx0 + gw - 0.4; k += 2.6) { if (skipDoor(k, 2.2)) continue;
          s += R(k, -1.1, 2.0, 0.18, '#FFFFFF') + R(k + 0.05, -0.92, 0.08, 0.52, GREY) + R(k + 1.87, -0.92, 0.08, 0.52, GREY) + R(k + 0.8, -1.28, 1.1, 0.16, ORANGE) + fig(k + 1.0, -1.5, 0, 'lie'); }
        [0.18, 0.47, 0.83].forEach(function (q) { var px = gx0 + gw * q; if (!skipDoor(px - 0.5, 1)) s += fig(px, -0.4, 0); });
        n = Math.round(gw / 2.6); for (i = 0; i <= n; i++) s += R(gx0 + i * gw / n - 0.09, -5.0, 0.18, 4.6, C.faceTop);
        s += R(gx0, -5.0, gw, 0.18, C.faceTop) + R(gx0, -0.58, gw, 0.18, C.faceTop);
        s += R(DOORX - 3.4, -3.4, 6.8, 0.45, C.faceTop) + R(DOORX - 3.2, -2.95, 6.4, 0.12, '#FFF3D9');   
        s += R(DOORX - 0.06, -4.6, 0.12, 1.2, C.faceTop) + '<circle cx="' + f2(DOORX) + '" cy="-4.75" r="1.3" fill="#FFE7A8" fill-opacity="0.3"/><circle cx="' + f2(DOORX) + '" cy="-4.75" r="0.5" fill="#FFF3D9"/>';   
      } else if (T === 'aqua') {                  
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.5, C.faceTop);
        var fx = gx0, fw = 12.4; s += R(fx, -4.9, fw, 4.6, GLASSC);
        for (i = 0; i < 3; i++) { x = fx + 0.5 + i * 4.0; if (skipDoor(x, 3.4)) continue; s += R(x, -2.6, 3.4, 2.3, POOL, ' rx="0.3"') + R(x, -2.6, 3.4, 0.25, '#FFFFFF', ' fill-opacity="0.7"');
          for (k = 0; k < 3; k++) s += '<path d="M' + f2(x + 0.6 + k * 0.95) + ' ' + f2(-1.3 - (k % 2) * 0.5) + ' l0.5 -0.22 l0 0.44 Z M' + f2(x + 0.6 + k * 0.95) + ' ' + f2(-1.3 - (k % 2) * 0.5) + ' l-0.2 -0.15 l0 0.3 Z" fill="' + ORANGE + '"/>'; }
        for (i = 0; i <= 4; i++) s += R(fx + i * fw / 4 - 0.08, -4.9, 0.16, 4.6, '#FFFFFF');
        var gx = fx + fw + 1.2, gwd = BX1 - 1 - gx; s += R(gx, -h1 + 0.3, gwd, h1 - 0.3, GLASSC);
        for (i = 0; i < Math.floor(gwd / 2.2); i++) s += R(gx + 0.4 + i * 2.2, -1.2, 1.7, 1.2, WOOD) + '<circle cx="' + f2(gx + 1.25 + i * 2.2) + '" cy="-1.6" r="0.6" fill="' + LEAF2 + '"/>';
        n = Math.round(gwd / 2); for (i = 0; i <= n; i++) s += R(gx + i * gwd / n - 0.07, -h1 + 0.3, 0.14, h1 - 0.3, '#FFFFFF', ' fill-opacity="0.9"');
      } else if (T === 'warm') {                  
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.5, C.faceTop);
        for (i = 0; i < Math.floor(WIDE / 1.2); i++) s += R(BX0 + i * 1.2, -h1 + 0.5, 0.06, h1 - 0.5, '#B48C68', ' fill-opacity="0.5"');
        for (i = 0; i < 4; i++) { var bx = gx0 + 0.8 + i * gw / 4, bw = gw / 4 - 1.6; if (skipDoor(bx, bw)) continue;
          s += R(bx, -5.0, bw, 4.4, GLASSC) + R(bx, -1.7, bw, 1.1, POOL) + fig(bx + bw * 0.35, -1.25, 0, 'swim') + fig(bx + bw * 0.7, -1.25, 0, 'swim');
          for (k = 0; k < 3; k++) s += steam(bx + bw * (0.2 + k * 0.3), -1.9, 3); }
      } else {                                    
        s += R(BX0, -h1, WIDE, h1, C.face) + R(BX0, -h1, WIDE, 0.5, C.faceTop);
        var pw = gw - 8.5; s += R(gx0, -5.0, pw, 4.4, GLASSC) + R(gx0, -1.7, pw, 1.1, POOL);
        [0.3, 0.6].forEach(function (q) { s += fig(gx0 + pw * q, -1.25, 0, 'swim'); });
        for (k = 0; k < 4; k++) s += steam(gx0 + 1.2 + k * (pw - 2) / 3.5, -1.9, 3);
        n = 6; for (i = 0; i <= n; i++) s += R(gx0 + i * pw / n - 0.08, -5.0, 0.16, 4.4, '#FFFFFF');
        var sx0 = BX1 - 1.2 - 7.4; s += R(sx0, -5.0, 7.4, 4.4, WOOD);
        for (i = 0; i < 12; i++) s += R(sx0 + i * 0.62, -5.0, 0.06, 4.4, '#8C7358', ' fill-opacity="0.6"');
        s += R(sx0 + 1.2, -3.6, 5.0, 1.8, '#E8C9A0') + R(sx0 + 1.4, -2.4, 4.6, 0.18, '#8C7358') + R(sx0 + 1.4, -3.2, 3.0, 0.18, '#8C7358') + R(sx0 + 4.8, -2.3, 1.0, 0.7, GREY) + R(sx0 + 4.95, -2.25, 0.7, 0.25, ORANGE);
      }
      s += R(DOORX - 1.4, -2.6, 2.8, 2.6, INK);                                              
      return s;
    }

    
    function win(x, y, w, h, f) { return R(x, y, w, h, C.theme === 'hub' ? '#4A5266' : (f || CREAM)); }
    function apt(x, w, h, f) {                    
      var s = R(x, -h, w, h, f || GREY), rows = Math.floor((h - 3) / 3.1), cols = Math.floor((w - 1.6) / 5.3);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) s += win(x + 1.6 + c * 5.3, -h + 2 + r * 3.1, 3.3, 2.0, (r * 5 + c) % 7 === 0 ? '#F3D9D4' : CREAM);
      return s + R(x, -2.6, w, 2.6, '#E9E5DA') + R(x + w / 2 - 1.1, -2.4, 2.2, 2.4, INK);
    }
    function walkup(x, w) {                       
      var s = R(x, -10.5, w, 10.5, '#B9A79A') + R(x - 0.4, -11.1, w + 0.8, 0.6, CUT), n = Math.floor(w / 4.6);
      for (var r = 0; r < 3; r++) for (var c = 0; c < n; c++) { var wx = x + 0.9 + c * 4.6, wy = -9.6 + r * 3.3; s += win(wx, wy, 2.6, 1.8) + R(wx - 0.4, wy + 1.8, 3.4, 0.25, GREY) + R(wx - 0.4, wy + 1.1, 0.1, 0.7, GREY) + R(wx + 2.9, wy + 1.1, 0.1, 0.7, GREY); }
      return s + R(x + w / 2 - 1.1, -2.4, 2.2, 2.4, INK);
    }
    function rowhouses(x, n, f) {                 
      var s = '', cols = ['#D9C7B0', '#C7D3D9', '#E2CFC2', '#CBD6C2'];
      for (var i = 0; i < n; i++) { var hx = x + i * 6.2; s += R(hx, -7, 6.2, 7, cols[i % 4]) + '<path d="M' + f2(hx - 0.2) + ' -7 L' + f2(hx + 3.1) + ' -10 L' + f2(hx + 6.4) + ' -7 Z" fill="' + GREY + '"/>';
        s += win(hx + 0.9, -5.6, 1.6, 1.6) + win(hx + 3.7, -5.6, 1.6, 1.6) + win(hx + 0.9, -2.6, 1.6, 1.4) + R(hx + 3.8, -2.4, 1.3, 2.4, INK) + R(hx + 3.5, -0.3, 1.9, 0.3, GREY2); }
      return s;
    }
    function shop(x, w, awn) {                    
      var s = R(x, -9, w, 9, GREY2) + R(x, -9.6, w, 0.8, INK) + R(x + 2.5, -5.8, w * 0.4, 5.8, '#F3D9D4') + R(x + w * 0.58, -2.6, 2.2, 2.6, INK);
      for (var k = 0; k < Math.floor(w / 2.8); k++) s += R(x + 1.4 + k * 2.8, -8.6, 1.4, 0.9, k % 2 ? (awn || INK) : '#FFFFFF');
      return s;
    }
    function cafe(x, w) { var s = R(x, -6.5, w, 6.5, '#E7DCCB') + R(x + 1, -4.6, w - 4, 3.2, GLASSC) + R(x + w - 2.6, -2.6, 1.8, 2.6, INK);
      for (var k = 0; k < 5; k++) s += R(x + 0.6 + k * (w - 1.2) / 5, -5.4, (w - 1.2) / 5, 0.8, k % 2 ? LEAF2 : '#FFFFFF');
      return s + R(x - 3.2, -0.8, 1.4, 0.08, WOOD) + R(x - 2.55, -0.8, 0.1, 0.8, WOOD) + R(x - 5.4, -0.8, 1.4, 0.08, WOOD) + R(x - 4.75, -0.8, 0.1, 0.8, WOOD);
    }
    function office(x, w, h) { var s = R(x, -h, w, h, '#C9D3DE'); for (var r = 0; r < Math.floor(h / 3.6); r++) s += R(x + 0.8, -h + 1 + r * 3.6, w - 1.6, 2.2, '#A9BCD0');
      for (var c = 0; c <= Math.floor(w / 3); c++) s += R(x + 0.8 + c * (w - 1.6) / Math.floor(w / 3) - 0.08, -h + 0.8, 0.16, h - 3.5, '#FFFFFF', ' fill-opacity="0.8"');
      return s + R(x + w / 2 - 1.6, -2.8, 3.2, 2.8, INK);
    }
    function shed(x, w) {                         
      var s = R(x, -6, w, 6, '#B8BCC2'), n = Math.floor(w / 5);
      for (var i = 0; i < n; i++) s += '<path d="M' + f2(x + i * 5) + ' -6 L' + f2(x + i * 5) + ' -8.4 L' + f2(x + i * 5 + 5) + ' -6 Z" fill="' + GREY + '"/>' + R(x + i * 5 + 0.2, -8.1, 0.5, 1.9, GLASSC);
      return s + R(x + 2, -4.2, 6, 4.2, '#D5D8DD') + R(x + 2, -4.2, 6, 0.3, GREY) + R(x + w - 4, -2.4, 1.8, 2.4, INK);
    }
    function school(x, w) { var s = R(x, -8, w, 8, '#D8B49A') + R(x, -8.5, w, 0.5, CUT);
      for (var c = 0; c < Math.floor((w - 2) / 4); c++) s += win(x + 1.2 + c * 4, -6.8, 3.2, 2.2) + win(x + 1.2 + c * 4, -3.4, 3.2, 2.0);
      s += R(x + w / 2 - 1.5, -2.8, 3, 2.8, INK);
      for (var f = x - 9; f < x - 0.5; f += 0.5) s += R(f, -1.6, 0.05, 1.6, GREY2); s += R(x - 9, -1.6, 8.5, 0.06, GREY2);
      return s;
    }
    function tower(x, w, h) { var s = R(x, -h, w, h, '#C4C9D2'); for (var r = 0; r < Math.floor((h - 3) / 3); r++) { s += R(x + 0.8, -h + 1.5 + r * 3, w - 1.6, 1.6, GLASSC); s += R(x + 0.4, -h + 3.1 + r * 3, w - 0.8, 0.2, '#FFFFFF'); }
      return s + R(x, -3, w, 3, '#E9E5DA') + R(x + w / 2 - 1.2, -2.6, 2.4, 2.6, INK);
    }
    function park(x, w) { var s = R(x, -0.25, w, 0.25, LEAF2); for (var t = 0; t < Math.floor(w / 6); t++) s += tree(x + 3 + t * 6, 0, 2.0 + (t % 3) * 0.6);
      return s + R(x + w / 2 - 1, -0.45, 2, 0.08, WOOD) + R(x + w / 2 - 0.9, -0.45, 0.08, 0.45, WOOD) + R(x + w / 2 + 0.85, -0.45, 0.08, 0.45, WOOD);
    }
    function busstop(x) { return R(x, -2.6, 3.4, 0.15, GREY) + R(x, -2.6, 0.1, 2.6, GREY) + R(x + 0.1, -2.45, 3.2, 2.0, GLASSC, ' fill-opacity="0.7"') + R(x + 3.8, -3.4, 0.1, 3.4, GREY) + R(x + 3.55, -3.4, 0.6, 0.6, POOL); }
    function stall(x) { return R(x, -0.9, 2.4, 0.9, WOOD) + R(x - 0.2, -2.6, 2.8, 0.25, ORANGE) + R(x, -2.35, 0.08, 1.45, GREY) + R(x + 2.32, -2.35, 0.08, 1.45, GREY) +
      '<circle cx="' + f2(x + 0.6) + '" cy="-1.05" r="0.3" fill="' + LEAF2 + '"/><circle cx="' + f2(x + 1.3) + '" cy="-1.05" r="0.3" fill="' + ORANGE + '"/><circle cx="' + f2(x + 1.95) + '" cy="-1.05" r="0.3" fill="' + PMID + '"/>'; }
    function genyard(x) {                         
      var s = R(x, -0.2, 4.2, 0.2, GREY) + R(x + 0.1, -2.6, 4.0, 2.4, '#8D94A3') + R(x - 0.1, -2.85, 4.4, 0.3, CUT) + R(x + 3.3, -3.6, 0.25, 0.8, GREY);
      for (var lv = 0; lv < 6; lv++) s += R(x + 0.4, -2.3 + lv * 0.32, 1.6, 0.12, '#C3C7CD');
      s += R(x + 2.4, -2.2, 1.3, 1.9, ORANGE) + '<circle cx="' + f2(x + 3.05) + '" cy="-1.2" r="0.16" fill="#9BE0A0"/>';
      for (var f = x - 0.6; f <= x + 4.8; f += 0.4) s += R(f, -2.0, 0.05, 2.0, GREY2);
      return s + R(x - 0.6, -2.0, 5.45, 0.06, GREY2);
    }
    function hood(T) {
      var L = BX0 - 3, Rr = BX1 + 3, s = '';
      if (T === 'pool') s += school(L - 26, 26) + rowhouses(Rr + 2, 5) + tree(Rr + 0.8, 0, 2.2);
      else if (T === 'hub') s += apt(L - 29, 26, 22) + genyard(BX0 - 4.8) + rowhouses(Rr - 2.2, 3) + tree(Rr + 21, 0, 2.4) + shop(Rr + 24, 12, ORANGE);
      else if (T === 'laundry') s += walkup(L - 27, 28) + shop(Rr + 2, 22, LEAF2) + busstop(Rr + 26);
      else if (T === 'food') s += rowhouses(L - 26, 4) + busstop(Rr + 1) + tower(Rr + 7, 16, 30);
      else if (T === 'warm') s += rowhouses(L - 31, 5) + park(Rr + 1, 34);
      else if (T === 'cascade') s += office(L - 28, 27, 18) + cafe(Rr + 5.5, 18) + tree(Rr + 30, 0, 2.4);
      else if (T === 'aqua') s += shed(L - 31, 30) + school(Rr + 10, 24);
      else if (T === 'cons') s += park(L - 34, 33) + tower(Rr + 2, 15, 34) + tree(Rr + 21, 0, 2.6);
      else s += apt(L - 34, 28, 22) + shop(Rr + 9, 24);
      return s;
    }
    function street() {
      var s = '';
      s += R(-60, -140, 300, 140, C.theme === 'hub' ? '#5B6684' : SKY);
      s += hood(C.theme);
      
      var DS = 0.84, dw = WIDE * DS, dx = BX0 + (WIDE - dw) / 2, dtop = ST1 + 0.9 + (ROOF - ST1) * DS;
      s += R(dx, -dtop, dw, dtop - 4.0, '#D3DBE7');
      for (var j = 0; j < 6; j++) s += R(dx + dw * 0.55, -dtop + 1.4 + j * 0.9, dw * 0.38, 0.26, HALL, ' fill-opacity="0.55"');
      s += R(dx + 2.5, -dtop + 1.4, dw * 0.4, 0.75, HALL, ' fill-opacity="0.4"') + R(dx + 2.5, -dtop + 4.6, dw * 0.4, 0.75, HALL, ' fill-opacity="0.4"');
      (C.roofChillers || []).forEach(function (x) { s += R(BX0 + x, -(ST1 + 1.8), 3.6, 1.8, GREY2) + R(BX0 + x, -(ST1 + 1.8), 3.6, 0.3, '#C3C7CD'); });
      s += front();
      s += R(-60, 0, 300, 3.2, WALK) + R(-60, 3.2, 300, 60, ROAD);
      for (var d = 0; d < 40; d++) s += R(-58 + d * 6.2, 10.6, 3.2, 0.35, '#FFFFFF');
      return s;
    }

    
    var DS = 0.84, DW = WIDE * DS, DX = BX0 + (WIDE - DW) / 2, DTOP = ST1 + 0.9 + (ROOF - ST1) * DS;
    function T(x, y, s, fsz, col, anchor, wt) {
      return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-family="' + FONT + '" font-size="' + f2(fsz) + '" font-weight="' + (wt || 500) + '" fill="' + (col || INK) + '" text-anchor="' + (anchor || 'start') +
        '" stroke="' + (col === '#FFFFFF' ? '#2A3550' : '#FFFFFF') + '" stroke-width="' + f2(fsz * 0.22) + '" stroke-linejoin="round" paint-order="stroke">' + esc(s) + '</text>';
    }
    function L(x0, y0, y1, fsz) { return R(x0 - fsz * 0.05, Math.min(y0, y1), fsz * 0.1, Math.abs(y1 - y0), INK); }
    function build() {
      var cw = Math.max(1, el.clientWidth || 1200), narrow = cw < 600;
      var pad = narrow ? 1.2 : 2.5, x0 = BX0 - pad, x1 = BX1 + pad, w = x1 - x0;
      if (C.theme === 'hub') { x0 = BX0 - (narrow ? 6.2 : 6.8); w = x1 - x0; }
      var hm = DTOP + (narrow ? 1.6 : 1.2) + 3.2 + 3.0, cap = narrow ? 500 : 490; if (hm * cw / w > cap) { var w2 = hm * cw / cap; x0 -= (w2 - w) / 2; w = w2; }
      var pxm = cw / w, fsz = Math.max(narrow ? 13 : 15, narrow ? 14 : 17) / pxm, top = -(DTOP + (narrow ? 1.6 : 1.2)), bot = 3.0, h = bot - top;
      var s = street();
      
      [DOORX - 4.2, DOORX + 3.4, BX0 + WIDE * 0.72].forEach(function (x, i) { s += fig(x, 1.2 + (i % 2) * 0.4, 0); });
      
      var lab = '';
      var dark = C.theme === 'hub', LC = dark ? '#FFFFFF' : INK;
      var bx = BX1 - 1.2, by = -ST1 - 0.15, ty = -ST1 - fsz * 1.5;
      lab += R(bx - fsz * 0.05, ty + fsz * 0.25, fsz * 0.1, by - ty - fsz * 0.25, INK) + T(bx + fsz * 0.1, ty, C.cardLabels.building, fsz, INK, 'end', 600);
      lab += T(DX + 2.5, -DTOP + 3.4, C.cardLabels.dc, fsz, INK, 'start', 600);
      if (C.cardLabels.gen) { var gx = BX0 - 2.7, gy = Math.min(-ST1 - fsz * 0.5, -3.0 - fsz * 1.6), gw = C.cardLabels.gen.split(' '), g1 = narrow ? gw.slice(0, -1).join(' ') : C.cardLabels.gen, g2 = narrow ? gw[gw.length - 1] : '', gt = Math.max(x0 + fsz * 0.3, gx - 2.3);
        if (narrow) { lab += T(gt, gy - fsz * 1.15, g1, fsz, LC, 'start', 500) + T(gt, gy, g2, fsz, LC, 'start', 500); } else lab += T(gt, gy, g1, fsz, LC, 'start', 500);
        lab += R(gx - fsz * 0.05, gy + fsz * 0.25, fsz * 0.1, -3.0 - gy - fsz * 0.25, LC); }
      lab += T(x0 + w / 2, 3.2 + fsz * 1.25, C.cardLabels.street || 'The street', fsz, '#FFFFFF', 'middle', 500);
      bot = 3.2 + fsz * 2.0; h = bot - top;
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', f2(x0) + ' ' + f2(top) + ' ' + f2(w) + ' ' + f2(h)); svg.setAttribute('width', '100%'); svg.style.display = 'block';
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', C.aria);
      var uid = 'st2e' + Math.floor(Math.random() * 1e6);
      svg.innerHTML = '<defs><clipPath id="' + uid + '"><rect x="' + f2(x0) + '" y="' + f2(top) + '" width="' + f2(w) + '" height="' + f2(h) + '"/></clipPath></defs><g clip-path="url(#' + uid + ')">' + s + lab + '</g>';
      el.appendChild(svg);
    }
    return {
      mount: function (host, ctx) { el = host; onStepCb = (ctx && ctx.onStep) || null; build(); if (onStepCb) try { onStepCb(0, STEPS[0]); } catch (x) {} },
      steps: function () { return STEPS.map(function (s) { return { t: 0, caption: s.caption }; }); },
      play: function () {}, replay: function () {}, stop: function () {}, seek: function () {},
      destroy: function () { if (svg) svg.remove(); svg = null; }
    };
  }
  BD.anim = BD.anim || { _reg: {}, register: function (n, f) { this._reg[n] = f; } };
  BD.anim.register('street_warm_bath', make());
})();
