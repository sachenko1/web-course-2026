const Controller = (() => {
  let timer = null;
  let resizeObserver = null;

  function setupCanvasSize() {
    const canvas = View.getCanvas();
    const wrapper = document.getElementById('canvas-wrapper');
    const size = wrapper.clientWidth;
    canvas.width = size;
    canvas.height = size;
    const tiles = canvas.width / Model.getSize();
    Model.setTiles(tiles);
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!Model.isRunningNow()) return;
      const s = Model.incrementSeconds();
      View.updateTime(s);
    }, 1000);
  }

  function startGame() {
    setupCanvasSize();
    Model.reset();
    View.resetStats();
    View.hideOverlay();
    Model.spawnApple();
    Model.startRunning();
    startTimer();
    Model.tick(performance.now() - Model.getMoveInterval());
  }

  function gameOver() {
    clearInterval(timer);
    View.showGameOver(Model.getScore(), Model.getSeconds());
  }

  function loop(now) {
    const result = Model.tick(now);
    if (result.gameOver) gameOver();

    if (result.moved) {
      View.updateScore(Model.getScore());
      View.updateLevel(Model.getLevel());
    }

    const canvas = View.getCanvas();
    View.render(Model.getApple(), Model.getSnake(), Model.getDir(), Model.getSize(), Model.getTiles());
    requestAnimationFrame(loop);
  }

  const KEYS = {
    arrowup: [0, -1], w: [0, -1], ц: [0, -1],
    arrowdown: [0, 1], s: [0, 1], ы: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], ф: [-1, 0],
    arrowright: [1, 0], d: [1, 0], в: [1, 0]
  };

  function handleKeyDown(e) {
    const d = KEYS[e.key.toLowerCase()];
    if (!d) return;
    if (!Model.isRunningNow()) return;
    if (Model.setDirection(d[0], d[1])) e.preventDefault();
  }

  function init() {
    Model.reset();
    setupCanvasSize();
    Model.setInitialApple();

    View.onPlayClick(startGame);
    window.addEventListener('keydown', handleKeyDown);

    window.addEventListener('resize', () => {
      setupCanvasSize();
    });

    requestAnimationFrame(loop);
  }

  return { init };
})();

Controller.init();