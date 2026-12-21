(function () {
  'use strict';

  const H = window.PrincessHoroscope;
  if (!H) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SOUND_KEY = 'princess-horoscope-sound';
  const MONTHS_GENITIVE = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];
  const WEEKDAYS = [
    'воскресенье', 'понедельник', 'вторник', 'среда',
    'четверг', 'пятница', 'суббота'
  ];

  const els = {
    soundButton: document.getElementById('soundButton'),
    magicOpen: document.getElementById('magicOpen'),
    prevDay: document.getElementById('prevDay'),
    nextDay: document.getElementById('nextDay'),
    dateInput: document.getElementById('dateInput'),
    dayOverline: document.getElementById('dayOverline'),
    dayMain: document.getElementById('dayMain'),
    wheel: document.getElementById('wheel'),
    wheelLines: document.getElementById('wheelLines'),
    wheelLabels: document.getElementById('wheelLabels'),
    hubGlyph: document.getElementById('hubGlyph'),
    hubName: document.getElementById('hubName'),
    wheelCaption: document.getElementById('wheelCaption'),
    randomButton: document.getElementById('randomButton'),
    reading: document.getElementById('reading'),
    readingEmpty: document.getElementById('readingEmpty'),
    readingResult: document.getElementById('readingResult'),
    issueStamp: document.getElementById('issueStamp'),
    resultSymbol: document.getElementById('resultSymbol'),
    resultName: document.getElementById('resultName'),
    resultRange: document.getElementById('resultRange'),
    resultElement: document.getElementById('resultElement'),
    elementBadge: document.querySelector('.element-badge'),
    verdict: document.getElementById('verdict'),
    scoreCharm: document.getElementById('scoreCharm'),
    scoreDrama: document.getElementById('scoreDrama'),
    scoreLuck: document.getElementById('scoreLuck'),
    heartText: document.getElementById('heartText'),
    deedText: document.getElementById('deedText'),
    shineText: document.getElementById('shineText'),
    adviceText: document.getElementById('adviceText'),
    shareButton: document.getElementById('shareButton'),
    selectionStatus: document.getElementById('selectionStatus'),
    toast: document.getElementById('toast'),
    magicDialog: document.getElementById('magicDialog'),
    magicClose: document.getElementById('magicClose'),
    magicCloseX: document.getElementById('magicCloseX')
  };

  const ELEMENT_KEYS = { 'огонь': 'fire', 'земля': 'earth', 'воздух': 'air', 'вода': 'water' };

  const state = {
    dateKey: H.toLocalDateKey(new Date()),
    signId: null
  };

  let signButtons = [];
  let toastTimer = 0;
  let audioContext = null;
  let audioGraph = null;
  let soundOn = true;

  try {
    if (window.localStorage.getItem(SOUND_KEY) === 'off') soundOn = false;
  } catch (_) {
    /* локальный файл может запрещать localStorage — звук просто останется включённым */
  }

  /* ---------- Даты и текст ---------- */

  function getTodayKey() {
    return H.toLocalDateKey(new Date());
  }

  function isFutureDate(dateKey) {
    return dateKey > getTodayKey();
  }

  function dateFromKey(key) {
    const parts = key.split('-').map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }

  function formatLongDate(key) {
    const parts = key.split('-').map(Number);
    return parts[2] + ' ' + MONTHS_GENITIVE[parts[1] - 1] + ' ' + parts[0];
  }

  function formatStamp(key) {
    return key.split('-').reverse().join('.');
  }

  function weekdayName(key) {
    return WEEKDAYS[dateFromKey(key).getUTCDay()];
  }

  function relativeDayLabel(key) {
    const diff = H.dayNumber(key) - H.dayNumber(H.toLocalDateKey(new Date()));
    const day = weekdayName(key);
    if (diff === 0) return 'сегодня · ' + day;
    if (diff === -1) return 'вчера · ' + day;
    if (diff === -2) return 'позавчера · ' + day;
    return day;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function decorateVerdict(value) {
    return escapeHtml(value).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
  }

  function plainText(value) {
    return String(value).replace(/\*/g, '');
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- Колесо ---------- */

  function polar(radius, degreesFromTop) {
    const radians = degreesFromTop * Math.PI / 180;
    return {
      x: 400 + radius * Math.sin(radians),
      y: 400 - radius * Math.cos(radians)
    };
  }

  function svgElement(name, attributes) {
    const node = document.createElementNS(SVG_NS, name);
    Object.keys(attributes || {}).forEach(function (key) {
      node.setAttribute(key, String(attributes[key]));
    });
    return node;
  }

  function buildWheel() {
    const outerRadius = 372;
    const innerRadius = 214;
    const labelRadius = 304;
    const steps = 8;
    const fragment = document.createDocumentFragment();
    const lines = document.createDocumentFragment();

    H.SIGNS.forEach(function (sign, index) {
      const start = index * 30 - 15;
      const end = index * 30 + 15;
      const points = [];
      for (let step = 0; step <= steps; step += 1) {
        const point = polar(outerRadius, start + (end - start) * step / steps);
        points.push((point.x / 800 * 100).toFixed(3) + '% ' + (point.y / 800 * 100).toFixed(3) + '%');
      }
      for (let step = steps; step >= 0; step -= 1) {
        const point = polar(innerRadius, start + (end - start) * step / steps);
        points.push((point.x / 800 * 100).toFixed(3) + '% ' + (point.y / 800 * 100).toFixed(3) + '%');
      }
      const polygon = 'polygon(' + points.join(', ') + ')';
      const labelPoint = polar(labelRadius, index * 30);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sign';
      button.dataset.sign = sign.id;
      button.style.clipPath = polygon;
      button.style.setProperty('-webkit-clip-path', polygon);
      button.style.setProperty('--x', (labelPoint.x / 800 * 100).toFixed(3) + '%');
      button.style.setProperty('--y', (labelPoint.y / 800 * 100).toFixed(3) + '%');
      button.setAttribute('aria-label', sign.name + ', ' + sign.range + '. Стихия — ' + sign.element + '.');
      button.setAttribute('aria-pressed', 'false');

      const inner = document.createElement('span');
      inner.className = 'sign-inner';

      const glyph = document.createElement('span');
      glyph.className = 'sign-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = sign.symbol;

      const name = document.createElement('span');
      name.className = 'sign-name';
      name.textContent = sign.name;

      const range = document.createElement('span');
      range.className = 'sign-range';
      range.textContent = sign.range;

      inner.append(glyph, name, range);
      button.append(inner);
      button.addEventListener('click', function () {
        selectSign(sign.id, { scroll: true });
      });
      fragment.append(button);
    });

    els.wheelLabels.replaceChildren(fragment);
    signButtons = Array.from(els.wheelLabels.querySelectorAll('.sign'));

    for (let index = 0; index < 12; index += 1) {
      const angle = index * 30 - 15;
      const from = polar(innerRadius, angle);
      const to = polar(outerRadius, angle);
      lines.append(svgElement('line', {
        x1: from.x.toFixed(2),
        y1: from.y.toFixed(2),
        x2: to.x.toFixed(2),
        y2: to.y.toFixed(2),
        stroke: '#2b1234',
        'stroke-opacity': '.34',
        'stroke-width': '1.4'
      }));

      const dot = polar(382, angle);
      lines.append(svgElement('circle', {
        cx: dot.x.toFixed(2),
        cy: dot.y.toFixed(2),
        r: '4.4',
        fill: '#ffe05a',
        stroke: '#2b1234',
        'stroke-width': '1.8'
      }));
    }

    els.wheelLines.replaceChildren(lines);
  }

  function updateWheelState() {
    const hasChoice = Boolean(state.signId);
    els.wheel.classList.toggle('has-choice', hasChoice);

    signButtons.forEach(function (button) {
      const active = button.dataset.sign === state.signId;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const captionSpan = els.wheelCaption.querySelector('span');
    if (hasChoice) {
      const sign = H.getSign(state.signId);
      els.hubGlyph.textContent = sign.symbol;
      els.hubName.textContent = sign.name;
      if (captionSpan) {
        captionSpan.textContent = 'Звёзды уже нашептали. Остальные знаки скромно ждут своей очереди';
      }
    } else if (captionSpan) {
      captionSpan.textContent = 'Нажми на свой знак — и посмотрим, что скажут звёзды';
    }
  }

  /* ---------- Письмо ---------- */

  function updateDateUI() {
    const today = getTodayKey();
    const atLatest = state.dateKey >= today;
    els.dayOverline.textContent = relativeDayLabel(state.dateKey);
    els.dayMain.textContent = formatLongDate(state.dateKey);
    els.dateInput.value = state.dateKey;
    els.dateInput.max = today;
    els.issueStamp.textContent = formatStamp(state.dateKey);
    els.nextDay.disabled = atLatest;
    els.nextDay.setAttribute('title', atLatest ? 'Завтрашний номер ещё не вышел' : 'Следующий день');
    els.nextDay.setAttribute('aria-label', atLatest
      ? 'Следующий день недоступен: завтрашний номер ещё не вышел'
      : 'Следующий день');
  }

  function setStatus(message) {
    els.selectionStatus.textContent = '';
    window.setTimeout(function () {
      els.selectionStatus.textContent = message;
    }, 20);
  }

  function retriggerReveal() {
    els.reading.classList.remove('is-revealing');
    void els.reading.offsetWidth;
    els.reading.classList.add('is-revealing');
  }

  function renderReading(animate) {
    if (!state.signId) {
      renderEmpty();
      return;
    }

    const sign = H.getSign(state.signId);
    const forecast = H.getHoroscope(state.dateKey, state.signId);

    els.resultSymbol.textContent = sign.symbol;
    els.resultName.textContent = sign.name;
    els.resultRange.textContent = sign.range;
    els.resultElement.textContent = sign.element;
    els.elementBadge.dataset.element = ELEMENT_KEYS[sign.element] || 'air';
    els.verdict.innerHTML = decorateVerdict(forecast.verdict);
    els.scoreCharm.textContent = String(forecast.scores.charm);
    els.scoreDrama.textContent = String(forecast.scores.drama);
    els.scoreLuck.textContent = String(forecast.scores.luck);
    els.heartText.textContent = forecast.heart;
    els.deedText.textContent = forecast.deed;
    els.shineText.textContent = forecast.shine;
    els.adviceText.textContent = forecast.advice;

    els.readingEmpty.hidden = true;
    els.readingResult.hidden = false;
    els.shareButton.disabled = false;
    els.reading.setAttribute('aria-label', 'Прогноз для знака ' + sign.name + ' на ' + formatLongDate(state.dateKey));

    if (animate) retriggerReveal();
  }

  function renderEmpty() {
    els.readingEmpty.hidden = false;
    els.readingResult.hidden = true;
    els.shareButton.disabled = true;
    els.reading.classList.remove('is-revealing');
    els.reading.setAttribute('aria-label', 'Твой прогноз');
  }

  function updateUrl() {
    try {
      const url = new URL(window.location.href);
      if (state.signId) url.searchParams.set('sign', state.signId);
      else url.searchParams.delete('sign');
      if (!state.signId && state.dateKey === getTodayKey()) url.searchParams.delete('date');
      else url.searchParams.set('date', state.dateKey);
      window.history.replaceState(null, '', url);
    } catch (_) {
      /* file:// в некоторых браузерах не разрешает менять query — не мешаем игре */
    }
  }

  function selectSign(signId, options) {
    const opts = options || {};
    H.getSign(signId);
    const isNewSelection = state.signId !== signId;
    state.signId = signId;

    updateWheelState();
    updateDateUI();
    renderReading(true);
    updateUrl();
    playChime(signId);

    const sign = H.getSign(signId);
    setStatus(sign.name + '. Прогноз на ' + formatLongDate(state.dateKey) + ' готов. ' + plainText(H.getHoroscope(state.dateKey, signId).verdict));

    if (opts.scroll && window.matchMedia('(max-width: 1100px)').matches) {
      window.setTimeout(function () {
        els.reading.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }, isNewSelection ? 140 : 60);
    }
  }

  function changeDate(dateKey, options) {
    const opts = options || {};
    if (!H.isValidDateKey(dateKey) || dateKey === state.dateKey) return;
    if (isFutureDate(dateKey)) {
      showToast('Завтрашний номер ещё не вышел. Доступны сегодня и прошедшие дни.');
      return;
    }
    state.dateKey = dateKey;
    updateDateUI();
    updateUrl();

    if (state.signId) {
      renderReading(opts.animate !== false);
      const sign = H.getSign(state.signId);
      setStatus(sign.name + '. Прогноз на ' + formatLongDate(state.dateKey) + ' готов.');
    } else {
      setStatus('Дата прогноза: ' + formatLongDate(state.dateKey) + '.');
    }
  }

  function shiftDate(days) {
    changeDate(H.shiftDateKey(state.dateKey, days));
  }

  function pickRandomSign() {
    const pool = H.SIGNS.filter(function (sign) { return sign.id !== state.signId; });
    const sign = pool[Math.floor(Math.random() * pool.length)] || H.SIGNS[0];
    selectSign(sign.id, { scroll: true });
  }

  /* ---------- Звук ---------- */

  function saveSoundPreference() {
    try {
      window.localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
    } catch (_) {
      /* без localStorage звук всё равно работает в текущей вкладке */
    }
  }

  function syncSoundButton() {
    const label = soundOn ? 'Выключить звук' : 'Включить звук';
    els.soundButton.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    els.soundButton.setAttribute('aria-label', label);
    els.soundButton.setAttribute('title', label);
  }

  const CHIME_PATTERNS = [
    [0, 4, 7, 12],
    [0, 2, 7, 9],
    [0, 4, 9, 12],
    [0, 2, 4, 7],
    [0, 7, 9, 12],
    [0, 2, 5, 7],
    [0, 4, 7, 11],
    [0, 3, 7, 10],
    [0, 5, 7, 12],
    [0, 2, 7, 12],
    [0, 5, 9, 12],
    [0, 2, 4, 9]
  ];
  const CHIME_ROOTS = {
    aries: 523.25,
    taurus: 493.88,
    gemini: 523.25,
    cancer: 440,
    leo: 523.25,
    virgo: 493.88,
    libra: 523.25,
    scorpio: 440,
    sagittarius: 523.25,
    capricorn: 392,
    aquarius: 493.88,
    pisces: 440
  };

  function createReverbBuffer(context) {
    const rate = context.sampleRate || 44100;
    const length = Math.floor(rate * 1.7);
    const buffer = context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        const fadeIn = Math.min(1, i / (rate * 0.012));
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * fadeIn * (channel === 0 ? 0.85 : 0.7);
      }
    }
    return buffer;
  }

  function ensureAudioGraph(context) {
    if (audioGraph) return audioGraph;
    const master = context.createGain();
    master.gain.value = 0.82;
    master.connect(context.destination);

    let reverb = null;
    try {
      if (typeof context.createConvolver === 'function' && typeof context.createBuffer === 'function') {
        const convolver = context.createConvolver();
        convolver.buffer = createReverbBuffer(context);
        const wet = context.createGain();
        wet.gain.value = 0.24;
        convolver.connect(wet);
        wet.connect(master);
        reverb = convolver;
      }
    } catch (_) {
      reverb = null;
    }

    audioGraph = { master: master, reverb: reverb };
    return audioGraph;
  }

  /* Мягкий стеклянный перезвон: основной тон, октава, тихая квинта и
     тёплый низкий голос. Каждая нота тает отдельно, а лёгкая реверберация
     собирает звук в небольшое «облако». */
  function playBellNote(context, graph, frequency, start, duration, velocity) {
    const partials = [
      { ratio: 1, gain: 0.68, decay: 1, type: 'sine', detune: -2 },
      { ratio: 2, gain: 0.15, decay: 0.6, type: 'sine', detune: 2 },
      { ratio: 3, gain: 0.045, decay: 0.34, type: 'sine', detune: 0 },
      { ratio: 0.5, gain: 0.17, decay: 1.08, type: 'triangle', detune: -1 }
    ];

    partials.forEach(function (partial) {
      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();
      const decay = Math.max(duration * partial.decay, 0.22);

      oscillator.type = partial.type;
      oscillator.frequency.setValueAtTime(frequency * partial.ratio, start);
      oscillator.detune.setValueAtTime(partial.detune, start);

      voiceGain.gain.setValueAtTime(0.0001, start);
      voiceGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity * partial.gain), start + 0.014);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, start + decay);

      oscillator.connect(voiceGain);
      voiceGain.connect(graph.master);
      if (graph.reverb) voiceGain.connect(graph.reverb);

      oscillator.start(start);
      oscillator.stop(start + decay + 0.05);
    });
  }

  function playChime(signId) {
    if (!soundOn) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      document.documentElement.dataset.chime = 'unsupported';
      return;
    }

    try {
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === 'suspended') {
        const resumed = audioContext.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(function () {});
      }

      const graph = ensureAudioGraph(audioContext);
      const foundIndex = H.SIGNS.findIndex(function (sign) { return sign.id === signId; });
      const signIndex = foundIndex < 0 ? 0 : foundIndex;
      const pattern = CHIME_PATTERNS[signIndex % CHIME_PATTERNS.length];
      const root = CHIME_ROOTS[signId] || 523.25;
      const offsets = [0, 0.095, 0.19, 0.3];
      const durations = [0.72, 0.82, 0.92, 1.25];
      const velocities = [0.058, 0.046, 0.052, 0.064];
      const baseTime = audioContext.currentTime + 0.035;

      pattern.forEach(function (semitones, noteIndex) {
        const frequency = root * Math.pow(2, semitones / 12);
        playBellNote(
          audioContext,
          graph,
          frequency,
          baseTime + offsets[noteIndex],
          durations[noteIndex],
          velocities[noteIndex]
        );
      });

      delete document.documentElement.dataset.chimeError;
      document.documentElement.dataset.chime = 'glass';
    } catch (error) {
      document.documentElement.dataset.chime = 'error';
      document.documentElement.dataset.chimeError = error && error.message ? error.message : String(error);
      /* звук — приятный бонус, а не обязательная часть прогноза */
    }
  }

  function toggleSound() {
    soundOn = !soundOn;
    syncSoundButton();
    saveSoundPreference();
    if (soundOn) playChime('libra');
    else showToast('Звук выключен. Звёзды шепчут тихо.');
  }

  /* ---------- Тост и шаринг ---------- */

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 3000);
  }

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    document.body.append(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {
      copied = false;
    }
    area.remove();
    return copied;
  }

  const SHARE_PAGE_URL = 'https://saintmartingames.github.io/goroskop-dlya-printsess/index.html';

  function getShareUrl() {
    /* Ссылка в шаринге должна работать всегда — даже если игру открыли с диска
       или с локального сервера. Берём канонический адрес страницы и добавляем
       к нему выбранные знак и дату. */
    const canonical = document.querySelector('link[rel="canonical"]');
    let url;
    try {
      url = new URL(canonical && canonical.href ? canonical.href : SHARE_PAGE_URL);
    } catch (_) {
      url = new URL(SHARE_PAGE_URL);
    }
    if (state.signId) url.searchParams.set('sign', state.signId);
    url.searchParams.set('date', state.dateKey);
    return url.href;
  }

  function buildShareText() {
    if (!state.signId) return '';
    const sign = H.getSign(state.signId);
    const forecast = H.getHoroscope(state.dateKey, state.signId);
    const lines = [
      sign.symbol + ' ' + sign.name + ' · ' + formatLongDate(state.dateKey),
      '',
      '«' + plainText(forecast.verdict) + '»',
      '',
      '👑 Совет короны',
      plainText(forecast.advice),
      '',
      '✨ Гороскоп для принцесс'
    ];
    const url = getShareUrl();
    if (url) lines.push(url);
    return lines.join('\n');
  }

  async function shareForecast() {
    const text = buildShareText();
    if (!text) return;

    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({
          title: 'Гороскоп для принцесс',
          text: text
        });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) copied = legacyCopy(text);

    showToast(copied
      ? 'Прогноз скопирован. Отправляй своей принцессе ✦'
      : 'Не получилось скопировать. Попробуй выделить текст вручную.');
  }

  /* ---------- Диалог ---------- */

  function openMagic() {
    if (!els.magicDialog.open) {
      els.magicDialog.showModal();
      document.body.classList.add('dialog-open');
    }
  }

  function closeMagic() {
    if (els.magicDialog.open) els.magicDialog.close();
  }

  /* ---------- События ---------- */

  function bindEvents() {
    els.soundButton.addEventListener('click', toggleSound);
    els.magicOpen.addEventListener('click', openMagic);
    els.magicClose.addEventListener('click', closeMagic);
    els.magicCloseX.addEventListener('click', closeMagic);
    els.magicDialog.addEventListener('click', function (event) {
      if (event.target === els.magicDialog) closeMagic();
    });
    els.magicDialog.addEventListener('close', function () {
      document.body.classList.remove('dialog-open');
    });

    els.prevDay.addEventListener('click', function () { shiftDate(-1); });
    els.nextDay.addEventListener('click', function () { shiftDate(1); });
    els.dateInput.addEventListener('change', function () {
      const value = els.dateInput.value;
      if (H.isValidDateKey(value) && !isFutureDate(value)) {
        changeDate(value);
      } else {
        els.dateInput.value = state.dateKey;
        if (H.isValidDateKey(value)) {
          showToast('Завтрашний номер ещё не вышел. Доступны сегодня и прошедшие дни.');
        }
      }
    });
    els.randomButton.addEventListener('click', pickRandomSign);
    els.shareButton.addEventListener('click', shareForecast);

    els.wheelLabels.addEventListener('keydown', function (event) {
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
      if (keys.indexOf(event.key) === -1) return;
      const index = signButtons.indexOf(document.activeElement);
      if (index === -1) return;

      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % signButtons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + signButtons.length) % signButtons.length;
      else if (event.key === 'Home') next = 0;
      else next = signButtons.length - 1;

      signButtons[next].focus();
      event.preventDefault();
    });
  }

  function normalizeInitialState() {
    try {
      const params = new URLSearchParams(window.location.search);
      const signId = params.get('sign');
      if (signId && H.SIGNS.some(function (sign) { return sign.id === signId; })) {
        state.signId = signId;
      }
      const dateKey = params.get('date');
      if (dateKey && H.isValidDateKey(dateKey) && !isFutureDate(dateKey)) state.dateKey = dateKey;
    } catch (_) {
      /* без параметров просто откроем сегодняшний день */
    }
  }

  function init() {
    normalizeInitialState();
    buildWheel();
    bindEvents();
    syncSoundButton();
    updateDateUI();
    updateWheelState();

    if (state.signId) {
      renderReading(false);
      const sign = H.getSign(state.signId);
      setStatus(sign.name + '. Прогноз на ' + formatLongDate(state.dateKey) + ' готов.');
    } else {
      renderEmpty();
    }
    updateUrl();
  }

  init();
})();
