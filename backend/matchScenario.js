import ifrcTopics from "./ifrcTopics.js";

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreAliasMatch(normalizedText, aliases) {
  let score = 0;

  for (const alias of aliases) {
    const normalizedAlias = normalizeText(alias);

    if (normalizedText === normalizedAlias) {
      score += 100;
    } else if (normalizedText.includes(normalizedAlias)) {
      score += normalizedAlias.length + 20;
    } else {
      const aliasWords = normalizedAlias.split(" ");
      const matchedWords = aliasWords.filter((word) =>
        normalizedText.includes(word)
      ).length;

      if (matchedWords > 0) {
        score += matchedWords * 5;
      }
    }
  }

  return score;
}

export function matchScenario(userText) {
  if (!userText || !userText.trim()) {
    return null;
  }

  const normalizedText = normalizeText(userText);

  let bestTopic = null;
  let bestScore = 0;

  for (const topic of ifrcTopics) {
    const score = scoreAliasMatch(normalizedText, topic.aliases);

    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (!bestTopic || bestScore < 5) {
    return null;
  }

  return bestTopic;
}