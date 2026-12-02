// src/components/Pages/TeachableSensebox/reinforcement/translations/de.js
export const reinforcementTranslations_de = {
  title: "Reinforcement Learning",
  description:
    "Dieser Agent weiß nicht, wie man Schnick, Schnack, Schnuck spielt. Bring es ihm mit Reinforcement Learning bei.",
  moves: {
    rock: "Stein",
    paper: "Papier",
    scissors: "Schere",
  },
  beliefs: {
    title: "Was der Agent glaubt",
    you: "Du",
    me: "Agent",
    cellLabel: (userMove, agentMove, percent) =>
      `Wenn du ${userMove} spielst, antwortet der Agent mit ${percent} % Wahrscheinlichkeit mit ${agentMove}`,
  },
  agentAlt: {
    ready: "Der Agent wartet auf deinen Zug",
    response: (move) => `Der Agent spielt ${move}`,
    happy: (move) => `Der Agent spielt ${move} und freut sich`,
    sad: (move) => `Der Agent spielt ${move} und ist traurig`,
  },
  yourMove: "Dein Zug",
  rating: {
    good: "Gut",
    bad: "Schlecht",
  },
  reset: "Agent zurücksetzen",
};
