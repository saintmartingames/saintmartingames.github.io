/*
 * «Докажите, что вы человек» — задания, сочувствие и процент человечности.
 * Чистый движок без DOM: window.HumanCheck в браузере и module.exports в Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HumanCheck = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STAGES = [
    {
      id: 'traffic',
      kind: 'tiles',
      judged: true,
      prompt: 'Выберите все изображения со светофорами.',
      note: 'Сначала всё привычно.',
      success: 'Верно. Пока что вы справляетесь.',
      wrong: 'Не совсем. Попробуйте ещё раз.',
      hint: 'Подсказка: светофор — это коробка с тремя огнями на ножке. Обычно стоит у дороги.',
      thirdWrong: 'Ладно, засчитано. Упорство — тоже по-человечески.',
      tiles: [
        { id: 'traffic-city', art: 'trafficA', alt: 'Светофор на фоне города', correct: true },
        { id: 'traffic-banana', art: 'banana', alt: 'Банан на жёлтом фоне', correct: false },
        { id: 'traffic-sunset', art: 'trafficB', alt: 'Светофор на фоне заката', correct: true },
        { id: 'traffic-lamp', art: 'lamp', alt: 'Настольная лампа', correct: false },
        { id: 'traffic-green', art: 'trafficC', alt: 'Светофор с зелёным сигналом', correct: true },
        { id: 'traffic-mushroom', art: 'mushroom', alt: 'Мухомор', correct: false },
        { id: 'traffic-zebra', art: 'zebra', alt: 'Пешеходный переход', correct: false },
        { id: 'traffic-bike', art: 'bicycle', alt: 'Велосипед', correct: false },
        { id: 'traffic-alarm', art: 'alarm', alt: 'Будильник', correct: false }
      ]
    },
    {
      id: 'awkward',
      kind: 'tiles',
      judged: true,
      prompt: 'Выберите все изображения, на которых людям неловко.',
      note: 'Может быть, вы это уже чувствовали.',
      success: 'Да. Именно это чувство.',
      wrong: 'Не все. Или лишние. Неловко, правда?',
      hint: 'Подсказка: если хочется исчезнуть — скорее всего, это оно.',
      thirdWrong: 'Хорошо, засчитано. Смущение — базовое человеческое чувство.',
      tiles: [
        { id: 'awkward-wave', art: 'wave', caption: 'Машете рукой, а человек махал не вам.', correct: true },
        { id: 'awkward-cat', art: 'catBox', caption: 'Кот спит в коробке.', correct: false },
        { id: 'awkward-mom', art: 'teacher', caption: 'Назвали учительницу мамой.', correct: true },
        { id: 'awkward-sunset', art: 'sunset', caption: 'Просто закат.', correct: false },
        { id: 'awkward-hug', art: 'handshake', caption: 'Тянете руку, а он идёт обниматься.', correct: true },
        { id: 'awkward-meeting', art: 'meeting', caption: '«Есть вопросы?» — и все посмотрели на вас.', correct: true },
        { id: 'awkward-picnic', art: 'picnic', caption: 'Пикник в парке.', correct: false },
        { id: 'awkward-elevator', art: 'elevator', caption: 'Чихнули в лифте. Все смотрят в пол.', correct: true },
        { id: 'awkward-joke', art: 'joke', caption: 'Шутка. Все смеются.', correct: false }
      ]
    },
    {
      id: 'icecream',
      kind: 'tiles',
      judged: true,
      prompt: 'Выберите все контейнеры, в которых действительно находится мороженое.',
      note: 'Надписям не верьте. Смотрите внутрь.',
      success: 'Да. Надписи врут, глаза — нет.',
      wrong: 'Где-то вы поверили надписи. Попробуйте ещё раз.',
      hint: 'Подсказка: то, что написано «МОРОЖЕНОЕ», ещё не мороженое.',
      thirdWrong: 'Ладно, засчитано. Доверчивость — тоже по-человечески.',
      tiles: [
        { id: 'icecream-paint', art: 'paintBucket', caption: 'Ведро краски. Белой.', correct: false },
        { id: 'icecream-sundae', art: 'sundaeCup', caption: 'Стаканчик с пломбиром.', correct: true },
        { id: 'icecream-pickles', art: 'pickleJar', caption: 'Банка с огурцами.', correct: false },
        { id: 'icecream-screws', art: 'screwJar', caption: 'Банка «МОРОЖЕНОЕ». Внутри шурупы.', correct: false },
        { id: 'icecream-tub', art: 'tubPlombir', caption: 'Лоток «Пломбир». Внутри пломбир.', correct: true },
        { id: 'icecream-buckwheat', art: 'buckwheatJar', caption: 'Банка «Гречка». Внутри мороженое.', correct: true },
        { id: 'icecream-soil', art: 'flowerPot', caption: 'Горшок с землёй.', correct: false },
        { id: 'icecream-thermos', art: 'thermos', caption: 'Термос с чаем.', correct: false },
        { id: 'icecream-socks', art: 'sockBox', caption: 'Ящик с носками.', correct: false }
      ]
    },
    {
      id: 'cat',
      kind: 'tiles',
      judged: false,
      prompt: 'Где здесь кот?',
      note: 'Посмотрите внимательно. Или не очень.',
      success: 'Кота здесь нет. Он ушёл, когда вы начали выбирать квадраты.',
      tiles: [
        { id: 'cat-light', art: 'trafficA', caption: 'Светофор.' },
        { id: 'cat-banana', art: 'banana', caption: 'Банан.' },
        { id: 'cat-mushroom', art: 'mushroom', caption: 'Мухомор.' },
        { id: 'cat-lamp', art: 'lamp', caption: 'Лампа.' },
        { id: 'cat-bike', art: 'bicycle', caption: 'Велосипед.' },
        { id: 'cat-alarm', art: 'alarm', caption: 'Будильник.' },
        { id: 'cat-sundae', art: 'sundaeCup', caption: 'Стаканчик с пломбиром.' },
        { id: 'cat-void', art: 'void', caption: 'Пустота.' },
        { id: 'cat-you', art: 'mirror', caption: 'Ты сам(а).' }
      ]
    },
    {
      id: 'moment',
      kind: 'moment',
      prompt: 'Укажите, в какой момент ваша жизнь пошла не туда.',
      note: 'Можно примерно.',
      options: [
        { id: 'school', label: 'до школы' },
        { id: 'graduation', label: 'выпускной' },
        { id: 'profession', label: 'выбор профессии' },
        { id: 'offer', label: 'первый оффер' },
        { id: 'tuesday', label: 'тот самый вторник' },
        { id: 'yesterday', label: 'вчера' },
        { id: 'now', label: 'прямо сейчас' }
      ]
    },
    {
      id: 'happy',
      kind: 'happy',
      prompt: 'Поставьте галочку, если вы счастливы.',
      note: 'Только честно.',
      checkboxLabel: 'Я счастлив(а)',
      optOut: 'Не могу поставить эту галочку',
      followUp: 'А если честно?',
      choices: [
        { value: 'still-yes', label: 'Да, всё ещё да' },
        { value: 'no', label: 'Нет. Но спасибо, что спросили' },
        { value: 'unsure', label: 'Не знаю. Но галочка уже стоит' }
      ]
    },
    {
      id: 'password',
      kind: 'password',
      prompt: 'Вспомните пароль.',
      note: 'Пароль от вашей жизни. Тот самый.',
      hint: 'Минимум 8 символов, одна заглавная, одна цифра и одна причина вставать по утрам.',
      empty: 'Пустой пароль. Даже роботы обычно что-то вводят.',
      firstWrong: 'Пароль не подошёл. Но вы хотя бы попытались.',
      secondWrong: 'Ладно, хватит. Я верю, что у вас был пароль.',
      forgot: 'Ничего страшного. Это тоже ответ.',
      forgotLabel: 'Забыли пароль?'
    },
    {
      id: 'sms',
      kind: 'sms',
      prompt: 'Введите код из СМС.',
      note: 'Мы отправили его на ваш номер. На какой — не скажем.',
      label: 'Код из СМС',
      hint: 'Четыре цифры. СМС уже в пути. Наверное.',
      empty: 'Пустое поле. Код из СМС вы не получили, но попытаться стоило.',
      firstWrong: 'Код не подошёл. Попробуйте ещё раз или запросите новое СМС.',
      accepted: 'Ладно. Код: 0000. Мы в вас верим.',
      resendLabel: 'Отправить ещё раз',
      resendTexts: [
        'Отправили ещё раз. На тот же номер, которого нет.',
        'Отправили. Оператор просит больше так не делать.'
      ],
      resendLimit: 3
    },
    {
      id: 'poem',
      kind: 'poem',
      prompt: 'Напишите стих, но не такой, как у нейросети.',
      note: 'Хотя бы две строки. Можно плохие.',
      placeholder: 'Вдохновение уже включено…',
      empty: 'Пустой стих — тоже стих. Но проверка ждёт хотя бы строку.',
      firstWrong: 'Слишком ровно. У нейросети вышло бы так же. Попробуйте ещё раз.',
      accepted: 'Теперь видно: писал человек. Возможно, в отчаянии.',
      skip: 'Честно. Это тоже творчество.',
      skipLabel: 'Я не поэт'
    },
    {
      id: 'meaning',
      kind: 'tiles',
      judged: false,
      allowEmpty: true,
      prompt: 'Выберите все квадраты, где есть смысл жизни.',
      note: 'Правильного ответа нет. Как и в жизни.',
      success: 'Ответ принят. Проверять тут нечего.',
      tiles: [
        { id: 'meaning-sunset', art: 'sunset', caption: 'Закат.' },
        { id: 'meaning-cat', art: 'catBox', caption: 'Кот.' },
        { id: 'meaning-pizza', art: 'pizza', caption: 'Пицца.' },
        { id: 'meaning-hug', art: 'hug', caption: 'Объятия.' },
        { id: 'meaning-monday', art: 'monday', caption: 'Понедельник.' },
        { id: 'meaning-void', art: 'void', caption: 'Пустота.' },
        { id: 'meaning-salary', art: 'salary', caption: 'Зарплата.' },
        { id: 'meaning-home', art: 'home', caption: 'Дорога домой.' },
        { id: 'meaning-you', art: 'mirror', caption: 'Ты сам(а).' }
      ]
    }
  ];

  const SYMPATHY_STEPS = [
    { afterMs: 9000, text: 'Вы там как? Не торопитесь, я подожду.' },
    { afterMs: 21000, text: 'Всё в порядке? Вы уже долго смотрите в этот вопрос. Я тоже иногда так.' },
    { afterMs: 36000, text: 'Может, вам просто нужен перерыв? Я никуда не спешу.' }
  ];

  const HUMANITY_BANDS = [
    {
      min: 90,
      title: 'Человек. Почти слишком человечный.',
      note: 'Вы так старательно сомневались, что система почти расплакалась.'
    },
    {
      min: 70,
      title: 'Уставший, но человек.',
      note: 'Ошибки, сомнения и честность сделали своё дело.'
    },
    {
      min: 55,
      title: 'Человек. Скорее всего.',
      note: 'Вероятность приличная. На всякий случай система проверит ещё раз.'
    },
    {
      min: 40,
      title: 'Что-то человеческое в вас есть.',
      note: 'Не всё потеряно: вы уже сомневаетесь.'
    },
    {
      min: 0,
      title: 'Либо робот, либо очень устали.',
      note: 'Система всё равно поставит галочку. На всякий случай.'
    }
  ];

  const STAGE_BY_ID = new Map(STAGES.map(function (stage) { return [stage.id, stage]; }));

  function getStage(id) {
    return STAGE_BY_ID.get(id) || null;
  }

  function correctTileIds(stage) {
    if (!stage || !Array.isArray(stage.tiles)) return [];
    return stage.tiles.filter(function (tile) { return tile.correct === true; })
      .map(function (tile) { return tile.id; });
  }

  /**
   * Проверяет выбор плиток. Для задания без правильного ответа (judged:false)
   * принимается любой выбор — даже пустой.
   */
  function checkTileSelection(stage, selectedIds) {
    if (!stage || !Array.isArray(stage.tiles)) return false;
    const picked = Array.isArray(selectedIds) ? Array.from(new Set(selectedIds)) : [];
    const known = new Set(stage.tiles.map(function (tile) { return tile.id; }));
    if (picked.some(function (id) { return !known.has(id); })) return false;
    if (!stage.judged) return true;
    const correct = correctTileIds(stage);
    if (picked.length !== correct.length) return false;
    return correct.every(function (id) { return picked.includes(id); });
  }

  /** Уровень сочувствия (0–3) и его фраза по времени молчания в миллисекундах. */
  function sympathyFor(idleMs) {
    const elapsed = typeof idleMs === 'number' && !Number.isNaN(idleMs) ? Math.max(0, idleMs) : 0;
    let level = 0;
    let text = '';
    for (let index = 0; index < SYMPATHY_STEPS.length; index += 1) {
      if (elapsed >= SYMPATHY_STEPS[index].afterMs) {
        level = index + 1;
        text = SYMPATHY_STEPS[index].text;
      }
    }
    return { level: level, text: text };
  }

  const SYMPATHY_SKIP_AFTER_MS = SYMPATHY_STEPS[SYMPATHY_STEPS.length - 1].afterMs;

  /**
   * Процент человечности. Ошибки, сомнения и честные признания добавляют
   * человечности, а подозрительно быстрые ответы — отнимают.
   */
  function humanityScore(counts) {
    const source = counts || {};
    const cap = function (value, max) {
      const number = Number.isFinite(value) ? Math.floor(value) : 0;
      return Math.max(0, Math.min(max, number));
    };
    const mistakes = cap(source.mistakes, 6);
    const hesitations = cap(source.hesitations, 6);
    const honest = cap(source.honest, 6);
    const fast = cap(source.fast, 8);
    const raw = 62 + mistakes * 4 + hesitations * 4 + honest * 5 - fast;
    return Math.max(20, Math.min(99, raw));
  }

  function verdictFor(score) {
    const value = Number.isFinite(score) ? score : 0;
    for (const band of HUMANITY_BANDS) {
      if (value >= band.min) return band;
    }
    return HUMANITY_BANDS[HUMANITY_BANDS.length - 1];
  }

  return {
    STAGES: STAGES,
    SYMPATHY_STEPS: SYMPATHY_STEPS,
    SYMPATHY_SKIP_AFTER_MS: SYMPATHY_SKIP_AFTER_MS,
    HUMANITY_BANDS: HUMANITY_BANDS,
    getStage: getStage,
    correctTileIds: correctTileIds,
    checkTileSelection: checkTileSelection,
    sympathyFor: sympathyFor,
    humanityScore: humanityScore,
    verdictFor: verdictFor
  };
});
