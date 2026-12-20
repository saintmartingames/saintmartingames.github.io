/*
 * «Попробуй проиграть» — движок антишахмат (losing chess).
 *
 * Правила:
 *  • фигуры ходят и берут как в шахматах;
 *  • взятие обязательно, если оно возможно;
 *  • король — обычная фигура: шах, мат и рокировка отменяются;
 *  • пешка может превратиться в ферзя, ладью, слона, коня или короля;
 *  • кто первым остался без фигур или без ходов — тот победил.
 *
 * Внутри всё хранится от лица стороны, которая должна ходить. Поэтому
 * обычная negamax-оценка работает без переворота знака: плюс — хорошо
 * для того, чей сейчас ход, и это значит «ближе к заветному поражению».
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AntiChess = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const WHITE = "w";
  const BLACK = "b";
  const FILES = "abcdefgh";
  const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1";
  const WIN_SCORE = 1000000;
  const INF = WIN_SCORE * 4;
  const PROMOTION_PIECES = ["q", "r", "b", "n", "k"];

  const KNIGHT_DELTAS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KING_DELTAS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  function other(color) { return color === WHITE ? BLACK : WHITE; }
  function colorOf(piece) { return piece === piece.toUpperCase() ? WHITE : BLACK; }
  function typeOf(piece) { return piece.toUpperCase(); }
  function fileOf(index) { return index & 7; }
  function rankOf(index) { return index >> 3; }
  function squareName(index) { return FILES[index & 7] + (8 - (index >> 3)); }
  function nameToSquare(name) {
    if (typeof name !== "string" || name.length !== 2) return -1;
    const c = FILES.indexOf(name[0].toLowerCase());
    const r = 8 - Number(name[1]);
    return c < 0 || r < 0 || r > 7 ? -1 : r * 8 + c;
  }
  function inside(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function emptyBoard() { return new Array(64).fill(null); }

  function initialState() {
    const board = emptyBoard();
    const back = ["r", "n", "b", "q", "k", "b", "n", "r"];
    for (let c = 0; c < 8; c++) {
      board[c] = back[c];
      board[8 + c] = "p";
      board[48 + c] = "P";
      board[56 + c] = back[c].toUpperCase();
    }
    return { board, turn: WHITE, ep: null, halfmove: 0, fullmove: 1 };
  }

  function cloneState(state) {
    return {
      board: state.board.slice(),
      turn: state.turn,
      ep: state.ep,
      halfmove: state.halfmove,
      fullmove: state.fullmove
    };
  }

  function fromFen(fen) {
    const bits = String(fen).trim().split(/\s+/);
    const board = emptyBoard();
    let r = 0, c = 0;
    for (const ch of bits[0]) {
      if (ch === "/") { r++; c = 0; }
      else if (/\d/.test(ch)) c += Number(ch);
      else { board[r * 8 + c] = ch; c++; }
    }
    const epName = bits[3] || "-";
    return {
      board,
      turn: bits[1] === "b" ? BLACK : WHITE,
      ep: epName === "-" ? null : nameToSquare(epName),
      halfmove: Number(bits[4] || 0),
      fullmove: Number(bits[5] || 1)
    };
  }

  function positionKey(state) {
    let ep = state.ep;
    if (ep != null) {
      // Поле для взятия на проходе меняет позицию, только если пешка
      // соперника действительно может на него сходить.
      const er = rankOf(ep), ec = fileOf(ep);
      const pawnRow = er + (state.turn === WHITE ? 1 : -1);
      const pawn = state.turn === WHITE ? "P" : "p";
      const canCapture = pawnRow >= 0 && pawnRow < 8 &&
        ((ec > 0 && state.board[pawnRow * 8 + ec - 1] === pawn) ||
         (ec < 7 && state.board[pawnRow * 8 + ec + 1] === pawn));
      if (!canCapture) ep = null;
    }
    return state.board.map(p => p || ".").join("") + "|" + state.turn + "|" +
      (ep == null ? "-" : ep);
  }

  function countPieces(board, color) {
    let n = 0;
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && colorOf(p) === color) n++;
    }
    return n;
  }

  function findKing(board, color) {
    return board.indexOf(color === WHITE ? "K" : "k");
  }

  function addPawnMove(moves, from, to, piece, captured, quiet) {
    const base = { from, to, piece, captured: captured || null, promotion: null };
    if (rankOf(to) === (colorOf(piece) === WHITE ? 0 : 7)) {
      for (const p of PROMOTION_PIECES) {
        moves.push(Object.assign({}, base, { promotion: p, captured: captured || null }));
      }
    } else {
      moves.push(base);
    }
  }

  function generateMoves(state) {
    const board = state.board;
    const color = state.turn;
    const moves = [];

    for (let from = 0; from < 64; from++) {
      const piece = board[from];
      if (!piece || colorOf(piece) !== color) continue;
      const type = typeOf(piece);
      const r = rankOf(from), c = fileOf(from);

      if (type === "P") {
        const dir = color === WHITE ? -1 : 1;
        const startRow = color === WHITE ? 6 : 1;
        const one = from + dir * 8;
        if (one >= 0 && one < 64 && !board[one]) {
          addPawnMove(moves, from, one, piece, null, true);
          const two = from + dir * 16;
          if (r === startRow && !board[two]) {
            moves.push({ from, to: two, piece, captured: null, promotion: null });
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc, nr = r + dir;
          if (!inside(nr, nc)) continue;
          const to = nr * 8 + nc;
          const target = board[to];
          if (target && colorOf(target) !== color) {
            addPawnMove(moves, from, to, piece, target, false);
          } else if (!target && state.ep === to) {
            const capturedIndex = to + (color === WHITE ? 8 : -8);
            const victim = board[capturedIndex];
            if (victim && typeOf(victim) === "P" && colorOf(victim) !== color) {
              moves.push({ from, to, piece, captured: victim, promotion: null, ep: true });
            }
          }
        }
        continue;
      }

      if (type === "N" || type === "K") {
        const deltas = type === "N" ? KNIGHT_DELTAS : KING_DELTAS;
        for (const [dr, dc] of deltas) {
          const nr = r + dr, nc = c + dc;
          if (!inside(nr, nc)) continue;
          const to = nr * 8 + nc;
          const target = board[to];
          if (!target || colorOf(target) !== color) {
            moves.push({ from, to, piece, captured: target || null, promotion: null });
          }
        }
      } else {
        const dirs = type === "B" ? BISHOP_DIRS : type === "R" ? ROOK_DIRS : BISHOP_DIRS.concat(ROOK_DIRS);
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (inside(nr, nc)) {
            const to = nr * 8 + nc;
            const target = board[to];
            if (target) {
              if (colorOf(target) !== color) {
                moves.push({ from, to, piece, captured: target, promotion: null });
              }
              break;
            }
            moves.push({ from, to, piece, captured: null, promotion: null });
            nr += dr; nc += dc;
          }
        }
      }
    }
    return moves;
  }

  // Легальные антишахматные ходы: если есть хотя бы одно взятие,
  // разрешены только взятия.
  function generateLegalMoves(state) {
    const moves = generateMoves(state);
    const captures = moves.filter(move => move.captured);
    return captures.length ? captures : moves;
  }

  function makeMove(state, move) {
    const board = state.board.slice();
    const moving = board[move.from];
    const color = colorOf(moving);
    const type = typeOf(moving);

    if (move.ep) board[move.to + (color === WHITE ? 8 : -8)] = null;
    board[move.from] = null;
    board[move.to] = move.promotion
      ? (color === WHITE ? move.promotion.toUpperCase() : move.promotion)
      : moving;

    const wasCapture = Boolean(move.captured);
    return {
      board,
      turn: other(color),
      ep: (type === "P" && Math.abs(move.to - move.from) === 16) ? (move.from + move.to) / 2 : null,
      halfmove: (type === "P" || wasCapture) ? 0 : state.halfmove + 1,
      fullmove: state.fullmove + (color === BLACK ? 1 : 0)
    };
  }

  function isOnlyKings(state) {
    let kings = 0;
    for (let i = 0; i < 64; i++) {
      const p = state.board[i];
      if (!p) continue;
      if (typeOf(p) !== "K") return false;
      kings++;
    }
    return kings === 2;
  }

  /*
   * Статус партии. victor — сторона, которая первой осталась без фигур
   * или без ходов (то есть победила по правилам антишахмат).
   */
  function getGameStatus(state, legalMoves, repetitions) {
    const own = countPieces(state.board, state.turn);
    const foe = countPieces(state.board, other(state.turn));
    if (own === 0) {
      return { over: true, kind: "bare", victor: state.turn, reason: "Фигуры закончились" };
    }
    if (foe === 0) {
      return { over: true, kind: "bare", victor: other(state.turn), reason: "Фигуры закончились" };
    }
    const moves = legalMoves || generateLegalMoves(state);
    if (moves.length === 0) {
      return { over: true, kind: "stalemate", victor: state.turn, reason: "Ходов не осталось" };
    }
    if (isOnlyKings(state)) {
      return { over: true, kind: "draw", victor: null, reason: "На доске остались только два короля" };
    }
    if (state.halfmove >= 100) {
      return { over: true, kind: "draw", victor: null, reason: "50 ходов без взятий и ходов пешками" };
    }
    if (repetitions != null) {
      const key = positionKey(state);
      const count = typeof repetitions === "function" ? repetitions(key)
        : (repetitions instanceof Map ? repetitions.get(key) : repetitions[key]);
      if ((count || 0) >= 3) {
        return { over: true, kind: "draw", victor: null, reason: "Одна и та же позиция трижды" };
      }
    }
    return { over: false, kind: null, victor: null, reason: "" };
  }

  function moveToSan(state, move) {
    if (!move) return "";
    const type = typeOf(state.board[move.from]);
    let san = "";
    if (type !== "P") {
      san += type;
      const rivals = generateLegalMoves(state).filter(m =>
        m.from !== move.from && m.to === move.to && typeOf(state.board[m.from]) === type);
      if (rivals.length) {
        const sameFile = rivals.some(m => fileOf(m.from) === fileOf(move.from));
        const sameRank = rivals.some(m => rankOf(m.from) === rankOf(move.from));
        if (!sameFile) san += FILES[fileOf(move.from)];
        else if (!sameRank) san += 8 - rankOf(move.from);
        else san += squareName(move.from);
      }
    } else if (move.captured) {
      san += FILES[fileOf(move.from)];
    }
    if (move.captured) san += "x";
    san += squareName(move.to);
    if (move.promotion) san += "=" + move.promotion.toUpperCase();
    return san;
  }

  function legalMoveFromUci(state, uci) {
    if (!uci || uci.length < 4) return null;
    const from = nameToSquare(uci.slice(0, 2));
    const to = nameToSquare(uci.slice(2, 4));
    const promotion = uci.length > 4 ? uci[4].toLowerCase() : null;
    return generateLegalMoves(state).find(m =>
      m.from === from && m.to === to && (m.promotion || null) === promotion) || null;
  }

  /* ------------------------------- Оценка ИИ ------------------------------- */

  // Оценка с точки зрения стороны, чей ход. Меньше своих фигур — лучше;
  // больше чужих — тоже лучше (соперник ещё не раздал своё богатство).
  function evaluate(state, ownMoves) {
    const color = state.turn;
    const ownMovesList = ownMoves || generateLegalMoves(state);
    const ownCount = countPieces(state.board, color);
    const foeCount = countPieces(state.board, other(color));
    const opponentMoves = generateMoves(state);
    // Если у соперника есть взятия, они обязательны — нам это на руку.
    const opponentHasCapture = opponentMoves.some(m => m.captured) ? 1 : 0;

    let score = (foeCount - ownCount) * 220;
    score += (opponentMoves.length - ownMovesList.length) * 7;
    score += opponentHasCapture * 34;
    if (ownCount === 1) score += 55;
    if (ownMovesList.length === 1) score += 48;
    if (ownCount - foeCount >= 2) score -= 80;

    // Свои фигуры под боем — это хорошо: соперника заставят их взять.
    const enemyColor = other(color);
    let hanging = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = state.board[sq];
      if (!p || colorOf(p) !== color) continue;
      for (const m of opponentMoves) {
        if (m.to === sq && m.captured) { hanging++; break; }
      }
    }
    score += hanging * 22;

    // Чужие фигуры под нашим боем — наоборот, неприятность: брать придётся.
    let forced = 0;
    for (const m of ownMovesList) if (m.captured) forced++;
    if (forced) score -= Math.min(forced, 4) * 8;
    return score;
  }

  function negamax(state, depth, alpha, beta, ply, ctx) {
    const ownCount = countPieces(state.board, state.turn);
    const foeCount = countPieces(state.board, other(state.turn));
    if (ownCount === 0) return WIN_SCORE - ply;
    if (foeCount === 0) return -WIN_SCORE + ply;

    const key = ctx && ctx.counts ? positionKey(state) : null;
    if (key && (ctx.counts.get(key) || 0) >= 3) return 0;

    const moves = generateLegalMoves(state);
    if (moves.length === 0) return WIN_SCORE - ply;
    if (isOnlyKings(state) || state.halfmove >= 100) return 0;
    if (depth <= 0) return evaluate(state, moves);

    let best = -INF;
    for (const move of moves) {
      const next = makeMove(state, move);
      let childKey = null, previousCount = 0;
      if (key) {
        childKey = positionKey(next);
        previousCount = ctx.counts.get(childKey) || 0;
        ctx.counts.set(childKey, previousCount + 1);
      }
      const score = -negamax(next, depth - 1, -beta, -alpha, ply + 1, ctx);
      if (childKey) {
        if (previousCount) ctx.counts.set(childKey, previousCount);
        else ctx.counts.delete(childKey);
      }
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  /*
   * Ищет ход, приближающий к победе по антишахматным правилам.
   * depth 2 — «Сговорчивый», depth 4 — «Упрямый».
   * repetitions — Map/объект с числом повторений позиций в партии.
   */
  function findBestMove(state, options) {
    options = options || {};
    const depth = Math.max(1, options.depth || 3);
    const slack = options.slack || 0;
    const rootMoves = generateLegalMoves(state);
    if (!rootMoves.length) return null;
    if (rootMoves.length === 1) {
      return { move: rootMoves[0], score: 0, depth, ranked: [{ move: rootMoves[0], score: 0 }] };
    }

    const counts = new Map();
    if (options.repetitions instanceof Map) {
      for (const [key, value] of options.repetitions) counts.set(key, value);
    } else if (options.repetitions) {
      for (const key of Object.keys(options.repetitions)) counts.set(key, options.repetitions[key]);
    }
    const ctx = counts.size ? { counts } : null;
    const rootKey = positionKey(state);
    if (ctx) counts.set(rootKey, Math.max(1, counts.get(rootKey) || 0));

    // Сначала берём менее ценные фигуры соперника: отдавать ему ферзя
    // обычно приятнее, чем пешку, хотя счёт фигур здесь важнее всего.
    const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const ordered = rootMoves.slice().sort((a, b) =>
      (value[typeOf(a.captured || "k").toLowerCase()] || 0) - (value[typeOf(b.captured || "k").toLowerCase()] || 0));

    let ranked = [];
    let completeDepth = 0;

    for (let d = 1; d <= depth; d++) {
      let alpha = -INF;
      const current = [];
      let aborted = false;
      const started = Date.now();
      for (const move of ordered) {
        if (Date.now() - started > (options.timeLimit || 1800)) { aborted = true; break; }
        const next = makeMove(state, move);
        let childKey = null, previousCount = 0;
        if (ctx) {
          childKey = positionKey(next);
          previousCount = counts.get(childKey) || 0;
          counts.set(childKey, previousCount + 1);
        }
        const score = -negamax(next, d - 1, -INF, -alpha, 1, ctx);
        if (ctx) {
          if (previousCount) counts.set(childKey, previousCount);
          else counts.delete(childKey);
        }
        current.push({ move, score });
        if (score > alpha) alpha = score;
      }
      if (aborted) break;
      current.sort((a, b) => b.score - a.score);
      ranked = current;
      completeDepth = d;
      if (options.stopOnWin && ranked[0].score >= WIN_SCORE - 100) break;
    }

    if (!ranked.length) {
      return { move: ordered[0], score: 0, depth: 0, ranked: [{ move: ordered[0], score: 0 }] };
    }
    const bestScore = ranked[0].score;
    let candidates = ranked.filter(entry => entry.score >= bestScore - slack);
    if (slack > 0) candidates = candidates.filter(entry => entry.score > -WIN_SCORE / 2);
    if (!candidates.length) candidates = [ranked[0]];
    if (options.random !== false && slack > 0 && candidates.length > 1) {
      const pick = candidates[Math.floor(Math.random() * Math.min(candidates.length, 4))];
      return { move: pick.move, score: pick.score, depth: completeDepth, ranked };
    }
    return { move: ranked[0].move, score: bestScore, depth: completeDepth, ranked };
  }

  function perft(state, depth) {
    if (depth === 0) return 1;
    const moves = generateLegalMoves(state);
    if (depth === 1) return moves.length;
    let total = 0;
    for (const move of moves) total += perft(makeMove(state, move), depth - 1);
    return total;
  }

  return {
    WHITE, BLACK, FILES, START_FEN, WIN_SCORE,
    initialState, fromFen, cloneState, positionKey,
    other, colorOf, typeOf, fileOf, rankOf, squareName, nameToSquare,
    findKing, countPieces,
    generateMoves, generateLegalMoves, makeMove,
    isOnlyKings, getGameStatus, moveToSan, legalMoveFromUci,
    evaluate, negamax, findBestMove, perft
  };
});
