const Model = (() => {
  const SIZE = 25;
  let tiles = 20;

  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let apple = { x: 0, y: 0 };
  let score = 0;
  let level = 1;
  let seconds = 0;
  let isRunning = false;
  let lastMove = 0;
  let wrapsUsed = 0;
  const MAX_WRAPS = 3;

  function setTiles(value) {
    tiles = value;
  }

  const getTiles = () => tiles;
  const getSize = () => SIZE;
  const getSnake = () => snake;
  const getDir = () => dir;
  const getNextDir = () => nextDir;
  const getApple = () => apple;
  const getScore = () => score;
  const getLevel = () => level;
  const getSeconds = () => seconds;
  const isRunningNow = () => isRunning;
  const getLastMove = () => lastMove;
  const getWrapsLeft = () => Math.max(0, MAX_WRAPS - wrapsUsed);

  function reset() {
    snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
    dir = nextDir = { x: 1, y: 0 };
    score = 0;
    level = 1;
    seconds = 0;
    isRunning = false;
    lastMove = 0;
    wrapsUsed = 0;
  }

  function spawnApple() {
    do {
      apple = { x: Math.floor(Math.random() * tiles), y: Math.floor(Math.random() * tiles) };
    } while (snake.some(s => s.x === apple.x && s.y === apple.y));
    return apple;
  }

  function setInitialApple() {
    apple = { x: 14, y: 10 };
  }

  function setDirection(x, y) {
    if (!isRunning) return false;
    if (x === -dir.x && y === -dir.y) return false;
    nextDir = { x, y };
    return true;
  }

  function startRunning() {
    isRunning = true;
  }

  function stopRunning() {
    isRunning = false;
  }

  function incrementSeconds() {
    seconds++;
    return seconds;
  }

  function getMoveInterval() {
    return Math.max(60, 140 - (level - 1) * 8);
  }

  function tick(now) {
    if (!isRunning) return { moved: false };
    const interval = getMoveInterval();
    if (now - lastMove < interval) return { moved: false };

    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    let willWrap = false;

    if (head.x < 0 || head.x >= tiles || head.y < 0 || head.y >= tiles) {
      willWrap = true;

      if (wrapsUsed >= MAX_WRAPS) {
        isRunning = false;
        return { moved: false, gameOver: true, wall: true };
      }

      head.x = (head.x) % tiles;
      head.y = (head.y) % tiles;
      wrapsUsed++;
    }

    const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);
    if (hitSelf) {
      isRunning = false;
      return { moved: false, gameOver: true };
    }

    snake.unshift(head);
    let ate = false;
    if (head.x === apple.x && head.y === apple.y) {
      score++;
      const newLevel = Math.floor(score / 4) + 1;
      if (newLevel > level) wrapsUsed = 0;
      level = newLevel;
      spawnApple();
      ate = true;
    } else {
      snake.pop();
    }
    lastMove = now;
    return { moved: true, ate, score, level, wrapped: willWrap, wrapsLeft: getWrapsLeft() };
  }

  return {
    setTiles,
    getTiles,
    getSize,
    getSnake,
    getDir,
    getNextDir,
    getApple,
    getScore,
    getLevel,
    getSeconds,
    isRunningNow,
    getLastMove,
    getWrapsLeft,
    reset,
    spawnApple,
    setInitialApple,
    setDirection,
    startRunning,
    stopRunning,
    incrementSeconds,
    getMoveInterval,
    tick,
  };
})();