(() => {
  "use strict";

  const E = window.AntiChess;
  const PLAYER = E.BLACK; // человек играет чёрными; доска повёрнута, как на референсе
  const RIVAL = E.WHITE;
  const STORAGE_KEY = "poprobuy-proigrat-v1";
  const DEFAULT_PREFS = { sound: true, depth: 2 };
  const DEFAULT_RECORD = { losses: 0, wins: 0, draws: 0 };

  const PIECE_NAMES = { p: "пешка", n: "конь", b: "слон", r: "ладья", q: "ферзь", k: "король" };
  const PIECE_NAMES_GEN = { p: "пешку", n: "коня", b: "слона", r: "ладью", q: "ферзя", k: "короля" };
  const PIECE_SYMBOLS = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
  const PROMO_ORDER = ["q", "r", "b", "n", "k"];
  const OPENING_QUIP = "Сыграю e4. Не хочу выигрывать — и тебе не советую.";

  const query = new URLSearchParams(location.search);
  const FAST = query.get("fast") === "1";
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const AI_DELAY = FAST ? 10 : (REDUCED_MOTION ? 260 : 560);
  const RESULT_DELAY = FAST ? 20 : (REDUCED_MOTION ? 120 : 480);
  const DRAG_THRESHOLD = 5;

  const $ = selector => document.querySelector(selector);
  const boardEl = $("#board");
  const turnLine = $(".turn-line");
  const turnHint = $("#turnHint");
  const whiteCountEl = $("#whiteCount");
  const blackCountEl = $("#blackCount");
  const moveListEl = $("#moveList");
  const historyScrollEl = $("#historyScroll");
  const rivalSpeechEl = $("#rivalSpeech");
  const rivalBubbleEl = $(".speech-bubble");
  const undoButton = $("#undoButton");
  const hintButton = $("#hintButton");
  const restartButton = $("#restartButton");
  const soundButton = $("#soundButton");
  const rulesDialog = $("#rulesDialog");
  const confirmDialog = $("#confirmDialog");
  const resultDialog = $("#resultDialog");
  const promotionDialog = $("#promotionDialog");
  const lossTallyEl = $("#lossTally");
  const winTallyEl = $("#winTally");
  const drawTallyEl = $("#drawTally");
  const levelNoteEl = $("#strengthNote");

  let prefs = loadJSON("prefs", DEFAULT_PREFS);
  prefs = {
    sound: prefs.sound !== false,
    depth: prefs.depth === 4 ? 4 : 2
  };
  let record = loadJSON("record", DEFAULT_RECORD);
  record = {
    losses: Math.max(0, Number(record.losses) || 0),
    wins: Math.max(0, Number(record.wins) || 0),
    draws: Math.max(0, Number(record.draws) || 0)
  };

  let state;
  let timeline;
  let positionCounts;
  let legalMoves;
  let status;
  let selection = null;
  let hint = null;
  let thinking = false;
  let gameOver = false;
  let pendingPromotion = null;
  let recordedOutcome = null;
  let rovingSquare = 50;
  let aiRun = 0;
  let aiTimer = 0;
  let resultTimer = 0;
  let flashMessage = null;
  let flashTimer = 0;
  let bumpingRecordKey = null;
  let bumpTimer = 0;
  let audioContext = null;
  let pointerDrag = null;
  let dragGhost = null;
  let dragHover = null;
  let dragClickGuardUntil = 0;
  let clickSuppressTimer = 0;

  function loadJSON(name, fallback) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY + ":" + name);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }
  function saveJSON(name, value) {
    try { localStorage.setItem(STORAGE_KEY + ":" + name, JSON.stringify(value)); }
    catch (error) { /* локальное хранилище может быть отключено — игра не должна ломаться */ }
  }

  function plural(n, forms) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }
  function piecesWord(n) { return plural(n, ["фигура", "фигуры", "фигур"]); }
  function setCount(el, n) { el.textContent = n + " " + piecesWord(n); }

  function countFor(color) {
    return E.countPieces(state.board, color);
  }
  function positionCountsRebuild() {
    positionCounts = new Map();
    for (const entry of timeline) {
      const key = E.positionKey(entry.state);
      positionCounts.set(key, (positionCounts.get(key) || 0) + 1);
    }
  }
  function commitMove(move) {
    const mover = state.turn;
    const san = E.moveToSan(state, move);
    state = E.makeMove(state, move);
    timeline.push({ state, move, san, mover });
    const key = E.positionKey(state);
    positionCounts.set(key, (positionCounts.get(key) || 0) + 1);
    return san;
  }
  function refreshStatus() {
    legalMoves = E.generateLegalMoves(state);
    status = E.getGameStatus(state, legalMoves, positionCounts);
  }
  function lastMove() {
    return timeline.length > 1 ? timeline[timeline.length - 1].move : null;
  }
  function isPlayerTurn() {
    return !gameOver && state.turn === PLAYER && !thinking;
  }
  function firstPlayableSquare() {
    for (let square = 63; square >= 0; square--) {
      if (legalMoves.some(m => m.from === square)) return square;
    }
    return 63;
  }
  function outcomeKey(outcome) {
    if (outcome.kind === "draw") return "draws";
    return outcome.victor === PLAYER ? "losses" : "wins";
  }

  function cancelAITimer() {
    aiRun++;
    clearTimeout(aiTimer);
    aiTimer = 0;
  }
  function cancelResultTimer() {
    clearTimeout(resultTimer);
    resultTimer = 0;
  }
  function cancelFlash() {
    flashMessage = null;
    clearTimeout(flashTimer);
    flashTimer = 0;
  }
  function closeIfOpen(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  /* ----------------------------- Новая партия ----------------------------- */

  function newGame() {
    cancelPointerDrag({ silent: true });
    cancelAITimer();
    cancelResultTimer();
    cancelFlash();
    closeIfOpen(resultDialog);
    closeIfOpen(confirmDialog);
    closeIfOpen(promotionDialog);
    pendingPromotion = null;

    state = E.initialState();
    timeline = [{ state, move: null, san: null, mover: null }];
    positionCounts = new Map([[E.positionKey(state), 1]]);
    selection = null;
    hint = null;
    thinking = false;
    gameOver = false;
    recordedOutcome = null;

    // Соперник всегда начинает с 1.e4. Так доска на старте выглядит как
    // классическая партия после первого хода — и сразу видно, кто здесь белые.
    const opening = E.legalMoveFromUci(state, "e2e4");
    if (opening) commitMove(opening);

    refreshStatus();
    rovingSquare = firstPlayableSquare();
    setRivalQuip(OPENING_QUIP);
    renderAll();
    if (document.documentElement.dataset.input === "keyboard") focusSquare(rovingSquare);
  }

  /* ------------------------------- ИИ и конец ------------------------------ */

  function beginAITurn() {
    cancelAITimer();
    const token = aiRun;
    thinking = true;
    const delay = typeof AI_DELAY === "number" ? AI_DELAY : 560;
    aiTimer = setTimeout(() => runAI(token), delay);
  }

  function runAI(token) {
    if (token !== aiRun || gameOver || state.turn !== RIVAL) return;
    const depth = prefs.depth;
    let result = null;
    try {
      result = E.findBestMove(state, {
        depth,
        slack: depth <= 2 ? 130 : 0,
        repetitions: positionCounts,
        random: depth <= 2,
        timeLimit: 1800
      });
    } catch (error) {
      console.error("Не удалось посчитать ход соперника:", error);
    }
    if (token !== aiRun) return;
    if (!result || !result.move) {
      thinking = false;
      refreshStatus();
      if (status.over) finishGame();
      renderAll();
      return;
    }

    thinking = false;
    const wasKeyboard = document.documentElement.dataset.input === "keyboard";
    const activeNow = document.activeElement;
    const hadBoardFocus = wasKeyboard &&
      (boardEl.contains(activeNow) || activeNow === document.body || activeNow === document.documentElement);
    const san = commitMove(result.move);
    refreshStatus();
    selection = null;
    hint = null;
    rovingSquare = firstPlayableSquare();

    if (status.over) {
      finishGame();
    } else {
      setRivalQuip(quipAfterAIMove(result.move));
    }
    renderAll();

    if (hadBoardFocus && !gameOver) focusSquare(rovingSquare);
  }

  function quipAfterAIMove(move) {
    const p = countFor(PLAYER);
    const a = countFor(RIVAL);
    if (p === 1) return "У тебя осталась одна фигура. Только попробуй её не подставить!";
    if (a === 1) return "У меня осталась последняя фигура. Будь добр, забери — мне уже неловко.";
    if (move.captured) return "Пришлось взять твою фигуру. Считай это дружеской услугой.";
    if (legalMoves.some(m => m.captured)) return "Взятие обязательно. Выбирай, какую мою фигуру тебе приятнее забрать.";
    if (p < a) return "Ты уже потерял больше фигур, чем я. Завидую. Продолжай в том же духе.";
    if (a < p) return "Я подозрительно близок к поражению. Исправь это, пожалуйста.";
    return "Твой ход. Напоминаю: фигуры — это лишнее.";
  }

  function finishGame() {
    cancelPointerDrag({ silent: true });
    thinking = false;
    gameOver = true;
    selection = null;
    hint = null;
    pendingPromotion = null;
    cancelFlash();
    cancelAITimer();

    const key = outcomeKey(status);
    if (!recordedOutcome) {
      recordedOutcome = key;
      record[key]++;
      saveJSON("record", record);
      bumpingRecordKey = key;
      clearTimeout(bumpTimer);
      bumpTimer = setTimeout(() => { bumpingRecordKey = null; renderRecord(); }, 650);
      if (status.kind === "draw") playSound("draw");
      else if (status.victor === PLAYER) playSound("win");
      else playSound("lose");
    }

    setRivalQuip(resultQuip());
    cancelResultTimer();
    resultTimer = setTimeout(() => {
      if (!gameOver) return;
      populateResultDialog();
      if (!resultDialog.open) resultDialog.showModal();
    }, RESULT_DELAY);
  }

  function resultQuip() {
    if (status.kind === "draw") return "Ничья. Никто не проиграл. Даже как-то обидно.";
    if (status.victor === PLAYER) {
      return status.kind === "stalemate"
        ? "У тебя нет ходов — и это победа по нашим правилам. Поздравляю, что ли."
        : "Ты остался без фигур. Наконец-то ты меня понял.";
    }
    return "Похоже, я проиграл первым. Какая досада — придётся признать, что ты выиграл.";
  }

  function resultCopy() {
    if (status.kind === "draw") {
      return {
        variant: "draw",
        kicker: "Партия окончена",
        stamp: "НИЧЬЯ",
        title: "Никто не проиграл.",
        text: "Позиция повторилась, пешки и фигуры устали, а может, на доске остались только два короля. В антишахматах это ничья — все остались при своих, и никто не добился заветного поражения."
      };
    }
    if (status.victor === PLAYER) {
      return {
        variant: "good",
        kicker: status.kind === "stalemate" ? "У тебя не осталось ходов" : "Ты остался без фигур",
        stamp: "ЗАЧТЕНО",
        title: "Ты проиграл!",
        text: status.kind === "stalemate"
          ? "Ни одного легального хода — и не надо. По антишахматным правилам ты победил. Очень достойно."
          : "Именно этого мы и добивались. Все твои фигуры благополучно съедены — по антишахматным правилам это чистая победа."
      };
    }
    return {
      variant: "bad",
      kicker: status.kind === "stalemate" ? "Соперник остался без ходов" : "Соперник остался без фигур",
      stamp: "НЕ ЗАЧТЕНО",
      title: "Ты выиграл.",
      text: status.kind === "stalemate"
        ? "У соперника не осталось ходов, а значит, он первым проиграл — и победил. Ты опять случайно выиграл. Неловко вышло."
        : "Соперник первым избавился от всех фигур и победил. А ты, получается, выиграл. Неловко вышло — попробуй в следующий раз подставиться получше."
    };
  }

  function populateResultDialog() {
    const copy = resultCopy();
    resultDialog.classList.toggle("is-bad", copy.variant === "bad");
    resultDialog.classList.toggle("is-draw", copy.variant === "draw");
    $("#resultKicker").textContent = copy.kicker;
    $("#resultMark").textContent = copy.stamp;
    $("#resultTitle").textContent = copy.title;
    $("#resultText").textContent = copy.text;
    $("#resultTally").textContent =
      "Достойных поражений: " + record.losses + " · случайных побед: " + record.wins +
      " · скучных ничьих: " + record.draws;
  }

  /* ----------------------------- Ходы игрока ------------------------------- */

  function makePlayerMove(move) {
    if (gameOver || state.turn !== PLAYER) return;
    selection = null;
    hint = null;
    pendingPromotion = null;
    cancelFlash();
    const captured = Boolean(move.captured);
    commitMove(move);
    refreshStatus();
    rovingSquare = firstPlayableSquare();
    playSound(captured ? "capture" : "move");

    if (status.over) {
      finishGame();
      renderAll();
      return;
    }

    // После хода начинается ход белых. Пока он «думает», уже можно смотреть
    // на доску, но клики по ней игнорируются до ответа.
    beginAITurn();
    renderAll();
  }

  function onSquareClick(event) {
    if (event.detail > 0 && performance.now() < dragClickGuardUntil) {
      dragClickGuardUntil = 0;
      clearTimeout(clickSuppressTimer);
      clickSuppressTimer = 0;
      return;
    }
    const cell = event.target.closest(".sq");
    if (!cell || gameOver || pendingPromotion || state.turn !== PLAYER || thinking) return;
    const square = Number(cell.dataset.sq);
    hint = null;
    cancelFlash();

    if (selection !== null) {
      const candidates = legalMoves.filter(m => m.from === selection && m.to === square);
      if (candidates.length) {
        if (candidates.some(m => m.promotion)) {
          requestPromotion(candidates);
        } else {
          playSound("select");
          makePlayerMove(candidates[0]);
        }
        return;
      }
    }

    const piece = state.board[square];
    if (piece && E.colorOf(piece) === PLAYER) {
      const hasLegal = legalMoves.some(m => m.from === square);
      if (!hasLegal) {
        flashHint(legalMoves.some(m => m.captured)
          ? "Взятие обязательно: этой фигурой сейчас никого не возьмёшь. Выбери фигуру с красной точкой."
          : "У этой фигуры нет доступных ходов. Выбери другую.");
        return;
      }
      selection = selection === square ? null : square;
      rovingSquare = square;
      playSound("select");
      renderBoard();
      renderTurnHint();
      renderButtons();
      focusSquare(square);
      return;
    }

    if (selection !== null) {
      flashHint(legalMoves.some(m => m.captured)
        ? "Так нельзя. Взятие обязательно — выбери подсвеченную цель."
        : "Эта фигура сюда не может пойти. Выбери подсвеченную клетку.");
    }
  }

  /* ---------------------------- Перетаскивание ----------------------------- */

  function dragSquareAt(clientX, clientY) {
    const rect = boardEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const col = Math.min(7, Math.floor((x / rect.width) * 8));
    const row = Math.min(7, Math.floor((y / rect.height) * 8));
    return 63 - (row * 8 + col);
  }

  function dragCandidatesAt(square) {
    if (!pointerDrag || square === null) return [];
    return legalMoves.filter(m => m.from === pointerDrag.from && m.to === square);
  }

  function positionDragGhost(clientX, clientY) {
    if (!dragGhost || !pointerDrag) return;
    const half = pointerDrag.size / 2;
    dragGhost.style.transform =
      "translate3d(" + (clientX - half).toFixed(1) + "px," +
      (clientY - half).toFixed(1) + "px,0)";
  }

  function paintDragHover(clientX, clientY) {
    if (!pointerDrag || !pointerDrag.active) return;
    const underPointer = dragSquareAt(clientX, clientY);
    const nextHover = dragCandidatesAt(underPointer).length ? underPointer : null;
    if (nextHover === dragHover) return;

    if (dragHover !== null) {
      const oldCell = boardEl.querySelector('.sq[data-sq="' + dragHover + '"]');
      if (oldCell) oldCell.classList.remove("drag-over");
    }
    dragHover = nextHover;
    if (dragHover !== null) {
      const cell = boardEl.querySelector('.sq[data-sq="' + dragHover + '"]');
      if (cell) cell.classList.add("drag-over");
    }
    if (dragGhost) dragGhost.classList.toggle("over-target", dragHover !== null);
  }

  function beginPointerDrag(event) {
    if (!pointerDrag || pointerDrag.active) return;
    const from = pointerDrag.from;
    const piece = state.board[from];
    if (!isPlayerTurn() || pendingPromotion || !piece ||
        E.colorOf(piece) !== PLAYER || !legalMoves.some(m => m.from === from)) {
      pointerDrag = null;
      return;
    }

    pointerDrag.active = true;
    selection = from;
    hint = null;
    cancelFlash();
    rovingSquare = from;
    document.documentElement.dataset.input = "pointer";
    document.body.classList.add("is-dragging");
    boardEl.classList.add("is-dragging");
    try { boardEl.setPointerCapture(pointerDrag.pointerId); }
    catch (error) { /* без pointer capture перетаскивание всё равно работает в окне */ }
    playSound("select");
    renderBoard();
    renderTurnHint();
    renderButtons();

    const size = Math.max(34, Math.round((boardEl.getBoundingClientRect().width / 8) * 0.86));
    pointerDrag.size = size;
    dragGhost = document.createElement("div");
    dragGhost.className = "drag-ghost piece " + (E.colorOf(piece) === E.WHITE ? "white" : "black");
    dragGhost.setAttribute("aria-hidden", "true");
    dragGhost.style.width = size + "px";
    dragGhost.style.height = size + "px";
    dragGhost.innerHTML = pieceSvg(E.typeOf(piece).toLowerCase());
    document.body.appendChild(dragGhost);
    positionDragGhost(event.clientX, event.clientY);
    paintDragHover(event.clientX, event.clientY);
  }

  function clearDragEffects() {
    if (dragGhost) {
      dragGhost.remove();
      dragGhost = null;
    }
    if (dragHover !== null) {
      const oldCell = boardEl.querySelector('.sq[data-sq="' + dragHover + '"]');
      if (oldCell) oldCell.classList.remove("drag-over");
      dragHover = null;
    }
    document.body.classList.remove("is-dragging");
    boardEl.classList.remove("is-dragging");
    if (pointerDrag) {
      try {
        if (boardEl.hasPointerCapture(pointerDrag.pointerId)) {
          boardEl.releasePointerCapture(pointerDrag.pointerId);
        }
      } catch (error) { /* указатель мог уже исчезнуть */ }
    }
  }

  function guardClickAfterDrag() {
    dragClickGuardUntil = performance.now() + 500;
    clearTimeout(clickSuppressTimer);
    clickSuppressTimer = setTimeout(() => {
      dragClickGuardUntil = 0;
      clickSuppressTimer = 0;
    }, 500);
  }

  function cancelPointerDrag(options) {
    if (!pointerDrag) return;
    const active = pointerDrag.active;
    clearDragEffects();
    pointerDrag = null;
    dragHover = null;
    if (!active) return;
    guardClickAfterDrag();
    if (!options || !options.silent) {
      renderBoard();
      renderTurnHint();
      renderButtons();
    }
  }

  function onBoardPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!isPlayerTurn() || pendingPromotion || gameOver || thinking || promotionDialog.open) return;
    dragClickGuardUntil = 0;
    clearTimeout(clickSuppressTimer);
    clickSuppressTimer = 0;
    if (pointerDrag) {
      if (pointerDrag.active) return;
      // Старый «кандидат» без pointerup мог остаться, если окно потеряло
      // фокус посреди жеста. Новый pointerdown важнее.
      pointerDrag = null;
    }
    const cell = event.target.closest(".sq");
    if (!cell) return;
    const square = Number(cell.dataset.sq);
    const piece = state.board[square];
    if (!piece || E.colorOf(piece) !== PLAYER) return;
    if (!legalMoves.some(m => m.from === square)) return;

    // Пока это только кандидат: без движения мы отдадим событие обычному
    // клику, чтобы выбор фигуры и переключение выбора работали как раньше.
    pointerDrag = {
      pointerId: event.pointerId,
      from: square,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      size: 0
    };
  }

  function onWindowPointerMove(event) {
    if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
    if (!pointerDrag.active) {
      const dx = event.clientX - pointerDrag.startX;
      const dy = event.clientY - pointerDrag.startY;
      if (dx * dx + dy * dy < DRAG_THRESHOLD * DRAG_THRESHOLD) return;
      beginPointerDrag(event);
      if (!pointerDrag || !pointerDrag.active) return;
    } else {
      event.preventDefault();
    }
    positionDragGhost(event.clientX, event.clientY);
    paintDragHover(event.clientX, event.clientY);
  }

  function finishPointerDrag(event) {
    if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
    const drag = pointerDrag;
    const wasActive = drag.active;
    if (wasActive) {
      event.preventDefault();
      paintDragHover(event.clientX, event.clientY);
    }
    const destination = wasActive ? dragHover : null;
    clearDragEffects();
    pointerDrag = null;
    dragHover = null;
    if (!wasActive) return; // обычный клик по кнопке отработает в onSquareClick

    selection = drag.from;
    guardClickAfterDrag();
    const candidates = destination === null ? [] :
      legalMoves.filter(m => m.from === drag.from && m.to === destination);

    // Убираем следы перетаскивания с исходной клетки; при необходимости
    // подсветка выбранной фигуры и её целей появится заново.
    renderBoard();
    renderButtons();
    renderTurnHint();
    focusSquare(drag.from);

    if (candidates.length) {
      if (candidates.some(m => m.promotion)) requestPromotion(candidates);
      else makePlayerMove(candidates[0]);
    } else {
      flashHint("Сюда нельзя. Отпусти фигуру на подсвеченной клетке.");
    }
  }

  function onWindowPointerUp(event) {
    if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
    if (!pointerDrag.active) {
      pointerDrag = null;
      return;
    }
    finishPointerDrag(event);
  }

  function onWindowPointerCancel(event) {
    if (pointerDrag && event.pointerId === pointerDrag.pointerId) cancelPointerDrag();
  }

  function onWindowBlur() {
    if (pointerDrag) cancelPointerDrag();
  }

  function requestPromotion(candidates) {
    pendingPromotion = { candidates };
    const choices = $("#promotionChoices");
    choices.replaceChildren();
    const byPromotion = new Map(candidates.map(m => [m.promotion, m]));
    for (const promotion of PROMO_ORDER) {
      const move = byPromotion.get(promotion);
      if (!move) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "promo-choice";
      button.dataset.promotion = promotion;
      button.setAttribute("aria-label", "Превратить пешку в " + PIECE_NAMES_GEN[promotion] + " (сделать " + E.moveToSan(state, move) + ")");
      button.innerHTML =
        '<span class="piece black" aria-hidden="true">' + pieceSvg(promotion) + "</span>" +
        "<span>" + capitalize(PIECE_NAMES[promotion]) + "</span>";
      button.addEventListener("click", () => choosePromotion(promotion));
      choices.appendChild(button);
    }
    if (!promotionDialog.open) {
      promotionDialog.showModal();
      const firstChoice = choices.querySelector("button");
      if (firstChoice) firstChoice.focus({ preventScroll: true });
    }
  }

  function choosePromotion(promotion) {
    if (!pendingPromotion) return;
    const move = pendingPromotion.candidates.find(m => m.promotion === promotion);
    pendingPromotion = null;
    if (promotionDialog.open) promotionDialog.close();
    if (move) makePlayerMove(move);
  }

  function undoMove() {
    if (timeline.length <= 2) return;
    cancelPointerDrag({ silent: true });
    cancelAITimer();
    cancelResultTimer();
    cancelFlash();
    closeIfOpen(resultDialog);
    closeIfOpen(promotionDialog);
    pendingPromotion = null;

    if (recordedOutcome) {
      record[recordedOutcome] = Math.max(0, record[recordedOutcome] - 1);
      recordedOutcome = null;
      saveJSON("record", record);
    }

    while (timeline.length > 2 && timeline[timeline.length - 1].mover === RIVAL) timeline.pop();
    if (timeline.length > 2 && timeline[timeline.length - 1].mover === PLAYER) timeline.pop();

    state = timeline[timeline.length - 1].state;
    positionCountsRebuild();
    selection = null;
    hint = null;
    thinking = false;
    gameOver = false;
    refreshStatus();
    rovingSquare = firstPlayableSquare();
    setRivalQuip("Отмотали. Твой ход — и не говори, что я не джентльмен.");
    playSound("select");
    renderAll();
    if (document.documentElement.dataset.input === "keyboard") focusSquare(rovingSquare);
  }

  /* --------------------------------- Подсказка ----------------------------- */

  function showHint() {
    if (!isPlayerTurn() || pendingPromotion || pointerDrag) return;
    clearTimeout(flashTimer);
    flashMessage = null;
    let result = null;
    try {
      result = E.findBestMove(state, {
        depth: 4,
        slack: 0,
        repetitions: positionCounts,
        random: false,
        timeLimit: 1800
      });
    } catch (error) {
      console.error("Не удалось подсказать ход:", error);
    }
    if (!result || !result.move) return;
    hint = {
      from: result.move.from,
      to: result.move.to,
      san: E.moveToSan(state, result.move)
    };
    selection = null;
    rovingSquare = hint.from;
    playSound("select");
    renderAll();
    focusSquare(hint.from);
  }

  /* --------------------------------- Отрисовка ----------------------------- */

  function pieceSvg(type) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#pc-' +
      (PIECE_SYMBOLS[type] || type) + '"></use></svg>';
  }
  function capitalize(word) { return word.charAt(0).toUpperCase() + word.slice(1); }

  function renderBoard() {
    const fragment = document.createDocumentFragment();
    const move = lastMove();
    const forced = isPlayerTurn() && legalMoves.some(m => m.captured);
    const activeSelection = selection;
    const dragOrigin = pointerDrag && pointerDrag.active ? pointerDrag.from : null;
    const targets = activeSelection === null ? [] : legalMoves.filter(m => m.from === activeSelection);
    const targetMap = new Map();
    for (const m of targets) {
      const prior = targetMap.get(m.to);
      if (prior) { if (m.captured) prior.captured = true; }
      else targetMap.set(m.to, { captured: Boolean(m.captured) });
    }
    const rovingPlayable = isPlayerTurn() && legalMoves.some(m => m.from === rovingSquare);

    // Отдельные элементы доски идут в порядке h1, g1, ..., a8 — как на референсе:
    // чёрные (наш игрок) внизу, нумерация горизонталей снизу вверх.
    for (let display = 0; display < 64; display++) {
      const square = 63 - display;
      const row = square >> 3;
      const file = square & 7;
      const piece = state.board[square];
      const isLight = ((row + file) & 1) === 0;
      const isTarget = targetMap.has(square);
      const targetInfo = targetMap.get(square);
      const fromHere = legalMoves.some(m => m.from === square);
      const canMoveHere = isPlayerTurn() && isTarget;
      const canPick = isPlayerTurn() && piece && E.colorOf(piece) === PLAYER && fromHere;
      const isSelectable = Boolean(canMoveHere || canPick);

      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "sq " + (isLight ? "light" : "dark");
      cell.dataset.sq = String(square);
      cell.tabIndex = square === rovingSquare ? 0 : -1;
      if (isSelectable) cell.classList.add("selectable");
      if (canPick) cell.classList.add("can-drag");
      if (activeSelection === square) cell.classList.add("selected");
      if (dragOrigin === square) cell.classList.add("drag-origin");
      if (move && (move.from === square || move.to === square)) cell.classList.add("last");
      if (hint && (hint.from === square || hint.to === square)) cell.classList.add(hint.from === square ? "hint-from" : "hint-to");
      if (isTarget) {
        cell.classList.add("target");
        if (targetInfo.captured) cell.classList.add("capture-target");
      }
      if (forced && legalMoves.some(m => m.from === square && m.captured)) cell.classList.add("must-move");

      let label = E.squareName(square) + ", ";
      if (piece) {
        const colorName = E.colorOf(piece) === E.WHITE ? "белая" : "чёрная";
        label += colorName + " " + PIECE_NAMES[E.typeOf(piece).toLowerCase()];
      } else label += "пустая клетка";
      if (activeSelection === square) label += ", выбрана";
      else if (isTarget) {
        label += targetInfo.captured
          ? ", можно взять — перетащи или нажми"
          : ", можно пойти — перетащи или нажми";
      } else if (canPick && forced) label += ", можно взять";
      cell.setAttribute("aria-label", label);
      if (forced && canPick) cell.setAttribute("aria-description", "Взятие обязательно");

      if (piece) {
        const span = document.createElement("span");
        span.className = "piece " + (E.colorOf(piece) === E.WHITE ? "white" : "black");
        span.setAttribute("aria-hidden", "true");
        span.innerHTML = pieceSvg(E.typeOf(piece).toLowerCase());
        cell.appendChild(span);
      }

      // Координаты: буквы внизу, цифры справа. Доска повёрнута, как на референсе.
      if (Math.floor(display / 8) === 7) {
        const fileCoord = document.createElement("span");
        fileCoord.className = "coord coord--file";
        fileCoord.setAttribute("aria-hidden", "true");
        fileCoord.textContent = E.FILES[file];
        cell.appendChild(fileCoord);
      }
      if (display % 8 === 7) {
        const rankCoord = document.createElement("span");
        rankCoord.className = "coord coord--rank";
        rankCoord.setAttribute("aria-hidden", "true");
        rankCoord.textContent = String(8 - row);
        cell.appendChild(rankCoord);
      }

      if (forced && legalMoves.some(m => m.from === square && m.captured)) {
        const flag = document.createElement("span");
        flag.className = "capture-flag";
        flag.setAttribute("aria-hidden", "true");
        cell.appendChild(flag);
      }

      fragment.appendChild(cell);
    }
    boardEl.replaceChildren(fragment);
    boardEl.dataset.turn = state.turn;
    boardEl.dataset.rovingPlayable = String(rovingPlayable);
  }

  function renderCountsAndButtons() {
    const own = countFor(PLAYER);
    const rival = countFor(RIVAL);
    setCount(blackCountEl, own);
    setCount(whiteCountEl, rival);
    undoButton.disabled = timeline.length <= 2;
    hintButton.disabled = !isPlayerTurn() || Boolean(pendingPromotion);
    restartButton.disabled = false;
    soundButton.setAttribute("aria-pressed", String(prefs.sound));
    soundButton.setAttribute("aria-label", prefs.sound ? "Выключить звук" : "Включить звук");
    soundButton.title = prefs.sound ? "Выключить звук" : "Включить звук";
  }

  function renderTurnHint() {
    let text = "";
    let warning = false;
    if (flashMessage) {
      text = flashMessage;
      warning = true;
    } else if (gameOver) {
      if (status.kind === "draw") text = "Ничья. Никто не проиграл — все остались при своих.";
      else if (status.victor === PLAYER) text = "Ты проиграл — именно то, что нужно! Нажми «Заново», чтобы повторить.";
      else text = "Ты случайно выиграл. Соперник проиграл первым. Неловко.";
    } else if (thinking) {
      text = "Соперник думает, как бы ему случайно не выиграть…";
    } else if (pointerDrag && pointerDrag.active) {
      text = "Веди фигуру на подсвеченную клетку и отпусти. Или нажми Esc, чтобы отменить.";
    } else if (hint) {
      text = "Подсказка: " + hint.san + ". Попробуй так — я никому не скажу.";
    } else if (selection !== null) {
      const targets = legalMoves.filter(m => m.from === selection);
      if (targets.some(m => m.captured)) text = "Взятие обязательно. Выбери, кого забрать.";
      else text = "Куда поставить фигуру? Подсвечены доступные клетки.";
    } else if (state.turn === PLAYER) {
      text = legalMoves.some(m => m.captured)
        ? "Твой ход. Взятие обязательно — перетащи или выбери фигуру с красной точкой."
        : "Твой ход. Перетащи фигуру или выбери её кликом.";
    } else {
      text = "Соперник думает…";
    }
    turnHint.textContent = text;
    turnLine.classList.toggle("is-thinking", thinking && !gameOver);
    turnLine.classList.toggle("is-over", gameOver);
    turnLine.classList.toggle("is-warning", warning);
  }

  function renderHistory() {
    const moves = timeline.slice(1);
    const fragment = document.createDocumentFragment();
    const lastIndex = moves.length - 1;
    for (let i = 0; i < moves.length; i += 2) {
      const row = document.createElement("li");
      row.className = "move-row";

      const no = document.createElement("span");
      no.className = "move-no";
      no.textContent = (i / 2 + 1) + ".";
      row.appendChild(no);

      const white = document.createElement("span");
      white.className = "move-cell";
      white.textContent = moves[i].san;
      white.title = "Белые: " + moves[i].san;
      if (i === lastIndex) white.classList.add("current");
      row.appendChild(white);

      const black = document.createElement("span");
      if (moves[i + 1]) {
        black.className = "move-cell";
        black.textContent = moves[i + 1].san;
        black.title = "Чёрные: " + moves[i + 1].san;
        if (i + 1 === lastIndex) black.classList.add("current");
      } else {
        black.className = "move-cell empty";
        black.textContent = "…";
      }
      row.appendChild(black);
      fragment.appendChild(row);
    }
    moveListEl.replaceChildren(fragment);
    moveListEl.setAttribute("aria-label", "Ходы партии: " + moves.map(m => m.san).join(", "));
    // Прокрутка вниз — но только после вставки, чтобы scrollHeight уже был верным.
    historyScrollEl.scrollTop = historyScrollEl.scrollHeight;
  }

  function renderRecord() {
    lossTallyEl.textContent = String(record.losses);
    winTallyEl.textContent = String(record.wins);
    drawTallyEl.textContent = String(record.draws);
    const bumpTarget = bumpingRecordKey === "losses" ? lossTallyEl
      : bumpingRecordKey === "wins" ? winTallyEl
      : bumpingRecordKey === "draws" ? drawTallyEl : null;
    for (const el of [lossTallyEl, winTallyEl, drawTallyEl]) el.classList.remove("bump");
    if (bumpTarget) bumpTarget.classList.add("bump");
  }

  function renderDifficulty() {
    for (const button of document.querySelectorAll(".segmented [data-depth]")) {
      const depth = Number(button.dataset.depth);
      button.setAttribute("aria-pressed", String(prefs.depth === depth));
    }
    levelNoteEl.textContent = prefs.depth === 4
      ? "Считает на четыре хода вперёд. Уговорить его продуть будет труднее."
      : "Ошибается чаще. Хороший вариант, если хочешь наконец проиграть.";
  }

  function renderAll() {
    renderBoard();
    renderCountsAndButtons();
    renderTurnHint();
    renderHistory();
    renderRecord();
    renderDifficulty();
  }

  /* ------------------------------- Звук ------------------------------------ */

  function ensureAudio() {
    if (!prefs.sound) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    return audioContext;
  }
  function tone(freq, start, duration, type, volume) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume || 0.04, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }
  function playSound(kind) {
    if (!prefs.sound) return;
    if (kind === "select") {
      tone(540, 0, 0.055, "triangle", 0.025);
    } else if (kind === "move") {
      tone(180, 0, 0.075, "triangle", 0.045);
      tone(96, 0.018, 0.11, "sine", 0.035);
    } else if (kind === "capture") {
      tone(138, 0, 0.13, "square", 0.028);
      tone(230, 0.025, 0.07, "triangle", 0.035);
    } else if (kind === "win") {
      [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.11, 0.28, "triangle", 0.045));
    } else if (kind === "lose") {
      [329.63, 277.18, 220, 164.81].forEach((f, i) => tone(f, i * 0.13, 0.25, "sawtooth", 0.025));
    } else if (kind === "draw") {
      tone(293.66, 0, 0.2, "triangle", 0.035);
      tone(349.23, 0.12, 0.25, "triangle", 0.03);
    }
  }
  function toggleSound() {
    prefs.sound = !prefs.sound;
    saveJSON("prefs", prefs);
    renderCountsAndButtons();
    if (prefs.sound) playSound("select");
  }

  /* ----------------------------- Служебные действия ------------------------ */

  function setRivalQuip(text) {
    rivalSpeechEl.textContent = text;
    rivalBubbleEl.classList.remove("is-thinking");
  }
  function flashHint(text) {
    flashMessage = text;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { flashMessage = null; renderTurnHint(); }, 2300);
    renderTurnHint();
  }
  function focusSquare(square) {
    const cell = boardEl.querySelector('.sq[data-sq="' + square + '"]');
    if (cell) cell.focus({ preventScroll: true });
  }
  function syncRovingTabindex() {
    for (const cell of boardEl.children) {
      cell.tabIndex = Number(cell.dataset.sq) === rovingSquare ? 0 : -1;
    }
  }
  function moveRovingFocus(nextDisplay) {
    const clamped = Math.max(0, Math.min(63, nextDisplay));
    const square = 63 - clamped;
    rovingSquare = square;
    syncRovingTabindex();
    focusSquare(square);
  }
  function onBoardKeydown(event) {
    document.documentElement.dataset.input = "keyboard";
    const cell = event.target.closest(".sq");
    if (!cell) return;
    const display = 63 - Number(cell.dataset.sq);
    const row = Math.floor(display / 8);
    const col = display % 8;
    let next = display;
    switch (event.key) {
      case "ArrowLeft": next = display - 1; break;
      case "ArrowRight": next = display + 1; break;
      case "ArrowUp": next = display - 8; break;
      case "ArrowDown": next = display + 8; break;
      case "Home": next = row * 8; break;
      case "End": next = row * 8 + 7; break;
      case "Escape":
        if (selection !== null || hint) {
          event.preventDefault();
          selection = null;
          hint = null;
          renderAll();
          focusSquare(rovingSquare);
        }
        return;
      default: return;
    }
    if (next < 0 || next > 63) return;
    if (event.key === "ArrowLeft" && col === 0) return;
    if (event.key === "ArrowRight" && col === 7) return;
    event.preventDefault();
    moveRovingFocus(next);
  }

  /* --------------------------------- Диалоги ------------------------------- */

  function bindDialogBackdrop(dialog) {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  }
  function openRules() {
    rulesDialog.showModal();
    rulesDialog.querySelector(".dialog-sheet").scrollTop = 0;
  }
  function bindDialogs() {
    for (const dialog of [rulesDialog, confirmDialog, resultDialog, promotionDialog]) {
      bindDialogBackdrop(dialog);
    }

    $("#rulesOpen").addEventListener("click", openRules);
    $("#rulesClose").addEventListener("click", () => rulesDialog.close());
    $("#rulesCloseX").addEventListener("click", () => rulesDialog.close());

    $("#confirmCloseX").addEventListener("click", () => confirmDialog.close());
    $("#confirmCancel").addEventListener("click", () => confirmDialog.close());
    $("#confirmRestart").addEventListener("click", () => {
      confirmDialog.close();
      newGame();
    });

    $("#resultCloseX").addEventListener("click", () => resultDialog.close());
    $("#resultBoard").addEventListener("click", () => resultDialog.close());
    $("#resultAgain").addEventListener("click", () => {
      resultDialog.close();
      newGame();
    });

    $("#promotionClose").addEventListener("click", () => promotionDialog.close());
    promotionDialog.addEventListener("close", () => {
      if (pendingPromotion) {
        pendingPromotion = null;
        rovingSquare = selection !== null ? selection : rovingSquare;
        renderBoard();
        renderCountsAndButtons();
        renderTurnHint();
        focusSquare(rovingSquare);
      }
    });

    // После закрытия окна с результатом возвращаем фокус на доску — если
    // игра всё ещё закончена, это просто позволит изучить позицию с клавиатуры.
    resultDialog.addEventListener("close", () => {
      if (state && gameOver) {
        renderButtons();
      }
    });
  }
  function renderButtons() {
    renderCountsAndButtons();
  }

  /* --------------------------------- События ------------------------------- */

  function onKeydown(event) {
    if (event.key === "Tab") document.documentElement.dataset.input = "keyboard";
    if (pointerDrag) {
      if (event.key === "Escape") {
        event.preventDefault();
        cancelPointerDrag();
      }
      return;
    }
    if (event.key === "?" && !isTypingTarget(event.target) && !rulesDialog.open && !confirmDialog.open && !resultDialog.open && !promotionDialog.open) {
      event.preventDefault();
      openRules();
    }
    // U — отменить, H — подсказка, N — новая партия. Работают, когда не
    // открыт диалог и пользователь не печатает в поле.
    if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (rulesDialog.open || confirmDialog.open || resultDialog.open || promotionDialog.open) return;
    if (event.repeat) return;
    if (event.key.toLowerCase() === "u") { event.preventDefault(); undoMove(); }
    else if (event.key.toLowerCase() === "h") { event.preventDefault(); showHint(); }
    else if (event.key.toLowerCase() === "n") { event.preventDefault(); requestRestart(); }
  }
  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }
  function requestRestart() {
    if (timeline.length <= 2) { newGame(); return; }
    confirmDialog.showModal();
  }
  function init() {
    if (!E) {
      turnHint.textContent = "Не удалось загрузить движок игры. Обнови страницу.";
      return;
    }

    boardEl.setAttribute("role", "group");
    boardEl.setAttribute("aria-label", "Доска для антишахмат. Ты играешь чёрными. Используй стрелки, чтобы выбрать клетку, Enter — чтобы нажать.");
    boardEl.addEventListener("click", onSquareClick);
    boardEl.addEventListener("keydown", onBoardKeydown);
    boardEl.addEventListener("pointerdown", onBoardPointerDown);
    boardEl.addEventListener("dragstart", event => event.preventDefault());
    boardEl.addEventListener("contextmenu", event => {
      if (pointerDrag) event.preventDefault();
    });
    window.addEventListener("pointermove", onWindowPointerMove, { passive: false });
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerCancel);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && pointerDrag) cancelPointerDrag();
    });
    document.addEventListener("pointerdown", () => {
      document.documentElement.dataset.input = "pointer";
    }, true);
    boardEl.addEventListener("focusin", event => {
      const cell = event.target.closest(".sq");
      if (!cell) return;
      const sq = Number(cell.dataset.sq);
      if (sq !== rovingSquare) {
        rovingSquare = sq;
        syncRovingTabindex();
      }
    });
    document.addEventListener("keydown", onKeydown);

    undoButton.addEventListener("click", undoMove);
    hintButton.addEventListener("click", showHint);
    restartButton.addEventListener("click", requestRestart);
    soundButton.addEventListener("click", toggleSound);

    for (const button of document.querySelectorAll(".segmented [data-depth]")) {
      button.addEventListener("click", () => {
        const depth = Number(button.dataset.depth) === 4 ? 4 : 2;
        if (prefs.depth === depth) return;
        prefs.depth = depth;
        saveJSON("prefs", prefs);
        renderDifficulty();
        playSound("select");
      });
    }

    bindDialogs();
    newGame();

    if (query.get("debug") === "1") {
      window.__PP_DEBUG__ = {
        get state() { return state; },
        get timeline() { return timeline; },
        get status() { return status; },
        get legalMoves() { return legalMoves; },
        get selection() { return selection; },
        get hint() { return hint; },
        get thinking() { return thinking; },
        get gameOver() { return gameOver; },
        get drag() {
          return pointerDrag
            ? { from: pointerDrag.from, active: pointerDrag.active, pointerId: pointerDrag.pointerId }
            : null;
        },
        get dragHover() { return dragHover; },
        get ghostCount() { return document.querySelectorAll(".drag-ghost").length; },
        get prefs() { return prefs; },
        get record() { return record; },
        newGame, undoMove, showHint,
        loadFenForTest(fen) {
          cancelPointerDrag({ silent: true });
          cancelAITimer();
          cancelResultTimer();
          closeIfOpen(resultDialog);
          closeIfOpen(confirmDialog);
          closeIfOpen(promotionDialog);
          pendingPromotion = null;
          state = E.fromFen(fen);
          timeline = [{ state, move: null, san: null, mover: null }];
          positionCounts = new Map([[E.positionKey(state), 1]]);
          selection = null;
          hint = null;
          thinking = false;
          gameOver = false;
          recordedOutcome = null;
          refreshStatus();
          rovingSquare = firstPlayableSquare();
          renderAll();
        }
      };
    }
  }

  init();
})();
