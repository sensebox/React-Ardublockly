// src/components/Pages/TeachableSensebox/reinforcement/translations/en.js
export const reinforcementTranslations_en = {
  title: "Reinforcement Learning",
  description:
    "This agent doesn't know how to play rock paper scissors. Teach it with reinforcement learning.",
  moves: {
    rock: "rock",
    paper: "paper",
    scissors: "scissors",
  },
  beliefs: {
    title: "What the agent believes",
    you: "You",
    me: "Agent",
    cellLabel: (userMove, agentMove, percent) =>
      `If you play ${userMove}, the agent answers with ${agentMove} with a probability of ${percent} %`,
  },
  agentAlt: {
    ready: "The agent is waiting for your move",
    response: (move) => `The agent plays ${move}`,
    happy: (move) => `The agent plays ${move} and is happy`,
    sad: (move) => `The agent plays ${move} and is sad`,
  },
  yourMove: "Your move",
  rating: {
    good: "Good",
    bad: "Bad",
    hint: "If the agent won this round, give it a <good>👍 good</good> rating to encourage it. If it did not win, give it a <bad>👎 bad</bad> rating to discourage it from this move.",
  },
  reset: "Reset agent",
};
