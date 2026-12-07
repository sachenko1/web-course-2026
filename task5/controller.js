const Controller = (() => {
  let timeoutIds = [];

  function delay(ms) {
    return new Promise((resolve) => {
      const id = setTimeout(() => {
        timeoutIds = timeoutIds.filter((t) => t !== id);
        resolve();
      }, ms);
      timeoutIds.push(id);
    });
  }

  function clearTimers() {
    timeoutIds.forEach(clearTimeout);
    timeoutIds = [];
  }

  async function playSequence() {
    Model.setAcceptingInput(false);
    View.setButtonsDisabled(true);
    View.setStartButtonDisabled(true);

    await delay(600);

    const sequence = Model.getSequence();
    for (let i = 0; i < sequence.length; i++) {
      View.flashButton(sequence[i], 500);
      await delay(750);
    }

    Model.setAcceptingInput(true);
    View.setButtonsDisabled(false);
    View.setStartButtonDisabled(false);
  }

  function nextRound() {
    Model.nextRound();
    View.updateLevel(Model.getLevel());
    playSequence();
  }

  function gameOver() {
    clearTimers();
    Model.setAcceptingInput(false);
    View.setButtonsDisabled(true);
    View.setStartButtonDisabled(false);
    View.updateStartButtonText('Играть снова');
    View.showGameOver(Model.getLevel());
  }

  function handleInput(index) {
    if (!Model.isAccepting()) return;

    View.flashButton(index, 300);

    if (!Model.isCorrectInput(index)) {
      gameOver();
      return;
    }

    Model.advanceStep();

    if (Model.isSequenceComplete()) {
      Model.setAcceptingInput(false);
      View.setButtonsDisabled(true);
      delay(800).then(nextRound);
    }
  }

  function startGame() {
    clearTimers();
    View.hideStatus();
    View.updateStartButtonText('Рестарт');
    Model.reset();
    nextRound();
  }

  function init() {
    View.onStartClick(startGame);
    View.onButtonClick(handleInput);
  }

  return { init };
})();

Controller.init();