// Tabular agent for rock paper scissors, trained with reinforcement learning.
// The "beliefs" are the policy itself: for every move of the user, a
// probability for each possible response. They start out uniform, so the
// agent has no idea how to play.

export const MOVES = ["rock", "paper", "scissors"];

export const MOVE_EMOJIS = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️",
};

// How far a single rating moves the probability towards 1 (good) or 0 (bad)
export const LEARNING_RATE = 0.5;

export const createInitialBeliefs = () =>
  Object.fromEntries(
    MOVES.map((userMove) => [
      userMove,
      Object.fromEntries(MOVES.map((move) => [move, 1 / MOVES.length])),
    ]),
  );

// Samples a response according to the beliefs for the given user move
export const chooseResponse = (beliefs, userMove, random = Math.random) => {
  const row = beliefs[userMove];
  let r = random();
  for (const move of MOVES) {
    r -= row[move];
    if (r < 0) return move;
  }
  return MOVES[MOVES.length - 1];
};

// Returns new beliefs after the user rated the response as good or bad.
// The rated response is moved towards 1 (good) or 0 (bad); the other
// responses are rescaled proportionally so the row still sums up to 1.
export const updateBeliefs = (
  beliefs,
  userMove,
  agentMove,
  good,
  learningRate = LEARNING_RATE,
) => {
  const row = beliefs[userMove];
  const p = row[agentMove];
  const newP = good ? p + learningRate * (1 - p) : p - learningRate * p;
  const othersBefore = 1 - p;
  const othersAfter = 1 - newP;
  const others = MOVES.filter((move) => move !== agentMove);

  const newRow = { [agentMove]: newP };
  others.forEach((move) => {
    newRow[move] =
      othersBefore > 0
        ? (row[move] / othersBefore) * othersAfter
        : othersAfter / others.length;
  });

  return { ...beliefs, [userMove]: newRow };
};
