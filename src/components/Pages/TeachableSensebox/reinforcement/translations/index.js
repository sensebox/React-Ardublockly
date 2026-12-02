// src/components/Pages/TeachableSensebox/reinforcement/translations/index.js
import { reinforcementTranslations_de } from "./de";
import { reinforcementTranslations_en } from "./en";

/**
 * Get reinforcement learning translations based on language
 * @param {string} language - Language code (e.g., "en_US", "de_DE")
 * @returns {Object} Translations object
 */
export const getReinforcementTranslations = (language) => {
  const lang = language.includes("_") ? language.split("_")[0] : language;
  return lang === "en"
    ? reinforcementTranslations_en
    : reinforcementTranslations_de;
};

export { reinforcementTranslations_de, reinforcementTranslations_en };
