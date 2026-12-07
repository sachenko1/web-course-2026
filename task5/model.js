const Model = (() => {
  let sequence = [];
  let playerStep = 0;
  let level = 0;
  let isAcceptingInput = false;

  const getSequence = () => sequence;
  const getPlayerStep = () => playerStep;
  const getLevel = () => level;
  const isAccepting = () => isAcceptingInput;

  function reset() {
    sequence = [];
    playerStep = 0;
    level = 0;
    isAcceptingInput = false;
  }

  function nextRound() {
    playerStep = 0;
    level = sequence.length + 1;
    sequence.push(Math.floor(Math.random() * 4));
    return sequence;
  }

  function setAcceptingInput(value) {
    isAcceptingInput = value;
  }

  function advanceStep() {
    playerStep++;
    return playerStep;
  }

  function isCorrectInput(index) {
    return index === sequence[playerStep];
  }

  function isSequenceComplete() {
    return playerStep === sequence.length;
  }

  return {
    getSequence,
    getPlayerStep,
    getLevel,
    isAccepting,
    reset,
    nextRound,
    setAcceptingInput,
    advanceStep,
    isCorrectInput,
    isSequenceComplete,
  };
})();