"use strict";

// Пробный выпуск за 18 декабря 2026 года.
const news = [
  {
    title: "В Оклахоме двум обезьянам построили квартиру",
    reply: "Я дал вам эволюцию, чтобы в итоге обезьяны жили лучше половины человечества?",
    source: "https://www.aol.com/articles/family-builds-custom-apartment-pet-000000000.html"
  },
  {
    title: "Победителю марафона в IKEA пришлось самому собрать медаль",
    reply: "Я так Адама собирал.",
    afterPause: "Смотрю — ребро лишнее.",
    source: "https://www.aol.com/articles/ikea-marathon-runners-assemble-own-220100000.html"
  },
  {
    title: "Жительница Сиэтла собрала 12 209 резиновых уток",
    reply: "Ной, сотри, что ты там печатаешь.",
    afterPause: "Они не тонут.",
    pose: "aside",
    source: "https://oxu.az/ru/v-mire/amerikanka-sharlotta-li-sobrala-rekordnuyu-kollekciyu-iz-12-209-rezinovyh-utok-foto"
  },
  {
    title: "Хотела сделать вид, что глотает кольцо подруги, и проглотила",
    reply: "Змей, можешь брать отпуск. Они дальше сами.",
    pose: "sigh",
    source: "https://www.aol.com/articles/woman-accidentally-swallows-her-best-111557000.html"
  },
  {
    title: "Зонд NASA изучил Землю с расстояния в миллионы километров",
    reply: "С такого расстояния мне тоже всё нравится.",
    pose: "reading",
    source: "https://texno.novyny.live/ru/zond-nasa-vzglianul-na-zemliu-glazami-inoplanetnogo-astronoma-360216.html"
  },
  {
    title: "Глухой кот Пончик установил рекорд громкости мяуканья — 82,7 дБ",
    reply: "Так вот кто мне третий месяц снизу орёт.",
    source: "https://www.hindustantimes.com/trending/deaf-cat-donut-sets-guinness-record-with-82-7-decibel-meow-becomes-worlds-loudest-cat-101797594876033.html"
  },
  {
    title: "На видео робот на коленях просит у прохожих денег на зарядку",
    reply: "Ну вот.",
    afterPause: "Первая молитва с QR-кодом.",
    source: "https://www.gadgetking.com/2026/12/18/robot-begging-chengdu-unitree-g1/"
  },
  {
    title: "98-летний британец отжался 25 раз подряд и установил рекорд",
    reply: "А я вчера зевнул.",
    afterPause: "Теперь налево поворачиваюсь всем телом.",
    pose: "sigh",
    source: "https://gooday.kz/news/e3e5fa3b45f7-98-letniy-britanets-otzhalsya-25-raz-podryad-i-popal-v-knigu-rekordov"
  },
  {
    title: "В Теннесси рождественский парад возглавил бутерброд с колбасой",
    reply: "Моисей, спускайся. Они опять.",
    pose: "aside",
    source: "https://production-blue.uexpress.com/oddities/news-of-the-weird/2026/12/18"
  },
  {
    title: "В школе Ипсуича ученикам запретили догонялки из-за споров",
    reply: "Следующими запретите прятки. Вдруг кого-нибудь не найдут и он расстроится.",
    source: "https://www.mirror.co.uk/news/uk-news/primary-school-bans-playground-games-37991808"
  },
  {
    title: "В Калифорнии морской лев устроился на диване в чужом дворе",
    reply: "Подвинься.",
    pose: "reading",
    source: "https://parade.com/news/california-byron-contra-costa-county-sea-lion-sandhill-highway-red-couch-marine-mammal-center-chp"
  },
  {
    title: "Американский ортодонт выступил со стендапом на вершине Килиманджаро",
    reply: "Спросил, есть ли в зале верующие.",
    afterPause: "Я кашлянул.",
    source: "https://radioessentials.com/daily-prep-sheet/friday-18-december-2026/"
  },
  {
    title: "Учёные сделали ёлку из 39 атомов углерода и научились менять её цвет",
    reply: "Ладно, пусть живут. Хочу посмотреть, как они будут выносить её в марте.",
    source: "https://physicsworld.com/a/festive-physics-from-the-worlds-smallest-christmas-tree-to-ultraviolet-deer/"
  },
  {
    title: "Учёные опознали редкую акулу по любительским роликам на YouTube",
    reply: "Меня тоже раз сняли. Хорошо, регистратор по кругу пишет.",
    pose: "reading",
    source: "https://www.rbc.ru/life/news/6b25335d0d1c776cf5687700"
  },
  {
    title: "В Мичигане Санта-Клаусов учат правильно говорить «Хо-хо-хо»",
    reply: "А на меня где учат? Я, походу, что-то пропустил.",
    source: "https://www.theguardian.com/lifeandstyle/2026/dec/18/experience-run-worlds-oldest-santa-school"
  },
  {
    title: "По усам морских котиков учёные узнают, как менялся океан",
    reply: "А по бороде они тоже могут?..",
    afterPause: "Где у меня бритва?",
    source: "https://www.vokrugsveta.ru/news/morskie-kotiki-khranyat-v-usakh-letopis-okeana-i-uchenye-pridumali-kak-ee-prochitat-id76842122/"
  },
  {
    title: "В Уэст-Уорике полиция раздала водителям по 100 долларов вместо штрафов",
    reply: "Гавриил, там какой-то баг в экономике. Не исправляй.",
    pose: "aside",
    source: "https://wgxa.tv/news/nation-world/west-warwick-rhode-island-police-surprise-drivers-with-100-dollars-instead-of-tickets-vfw-post-449-vba-veterans-fundraiser-minor-infractions-christmas-gifts"
  },
  {
    title: "В больнице на Тайване нарядили ёлку из трёх тысяч желчных камней",
    reply: "Верните ёлку из атомов.",
    afterPause: "Я сам её вынесу.",
    pose: "sigh",
    source: "https://www.techtimes.co.uk/taiwan-hospital-gallstone-christmas-attraction-1811247"
  },
  {
    title: "На Аляске драку двух лосей прервала новогодняя гирлянда",
    reply: "А если вдоль всех границ такую повесить?",
    source: "https://www.kq98.com/2026/12/18/moose-fight-tangled-christmas-lights/"
  },
  {
    title: "Зонд «Гера» снял кратер на астероиде после удара аппарата NASA",
    reply: "Динозавры уже пятый раз просят включить повтор.",
    source: "https://prokosmos.ru/2026/12/18/zond-hera-rassmotrel-asteroid-dimorf-s-rasstoyaniya-17-km-i-uvidel-sledi-udara-zonda-nasa"
  },
  {
    title: "Петербуржец попросил Деда Мороза на день вернуть его в 1986-й к бабушке и дедушке",
    reply: "Гавриил, поставь ему этот сон.",
    afterPause: "И выключи будильник.",
    pose: "reading",
    source: "https://iom.anketolog.ru/2026/12/17/pisma-dedu-morozu-2027"
  }
];

const $ = selector => document.querySelector(selector);
const scene = $(".scene");
const godCel = $(".actor .cel");
const god = animateGod(godCel);
const soundButton = $(".sound");
const clockInfo = $("dialog");
let index = 0;
let speaking = false;
let sound = true;
let audio;

// У табло и пояснения одно сохранённое показание. Лента его не меняет.
function showClock(time) {
  const segments = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
  const strokes = {
    a: "6,4 24,4", b: "26,7 26,23", c: "26,29 26,45", d: "6,48 24,48",
    e: "4,29 4,45", f: "4,7 4,23", g: "6,26 24,26"
  };
  let x = 1;
  const svg = $("#digits");
  for (const digit of time) {
    const colon = digit === ":";
    const marks = colon ? '<circle cx="7" cy="17" r="3.3"/><circle cx="7" cy="35" r="3.3"/>'
      : Array.from(digit === "-" ? "g" : segments[digit], s => '<polyline points="' + strokes[s] + '" stroke="#ff5149" stroke-width="5.6" stroke-linecap="round"/>').join("");
    svg.insertAdjacentHTML("beforeend", '<g transform="translate(' + x + ' 0)">' + marks + '</g>');
    x += colon ? 15 : 35;
  }
}

function setClockReading(data) {
  const seconds = data?.secondsToMidnight;
  const checked = new Date(data?.checkedAt);
  if (!Number.isInteger(seconds) || seconds < 1 || seconds >= 86400 || !Number.isFinite(checked.getTime())) {
    showClock("--:--:--");
    $("#clock-reading p").textContent = "Показание недоступно";
    clockInfo.querySelector("small").hidden = true;
    return;
  }

  const time = new Date((86400 - seconds) * 1000).toISOString().slice(11, 19);
  showClock(time);
  $(".clock").setAttribute("aria-label", "Часы Судного дня, " + time + ". Что это значит?");
  $("#clock-seconds").textContent = seconds.toLocaleString("ru-RU", {
    style: "unit", unit: "second", unitDisplay: "long"
  });
  const date = clockInfo.querySelector("time");
  date.dateTime = data.checkedAt;
  date.textContent = checked.toLocaleDateString("ru-RU", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  });
  clockInfo.querySelector("a").href = data.sourceUrl;
}
setClockReading(window.BOG_CLOCK);

$(".clock").onclick = () => clockInfo.showModal();
clockInfo.onclick = event => {
  if (event.target !== clockInfo) return;
  const rect = clockInfo.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) clockInfo.close();
};

// Короткий свисток с изменением высоты звука. Контекст открывается по нажатию.
function play(notes) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!sound || !Context) return;
  audio ??= new Context();
  if (audio.state === "suspended") audio.resume();
  for (const [delay, start, end, duration] of notes) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + delay;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration * .78);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(.105, t + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration);
  }
}
const flip = [[0, 340, 800, .11], [.055, 590, 990, .14]];
const ding = [[0, 880, 880, .1], [.09, 1175, 1175, .16]];
const sigh = [[0, 245, 215, .17], [.15, 195, 74, .73]];
const quips = [
  [[0, 290, 530, .13], [.13, 420, 88, .47]],
  [[0, 180, 95, .19], [.15, 320, 130, .34]],
  [[0, 430, 280, .16], [.13, 365, 215, .16], [.29, 250, 88, .31]]
];
soundButton.onclick = () => {
  sound = !sound;
  soundButton.setAttribute("aria-pressed", String(sound));
  soundButton.title = sound ? "Выключить звук" : "Включить звук";
  if (!sound && audio) audio.suspend();
  if (sound) play(flip);
};

function showLine(element, text, afterPause) {
  element.textContent = text;
  if (!afterPause) return;
  const ending = document.createElement("span");
  ending.className = "after-pause";
  ending.textContent = " " + afterPause;
  element.append(ending);
}

function render() {
  const item = news[index];
  $(".headline").textContent = item.title;
  $(".source").href = item.source;
  $(".progress").textContent = (index + 1) + " / " + news.length;
  showLine($("#quote"), speaking ? item.reply : "", speaking && item.afterPause);
  $("#label").textContent = !speaking ? "Показать Богу" : index === news.length - 1 ? "Сначала" : "Дальше";
  scene.classList.toggle("speaking", speaking);
  god.setPose(speaking ? item.pose : "reading");
}
$("#action").onclick = () => {
  if (speaking) index = (index + 1) % news.length;
  speaking = !speaking;
  render();
  if (!speaking) return play(flip);
  const { pose } = news[index];
  if (pose === "reading") return;
  play(pose === "sigh" ? sigh : quips[index % quips.length]);
};
render();

// Пролог и короткие автоматические сценки с Ноем.
const intro = $("#intro");
const introPanel = $("#intro-dialogue");
const introNext = $("#intro-next");
const introSkip = $("#intro-skip");
const introLine = $("#intro-line");
const introSpeaker = $("#intro-speaker");
const phoneProof = $(".phone-proof");
const phoneSender = $("#phone-sender");
const phoneMessage = $("#phone-message");
const phoneTime = $("#phone-time");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const AUTO_SCENE_DELAY = 60000;
const AUTO_SCENE_ARRIVAL = 700;

const introPhone = { sender: "Бог", message: "Построй ковчег", time: "03:17" };
const arkRulePhone = { sender: "Бог", message: "Всякой твари — по паре", time: "03:18" };

const introBeats = [
  { speaker: "Бог", text: "Ной, зачем ты строил этот чёртов ковчег?", beat: "question" },
  { speaker: "Ной", text: "Так ты сам же сказал. Я теперь всё сохраняю.", beat: "phone", phone: introPhone },
  { speaker: "Бог", text: "Да?..", afterPause: "Ну ладно…", beat: "retreat" }
];

// Время каждой реплики задано в миллисекундах. Это именно пауза для чтения:
// игрок не нажимает кнопки, сценка сама возвращает его к новостям.
const autoScenes = [
  {
    title: "Комары",
    beats: [
      { speaker: "Ной", text: "Я всех взял, как ты сказал. По паре.", beat: "noah", duration: 2000 },
      { speaker: "Бог", text: "И комаров?", beat: "question", duration: 1200 },
      { speaker: "Ной", text: "А что, не надо было?", beat: "noah", duration: 1500 },
      { speaker: "Бог", text: "Написано: «всякой твари — по паре».", beat: "phone", phone: arkRulePhone, duration: 2200 },
      { speaker: "Бог", text: "Ладно. Пусть летят.", beat: "phone", phone: arkRulePhone, duration: 1500 }
    ]
  },
  {
    title: "Потоп",
    beats: [
      { speaker: "Ной", text: "Ну и когда потоп?", beat: "noah", duration: 1700 },
      { speaker: "Бог", text: "В четверг.", beat: "question", duration: 1300 },
      { speaker: "Ной", text: "Ты же говорил, через сто сорок лет.", beat: "noah", duration: 2500 },
      { speaker: "Бог", text: "Я устал ждать.", beat: "question", duration: 1800 }
    ]
  },
  {
    title: "Голубь",
    beats: [
      { speaker: "Ной", text: "Голубь вернулся.", beat: "noah", duration: 1700 },
      { speaker: "Бог", text: "С оливковой веткой?", beat: "question", duration: 1700 },
      { speaker: "Ной", text: "С айфоном.", beat: "noah", duration: 1500 },
      { speaker: "Бог", text: "Значит, суша. И там опять новости.", beat: "question", duration: 2500 }
    ]
  },
  {
    title: "Соседи",
    beats: [
      { speaker: "Ной", text: "Соседи спрашивают, что я строю.", beat: "noah", duration: 2000 },
      { speaker: "Бог", text: "А ты что сказал?", beat: "question", duration: 1400 },
      { speaker: "Ной", text: "Что по заказу свыше. Просили передать, чтобы я съехал.", beat: "noah", duration: 2800 },
      { speaker: "Бог", text: "Скажи, что скоро освободится место.", beat: "question", duration: 2100 }
    ]
  }
];

let introMode = "off";
let currentBeats = introBeats;
let introStep = 0;
let introActive = false;
let introTimer;
let autoBeatTimer;
let autoArrivalTimer;
let autoSceneIndex = 0;
let autoElapsed = 0;
let lastAutoTick = performance.now();
let returnFocus = null;
let savedScroll = { x: 0, y: 0 };

function showIntroBeat() {
  const beat = currentBeats[introStep];
  const phoneWasVisible = !phoneProof.hidden;
  introSpeaker.textContent = beat.speaker;
  showLine(introLine, beat.text, beat.afterPause);
  intro.dataset.beat = beat.beat;
  intro.dataset.speaker = beat.speaker === "Ной" ? "noah" : "god";
  intro.dataset.pose = beat.phone ? "phone" : beat.speaker === "Ной" ? "shrug" : "ark";
  god.setPose(beat.beat === "retreat" ? "reading" : "aside");

  introLine.classList.remove("line-in");
  void introLine.offsetWidth;
  introLine.classList.add("line-in");

  phoneProof.hidden = !beat.phone;
  if (beat.phone) {
    phoneSender.textContent = beat.phone.sender;
    phoneMessage.textContent = beat.phone.message;
    phoneTime.textContent = beat.phone.time;
    if (!phoneWasVisible && (introMode !== "auto" || audio)) play(ding);
  }

  if (introMode === "prologue") {
    $("#intro-next-label").textContent = introStep === currentBeats.length - 1 ? "К новостям" : "Дальше";
  }
}

function beginScene(mode) {
  introMode = mode;
  introActive = true;
  intro.hidden = false;
  intro.classList.remove("intro-leaving");
  intro.dataset.mode = mode;
  document.body.classList.add("intro-on");
  scene.inert = true;
  scene.setAttribute("aria-hidden", "true");
  $(".intro-god").append(godCel);
}

function startIntro() {
  currentBeats = introBeats;
  introStep = 0;
  returnFocus = null;
  intro.classList.remove("intro--auto", "is-arriving");
  intro.setAttribute("aria-label", "Пролог");
  beginScene("prologue");
  showIntroBeat();
  requestAnimationFrame(() => introNext.focus({ preventScroll: true }));
}

function nextAutoBeat() {
  if (!introActive || introMode !== "auto") return;
  if (introStep >= currentBeats.length - 1) {
    closeScene();
    return;
  }
  introStep += 1;
  showIntroBeat();
  autoBeatTimer = setTimeout(nextAutoBeat, currentBeats[introStep].duration);
}

function startAutoScene() {
  if (introActive || introMode !== "off") return;
  const sceneData = autoScenes[autoSceneIndex];
  currentBeats = sceneData.beats;
  introStep = 0;
  autoElapsed = 0;
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  savedScroll = { x: window.scrollX, y: window.scrollY };
  intro.classList.add("intro--auto", "is-arriving");
  intro.setAttribute("aria-label", `Сценка «${sceneData.title}»`);
  beginScene("auto");
  showIntroBeat();
  introPanel.focus({ preventScroll: true });

  autoArrivalTimer = setTimeout(() => {
    if (!introActive || introMode !== "auto") return;
    intro.classList.remove("is-arriving");
    introPanel.focus({ preventScroll: true });
    autoBeatTimer = setTimeout(nextAutoBeat, currentBeats[introStep].duration);
  }, reducedMotion.matches ? 0 : AUTO_SCENE_ARRIVAL);
}

function closeScene() {
  if (!introActive) return;
  const closingMode = introMode;
  introActive = false;
  clearTimeout(introTimer);
  clearTimeout(autoBeatTimer);
  clearTimeout(autoArrivalTimer);
  intro.classList.remove("is-arriving");
  intro.classList.add("intro-leaving");
  introNext.blur();
  introSkip.blur();
  introPanel.blur();

  introTimer = setTimeout(() => {
    intro.hidden = true;
    phoneProof.hidden = true;
    $(".actor").append(godCel);
    god.setPose(speaking ? news[index].pose : "reading");
    intro.classList.remove("intro-leaving", "intro--auto");
    intro.dataset.mode = "off";
    document.body.classList.remove("intro-on");
    scene.inert = false;
    scene.removeAttribute("aria-hidden");
    if (closingMode === "auto") {
      window.scrollTo(savedScroll.x, savedScroll.y);
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      else $("#action").focus({ preventScroll: true });
      autoSceneIndex = (autoSceneIndex + 1) % autoScenes.length;
    } else {
      window.scrollTo(0, 0);
      $("#action").focus({ preventScroll: true });
    }
    introMode = "off";
    returnFocus = null;
    autoElapsed = 0;
    lastAutoTick = performance.now();
  }, reducedMotion.matches ? 0 : 350);
}

introNext.onclick = () => {
  if (!introActive || introMode !== "prologue") return;
  if (introStep < currentBeats.length - 1) {
    introStep += 1;
    showIntroBeat();
  } else {
    closeScene();
  }
};
introSkip.onclick = () => {
  if (introMode === "prologue") closeScene();
};
document.addEventListener("keydown", event => {
  if (!introActive || event.key !== "Escape") return;
  event.preventDefault();
  closeScene();
});

function tickAutoClock() {
  const now = performance.now();
  const elapsed = Math.min(1000, Math.max(0, now - lastAutoTick));
  lastAutoTick = now;
  if (introMode !== "off" || document.hidden || clockInfo.open) return;
  autoElapsed += elapsed;
  if (autoElapsed < AUTO_SCENE_DELAY) return;
  if (speaking) {
    autoElapsed = AUTO_SCENE_DELAY;
    return;
  }
  autoElapsed = 0;
  startAutoScene();
}
setInterval(tickAutoClock, 250);
document.addEventListener("visibilitychange", () => {
  lastAutoTick = performance.now();
});

startIntro();
