"use strict";

// Координаты в пикселях исходных рисунков. Оба кадра и холст имеют
// одинаковый размер, привязку к центру и object-fit: contain.
function animateGod(actor) {
  const ctx = actor.querySelector("canvas").getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const ramp = (t, from, to) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));
  const between = (min, max) => mix(min, max, Math.random());

  function gradient(x, y, x2, y2, colors) {
    const paint = ctx.createLinearGradient(x, y, x2, y2);
    colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
    return paint;
  }

  function paint(path, fill, stroke, weight = 1) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
  }

  function oval(x, y, w, h, color) {
    const path = new Path2D();
    path.ellipse(x, y, w, h, -.19, 0, Math.PI * 2);
    paint(path, color);
  }

  // Две дуги от уголка до уголка. Верхнее веко движется по глазу
  // до нижней дуги. Радужка всегда остаётся под обоими веками.
  const readingEyes = [
    { corners: [568, 298, 607, 290], upper: [580, 299, 598, 295],
      lower: [575, 313, 601, 310], iris: [592, 307], radius: 7.6 },
    { corners: [637, 284, 695, 269], upper: [655, 286, 680, 278],
      lower: [645, 304, 686, 298], iris: [658, 296], radius: 9.2 }
  ];
  const talkingEyes = [
    { corners: [582, 285, 627, 275], upper: [595, 279, 614, 274],
      lower: [585, 305, 623, 295], iris: [606, 278], radius: 8.6 },
    { corners: [666, 265, 720, 253], upper: [677, 254, 702, 251],
      lower: [672, 289, 712, 282], iris: [693, 261], radius: 9.3 }
  ];
  function eye({ corners, upper, lower, iris, radius }, closed, dx, dy) {
    const [x, y, u, v] = corners;
    const edge = upper.map((p, i) => mix(p, lower[i], closed));
    const aperture = new Path2D();
    aperture.moveTo(x, y);
    aperture.bezierCurveTo(...upper, u, v);
    aperture.bezierCurveTo(lower[2], lower[3], lower[0], lower[1], x, y);
    ctx.save();
    ctx.clip(aperture);
    paint(aperture, gradient(x, y, x + 3, y + 10, ["#dfa082", "#ffe4ca", "#fff4df"]));
    const cx = iris[0] + dx, cy = iris[1] + dy;
    oval(cx, cy, radius, radius, "#321222");
    oval(cx, cy + .4, radius - 1.5, radius - 1.6, "#663743");
    oval(cx, cy - .8, radius * .65, radius * .7, "#170c18");
    oval(cx + 2.7, cy - 3.6, 1.85, 1.65, "#fffbee");
    ctx.restore();

    const lid = new Path2D();
    lid.moveTo(x, y);
    lid.bezierCurveTo(...edge, u, v);
    const lash = new Path2D(lid);
    lid.bezierCurveTo(upper[2], upper[3] - 4, upper[0], upper[1] - 4, x, y);
    paint(lid, gradient(x, y, u, v, ["#ba5234", "#f38d5e", "#ffa678", "#f18a5c", "#b74730"]));
    paint(lash, null, "#47181a", 2.5);
  }

  // Телефон перекрывает большой палец. Контур в точности идёт вдоль
  // его правого ребра. За пределами этой области исходная кисть не меняется.
  const behindPhone = new Path2D("M410 455 L445 450 Q461 448 466 463 L516 599 L566 599 L566 425 L410 425Z");
  const thumbLight = gradient(491, 552, 534, 518, ["#af452a", "#e36c40", "#fc9562", "#ffba80"]);
  const padLight = gradient(465, 478, 505, 531, ["#ffce98", "#ffab73", "#f58452"]);
  function thumb(time) {
    // Подушечка касается стекла, скользит вверх, приподнимается
    // и возвращается. Сустав разгибается с небольшой задержкой.
    const contact = ramp(time, 0, 145) - ramp(time, 710, 866);
    const stroke = ramp(time, 145, 395);
    const lift = ramp(time, 380, 520);
    const back = ramp(time, 506, 866);
    const reach = stroke - back;
    const bend = ramp(time, 185, 450) - ramp(time, 532, 858);
    const air = lift - back;
    const tipX = 483 - 31 * reach + 23 * air + 10 * (1 - contact);
    const tipY = 534 - 73 * reach - 11 * (1 - contact);
    const jointX = 521 - 20 * bend + 8 * air;
    const jointY = 536 - 38 * bend;
    ctx.save();
    ctx.clip(behindPhone);
    ctx.lineJoin = "round";
    const finger = new Path2D();
    finger.moveTo(477, 595);
    finger.bezierCurveTo(482, 568, jointX - 18, jointY + 27, jointX - 19, jointY + 6);
    finger.bezierCurveTo(jointX - 19, jointY - 5, tipX - 11, tipY + 13, tipX - 13, tipY + 1);
    finger.bezierCurveTo(tipX - 16, tipY - 15, tipX - 3, tipY - 23, tipX + 10, tipY - 17);
    finger.bezierCurveTo(tipX + 19, tipY - 14, jointX + 14, jointY - 23, jointX + 15, jointY);
    finger.bezierCurveTo(jointX + 17, jointY + 28, 526, 574, 509, 590);
    finger.quadraticCurveTo(491, 598, 477, 595);
    paint(finger, thumbLight, "#5b1d16", 2.5);
    ctx.clip(finger);
    const pad = new Path2D();
    pad.moveTo(tipX - 18, tipY - 22);
    pad.lineTo(jointX + 22, jointY - 27);
    pad.lineTo(jointX + 18, jointY + 5);
    pad.quadraticCurveTo(jointX, jointY - 10, jointX - 16, jointY + 5);
    pad.lineTo(tipX - 23, tipY + 10);
    paint(pad, padLight);
    const crease = new Path2D();
    crease.moveTo(jointX - 7, jointY + 1);
    crease.quadraticCurveTo(jointX + 3, jointY - 6, jointX + 9, jointY);
    crease.moveTo(jointX - 3, jointY + 4);
    crease.lineTo(jointX + 3, jointY + 2);
    paint(crease, null, "#ba5435", 1.4);
    const rim = new Path2D();
    rim.moveTo(tipX + 2, tipY - 15);
    rim.bezierCurveTo(tipX + 13, tipY - 12, jointX + 10, jointY - 20, jointX + 12, jointY - 2);
    paint(rim, null, "#ffe4aa", 1.8);
    ctx.restore();

    // Короткий отсвет прокручиваемой страницы на кромке и две линии взмаха.
    if (time > 145 && time < 565) {
      const shine = ramp(time, 145, 272) - ramp(time, 353, 565);
      ctx.save();
      ctx.globalAlpha = shine;
      const light = new Path2D("M464 466 L492 541");
      paint(light, null, "#fff9db", 2.7);
      const tick = new Path2D();
      const y = 540 - 79 * stroke;
      tick.moveTo(547, y + 49);
      tick.quadraticCurveTo(546, y + 24, 528, y + 9);
      tick.moveTo(559, y + 31);
      tick.lineTo(551, y + 15);
      paint(tick, null, "#913d31", 3.6);
      ctx.restore();
    }
  }

  // Все времена в миллисекундах активной сцены. Одна очередь для
  // обеих поз, чтобы быстрые клики не запускали независимые циклы.
  let pose = "reading";
  let blinkAt = 1720, blinkLength = 285, secondBlink = false;
  let swipeAt = 640, gazeAt = 0, glance = 0, fromGlance = 0;
  let now = 0, last = 0, timer, frame;
  let previousState = "";
  const dialog = document.querySelector("dialog");

  function draw() {
    const lookingUp = pose !== "reading";
    const blink = (now - blinkAt) / blinkLength;
    const shut = ramp(blink, 0, .28) - ramp(blink, .48, 1);
    const swipe = now - swipeAt;
    const following = ramp(swipe, 140, 400) - ramp(swipe, 600, 930);
    const dx = mix(fromGlance, glance, ramp(now - gazeAt, 0, 82)) - 2 * following - (pose === "aside" ? 10 : 0);
    const dy = pose === "aside" ? 5 : -3.2 * following;
    const thumbFrame = lookingUp ? 0 : Math.max(0, Math.min(swipe, 866));
    const key = [lookingUp, shut, dx, dy, thumbFrame].join("/");
    if (previousState === key) return;
    previousState = key;
    ctx.clearRect(400, 220, 350, 390);
    thumb(thumbFrame);
    const eyes = lookingUp ? talkingEyes : readingEyes;
    for (const shape of eyes) eye(shape, shut, dx, dy);
  }

  function tick(stamp) {
    now += stamp - last;
    last = stamp;
    if (now >= blinkAt + blinkLength) {
      const double = !secondBlink && Math.random() < .18;
      blinkAt = now + (double ? 98 : between(2250, 4400));
      blinkLength = double ? 204 : between(250, 355);
      secondBlink = double;
    }
    if (now - gazeAt > 1140) {
      gazeAt = now;
      fromGlance = glance;
      glance = (glance > 0 ? -1 : 1) * between(1.3, pose === "reading" ? 3.3 : 2);
    }
    if (pose === "reading" && now > swipeAt + 930) {
      swipeAt = now + between(1580, 3380);
    }
    draw();
    const next = Math.min(blinkAt, pose === "reading" ? swipeAt : Infinity, gazeAt + 1140);
    const moving = now >= next || now - gazeAt < 90;
    if (moving) frame = requestAnimationFrame(tick);
    else timer = setTimeout(() => { frame = requestAnimationFrame(tick); }, next - now);
  }

  function refresh() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      ctx.clearRect(0, 0, 1254, 1254);
      if (pose === "aside") {
        for (const shape of talkingEyes) eye(shape, 0, -10, 5);
      } else if (pose === "sigh") {
        for (const shape of talkingEyes) eye(shape, 1, 0, 0);
      }
      previousState = "";
    } else if (!document.hidden && !dialog.open) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
  new MutationObserver(refresh).observe(dialog, { attributes: true, attributeFilter: ["open"] });
  refresh();

  return {
    setPose(value = "up") {
      if (pose === value) return;
      pose = value;
      actor.classList.toggle("looking-up", pose !== "reading");
      // На вздохе глаза открываются только к концу паузы.
      blinkLength = pose === "sigh" ? 1250 : pose === "reading" ? 262 : 305;
      blinkAt = now + (pose === "reading" ? 1120 : -78);
      secondBlink = false;
      swipeAt = now;
      gazeAt = now;
      fromGlance = glance = 0;
      if (!reduced.matches) draw();
      refresh();
    }
  };
}
