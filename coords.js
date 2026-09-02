'use strict';

// Coordinate parsing for the admin page. Accepts:
//   - DMS as Google Maps displays it:  47°27'45.4"N 18°57'46.3"E
//   - plain decimal:  47.4626, 18.9628   /   47.4626 18.9628
//   - a Google Maps URL:  @lat,lng  /  !3d..!4d..  /  ?q=lat,lng
// Returns { lat, lng } rounded to 7 decimals (~1 cm), or null.
// Works as a browser global (window.GNCoords) and as a CommonJS module.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GNCoords = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function round7(n) { return Math.round(parseFloat(n) * 1e7) / 1e7; }

  function dmsToDec(d, m, s, hemi) {
    var v = Math.abs(+d) + (+m) / 60 + parseFloat(s) / 3600;
    return /[SW]/i.test(hemi) ? -v : v;
  }

  function parseCoords(str) {
    var s = String(str || '').trim();

    var dms = s.match(/(\d{1,3})\s*°\s*(\d{1,2})\s*['′]\s*([\d.]+)\s*["″]?\s*([NSEW])[\s,]+(\d{1,3})\s*°\s*(\d{1,2})\s*['′]\s*([\d.]+)\s*["″]?\s*([NSEW])/i);
    if (dms) {
      var a = dmsToDec(dms[1], dms[2], dms[3], dms[4]);
      var b = dmsToDec(dms[5], dms[6], dms[7], dms[8]);
      if (/[EW]/i.test(dms[4])) { var t = a; a = b; b = t; } // tokens given lng-first
      return { lat: round7(a), lng: round7(b) };
    }

    var pats = [
      /!3d(-?\d{1,3}\.\d+)!4d(-?\d{1,3}\.\d+)/,
      /[?&](?:q|query|ll|destination)=(-?\d{1,3}\.\d+),\s*(-?\d{1,3}\.\d+)/,
      /@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/,
      /(-?\d{1,3}\.\d+)\s*[,\s]\s*(-?\d{1,3}\.\d+)/
    ];
    for (var k = 0; k < pats.length; k++) {
      var m = s.match(pats[k]);
      if (m) return { lat: round7(m[1]), lng: round7(m[2]) };
    }
    return null;
  }

  return { parseCoords: parseCoords, dmsToDec: dmsToDec };
});
