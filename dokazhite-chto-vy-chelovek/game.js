(function () {
  'use strict';

  const H = window.HumanCheck;
  const Art = window.HumanCheckArt;
  if (!H || !Art) return;

  const $ = function (selector) { return document.querySelector(selector); };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FAST_MS = 2800;
  const ORDINALS = ['первое', 'второе', 'третье', 'четвёртое', 'пятое', 'шестое', 'седьмое', 'восьмое', 'девятое', 'десятое'];
  const MOUTHS = [
    'M13 25q6 2 12 0',
    'M13 25h12',
    'M14 26q5-4 10 0',
    'M16 25a3.6 3.6 0 1 1 7 0 3.6 3.6 0 1 1-7 0'
  ];

  const els = {
    introView: $('#introView'),
    checkView: $('#checkView'),
    resultView: $('#resultView'),
    startCheck: $('#startCheck'),
    stepNow: $('#stepNow'),
    stepWord: $('#stepWord'),
    progressFill: $('#progressFill'),
    progressBar: $('#progressBar'),
    questionTitle: $('#questionTitle'),
    questionNote: $('#questionNote'),
    questionBody: $('#questionBody'),
    feedback: $('#feedback'),
    nextButton: $('#nextButton'),
    actionHint: $('#actionHint'),
    systemLine: $('#systemLine'),
    systemText: $('#systemText'),
    systemMouth: $('#systemMouth'),
    skipButton: $('#skipButton'),
    resultTitle: $('#resultTitle'),
    humanityValue: $('#humanityValue'),
    verdictText: $('#verdictText'),
    verdictNote: $('#verdictNote'),
    certStats: $('#certStats'),
    certMoment: $('#certMoment'),
    certMeaning: $('#certMeaning'),
    certNumber: $('#certNumber'),
    certificate: $('#certificate'),
    copyButton: $('#copyButton'),
    restartButton: $('#restartButton'),
    resultStatus: $('#resultStatus'),
    howButton: $('#howButton'),
    howDialog: $('#howDialog'),
    pauseDialog: $('#pauseDialog'),
    pauseDone: $('#pauseDone'),
    pauseClose: $('#pauseClose'),
    toast: $('#toast')
  };

  const state = {
    screen: 'intro',
    index: 0,
    stage: null,
    answers: {},
    stats: { mistakes: 0, honest: 0, fast: 0 },
    hesitationStages: new Set(),
    finished: null,
    paused: false
  };

  let current = null;
  let lastActivityAt = 0;
  let sympathyLevel = 0;
  let toastTimer = 0;
  let startTimer = 0;

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function setScreen(name) {
    state.screen = name;
    document.documentElement.dataset.screen = name;
    document.body.dataset.screen = name;
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 3400);
  }

  function hideToast() {
    window.clearTimeout(toastTimer);
    els.toast.classList.remove('is-visible');
    els.toast.textContent = '';
  }

  function setSystem(level) {
    sympathyLevel = level;
    els.systemLine.dataset.level = String(level);
    els.systemMouth.setAttribute('d', MOUTHS[level] || MOUTHS[0]);
    if (level > 0 && state.stage && !current.answered) {
      state.hesitationStages.add(state.stage.id);
    }
    if (level === 0) els.systemText.textContent = 'ждёт ваш ответ.';
    else els.systemText.textContent = H.SYMPATHY_STEPS[level - 1].text;
    els.skipButton.hidden = !(level >= H.SYMPATHY_STEPS.length && current && !current.answered);
  }

  function markActivity(event) {
    if (state.screen !== 'check' || state.paused || !current || current.answered) return;
    const target = event && event.target instanceof Element ? event.target : null;
    if (target && target.closest('#skipButton')) return;
    lastActivityAt = Date.now();
    if (sympathyLevel !== 0) setSystem(0);
  }

  function tickSympathy() {
    if (state.screen !== 'check' || state.paused || !current || current.answered) return;
    const idle = Date.now() - lastActivityAt;
    const level = H.sympathyFor(idle).level;
    if (level !== sympathyLevel) setSystem(level);
  }

  function newCurrent() {
    return {
      selected: new Set(),
      attempts: 0,
      answered: false,
      startedAt: Date.now(),
      momentChoice: null,
      happyChecked: false,
      happyHonesty: null,
      happyOptOut: false,
      passwordTries: 0,
      smsTries: 0,
      smsResends: 0,
      poemTries: 0,
      answerMode: null,
      skipped: false,
      fastEligible: true,
      acceptedByRetries: false
    };
  }

  function resetRun() {
    state.index = 0;
    state.answers = {};
    state.stats = { mistakes: 0, honest: 0, fast: 0 };
    state.hesitationStages = new Set();
    state.finished = null;
    state.paused = false;
  }

  function beginRun() {
    state.screen = 'check';
    setScreen('check');
    els.startCheck.checked = false;
    els.startCheck.disabled = false;
    els.introView.hidden = true;
    els.resultView.hidden = true;
    els.checkView.hidden = false;
    resetRun();
    hideToast();
    showStage(0);
  }

  function progressFor(index) {
    const total = H.STAGES.length;
    els.stepNow.textContent = String(index + 1);
    els.stepWord.textContent = ORDINALS[index];
    els.progressFill.style.width = ((index + 1) / total * 100) + '%';
    els.progressBar.setAttribute('aria-valuenow', String(index + 1));
    els.progressBar.setAttribute('aria-valuetext', 'Задание ' + (index + 1) + ' из ' + total);
  }

  function tileMarkup(tile) {
    return '<span class="tile-face">' + Art.render(tile.art) + '</span>' +
      (tile.caption ? '<span class="tile-caption">' + escapeHtml(tile.caption) + '</span>' : '');
  }

  function bodyMarkup(stage) {
    if (stage.kind === 'tiles') {
      return '<div class="tile-grid" id="tileGrid" role="group" aria-label="Квадраты с картинками">' +
        stage.tiles.map(function (tile) {
          const label = tile.caption || tile.alt;
          return '<button class="tile" type="button" data-tile-id="' + tile.id + '" aria-pressed="false" aria-label="' + escapeHtml(label) + '">' +
            tileMarkup(tile) + '</button>';
        }).join('') + '</div>';
    }

    if (stage.kind === 'moment') {
      return '<fieldset class="moment-group"><legend class="sr-only">' + escapeHtml(stage.prompt) + '</legend>' +
        '<div class="moment-options">' +
        stage.options.map(function (option) {
          return '<label class="moment-option" for="moment-' + option.id + '">' +
            '<input id="moment-' + option.id + '" type="radio" name="moment" value="' + option.id + '">' +
            '<span>' + escapeHtml(option.label) + '</span></label>';
        }).join('') + '</div></fieldset>';
    }

    if (stage.kind === 'happy') {
      return '<div class="happy-box">' +
        '<label class="happy-check" for="happyCheck">' +
          '<input id="happyCheck" type="checkbox" name="happy">' +
          '<span>' + escapeHtml(stage.checkboxLabel) + '</span>' +
        '</label>' +
        '<button class="happy-optout" id="happyOptout" type="button" aria-pressed="false">' + escapeHtml(stage.optOut) + '</button>' +
        '<div class="happy-follow" id="happyFollow" hidden>' +
          '<fieldset><legend>' + escapeHtml(stage.followUp) + '</legend>' +
          '<div class="honest-options">' +
            stage.choices.map(function (choice) {
              return '<label class="honest-option">' +
                '<input type="radio" name="happyHonesty" value="' + choice.value + '">' +
                '<span>' + escapeHtml(choice.label) + '</span></label>';
            }).join('') +
          '</div></fieldset>' +
        '</div></div>';
    }

    if (stage.kind === 'password') {
      return '<label class="field-label" for="passwordInput">Пароль от вашей жизни</label>' +
        '<p class="field-hint" id="passwordHint">' + escapeHtml(stage.hint) + '</p>' +
        '<input class="text-input" id="passwordInput" type="password" name="password" placeholder="Вспоминайте…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="passwordHint">' +
        '<div class="password-row"><button class="link-button" id="forgotButton" type="button">' + escapeHtml(stage.forgotLabel) + '</button></div>';
    }

    if (stage.kind === 'sms') {
      return '<label class="field-label" for="smsInput">' + escapeHtml(stage.label) + '</label>' +
        '<p class="field-hint" id="smsHint">' + escapeHtml(stage.hint) + '</p>' +
        '<input class="text-input sms-input" id="smsInput" type="text" name="sms-code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" placeholder="····" aria-describedby="smsHint">' +
        '<div class="password-row"><button class="link-button" id="smsResend" type="button">' + escapeHtml(stage.resendLabel) + '</button></div>';
    }

    if (stage.kind === 'poem') {
      return '<label class="field-label" for="poemInput">Ваш стих</label>' +
        '<textarea class="text-input" id="poemInput" name="poem" rows="4" maxlength="600" placeholder="' + escapeHtml(stage.placeholder) + '" aria-describedby="questionNote"></textarea>' +
        '<div class="password-row"><button class="link-button" id="poemSkip" type="button">' + escapeHtml(stage.skipLabel) + '</button></div>';
    }

    return '';
  }

  function clearFeedback() {
    els.feedback.hidden = true;
    els.feedback.textContent = '';
    els.feedback.className = 'feedback';
    delete els.feedback.dataset.kind;
  }

  function showFeedback(message, kind) {
    els.feedback.textContent = message;
    els.feedback.className = 'feedback ' + (kind === 'good' ? 'is-good' : kind === 'bad' ? 'is-bad' : 'is-neutral');
    els.feedback.dataset.kind = kind;
    els.feedback.hidden = false;
  }

  function showStage(index) {
    state.index = index;
    state.stage = H.STAGES[index];
    current = newCurrent();
    els.questionTitle.textContent = state.stage.prompt;
    els.questionNote.textContent = state.stage.note;
    els.questionBody.innerHTML = bodyMarkup(state.stage);
    els.questionBody.classList.remove('is-locked');
    clearFeedback();
    progressFor(index);
    lastActivityAt = Date.now();
    sympathyLevel = 0;
    els.systemLine.dataset.level = '0';
    els.systemMouth.setAttribute('d', MOUTHS[0]);
    els.systemText.textContent = 'ждёт ваш ответ.';
    els.skipButton.hidden = true;
    document.body.dataset.stage = state.stage.id;
    refreshControls();
    window.scrollTo(0, 0);
    els.questionTitle.focus({ preventScroll: true });
  }

  function canSubmit() {
    if (!current) return false;
    if (current.answered) return true;
    const stage = state.stage;
    if (stage.kind === 'tiles') {
      if (stage.judged) return current.selected.size > 0;
      return stage.allowEmpty === true || current.selected.size > 0;
    }
    if (stage.kind === 'moment') return current.momentChoice !== null;
    if (stage.kind === 'happy') {
      return current.happyOptOut || (current.happyChecked && !!current.happyHonesty);
    }
    return true;
  }

  function actionLabel() {
    if (!current) return 'Проверить';
    if (current.answered) return state.index === H.STAGES.length - 1 ? 'К результату' : 'Дальше';
    if (state.stage.kind === 'tiles') return 'Проверить';
    if (state.stage.kind === 'moment') return 'Зафиксировать';
    if (state.stage.kind === 'happy') return 'Ответить';
    if (state.stage.kind === 'password') return 'Войти';
    if (state.stage.kind === 'sms') return 'Подтвердить';
    if (state.stage.kind === 'poem') return 'Проверить стих';
    return 'Проверить';
  }

  function hintLabel() {
    if (!current || current.answered) return '';
    const stage = state.stage;
    if (stage.kind === 'tiles') {
      const count = current.selected.size;
      if (stage.judged) return count ? 'выбрано: ' + count : 'выберите хотя бы один квадрат';
      if (stage.allowEmpty) return count ? 'выбрано: ' + count : 'можно не выбирать ничего';
      return count ? 'выбрано: ' + count : 'выберите хотя бы один квадрат';
    }
    if (stage.kind === 'moment') return current.momentChoice === null ? 'выберите один вариант' : '';
    if (stage.kind === 'happy') {
      if (current.happyOptOut) return 'честно — тоже ответ';
      if (!current.happyChecked) return 'поставьте галочку — или честно откажитесь';
      if (!current.happyHonesty) return 'теперь признайтесь, а если честно?';
      return '';
    }
    if (stage.kind === 'password') return 'подойдёт даже «не помню»';
    if (stage.kind === 'sms') return 'код уже в пути. наверное.';
    if (stage.kind === 'poem') return 'можно писать плохо — это не проверка таланта';
    return '';
  }

  function refreshControls() {
    els.nextButton.disabled = !canSubmit();
    els.nextButton.textContent = actionLabel();
    const hint = hintLabel();
    els.actionHint.textContent = hint;
    els.actionHint.hidden = !hint;
  }

  function labelForTile(tile) {
    return (tile.caption || tile.alt || tile.id).replace(/\.$/, '');
  }

  function buildRecord() {
    const stage = state.stage;
    if (current.skipped) return { skipped: true };
    if (stage.kind === 'tiles') {
      const labels = stage.tiles
        .filter(function (tile) { return current.selected.has(tile.id); })
        .map(labelForTile);
      return {
        ids: Array.from(current.selected),
        labels: labels,
        attempts: current.attempts,
        acceptedByRetries: current.acceptedByRetries
      };
    }
    if (stage.kind === 'moment') {
      const option = stage.options.find(function (item) { return item.id === current.momentChoice; });
      return { value: current.momentChoice, label: option ? option.label : '' };
    }
    if (stage.kind === 'happy') {
      let value = 'none';
      if (current.happyOptOut) value = 'optout';
      else if (current.happyHonesty) value = current.happyHonesty;
      return { value: value };
    }
    if (stage.kind === 'password') {
      return { mode: current.answerMode || 'tried', tries: current.passwordTries };
    }
    if (stage.kind === 'sms') {
      return {
        mode: current.answerMode || 'code',
        tries: current.smsTries,
        resends: current.smsResends
      };
    }
    if (stage.kind === 'poem') {
      const input = document.getElementById('poemInput');
      return {
        mode: current.answerMode || 'tried',
        tries: current.poemTries,
        text: input ? input.value.trim() : ''
      };
    }
    return {};
  }

  function acceptCurrent(kind, message) {
    if (!current || current.answered) return;
    current.answered = true;
    state.answers[state.stage.id] = buildRecord();
    if (current.fastEligible && Date.now() - current.startedAt < FAST_MS) state.stats.fast += 1;

    showFeedback(message, kind);
    els.skipButton.hidden = true;
    els.systemLine.dataset.level = '0';
    els.systemMouth.setAttribute('d', MOUTHS[0]);
    els.systemText.textContent = 'записала ответ.';

    const grid = document.getElementById('tileGrid');
    if (grid) grid.classList.add('is-locked');
    els.questionBody.querySelectorAll('input, textarea, button').forEach(function (element) {
      element.disabled = true;
    });
    els.questionBody.classList.add('is-locked');

    refreshControls();
    els.nextButton.focus({ preventScroll: true });
  }

  function submitTiles() {
    const stage = state.stage;
    const chosen = Array.from(current.selected);
    if (stage.judged) {
      if (!chosen.length) return;
      if (H.checkTileSelection(stage, chosen)) {
        acceptCurrent('good', stage.success);
        return;
      }
      current.attempts += 1;
      state.stats.mistakes += 1;
      if (current.attempts >= 3) {
        current.acceptedByRetries = true;
        acceptCurrent('neutral', stage.thirdWrong);
      } else {
        showFeedback(current.attempts === 2 ? stage.hint : stage.wrong, 'bad');
        refreshControls();
      }
      return;
    }

    let feedback = stage.success;
    if (!chosen.length) feedback = 'Не выбрано ничего. Пустота — тоже позиция. Принято.';
    else if (current.selected.has('meaning-void')) feedback = 'Пустота отмечена. Смело. Принято.';
    else if (current.selected.has('meaning-cat')) feedback = 'Кот принят как аргумент. ' + stage.success;
    acceptCurrent('neutral', feedback);
  }

  function submitMoment() {
    if (current.momentChoice === null) return;
    const stage = state.stage;
    const option = stage.options.find(function (item) { return item.id === current.momentChoice; });
    const messages = {
      school: 'До школы. Тогда всё и началось. Принято.',
      graduation: 'Выпускной. Записали. Принято.',
      profession: 'Выбор профессии. Понимаем. Принято.',
      offer: 'Первый оффер. Классика. Принято.',
      tuesday: 'Тот самый вторник. Мы так и думали. Принято.',
      yesterday: 'Вчера. Свежо. Принято.',
      now: 'Прямо сейчас. Смело. Принято.'
    };
    acceptCurrent('neutral', messages[current.momentChoice] || 'Понятно. Это многое объясняет. Принято.');
    state.answers.moment.label = option ? option.label : '';
  }

  function submitHappy() {
    const stage = state.stage;
    if (current.happyOptOut) {
      state.stats.honest += 1;
      acceptCurrent('neutral', 'Хорошо. Иногда честнее не ставить галочку. Принято.');
      return;
    }
    if (!current.happyChecked || !current.happyHonesty) return;
    const messages = {
      'still-yes': 'Да, всё ещё да. Записано. Проверять не будем.',
      no: 'Нет. Спасибо, что сказали честно.',
      unsure: 'Не знаю, но галочка уже стоит. По-человечески.'
    };
    if (current.happyHonesty === 'no' || current.happyHonesty === 'unsure') state.stats.honest += 1;
    acceptCurrent(current.happyHonesty === 'still-yes' ? 'good' : 'neutral',
      messages[current.happyHonesty] || 'Принято.');
  }

  function submitPassword() {
    const input = document.getElementById('passwordInput');
    const value = input ? input.value.trim() : '';
    const stage = state.stage;
    if (!value) {
      showFeedback(stage.empty, 'bad');
      return;
    }
    current.passwordTries += 1;
    state.stats.mistakes += 1;
    if (current.passwordTries === 1) {
      showFeedback(stage.firstWrong, 'bad');
    } else {
      current.answerMode = 'tried';
      acceptCurrent('good', stage.secondWrong);
    }
    refreshControls();
  }

  function submitSms() {
    const input = document.getElementById('smsInput');
    const value = input ? input.value.trim() : '';
    const stage = state.stage;
    if (!value) {
      showFeedback(stage.empty, 'bad');
      return;
    }
    current.smsTries += 1;
    state.stats.mistakes += 1;
    if (current.smsTries === 1) {
      showFeedback(stage.firstWrong, 'bad');
    } else {
      current.answerMode = 'code';
      acceptCurrent('good', stage.accepted);
    }
    refreshControls();
  }

  function resendSms() {
    if (!current || current.answered) return;
    const stage = state.stage;
    current.smsResends += 1;
    if (current.smsResends >= stage.resendLimit) {
      current.answerMode = 'resend';
      acceptCurrent('good', stage.accepted);
      return;
    }
    const messages = stage.resendTexts;
    showFeedback(messages[Math.min(current.smsResends - 1, messages.length - 1)], 'neutral');
  }

  function submitPoem() {
    const area = document.getElementById('poemInput');
    const text = area ? area.value.trim() : '';
    const stage = state.stage;
    if (!text) {
      showFeedback(stage.empty, 'bad');
      return;
    }
    current.poemTries += 1;
    state.stats.mistakes += 1;
    if (current.poemTries === 1) {
      showFeedback(stage.firstWrong, 'bad');
    } else {
      current.answerMode = 'tried';
      acceptCurrent('good', stage.accepted);
    }
    refreshControls();
  }

  function submitCurrent() {
    if (!current || current.answered) return;
    const stage = state.stage;
    if (stage.kind === 'tiles') submitTiles();
    else if (stage.kind === 'moment') submitMoment();
    else if (stage.kind === 'happy') submitHappy();
    else if (stage.kind === 'password') submitPassword();
    else if (stage.kind === 'sms') submitSms();
    else if (stage.kind === 'poem') submitPoem();
  }

  function skipCurrent() {
    if (!current || current.answered) return;
    state.stats.honest += 1;
    current.skipped = true;
    current.fastEligible = false;
    acceptCurrent('neutral', 'Пауза засчитана. Иногда остановиться — тоже по-человечески.');
  }

  function nextStep() {
    if (!current || !current.answered) return;
    if (state.index >= H.STAGES.length - 1) finishRun();
    else showStage(state.index + 1);
  }

  function setStat(entry) {
    return '<div class="cert-stat"><dt>' + escapeHtml(entry.label) + '</dt>' +
      '<dd>' + entry.value + ' <small>' + escapeHtml(entry.note) + '</small></dd></div>';
  }

  function finishRun() {
    const mistakes = state.stats.mistakes;
    const hesitations = state.hesitationStages.size;
    const honest = state.stats.honest;
    const fast = state.stats.fast;
    const score = H.humanityScore({ mistakes: mistakes, hesitations: hesitations, honest: honest, fast: fast });
    const band = H.verdictFor(score);
    state.finished = { score: score, band: band, counts: { mistakes: mistakes, hesitations: hesitations, honest: honest, fast: fast } };

    els.humanityValue.textContent = String(score);
    els.verdictText.textContent = band.title;
    els.verdictNote.textContent = band.note;
    els.certNumber.textContent = '№ 0417-' + String(score).padStart(2, '0');
    els.certificate.dataset.score = String(score);
    els.resultView.dataset.humanity = String(score);

    els.certStats.innerHTML = [
      { label: 'ошибки', value: mistakes, note: mistakes ? 'это по-человечески' : 'ни одной. подозрительно' },
      { label: 'сомнения', value: hesitations, note: hesitations ? 'значит, вы думали' : 'вы не сомневались?' },
      { label: 'честность', value: honest, note: honest ? 'засчитано' : 'всё как по маслу' },
      { label: 'слишком быстро', value: fast, note: fast ? 'подозрительно' : 'темп человека' }
    ].map(setStat).join('');

    const moment = state.answers.moment;
    els.certMoment.textContent = moment && moment.label ? moment.label : 'не указано';

    const meaning = state.answers.meaning;
    const meaningLabels = meaning && meaning.labels ? meaning.labels : [];
    els.certMeaning.textContent = meaningLabels.length ? meaningLabels.join(', ').toLowerCase() : 'не выбран(а)';

    els.checkView.hidden = true;
    els.resultView.hidden = false;
    els.introView.hidden = true;
    setScreen('result');
    window.scrollTo(0, 0);
    els.resultTitle.focus({ preventScroll: true });
  }

  function buildShareText() {
    if (!state.finished) return '';
    const counts = state.finished.counts;
    const lines = [
      '«Докажите, что вы человек» — St. Martin Games',
      'Вы человек на ' + state.finished.score + '%. ' + state.finished.band.title,
      'Ошибки: ' + counts.mistakes + ' · Сомнения: ' + counts.hesitations +
        ' · Честность: ' + counts.honest + ' · Спешка: ' + counts.fast
    ];
    const moment = state.answers.moment;
    if (moment && moment.label) lines.push('Точка невозврата: «' + moment.label + '».');
    const meaning = state.answers.meaning;
    if (meaning && meaning.labels && meaning.labels.length) {
      lines.push('Смысл жизни: ' + meaning.labels.join(', ').toLowerCase() + '.');
    }
    if (/^https?:$/.test(window.location.protocol)) lines.push('', 'Проверь себя: ' + window.location.href);
    return lines.join('\n');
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

  async function copyResult() {
    if (!state.finished) return;
    const text = buildShareText();
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }
    if (!copied) copied = legacyCopy(text);
    if (copied) {
      els.resultStatus.textContent = 'Сертификат скопирован в буфер обмена.';
      showToast('Сертификат скопирован. Отправьте его отделу кадров.');
    } else {
      els.resultStatus.textContent = 'Скопировать не получилось.';
      showToast('Не получилось скопировать. Сертификат остался на экране.');
    }
  }

  function restartRun() {
    setScreen('check');
    beginRun();
  }

  function setHappyFollow(visible) {
    const follow = document.getElementById('happyFollow');
    if (follow) follow.hidden = !visible;
  }

  function handleBodyClick(event) {
    if (!current || current.answered) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const tile = target.closest('.tile');
    if (tile) {
      const id = tile.dataset.tileId;
      const selected = current.selected.has(id);
      if (selected) current.selected.delete(id);
      else current.selected.add(id);
      tile.setAttribute('aria-pressed', String(!selected));
      clearFeedback();
      refreshControls();
      return;
    }

    if (target.closest('#happyOptout')) {
      const button = target.closest('#happyOptout');
      current.happyOptOut = !current.happyOptOut;
      button.setAttribute('aria-pressed', String(current.happyOptOut));
      if (current.happyOptOut) {
        const check = document.getElementById('happyCheck');
        if (check) check.checked = false;
        current.happyChecked = false;
        current.happyHonesty = null;
        setHappyFollow(false);
        els.questionBody.querySelectorAll('input[name="happyHonesty"]').forEach(function (radio) { radio.checked = false; });
      }
      clearFeedback();
      refreshControls();
      return;
    }

    if (target.closest('#forgotButton')) {
      state.stats.honest += 1;
      current.answerMode = 'forgot';
      acceptCurrent('neutral', state.stage.forgot);
      return;
    }

    if (target.closest('#smsResend')) {
      resendSms();
      return;
    }

    if (target.closest('#poemSkip')) {
      state.stats.honest += 1;
      current.answerMode = 'skip';
      acceptCurrent('neutral', state.stage.skip);
    }
  }

  function handleBodyChange(event) {
    if (!current || current.answered) return;
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.name === 'moment') {
      current.momentChoice = target.value;
      clearFeedback();
      refreshControls();
      return;
    }

    if (target.id === 'happyCheck') {
      current.happyChecked = target.checked;
      if (current.happyChecked) {
        current.happyOptOut = false;
        const optout = document.getElementById('happyOptout');
        if (optout) optout.setAttribute('aria-pressed', 'false');
        setHappyFollow(true);
      } else {
        current.happyHonesty = null;
        setHappyFollow(false);
        els.questionBody.querySelectorAll('input[name="happyHonesty"]').forEach(function (radio) {
          radio.checked = false;
          radio.disabled = false;
        });
      }
      clearFeedback();
      refreshControls();
      return;
    }

    if (target.name === 'happyHonesty') {
      current.happyHonesty = target.value;
      clearFeedback();
      refreshControls();
    }
  }

  function handleBodyKeydown(event) {
    if (!current || current.answered) return;
    if (event.key !== 'Enter') return;
    if (event.target && event.target.id === 'passwordInput') {
      event.preventDefault();
      submitPassword();
    }
    if (event.target && event.target.id === 'smsInput') {
      event.preventDefault();
      submitSms();
    }
  }

  function openPause() {
    if (!current || current.answered) return;
    state.paused = true;
    els.pauseDialog.returnValue = '';
    if (typeof els.pauseDialog.showModal === 'function') els.pauseDialog.showModal();
    else els.pauseDialog.setAttribute('open', '');
    document.body.classList.add('dialog-open');
  }

  function openHow() {
    if (typeof els.howDialog.showModal === 'function') els.howDialog.showModal();
    else els.howDialog.setAttribute('open', '');
    document.body.classList.add('dialog-open');
  }

  function bindEvents() {
    els.startCheck.addEventListener('change', function () {
      if (!els.startCheck.checked) return;
      els.startCheck.disabled = true;
      window.clearTimeout(startTimer);
      startTimer = window.setTimeout(function () {
        beginRun();
      }, reduceMotion.matches ? 20 : 420);
    });

    els.questionBody.addEventListener('click', handleBodyClick);
    els.questionBody.addEventListener('change', handleBodyChange);
    els.questionBody.addEventListener('keydown', handleBodyKeydown);

    els.nextButton.addEventListener('click', function () {
      if (!current) return;
      if (current.answered) nextStep();
      else submitCurrent();
    });

    els.skipButton.addEventListener('click', openPause);
    els.pauseDone.addEventListener('click', function () { els.pauseDialog.close('done'); });
    els.pauseClose.addEventListener('click', function () { els.pauseDialog.close('back'); });
    els.pauseDialog.addEventListener('close', function () {
      document.body.classList.remove('dialog-open');
      state.paused = false;
      if (els.pauseDialog.returnValue === 'done') {
        skipCurrent();
      } else if (current && !current.answered) {
        lastActivityAt = Date.now();
        if (sympathyLevel !== 0) setSystem(0);
      }
    });
    els.pauseDialog.addEventListener('click', function (event) {
      if (event.target === els.pauseDialog) els.pauseDialog.close('back');
    });
    els.restartButton.addEventListener('click', restartRun);
    els.copyButton.addEventListener('click', copyResult);
    els.howButton.addEventListener('click', openHow);

    els.howDialog.addEventListener('close', function () {
      document.body.classList.remove('dialog-open');
    });
    els.howDialog.addEventListener('click', function (event) {
      if (event.target === els.howDialog) els.howDialog.close();
    });

    document.addEventListener('pointerdown', markActivity, true);
    document.addEventListener('keydown', markActivity, true);
    document.addEventListener('input', markActivity, true);
    document.addEventListener('change', markActivity, true);

    window.setInterval(tickSympathy, 250);
  }

  function init() {
    bindEvents();
    setScreen('intro');
    document.documentElement.dataset.ready = 'true';
  }

  init();
})();
