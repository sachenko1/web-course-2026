const View = (() => {
  const FREQUENCIES = [329.63, 261.63, 220.0, 164.81];
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  const startBtn = document.getElementById('start-btn');
  const startBtnText = document.getElementById('start-btn-text');
  const levelCountEl = document.getElementById('level-count');
  const statusBanner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const simonBoard = document.getElementById('simon-board');
  const simonBtns = document.querySelectorAll('.simon-btn');

  function playTone(freq, duration = 300) {
    try {
      if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration / 1000);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration / 1000);
    } catch (e) {}
  }

  function flashButton(index, duration = 500) {
    const btn = document.querySelector(`.simon-btn[data-index="${index}"]`);
    if (!btn) return;
    btn.classList.add('active');
    playTone(FREQUENCIES[index], duration);
    setTimeout(() => btn.classList.remove('active'), duration);
  }

  function setButtonsDisabled(disabled) {
    simonBtns.forEach((btn) => (btn.disabled = disabled));
  }

  function updateLevel(level) {
    levelCountEl.textContent = level;
  }

  function updateStartButtonText(text) {
    startBtnText.textContent = text;
  }

  function setStartButtonDisabled(disabled) {
    startBtn.disabled = disabled;
  }

  function showGameOver(level) {
    statusBanner.classList.remove('hidden');
    statusText.textContent = `Игра окончена! Вы дошли до уровня ${level}`;
    simonBoard.classList.remove('board-shake');
    void simonBoard.offsetWidth;
    simonBoard.classList.add('board-shake');
    playTone(110, 600);
  }

  function hideStatus() {
    statusBanner.classList.add('hidden');
    simonBoard.classList.remove('board-shake');
  }

  function onStartClick(callback) {
    startBtn.addEventListener('click', callback);
  }

  function onButtonClick(callback) {
    simonBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        callback(parseInt(btn.dataset.index, 10));
      });
    });
  }

  return {
    playTone,
    flashButton,
    setButtonsDisabled,
    updateLevel,
    updateStartButtonText,
    setStartButtonDisabled,
    showGameOver,
    hideStatus,
    onStartClick,
    onButtonClick,
  };
})();