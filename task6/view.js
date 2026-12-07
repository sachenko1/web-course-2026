const View = (() => {
  const $ = id => document.getElementById(id);
  const canvas = $('game-canvas');
  const ctx = canvas.getContext('2d');
  const scoreVal = $('score-val');
  const levelVal = $('level-val');
  const timeVal = $('time-val');
  const overlay = $('game-overlay');
  const overlayCard = $('overlay-card');
  const overlayIcon = $('overlay-icon');
  const overlayTitle = $('overlay-title');
  const overlaySub = $('overlay-sub');
  const playBtn = $('play-btn');
  const playBtnText = $('play-btn-text');

  function formatTime(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function getCanvas() {
    return canvas;
  }

  function updateScore(score) {
    scoreVal.textContent = score;
  }

  function updateLevel(level) {
    levelVal.textContent = level;
  }

  function updateTime(seconds) {
    timeVal.textContent = formatTime(seconds);
  }

  function resetStats() {
    scoreVal.textContent = '0';
    levelVal.textContent = '1';
    timeVal.textContent = '00:00';
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
    overlayCard.classList.remove('danger');
  }

  function showGameOver(score, seconds) {
    overlayCard.classList.add('danger');
    overlayIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    overlayTitle.textContent = 'Игра окончена';
    overlaySub.innerHTML = `Счёт: <strong>${score}</strong> | Время: <strong>${formatTime(seconds)}</strong>`;
    playBtnText.textContent = 'Начать заново';
    overlay.classList.remove('hidden');
  }

  function onPlayClick(callback) {
    playBtn.addEventListener('click', callback);
  }

  function drawGrid(tiles, size) {
    ctx.fillStyle = '#080d1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.04)';
    for (let i = 0; i <= canvas.width; i += size) {
      ctx.strokeRect(i, 0, 0, canvas.height);
      ctx.strokeRect(0, i, canvas.width, 0);
    }
  }

  function drawApple(apple, size) {
    const ax = apple.x * size + size / 2;
    const ay = apple.y * size + size / 2;
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(ax - 3, ay, 7, 0, Math.PI * 2);
    ctx.arc(ax + 3, ay, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay - 6);
    ctx.lineTo(ax + 2, ay - 12);
    ctx.stroke();
  }

  function drawSnake(snake, dir, size) {
    snake.forEach((s, i) => {
      const x = s.x * size + 2;
      const y = s.y * size + 2;
      ctx.fillStyle = i === 0 ? '#3b82f6' : '#60a5fa';
      ctx.beginPath();
      ctx.roundRect(x, y, size - 4, size - 4, 6);
      ctx.fill();

      if (i !== 0) return;
      const cx = x + (size - 4) / 2;
      const cy = y + (size - 4) / 2;
      const ex1 = dir.x ? cx + dir.x * 3 : cx - 4;
      const ey1 = dir.y ? cy + dir.y * 3 : cy - 4;
      const ex2 = dir.x ? cx + dir.x * 3 : cx + 4;
      const ey2 = dir.y ? cy + dir.y * 3 : cy + 4;
      const eyes = [[ex1, ey1], [ex2, ey2]];

      ctx.fillStyle = '#ffffff';
      eyes.forEach(([ex, ey]) => { ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#060913';
      eyes.forEach(([ex, ey]) => { ctx.beginPath(); ctx.arc(ex + dir.x, ey + dir.y, 1.2, 0, Math.PI * 2); ctx.fill(); });
    });
  }

  function render(apple, snake, dir, size, tiles) {
    drawGrid(tiles, size);
    drawApple(apple, size);
    drawSnake(snake, dir, size);
  }

  return {
    getCanvas,
    updateScore,
    updateLevel,
    updateTime,
    resetStats,
    hideOverlay,
    showGameOver,
    onPlayClick,
    render,
    formatTime,
  };
})();