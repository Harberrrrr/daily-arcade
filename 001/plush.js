/* Hand-drawn vinyl toys for the Moon Salvage collection. All coordinates are in a 200 × 200 box. */
(() => {
  'use strict';
  const paths = new Map();
  const ink = '#493665', milk = '#fffafe', lemon = '#ffdf6e';
  const pearl = ['#ffffff', '#fff5ea', '#d8c6e7'];
  const gold = ['#fffdb1', '#ffdb59', '#fa8c35'];
  const blush = ['#ffd1d2', '#ff919d', '#ee678b'];
  const aqua = ['#caffef', '#59dbd7', '#3f8fc7'];


  window.drawPlush = function drawPlush(ctx, id, x, y, size, phase = 0) {
    if (!(size > 0)) return;
    const c = ctx, t = phase + id * 0.87;
    const bob = Math.sin(t * 2.2);
    const blink = (1 + Math.cos(1.38 * t + 0.38)) < 0.006;
    c.save();
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / 200, size / 200);
    c.lineCap = c.lineJoin = 'round';

    function gel(colors, x, y, r) {
      const g = c.createRadialGradient(x - r * .27, y - r * .46, 0, x, y, r);
      colors.forEach((s, i) => g.addColorStop([0, .68, 1][i], s));
      return g;
    }
    function paint(path, fill, stroke = ink, weight = 4.2) {
      if (fill) { c.fillStyle = fill; c.fill(path); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(path); }
    }
    function p(d, ...style) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      paint(paths.get(d), ...style);
    }
    function line(d, color = ink, width = 3.4) { p(d, null, color, width); }
    function oval(x, y, a, b, color, border = ink, width, rot = 0) {
      const path = new Path2D();
      path.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
      paint(path, Array.isArray(color) ? gel(color, x, y, Math.max(a, b)) : color, border, width);
    }
    function spot(x, y, r, color = milk, ry = r, rot = 0) {
      oval(x, y, r, ry, color, null, 0, rot);
    }
    function at(x, y, turn, draw, scale = 1) {
      c.save(); c.translate(x, y); c.rotate(turn); c.scale(scale, scale); draw(); c.restore();
    }
    function mirror(draw) {
      c.save(); draw(); c.translate(200, 0); c.scale(-1, 1); draw(); c.restore();
    }
    function glint(x, y, r, fill = '#fffde1', outline = null) {
      at(x, y, 0, () => p('M0 -11 Q1 -2 9 0 Q1 2 0 11 Q-1 2 -9 0 Q-1 -2 0 -11Z', fill, outline, 1.4), r * (1 + .1 * bob) / 10);
    }
    function star(x, y, r, rotation = 0, colors = gold) {
      at(x, y, rotation, () => {
        p('M-3 -8 Q0 -15 3 -8 L5 -5 10 -4 Q15 -3 10 2 L7 5 8 10 Q8 14 3 12 L0 10 -4 12 Q-9 14 -8 9 L-7 5 -11 1 Q-15 -4 -10 -4 L-5 -5Z', gel(colors, 0, 0, 11), ink, 2.8);
        spot(-2, -3, 2.25, '#fffdd9', 1.5, -.6);
      }, r / 12);
    }
    function eyes(y, space = 28, r = 7, color = '#392450', cheeks = '#ff929c') {
      mirror(() => {
        const x = 100 - space;
        if (cheeks) {
          spot(x - 8, y + 11.5, r + 2.7, cheeks, r * .62);
          spot(x - 12, y + 10, 2, '#ffffff80', 1.4);
        }
        if (blink) {
          c.save(); c.translate(x, y); line('M-6 1 Q-1 -5 6 1', color, 3.7); c.restore();
        } else {
          spot(x, y, r, color, r * 1.2);
          spot(x - .33 * r, y - .52 * r, r * .37, 'white');
          spot(x + .28 * r, y + .54 * r, r * .24, '#ffffff8f');
        }
      });
    }
    function smile(y, tone = ink) {
      at(100, y, 0, () => line('M-10 0 C-9 6 -2 6 0 0 C2 6 9 6 10 0', tone, 3));
    }
    function feet(colors = pearl) {
      mirror(() => {
        oval(72, 172, 17, 14.5, colors, ink, 4, -.36);
        spot(65, 168, 4.3, '#ffffffab', 2.4, -.45);
      });
    }
    function body(colors, flippers = false) {
      oval(100, 147, 42, 36, colors);
      oval(100, 159, 25, 21, pearl, null);
      if (!flippers) feet(colors);
      mirror(() => oval(64, 143, 13, 19, colors, ink, 3.5, .46));
    }
    function bow(x, y, colors) {
      at(x, y, 0, () => {
        p('M0 -2 C-12 -10 -23 -13 -20 2 C-21 15 -10 11 0 4 C9 11 22 15 20 1 C22 -14 11 -10 0 -2Z', gel(colors, 0, 0, 19), ink, 3.4);
        oval(0, 1, 5, 6, gold, ink, 2.8);
      });
    }
    function moonBunny() {
      body(pearl);
      p('M56 132 Q100 111 144 132 L131 151 100 147 69 151Z',gel(aqua,100,122,46),ink,3.6);
      line('M65 135 L72 144 98 141 128 144 135 135', milk, 2.7);
      at(75, 70, -.24 + bob * .033, () => {
        oval(0,-27,18.7,35.7,pearl);
        oval(0,-27,9.3,25,blush,null);
        spot(-8,-50,4,milk,6,.3);
      });
      at(119, 65, .13 - bob * .035, () => {
        p('M-17 1 C-20 -64 14 -73 31 -44 C41 -27 29 -12 17 -17 L13 0Z',gel(pearl,3,-31,30));
        p('M-8 -6 Q-10 -49 13 -42 Q6 -33 6 -5Z',gel(blush,-2,-30,22),null);
        line('M16 -17 Q8 -25 15 -36','#856885',3);
      });
      p('M100 47 C132 46 162 60 165 95 C176 131 143 144 100 143 C57 144 24 131 35 95 C38 60 68 46 100 47Z', gel(pearl,99,87,64));
      line('M47 81 Q52 67 70 62', '#ffffffeb', 5);
      eyes(101);
      smile(110);
      spot(100,108,3.6,'#a2577e',2.4);
      bow(100, 147, blush);
      at(144,61,.25, () => {
        p('M2 -16 C-24 -15 -20 22 2 17 Q14 16 16 5 Q0 12 -2 -4 Q-2 -11 2 -16Z',gel(gold,0,0,18),ink,3);
        star(11,-9,8,.15);
      });
    }
    function peachCat() {
      const fur = ['#ffe5c1','#ffae88','#e77675'];
      p('M133 154 C184 162 147 111 171 106 C195 99 204 193 128 177Z',gel(fur,155,136,44));
      line('M166 129 L181 124 M166 143 L181 146','#bb5366',6);
      body(fur);
      mirror(() => {
        p('M35 86 C23 9 40 5 82 49',gel(fur,51,53,42));
        p('M43 69 Q35 15 68 53Z',gel(blush,50,48,17),null);
      });
      p('M36 77 Q49 43 100 43 Q151 43 164 77 C191 120 159 144 100 142 C41 144 9 120 36 77Z',gel(fur,100,90,72));
      p('M64 119 C61 101 86 95 100 105 C114 95 139 101 136 119 C133 141 67 141 64 119Z',gel(pearl,100,114,30),null);
      mirror(() => {
        p('M82 48 Q86 74 91 46Z','#dc6f66',null);
        line('M41 108 L22 105 M43 117 L26 122',ink,2.8);
      });
      p('M94 46 Q100 83 106 46Z','#dc6f66',null);
      eyes(96,27,7,ink,'#f47d83'); smile(109);
      spot(100,106,4.3,ink,3);
      bow(100,148,aqua);
      at(140,51,.38, () => {
        p('M-12 -2 Q0 -16 12 -4 L19 -10 18 8 12 3 Q-1 14 -12 2Z',gel(aqua,0,0,15),ink,3);
        spot(-5,-1,2,ink);
      });
    }
    function surfWhale() {
      const sky = ['#b6faff','#5abdf6','#5d76c9'];
      at(136,121,.1 * bob, () => {
        p('M-12 7 Q16 4 23 -16 C0 -24 -1 -44 3 -51 Q23 -50 30 -32 Q38 -47 53 -44 Q57 -21 40 -15 Q31 25 0 34Z',gel(sky,24,-17,42));
        line('M7 -42 Q16 -40 20 -30 M46 -36 L42 -32','#e2fcff',3.6);
      });
      at(84,60,.05 * bob, () => {
        p('M-7 2 Q-11 -24 -26 -17 C-39 -16 -45 -38 -27 -39 Q-6 -43 -4 -16 Q-14 -53 3 -52 Q15 -52 12 -40 L5 -16 Q14 -40 29 -34 C46 -23 25 -9 21 -15 Q12 -21 8 2Z',gel(aqua,0,-22,36),ink,3.6);
        spot(-28,-32,4); spot(3,-45,3);
      });
      p('M21 116 Q18 51 90 49 Q149 49 153 110 L167 134 C142 190 27 193 21 116Z',gel(sky,89,107,68));
      p('M25 126 Q78 148 161 134 C133 185 46 183 25 126Z',gel(pearl,95,137,55),null);
      line('M49 71 Q66 58 90 60','#ffffffb6',6);
      oval(37,145,14,25,sky,ink,4,-.75);
      oval(140,146,14,25,sky,ink,4,.84);
      c.save(); c.translate(-13,1); eyes(109,28); smile(117); c.restore();
      star(130,76,14,.32);
      spot(119,61,3,milk);
      glint(146,49,10,'#fff9ae',ink);
    }
    function puddingDuck() {
      const yellow = ['#fffcb4','#ffdf67','#fa9e48'];
      body(yellow, true);
      mirror(() => oval(73,175,19,10, ['#ffcc77','#ff973d','#fa704b'],ink,4,-.18));
      p('M29 108 Q25 50 100 45 Q170 47 171 108 Q177 148 100 145 Q23 148 29 108Z',gel(yellow,100,92,73));
      line('M46 84 L52 77','#fffadc',5);
      p('M52 64 Q49 53 58 36 Q61 29 98 29 Q138 29 142 38 Q152 59 146 65 Q105 81 52 64Z',gel(['#fffddd','#ffdfa0','#f4a652'],100,44,48),ink,3.4);
      p('M55 46 Q55 24 99 25 Q142 24 144 45 Q132 44 121 50 Q111 68 103 50 Q83 45 76 56 Q69 66 64 49Z',gel(['#e9a868','#bf603e','#8b3b37'],100,37,40),ink,3.3);
      line('M98 31 Q95 14 118 8',ink,4);
      oval(97,27,12,12,['#ff9e8c','#f85460','#b62556'],ink,3.3);
      spot(93,22,3);
      eyes(102,29);
      p('M79 114 Q83 108 94 108 Q100 103 106 108 Q117 108 121 114 Q121 125 100 127 Q79 125 79 114Z',gel(['#ffd286','#ff9e42','#f16f42'],100,112,21),ink,3);
      line('M85 116 Q100 120 115 116','#ba5548',2.6);
      bow(100,149,blush);
    }
    function nebulaFox() {
      const nebula = ['#e3c6ff','#a082ee','#694db0'];
      mirror(() => {
        p('M75 176 Q20 187 14 143 Q9 115 24 104 Q33 132 70 134Z',gel(nebula,42,136,39));
        p('M15 148 Q8 122 22 110 Q27 128 42 132 L35 141 25 130 26 146Z',gel(pearl,25,123,25),null);
      });
      body(nebula);
      mirror(() => {
        p('M44 85 Q18 57 27 16 Q59 14 86 59Z',gel(nebula,53,40,36));
        p('M47 69 Q33 46 35 26 Q57 31 72 54Z',gel(['#ffd0eb','#f48fcd','#ab59b8'],54,44,24),null);
        glint(47,42,6);
      });
      p('M100 44 C141 44 159 64 164 91 L177 98 L163 108 L169 116 Q145 136 100 145 Q55 136 31 116 L37 108 L23 98 L36 91 Q47 43 100 44Z',gel(nebula,100,91,72));
      p('M40 98 Q80 79 100 107 Q120 79 160 98 L151 106 160 112 Q136 134 100 141 Q64 134 40 112 L49 106Z',gel(pearl,100,101,54),null);
      p('M93 50 Q100 72 107 50 Q108 89 100 93 Q92 89 93 50Z',milk,null);
      star(100,59,12,.04);
      eyes(99,27,6.8); smile(111); spot(100,108,4,ink,2.7);
      mirror(() => {
        glint(59,78,6);
        spot(65,71,2);
        spot(55,70,1.7);
      });
      star(100,151,12,-.07);
    }
    function reefDragon() {
      const mint = ['#feffe1','#94edcd','#53b8be'];
      mirror(() => {
        at(53,82,.055 * bob, () => {
          p('M5 -4 C-27 -44 -51 -36 -41 -13 Q-38 -7 -27 -6 C-53 -9 -53 18 -24 12 Q-42 39 -17 31 L3 20Z',gel(blush,-20,-3,28));
          line('M-32 -18 L-10 3 -35 4 M-10 3 L-23 19','#fff3c9',3.6);
        });
        p('M67 72 Q46 64 42 35 Q40 23 50 25 L61 38 L59 18 Q63 6 73 17 L79 36 Q92 22 93 37 L80 67Z',gel(['#fffec2','#ffb582','#fd7e84'],69,40,31),ink,3.8);
        spot(67,22,3,'white',4,-.3);
      });
      body(mint);
      p('M100 44 Q158 41 166 100 Q177 148 100 145 Q23 148 34 100 Q42 41 100 44Z',gel(mint,100,89,74));
      mirror(() => {
        oval(72,73,5.6,3.8,'#67baa9',null,0,-.55);
        spot(58,84,3.3,'#79cfac');
        spot(58,75,1.9,'#57ada7');
        spot(46,95,3,'#fffceb');
      });
      p('M88 53 Q91 36 100 36 Q109 36 112 53 Q112 65 100 67 Q88 65 88 53Z',gel(aqua,100,50,16),ink,3.2);
      glint(100,51,8);
      eyes(102,30,7.5);
      line('M84 111 Q100 125 116 111',ink,3.6);
      p('M87 114 Q91 128 95 117Z',milk,ink,2.3);
      bow(100,149,blush);
    }
    function polarRay() {
      const ocean = ['#74d5ec','#5163bf','#43357e'];
      const polar = ['#e6ffea','#63eed7','#5690df'];
      at(104,140,.08 * bob, () => {
        p('M-13 -3 C-10 64 57 50 57 17 C56 8 47 6 43 17 Q27 48 11 -1Z',gel(ocean,19,25,36));
        star(53,14,14,.5);
      });
      p('M45 96 C28 79 29 41 6 62 Q20 94 10 127 Q4 156 56 141 Q94 173 144 141 Q196 156 190 127 Q180 94 194 62 C171 41 172 79 155 96Z',gel(ocean,100,100,94));
      mirror(() => {
        p('M9 64 Q19 76 18 107 Q29 95 44 105 Q19 54 9 64Z',gel(polar,27,82,20),null);
        glint(26,120,7,lemon);
        spot(34,127,2,milk);
      });
      p('M100 47 Q146 43 165 98 Q178 154 100 158 Q22 154 35 98 Q54 43 100 47Z',gel(ocean,100,93,75));
      p('M36 108 Q44 70 69 82 Q97 94 122 74 Q142 58 162 98 C122 62 125 129 36 108Z',gel(polar,100,71,56),null);
      p('M42 122 Q58 88 100 103 Q142 88 158 122 C142 163 58 163 42 122Z',gel(['#fffefa','#e8edff','#c2caf5'],100,97,65),null);
      mirror(() => {
        glint(64,69,6,lemon);
        spot(73,61,2);
        spot(143,95,3,milk);
        line('M55 128 Q43 157 68 151',ink,10);
        line('M55 128 Q43 157 68 151','#91ddfc',4);
      });
      eyes(115,24,6); smile(124);
      at(100,52,.14,() => {
        p('M-29 6 Q-46 -5 -21 -12 Q3 -20 22 -13 Q46 2 19 9',null,ink,9);
        p('M-29 6 Q-46 -5 -21 -12 Q3 -20 22 -13 Q46 2 19 9',null,lemon,4);
      });
      star(100,49,16,-.25);
      glint(146,40,13,'#fffbae',ink);
      glint(42,32,8,'#b6ffff',ink);
    }
    function sunLion() {
      const honey = ['#fffadd','#ffcb62','#f39048'];
      const amber = ['#fff693','#ffa848','#ed5760'];
      body(honey);
      p('M100 29 C113 10 139 17 143 37 C168 30 186 56 171 75 C200 86 187 117 168 119 C176 144 143 162 129 148 C120 168 80 168 71 148 C57 162 24 144 32 119 C13 117 0 86 29 75 C14 56 32 30 57 37 C61 17 87 10 100 29Z',gel(amber,100,83,81));
      mirror(() => {
        line('M36 64 Q32 50 49 47','#fff3ac',4);
        oval(59,61,18,18,gold);
        spot(59,61,11,'#e68554');
      });
      p('M100 48 Q155 48 158 102 Q164 140 100 144 Q36 140 42 102 Q45 48 100 48Z',gel(honey,100,96,65));
      mirror(() => {
        glint(32,93,7);
        glint(45,128,6,lemon);
        spot(34,102,2);
        spot(59,78,2,milk);
      });
      p('M72 119 C69 107 87 103 100 107 C113 103 131 107 128 119 C128 147 72 147 72 119Z',gel(pearl,100,121,29),null);
      eyes(96,25,7.3); smile(117);
      p('M94 110 Q100 107 106 110 Q106 115 100 117 Q94 115 94 110Z',ink,null);
      at(100,41,.035*bob, () => {
        p('M-22 7 L-31 -21 -12 -13 0 -30 12 -13 31 -21 22 7 Q0 13 -22 7Z',gel(gold,0,-8,29),ink,3.8);
        line('M-20 3 Q0 6 20 3','#fff9b2',3);
        p('M0 -17 L7 -8 0 0 -7 -8Z',gel(blush,0,-9,7),ink,2.7);
        oval(0,-30,4.6,4.6,lemon,ink,2.7);
        oval(-31,-21,4,4,lemon,ink,2.5);
        oval(31,-21,4,4,lemon,ink,2.5);
      });
      star(100,157,14,.08);
      glint(163,23,13,'#fffcac',ink);
      glint(20,44,10,'#fffcac',ink);
    }
    try {
      [moonBunny, peachCat, surfWhale, puddingDuck, nebulaFox, reefDragon, polarRay, sunLion][id]?.();
    } finally {
      c.restore();
    }
  };
})();
