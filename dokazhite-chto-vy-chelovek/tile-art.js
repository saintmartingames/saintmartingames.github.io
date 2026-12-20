/*
 * Картинки для квадратов капчи. Все сценки нарисованы кодом: SVG, без
 * внешних картинок и интернета. ID сценок совпадают с полем art в check-core.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HumanCheckArt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const INK = '#10192f';
  const STROKE = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const FONT = 'Arial, Helvetica, sans-serif';

  function svg(background, body) {
    return '<svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">' +
      '<rect width="160" height="160" fill="' + background + '"/>' + body + '</svg>';
  }

  function eyes(cx, cy, gap, color) {
    const paint = color || INK;
    return '<circle cx="' + (cx - gap) + '" cy="' + cy + '" r="2.5" fill="' + paint + '"/>' +
      '<circle cx="' + (cx + gap) + '" cy="' + cy + '" r="2.5" fill="' + paint + '"/>';
  }

  function bust(cx, cy, options) {
    const config = options || {};
    const shirt = config.shirt || '#4e7bd1';
    const skin = config.skin || '#ffd3a8';
    const hair = config.hair || '#20263a';
    const mouth = config.mouth || 'M' + (cx - 6) + ' ' + (cy + 8) + 'q6 3 12 0';
    const hairShape = config.bald ? '' :
      '<path d="M' + (cx - 20) + ' ' + (cy - 3) + 'Q' + (cx - 20) + ' ' + (cy - 26) + ' ' + cx + ' ' + (cy - 23) +
      'Q' + (cx + 21) + ' ' + (cy - 26) + ' ' + (cx + 20) + ' ' + (cy - 4) + 'Q' + (cx + 11) + ' ' + (cy - 15) + ' ' + (cx - 20) + ' ' + (cy - 3) + 'Z" fill="' + hair + '"/>';
    return '<g>' +
      '<rect x="' + (cx - 30) + '" y="' + (cy + 18) + '" width="60" height="47" rx="22" fill="' + shirt + '" ' + STROKE + '/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="20" fill="' + skin + '" ' + STROKE + '/>' +
      hairShape +
      eyes(cx, cy - 1, 7) +
      '<path d="' + mouth + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
    '</g>';
  }

  function star(x, y, size, fill, stroke) {
    return '<path d="M' + x + ' ' + (y - size) + 'Q' + (x + size * 0.18) + ' ' + (y - size * 0.18) + ' ' + (x + size) + ' ' + y +
      'Q' + (x + size * 0.18) + ' ' + (y + size * 0.18) + ' ' + x + ' ' + (y + size) +
      'Q' + (x - size * 0.18) + ' ' + (y + size * 0.18) + ' ' + (x - size) + ' ' + y +
      'Q' + (x - size * 0.18) + ' ' + (y - size * 0.18) + ' ' + x + ' ' + (y - size) + 'Z" fill="' + fill + '"' +
      (stroke ? ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"' : '') + '/>';
  }

  function trafficLight(x, y, scale, colors, active) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      '<rect x="28" y="110" width="12" height="48" rx="4" fill="#303d58" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="4" y="8" width="60" height="108" rx="16" fill="#28324d" stroke="' + INK + '" stroke-width="6"/>' +
      '<circle cx="34" cy="37" r="14" fill="' + (active === 0 ? colors[0] : '#46516a') + '"/>' +
      '<circle cx="34" cy="64" r="14" fill="' + (active === 1 ? colors[1] : '#46516a') + '"/>' +
      '<circle cx="34" cy="91" r="14" fill="' + (active === 2 ? colors[2] : '#46516a') + '"/>' +
    '</g>';
  }

  function jar(label, lid, contents, bodyFill) {
    return '<rect x="43" y="39" width="74" height="99" rx="17" fill="' + (bodyFill || '#d9edf1') + '" ' + STROKE + '/>' +
      '<rect x="46" y="28" width="68" height="20" rx="7" fill="' + lid + '" ' + STROKE + '/>' +
      contents +
      '<rect x="57" y="89" width="46" height="35" rx="5" fill="#fff8e7" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="80" y="112" text-anchor="middle" font-family="' + FONT + '" font-size="' + (label.length > 8 ? 6.5 : 9) + '" font-weight="900" fill="' + INK + '">' + label + '</text>';
  }

  function scoop(cx, cy, r, color) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + color + '" ' + STROKE + '/>' +
      '<path d="M' + (cx - r * 0.55) + ' ' + (cy - r * 0.25) + 'q' + r * 0.3 + ' -' + r * 0.35 + ' ' + r * 0.8 + ' -' + r * 0.15 + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
  }

  const ARTS = {
    trafficA: function () {
      return svg('#91d6e7',
        '<circle cx="125" cy="30" r="19" fill="#ffe57a"/>' +
        '<path d="M0 119Q28 105 56 114T108 113T160 110V160H0Z" fill="#6bbd8c" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M12 112q12-14 24-6M118 127q10-12 22-5" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        trafficLight(48, 4, 1, ['#ff5b43', '#ffd548', '#4ed488'], 0) +
        '<path d="M126 88h17M126 94h10" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".55"/>');
    },
    trafficB: function () {
      return svg('#ffb35a',
        '<circle cx="112" cy="60" r="38" fill="#ffe06b"/>' +
        '<path d="M0 127 28 111 52 124 82 96 108 122 138 104 160 119V160H0Z" fill="#334164"/>' +
        '<path d="M0 142h160" stroke="' + INK + '" stroke-width="5"/>' +
        trafficLight(18, 18, 0.85, ['#ff5b43', '#ffd548', '#4ed488'], 1) +
        '<g fill="none" stroke="#ffd548" stroke-width="4" stroke-linecap="round"><path d="M104 20 96 11M124 13V2M141 19l8-9"/></g>' +
        '<path d="M120 148h25M84 152h20" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".45"/>');
    },
    trafficC: function () {
      return svg('#c9e7b6',
        '<rect x="0" y="123" width="160" height="37" fill="#8793a9" stroke="' + INK + '" stroke-width="5"/>' +
        '<g fill="#fff7df"><path d="M12 160 32 125h15l-16 35ZM52 160l16-35h15l-16 35ZM95 160l16-35h15l-16 35Z"/></g>' +
        '<circle cx="119" cy="34" r="17" fill="#fff7df" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M119 23v11l7 5" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        trafficLight(46, 0, 1, ['#ff5b43', '#ffd548', '#4ed488'], 2));
    },
    banana: function () {
      return svg('#ffb4ac',
        '<circle cx="27" cy="30" r="14" fill="#ffd7c2" opacity=".7"/>' +
        '<circle cx="133" cy="124" r="18" fill="#ffd7c2" opacity=".7"/>' +
        '<path d="M31 123C43 78 78 42 126 37c15-1 18 15 9 26-27 33-63 55-101 69-10 3-16-2-3-9Z" fill="#ffe14e" ' + STROKE + '/>' +
        '<path d="M40 117C57 82 84 58 119 48" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".45"/>' +
        '<path d="M123 37l10-8 4 9-11 5Z" fill="#8f5a30" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<g fill="#bd873e"><circle cx="60" cy="95" r="3"/><circle cx="100" cy="58" r="3"/><circle cx="86" cy="96" r="2.3"/></g>');
    },
    lamp: function () {
      return svg('#16344d',
        '<circle cx="80" cy="86" r="50" fill="#ffe16b" opacity=".15"/>' +
        '<path d="M0 131h160" stroke="' + INK + '" stroke-width="7"/>' +
        '<ellipse cx="80" cy="128" rx="38" ry="8" fill="#ffd548" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M80 120V57" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M48 66Q58 24 80 23t32 43Z" fill="#ffd548" ' + STROKE + '/>' +
        '<path d="M68 66h24" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
        '<g stroke="#ffe27b" stroke-width="4" stroke-linecap="round"><path d="M54 94 45 107M106 94l9 13M62 100l-3 16M98 100l3 16"/></g>');
    },
    mushroom: function () {
      return svg('#b9dda0',
        '<path d="M0 145q40-30 80 0t80-5v20H0Z" fill="#6bbb8a"/>' +
        '<path d="M68 84h24v42q0 12-12 12t-12-12Z" fill="#fff2d7" ' + STROKE + '/>' +
        '<path d="M30 86Q32 25 80 24t50 62Q80 104 30 86Z" fill="#ef5b44" ' + STROKE + '/>' +
        '<g fill="#fff5df"><circle cx="57" cy="55" r="9"/><circle cx="92" cy="47" r="7"/><circle cx="107" cy="73" r="9"/><circle cx="68" cy="79" r="5"/></g>' +
        '<path d="M22 22l10 8M139 27l-9 8" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>');
    },
    zebra: function () {
      return svg('#8e9ab0',
        '<path d="M0 34h160" stroke="' + INK + '" stroke-width="6"/>' +
        '<path d="M28 32 7 160h36l22-128ZM84 32 67 160h35l20-128ZM137 32l-14 128h30l8-128Z" fill="#fff6df" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M0 90h160M0 140h160" stroke="' + INK + '" stroke-width="4" stroke-dasharray="14 13" opacity=".25"/>' +
        '<circle cx="127" cy="67" r="10" fill="#ffd548" stroke="' + INK + '" stroke-width="4"/>' +
        '<rect x="123" y="43" width="8" height="30" rx="4" fill="#ffd548" stroke="' + INK + '" stroke-width="3"/>');
    },
    bicycle: function () {
      return svg('#b3dcf2',
        '<circle cx="44" cy="104" r="26" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="116" cy="104" r="26" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M44 104 65 66h30l21 38M65 66l17 38M82 66l32 38M82 66l-5-19h15M112 47l15 2" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="44" cy="104" r="5" fill="#ffd548" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="116" cy="104" r="5" fill="#ffd548" stroke="' + INK + '" stroke-width="3"/>' +
        '<path d="M48 29q14-10 25 1" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>');
    },
    alarm: function () {
      return svg('#e7c4ff',
        '<path d="M58 133 48 146M102 133l10 13" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="80" cy="84" r="44" fill="#fff4dc" ' + STROKE + '/>' +
        '<path d="M45 46q-15-20-24-4 2 16 22 14M115 46q15-20 24-4-2 16-22 14" fill="#ffd548" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M80 84V58M80 84l19 11" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="80" cy="84" r="5" fill="' + INK + '"/>' +
        '<g fill="' + INK + '"><circle cx="80" cy="50" r="2.3"/><circle cx="111" cy="68" r="2.3"/><circle cx="116" cy="101" r="2.3"/><circle cx="80" cy="120" r="2.3"/><circle cx="47" cy="102" r="2.3"/><circle cx="46" cy="67" r="2.3"/></g>' +
        '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M24 26l8 9M136 26l-8 9M80 11v10"/></g>');
    },
    wave: function () {
      return svg('#a9d9f5',
        '<path d="M0 134h160" stroke="' + INK + '" stroke-width="6"/>' +
        bust(48, 80, { shirt: '#f06b56', mouth: 'M42 88q6 5 12 0' }) +
        '<path d="M23 110 9 75" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M23 110 9 75" stroke="#f06b56" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="7" cy="69" r="8" fill="#ffd3a8" stroke="' + INK + '" stroke-width="4"/>' +
        bust(115, 92, { shirt: '#5a87ce', hair: '#743a2d', mouth: 'M126 100h10', skin: '#e8b991' }) +
        '<path d="M134 67q14-3 20 4" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M112 62l12-8M114 55l9 3" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="134" cy="105" r="9" fill="#ffd548" opacity=".55"/>');
    },
    catBox: function () {
      return svg('#bfe6ce',
        '<ellipse cx="80" cy="152" rx="57" ry="7" fill="#7fb39f" opacity=".5"/>' +
        '<path d="M32 101h96v45q0 7-7 7H39q-7 0-7-7Z" fill="#d59a5f" ' + STROKE + '/>' +
        '<path d="M29 100h102l-12-21H43Z" fill="#c38448" ' + STROKE + '/>' +
        '<path d="M50 86 43 55l26 13M110 86l7-31-26 13" fill="#f4b55f" ' + STROKE + '/>' +
        '<circle cx="80" cy="90" r="31" fill="#f4b55f" ' + STROKE + '/>' +
        '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M63 88q5 5 10 0M87 88q5 5 10 0M75 100q5 4 10 0"/></g>' +
        '<path d="M128 132q28-26 9-42" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<g stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"><path d="M52 98 30 94M52 104 30 109M108 98l22-4M108 104l22 5"/></g>' +
        '<g fill="none" stroke="#fff4d8" stroke-width="3" stroke-linecap="round"><path d="M127 54q4-3 8 0M133 62q3-3 7 0"/></g>');
    },
    teacher: function () {
      return svg('#dce7c8',
        '<rect x="14" y="20" width="78" height="55" rx="4" fill="#3e6557" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M25 38h31M25 48h48M25 58h24" stroke="#edf5d5" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M108 67 88 49" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        bust(113, 86, { shirt: '#bb638c', hair: '#5a3a2a', mouth: 'M113 97h1', skin: '#ffd3a8' }) +
        '<path d="M98 78q-13 7-16 16M130 78q11 9 8 18" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M24 135h79v11H20Z" fill="#b77746" ' + STROKE + '/>' +
        '<circle cx="53" cy="107" r="18" fill="#ffd3a8" ' + STROKE + '/>' +
        '<path d="M35 101q8-22 35-2" fill="#2b3350"/>' +
        eyes(53, 107, 6, INK) +
        '<path d="M47 117q6-4 12 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>');
    },
    sunset: function () {
      return svg('#ffb967',
        '<circle cx="80" cy="90" r="42" fill="#fff09a"/>' +
        '<path d="M0 108q25-16 50 0t50 0 60 0v52H0Z" fill="#ef765d"/>' +
        '<path d="M0 122q30-12 60 0t58 0 42-2v40H0Z" fill="#3d6685"/>' +
        '<g stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"><path d="M27 45q6-8 12 0 6-8 12 0M111 37q5-7 10 0 5-7 10 0"/></g>' +
        '<g stroke="#ffd277" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M53 127h48M64 137h33M72 146h19"/></g>');
    },
    handshake: function () {
      return svg('#ffe3a7',
        '<path d="M0 142h160" stroke="' + INK + '" stroke-width="6"/>' +
        bust(40, 80, { shirt: '#7e5bc1', mouth: 'M46 88h-10' }) +
        '<path d="M59 101h37" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M59 101h37" stroke="#7e5bc1" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="99" cy="101" r="7" fill="#ffd3a8" stroke="' + INK + '" stroke-width="4"/>' +
        bust(119, 82, { shirt: '#38a08a', hair: '#2c2b47', mouth: 'M118 91q7 5 14-1' }) +
        '<path d="M101 94 82 80M99 110l-8 20M137 94l16-8M137 110l12 21" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M101 94 82 80M99 110l-8 20M137 94l16-8M137 110l12 21" fill="none" stroke="#38a08a" stroke-width="6" stroke-linecap="round"/>' +
        '<g fill="#fff3d3"><circle cx="70" cy="39" r="3"/><circle cx="102" cy="37" r="2"/><circle cx="128" cy="48" r="2.4"/></g>');
    },
    meeting: function () {
      return svg('#e1e4ee',
        '<path d="M32 76q-10-29 31-26 13-22 37-9 26-8 30 20 20 9 8 28-23 13-107-2Z" fill="#fff8e7" ' + STROKE + '/>' +
        '<text x="81" y="65" text-anchor="middle" font-family="' + FONT + '" font-size="29" font-weight="900" fill="' + INK + '">?</text>' +
        '<ellipse cx="80" cy="126" rx="68" ry="24" fill="#c6b18c" ' + STROKE + '/>' +
        '<circle cx="34" cy="105" r="16" fill="#ffd3a8" ' + STROKE + '/><path d="M17 102q8-17 33-2" fill="#34304d"/>' +
        '<circle cx="81" cy="110" r="16" fill="#ffd3a8" ' + STROKE + '/><path d="M64 108q5-20 32-5" fill="#7e3c2b"/>' +
        '<circle cx="129" cy="106" r="16" fill="#e8b991" ' + STROKE + '/><path d="M112 105q4-20 33-7" fill="#302b4f"/>' +
        '<g fill="' + INK + '"><circle cx="30" cy="105" r="2.2"/><circle cx="39" cy="105" r="2.2"/><circle cx="77" cy="110" r="2.2"/><circle cx="86" cy="110" r="2.2"/><circle cx="125" cy="106" r="2.2"/><circle cx="134" cy="106" r="2.2"/></g>');
    },
    picnic: function () {
      return svg('#bfe190',
        '<circle cx="132" cy="27" r="17" fill="#fff19a"/>' +
        '<path d="M0 118q35-22 78-5 37 18 82-8v55H0Z" fill="#62ba8c"/>' +
        '<g transform="rotate(-7 80 105)"><rect x="35" y="80" width="92" height="58" rx="4" fill="#fff3da" stroke="' + INK + '" stroke-width="4"/>' +
        '<g fill="#ef8269"><rect x="52" y="80" width="16" height="58"/><rect x="92" y="80" width="16" height="58"/><rect x="35" y="99" width="92" height="15"/></g></g>' +
        '<path d="M43 77q10-27 34-7 22-18 32 5Z" fill="#c88c51" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M46 78q14-22 26-7 12-13 27 5" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="53" y="90" width="16" height="18" rx="3" fill="#c88c51" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="124" cy="88" r="8" fill="#f24e43" stroke="' + INK + '" stroke-width="3"/><path d="M124 80q4-7 10-4" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>');
    },
    elevator: function () {
      return svg('#c6ccd8',
        '<rect x="32" y="30" width="96" height="120" rx="5" fill="#9daabd" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M30 30h100" stroke="' + INK + '" stroke-width="8"/>' +
        '<g fill="' + INK + '"><circle cx="56" cy="78" r="15"/><circle cx="80" cy="86" r="15"/><circle cx="105" cy="78" r="15"/></g>' +
        '<g fill="' + INK + '"><rect x="37" y="97" width="38" height="53" rx="16"/><rect x="64" y="105" width="37" height="45" rx="16"/><rect x="92" y="97" width="34" height="53" rx="16"/></g>' +
        '<g fill="#dce8f7" font-family="' + FONT + '" font-size="9" font-weight="900"><text x="80" y="50" text-anchor="middle">апчхи!</text></g>' +
        '<g fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"><path d="M111 56q12-8 15 1M116 64q9-5 12 1M67 55q7-6 13 0"/></g>' +
        '<path d="M80 6v20M70 16h20M128 14h18v10h-18z" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M56 150h48" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".55"/>');
    },
    joke: function () {
      return svg('#ffe278',
        '<circle cx="80" cy="85" r="49" fill="#ffd04d" ' + STROKE + '/>' +
        '<path d="M48 76q13-16 26 0M86 76q13-16 26 0" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M48 94q32 42 64 0Z" fill="#3c2945" ' + STROKE + '/>' +
        '<path d="M60 119q20 12 40 0" fill="#ff7d6c"/>' +
        '<g fill="#62c6ee" stroke="' + INK + '" stroke-width="3"><path d="M31 89q-9 15 3 20 9-7-3-20Z"/><path d="M130 88q9 17-3 22-9-8 3-22Z"/></g>' +
        '<g fill="' + INK + '" font-family="' + FONT + '" font-weight="900"><text x="27" y="44" font-size="15" transform="rotate(-13 27 44)">ХА</text><text x="113" y="40" font-size="14" transform="rotate(13 113 40)">ХА</text></g>' +
        star(128, 22, 8, '#fff6d8') + star(25, 126, 6, '#fff6d8'));
    },
    paintBucket: function () {
      return svg('#ffc5b8',
        '<path d="M42 52h76l-8 80q-1 9-10 9H60q-9 0-10-9Z" fill="#eef1f5" ' + STROKE + '/>' +
        '<ellipse cx="80" cy="52" rx="38" ry="12" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M48 54q8-25 32-25t32 25" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M61 58q11 9 22 0 10 10 20-1v36q-3 9-12 5-4-8-13-2-8 7-17-3Z" fill="#fffaf0" opacity=".92"/>' +
        '<path d="M57 105 47 137" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M57 105 47 137" stroke="#ffd548" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="38" y="131" width="26" height="15" rx="4" fill="' + INK + '" transform="rotate(16 51 138)"/>' +
        '<text x="80" y="108" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="900" fill="' + INK + '">КРАСКА</text>');
    },
    sundaeCup: function () {
      return svg('#ffc1d9',
        '<path d="M37 81h86l-13 55q-2 9-10 9H60q-8 0-10-9Z" fill="#e8f7ff" ' + STROKE + '/>' +
        scoop(58, 72, 22, '#fff0c7') + scoop(84, 62, 23, '#ffa7bb') + scoop(107, 76, 21, '#fff0c7') +
        '<circle cx="88" cy="37" r="9" fill="#ee5041" ' + STROKE + '/>' +
        '<path d="M69 105h23M73 118h15" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".4"/>' +
        '<path d="M130 43 111 92" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<ellipse cx="133" cy="37" rx="8" ry="11" transform="rotate(22 133 37)" fill="#ffe7a3" stroke="' + INK + '" stroke-width="4"/>' +
        '<g fill="#fff" opacity=".55"><circle cx="26" cy="36" r="5"/><circle cx="20" cy="55" r="2"/><circle cx="141" cy="117" r="4"/></g>');
    },
    pickleJar: function () {
      return svg('#b8e7c2',
        jar('ОГУРЦЫ', '#4f8c84',
          '<g fill="#69a84d" stroke="' + INK + '" stroke-width="3"><ellipse cx="59" cy="68" rx="13" ry="24" transform="rotate(-14 59 68)"/><ellipse cx="84" cy="67" rx="13" ry="25"/><ellipse cx="105" cy="68" rx="13" ry="24" transform="rotate(17 105 68)"/></g>' +
          '<g fill="none" stroke="#2e6f40" stroke-width="2.5" stroke-linecap="round"><path d="M53 55q6 8 8 21M84 51v28M109 57q-4 10-7 18"/></g>',
          '#d9f1e3'),
        '<g fill="#7dcf9b"><circle cx="26" cy="33" r="7"/><circle cx="133" cy="119" r="10"/><circle cx="22" cy="128" r="4"/></g>');
    },
    screwJar: function () {
      return svg('#ffe59d',
        jar('МОРОЖЕНОЕ', '#e2a534',
          '<g fill="#c9ced8" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M58 66l24-8M60 72l20-7M58 77l18-6"/><path d="M99 65l15 13M100 59l17 15"/>' +
          '<circle cx="72" cy="80" r="6"/><circle cx="103" cy="82" r="6"/><path d="M72 80l10 10M103 82l-8 9"/></g>',
          '#e4f4f1'),
        '<path d="M16 29 25 43M143 115l10 8M140 28l8 5" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".35"/>');
    },
    tubPlombir: function () {
      return svg('#bcd4ff',
        '<path d="M22 68q58-18 116 0v55q0 11-12 11H34q-12 0-12-11Z" fill="#fff2cf" ' + STROKE + '/>' +
        '<path d="M22 70q58-17 116 0v13q-58-13-116 0Z" fill="#f4f6fa" ' + STROKE + '/>' +
        '<path d="M48 48q4-18 20-16 8-17 25-7 17-9 24 12 16 2 15 19-39 15-84-8Z" fill="#fff5dc" ' + STROKE + '/>' +
        '<path d="M52 56q18 9 38 9t43-10" fill="none" stroke="#e794a8" stroke-width="5" stroke-linecap="round"/>' +
        '<text x="80" y="107" text-anchor="middle" font-family="' + FONT + '" font-size="14" font-weight="900" fill="' + INK + '">ПЛОМБИР</text>' +
        '<path d="M60 119h40" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" opacity=".4"/>' +
        '<circle cx="24" cy="38" r="6" fill="#fff" opacity=".5"/><circle cx="141" cy="128" r="8" fill="#fff" opacity=".5"/>');
    },
    buckwheatJar: function () {
      return svg('#d4e5ff',
        jar('ГРЕЧКА', '#9a6a3f',
          scoop(62, 66, 16, '#fff0c7') + scoop(83, 57, 17, '#ffa7bb') + scoop(101, 70, 15, '#b77b4e') +
          '<g fill="' + INK + '" opacity=".3"><circle cx="55" cy="87" r="2"/><circle cx="108" cy="88" r="2"/></g>',
          '#e4f4f1'),
        '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M22 30q10 10 0 20M25 118q10 10 0 20M137 45q-10 10 0 20"/></g>');
    },
    flowerPot: function () {
      return svg('#cfe9a8',
        '<path d="M44 86h72l-12 61q-1 8-9 8H65q-8 0-9-8Z" fill="#cd7f59" ' + STROKE + '/>' +
        '<rect x="39" y="76" width="82" height="17" rx="6" fill="#e09a72" ' + STROKE + '/>' +
        '<path d="M50 81q30-15 60 0v9H50Z" fill="#5b4135"/>' +
        '<path d="M80 78V42" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M80 62Q56 58 54 37q23-2 26 25ZM80 50q24-3 27-23-23-2-27 23Z" fill="#63b363" ' + STROKE + '/>' +
        '<g fill="#f3e7cc"><circle cx="50" cy="62" r="3"/><circle cx="112" cy="59" r="3"/></g>');
    },
    thermos: function () {
      return svg('#f4d0b8',
        '<rect x="56" y="43" width="48" height="100" rx="17" fill="#4d8d9e" ' + STROKE + '/>' +
        '<rect x="55" y="20" width="50" height="35" rx="10" fill="#f1d26d" ' + STROKE + '/>' +
        '<path d="M55 44h50" stroke="' + INK + '" stroke-width="5"/>' +
        '<rect x="67" y="4" width="26" height="19" rx="7" fill="#d14c43" ' + STROKE + '/>' +
        '<path d="M66 82h28M66 94h28M66 106h28" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".3"/>' +
        '<g fill="none" stroke="#fff8e7" stroke-width="5" stroke-linecap="round"><path d="M41 60q-12-9 0-18 10-8 0-17M119 68q12-9 0-18-10-8 0-17"/></g>');
    },
    sockBox: function () {
      return svg('#cbd5ff',
        '<path d="M26 84 135 73l4 55q0 6-7 7L33 144q-7 0-7-7Z" fill="#d5a56e" ' + STROKE + '/>' +
        '<path d="M26 86 17 49l109-17 12 37Z" fill="#eabc82" ' + STROKE + '/>' +
        '<path d="M58 42q4-25 21-22 15 2 12 21l-4 25-24 3Z" fill="#f36d74" ' + STROKE + '/>' +
        '<path d="M90 35q0-21 17-20 17 2 15 22l-4 22-23 3Z" fill="#56b8d4" ' + STROKE + '/>' +
        '<path d="M61 60q7 8 19 4M94 58q6 8 16 4" fill="none" stroke="#fff6df" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M44 113 119 105" stroke="' + INK + '" stroke-width="4" opacity=".35" stroke-linecap="round"/>' +
        '<text x="80" y="126" text-anchor="middle" font-family="' + FONT + '" font-size="11" font-weight="900" fill="' + INK + '">НОСКИ</text>');
    },
    pizza: function () {
      return svg('#ffd6a5',
        '<circle cx="80" cy="86" r="61" fill="#e7a54b" ' + STROKE + '/>' +
        '<circle cx="80" cy="86" r="50" fill="#ffdb63" stroke="' + INK + '" stroke-width="4"/>' +
        '<g fill="#e95548" stroke="' + INK + '" stroke-width="3"><circle cx="62" cy="70" r="8"/><circle cx="99" cy="65" r="8"/><circle cx="78" cy="96" r="8"/><circle cx="106" cy="101" r="8"/><circle cx="57" cy="104" r="7"/></g>' +
        '<path d="M80 86 82 36M80 86l43 20M80 86l-45 24" stroke="' + INK + '" stroke-width="3" opacity=".3"/>' +
        '<path d="M91 27q11 1 19 8" stroke="#6cbc64" stroke-width="7" stroke-linecap="round" fill="none"/>');
    },
    hug: function () {
      return svg('#ffd0d8',
        '<path d="M44 105q-22 17-5 41 19 11 41-6l20-28Z" fill="#5f8fd6" ' + STROKE + '/>' +
        '<path d="M119 105q22 17 5 41-19 11-41-6l-20-28Z" fill="#f07a62" ' + STROKE + '/>' +
        '<circle cx="58" cy="71" r="21" fill="#ffd3a8" ' + STROKE + '/><path d="M36 68q4-24 28-20 17 2 14 22" fill="#322348"/>' +
        '<circle cx="103" cy="71" r="21" fill="#e6b48b" ' + STROKE + '/><path d="M82 68q2-23 27-20 20 2 16 23" fill="#6f372c"/>' +
        '<path d="M72 95Q80 118 96 99" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M80 33c7-12 24-6 21 7-2 10-21 20-21 20S59 50 57 40c-3-13 14-19 23-7Z" fill="#ef5b6e" stroke="' + INK + '" stroke-width="4"/>' +
        '<g fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"><path d="M50 73q4 4 8 0M99 73q4 4 8 0M94 82q5 5 10 0M56 82q4 4 8 0"/></g>');
    },
    monday: function () {
      return svg('#e0e4f0',
        '<rect x="28" y="27" width="104" height="119" rx="9" fill="#fff8e9" ' + STROKE + '/>' +
        '<path d="M28 58h104V38q0-11-11-11H39q-11 0-11 11Z" fill="#ef5a4b" stroke="' + INK + '" stroke-width="5"/>' +
        '<g fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"><path d="M52 14v25M108 14v25"/></g>' +
        '<text x="80" y="88" text-anchor="middle" font-family="' + FONT + '" font-size="20" font-weight="900" fill="' + INK + '">ПН</text>' +
        '<text x="80" y="128" text-anchor="middle" font-family="' + FONT + '" font-size="33" font-weight="900" fill="' + INK + '">1</text>' +
        '<g stroke="' + INK + '" stroke-width="3" opacity=".22"><path d="M42 100h76M42 137h76"/></g>');
    },
    void: function () {
      return svg('#111726',
        '<g fill="#cdd9e8" opacity=".75"><circle cx="36" cy="44" r="2"/><circle cx="118" cy="32" r="1.5"/><circle cx="132" cy="112" r="2.2"/><circle cx="27" cy="121" r="1.4"/><circle cx="98" cy="137" r="1.6"/><circle cx="57" cy="22" r="1.2"/></g>' +
        '<circle cx="80" cy="80" r="21" fill="none" stroke="#aebbd1" stroke-width="2" stroke-dasharray="3 7"/>' +
        '<circle cx="80" cy="80" r="2.6" fill="#eef5ff"/>' +
        '<path d="M80 42v10M80 108v10M42 80h10M108 80h10" stroke="#aebbd1" stroke-width="2" stroke-linecap="round"/>');
    },
    salary: function () {
      return svg('#ccf0bd',
        '<g transform="rotate(-8 80 74)"><rect x="22" y="40" width="116" height="65" rx="8" fill="#b8e2b0" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="80" cy="72" r="22" fill="#effae4" stroke="' + INK + '" stroke-width="4"/>' +
        '<text x="80" y="82" text-anchor="middle" font-family="' + FONT + '" font-size="27" font-weight="900" fill="' + INK + '">₽</text>' +
        '<path d="M32 52h18v8H32ZM110 85h18v8h-18Z" fill="#78b773"/></g>' +
        '<g><circle cx="49" cy="119" r="21" fill="#f4c84c" ' + STROKE + '/><circle cx="49" cy="119" r="14" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<text x="49" y="126" text-anchor="middle" font-family="' + FONT + '" font-size="17" font-weight="900" fill="' + INK + '">₽</text></g>' +
        '<g><circle cx="106" cy="126" r="17" fill="#ffe17b" ' + STROKE + '/><text x="106" y="132" text-anchor="middle" font-family="' + FONT + '" font-size="14" font-weight="900" fill="' + INK + '">₽</text></g>' +
        star(131, 34, 9, '#fff7d5') + star(25, 25, 6, '#fff7d5'));
    },
    home: function () {
      return svg('#b2dcff',
        '<circle cx="128" cy="34" r="20" fill="#fff0a0"/>' +
        '<path d="M0 132q37-23 78-4 39 17 82-8v40H0Z" fill="#7ec58d"/>' +
        '<path d="M99 126q10 23-4 34" fill="none" stroke="#f4e2ac" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M55 81 91 48l35 33v54H55Z" fill="#fff3d6" ' + STROKE + '/>' +
        '<path d="M45 85 91 40l45 45" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M42 86 91 36l49 50" fill="none" stroke="#ef6c58" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="82" y="103" width="20" height="31" rx="3" fill="#9d643c" stroke="' + INK + '" stroke-width="4"/>' +
        '<rect x="62" y="89" width="14" height="14" fill="#ffe48a" stroke="' + INK + '" stroke-width="3"/>' +
        '<g fill="#5cb276"><circle cx="33" cy="109" r="18"/><circle cx="143" cy="107" r="20"/></g>' +
        '<path d="M33 128v21M143 128v17" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>');
    },
    mirror: function () {
      return svg('#e7d5ff',
        '<g transform="rotate(-6 80 76)"><rect x="38" y="15" width="84" height="106" rx="42" fill="#fff6df" ' + STROKE + '/>' +
        '<rect x="48" y="25" width="64" height="86" rx="30" fill="#b8e2ed" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="80" cy="68" r="21" fill="#ffd3a8" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M59 65q4-24 27-20 16 2 15 23" fill="#4d3543"/>' +
        eyes(80, 69, 7) +
        '<path d="M72 78q8 7 16 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="66" y="95" width="28" height="12" rx="6" fill="#5f8fd6" stroke="' + INK + '" stroke-width="3"/></g>' +
        '<path d="M80 128v30" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M56 154h48" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
        '<g fill="none" stroke="#fff8ea" stroke-width="4" stroke-linecap="round"><path d="M128 26v14M121 33h14M24 113v10M19 118h10"/></g>');
    }
  };

  const FALLBACK = ARTS.banana;

  function render(artId) {
    const paint = ARTS[artId] || FALLBACK;
    return paint();
  }

  function has(artId) {
    return Object.prototype.hasOwnProperty.call(ARTS, artId);
  }

  return { render: render, has: has, ARTS: ARTS };
});
