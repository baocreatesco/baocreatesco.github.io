// Тик, герой канала 9:41: mascot() из px.html (review/channel-941/style-px/src-941-px.zip) как есть,
// с k = 4, как tik.png макета (при k > 1 цифры «9:41» на экране Тика вдвое крупнее и помещаются целиком):
// холст 88×120, CSS только масштабирует (image-rendering: pixelated).
(function () {
  var P = { am: '#ff9230', amD: '#b85a10', amL: '#ffc27a', cr: '#ffe9c2', pink: '#ff5d8f', red: '#e63946', dk: '#05050d', wh: '#ffffff', scr: '#141428' };
  var DG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '4': '101101111001001', '9': '111101111001111', ':': '01010' };
  function draw(L) {
    var R = function (x, y, w, h, c) { L.fillStyle = c; L.fillRect(Math.round(x), Math.round(y), w, h); };
    function digits(s, x, y, k, c) {
      for (var n = 0; n < s.length; n++) {
        var ch = s[n], b = DG[ch], w = ch == ':' ? 1 : 3;
        for (var i = 0; i < b.length; i++) if (b[i] == '1') R(x + (i % w) * k, y + Math.floor(i / w) * k, k, k, c);
        x += (w + 1) * k;
      }
    }
    function mascot(x, y, k, o) {
      k = k || 1; o = o || {};
      var r = function (a, b, w, h, c) { R(x + a * k, y + b * k, w * k, h * k, c); }, lx = o.lx || 0, ly = o.ly || 0;
      r(4, 29, 14, 1, 'rgba(0,0,0,.45)'); r(5, 23, 3, 4, P.dk); r(14, 23, 3, 4, P.dk); r(3, 27, 6, 2, P.wh); r(13, 27, 6, 2, P.wh); r(3, 28, 6, 1, P.red); r(13, 28, 6, 1, P.red);
      if (o.armsUp) { r(0, 5, 2, 7, P.am); r(20, 5, 2, 7, P.am); r(0, 3, 3, 2, P.cr); r(19, 3, 3, 2, P.cr); } else { r(1, 11, 2, 7, P.am); r(19, 11, 2, 7, P.am); r(0, 17, 3, 2, P.cr); r(19, 17, 3, 2, P.cr); }
      r(3, 0, 16, 24, P.dk); r(4, 1, 14, 22, P.am); r(4, 1, 14, 1, P.amL); r(5, 3, 12, 17, P.scr); r(9, 21, 4, 1, P.amD);
      digits('9:41', x + (k > 1 ? 6 * k : 5), y + 4 * k, Math.max(1, Math.floor(k / 2)), P.am);
      if (o.eyes == 'squint') { r(6, 12, 4, 2, P.wh); r(12, 12, 4, 2, P.wh); r(8, 12, 2, 2, P.dk); r(14, 12, 2, 2, P.dk); r(6, 10, 4, 1, P.wh); r(12, 9, 4, 1, P.wh); }
      else { r(6, 10, 4, 5, P.wh); r(12, 10, 4, 5, P.wh); r(7 + lx, 12 + ly, 2, 2, P.dk); r(13 + lx, 12 + ly, 2, 2, P.dk); }
      r(5, 16, 1, 1, P.pink); r(16, 16, 1, 1, P.pink);
      if (o.mouth == 'o') r(10, 17, 2, 2, P.wh);
      else if (o.eyes == 'squint') r(9, 17, 4, 1, P.wh);
      else { r(8, 16, 1, 1, P.wh); r(13, 16, 1, 1, P.wh); r(9, 17, 4, 1, P.wh); }
    }
    // As on the hero frame of the board (941-px-e-geroy-tik): eyes up and to the right.
    mascot(0, 0, 4, { lx: 1, ly: -1 });
  }
  var canvas = document.getElementById('tik');
  var ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (ctx) draw(ctx);
})();
