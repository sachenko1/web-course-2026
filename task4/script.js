let secretNumber = '';
let attempts = [];
let isGameOver = false;

const $ = id => document.getElementById(id);
const gameForm = $('game-form');
const guessInput = $('guess-input');
const inputIcon = document.querySelector('.input-icon');
const submitBtn = $('submit-btn');
const restartBtn = $('restart-btn');
const historyList = $('history-list');
const validationMsg = $('validation-msg');
const validationText = $('validation-text');
const attemptsCountEl = $('attempts-count');
const emptyStateEl = $('empty-state');
const winBanner = $('win-banner');
const winText = $('win-text');

const guard = (e, cond) => cond && e.preventDefault();
document.addEventListener('contextmenu', e => guard(e, e.target !== guessInput));
document.addEventListener('keydown', e => guard(e,
  (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && document.activeElement !== guessInput
));

function generateSecretNumber() {
  const digits = [...'0123456789'];
  let result = '';
  while (result.length < 6) {
    result += digits.splice(Math.floor(Math.random() * digits.length), 1)[0];
  }
  return result;
}

function validateInput(value) {
  if (!value) return { valid: false, error: 'Пожалуйста, введите 4 цифры' };
  if (value.length !== 6) return { valid: false, error: 'Число должно состоять ровно из 4 цифр' };
  if (!/^\d{6}$/.test(value)) return { valid: false, error: 'Разрешены только цифры без букв и символов' };
  if (new Set(value).size !== 6) return { valid: false, error: 'Все 4 цифры должны быть уникальными' };
  return { valid: true, error: '' };
}

function calculateBullsAndCows(secret, guess) {
  let bulls = 0, cows = 0;
  for (let i = 0; i < 6; i++) {
    if (guess[i] === secret[i]) bulls++;
    else if (secret.includes(guess[i])) cows++;
  }
  return { bulls, cows };
}

function formatWord(count, one, few, many) {
  const m10 = count % 10, m100 = count % 100;
  if (m100 >= 11 && m100 <= 19) return many;
  if (m10 === 1) return one;
  if (m10 >= 2 && m10 <= 4) return few;
  return many;
}

function showValidationWarning(show, message = '') {
  if (show) validationText.textContent = message;
  validationMsg.classList.toggle('visible', show);
  guessInput.classList.toggle('input-error', show);
  if (inputIcon) inputIcon.style.color = show ? 'var(--danger-color)' : '';
  if (show) guessInput.focus();
}

function createHistoryItem(item, index) {
  const li = document.createElement('li');
  li.className = `history-item ${item.bulls === 6 ? 'win-item' : ''}`;
  li.innerHTML = `
    <div class="history-left">
      <span class="history-index"></span>
      <span class="history-guess"></span>
    </div>
    <div class="history-result">
      <span class="badge badge-bulls"></span>
      <span class="badge badge-cows"></span>
    </div>
  `;
  li.querySelector('.history-index').textContent = `#${index + 1}`;
  li.querySelector('.history-guess').textContent = item.guess;
  li.querySelector('.badge-bulls').textContent = `${item.bulls} ${formatWord(item.bulls, 'бык', 'быка', 'быков')}`;
  li.querySelector('.badge-cows').textContent = `${item.cows} ${formatWord(item.cows, 'корова', 'коровы', 'коров')}`;
  return li;
}

function render() {
  attemptsCountEl.textContent = attempts.length;
  emptyStateEl.classList.toggle('hidden', attempts.length !== 0);
  historyList.innerHTML = '';

  // attempts[0] = newest, but #N counts from the oldest guess upward
  const total = attempts.length;
  attempts.forEach((item, i) => {
    historyList.appendChild(createHistoryItem(item, total - 1 - i));
  });

  guessInput.disabled = isGameOver;
  submitBtn.disabled = isGameOver;
  winBanner.classList.toggle('hidden', !isGameOver);
  if (isGameOver) {
    const w = formatWord(attempts.length, 'попытку', 'попытки', 'попыток');
    winText.textContent = `Победа! Угадано за ${attempts.length} ${w}`;
  }
}

function handleGuess(guessString) {
  if (isGameOver) return;
  const trimmed = guessString.trim();
  const validation = validateInput(trimmed);
  if (!validation.valid) return showValidationWarning(true, validation.error);
  showValidationWarning(false);

  const { bulls, cows } = calculateBullsAndCows(secretNumber, trimmed);
  attempts.unshift({ id: Date.now(), guess: trimmed, bulls, cows }); // newest first
  if (bulls === 6) isGameOver = true;
  render();
}

function initGame() {
  secretNumber = generateSecretNumber();
  attempts = [];
  isGameOver = false;
  showValidationWarning(false);
  guessInput.value = '';
  render();
  guessInput.focus();
}

gameForm.addEventListener('submit', e => {
  e.preventDefault();
  handleGuess(guessInput.value);
  if (!isGameOver) guessInput.value = '';
});

guessInput.addEventListener('input', () => {
  if (validationMsg.classList.contains('visible')) showValidationWarning(false);
});

restartBtn.addEventListener('click', initGame);

initGame();