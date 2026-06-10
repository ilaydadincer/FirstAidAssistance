import { SCENARIOS, type Scenario } from "../data/scenarios";

function normalize(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

export function matchScenario(
  text: string
): { best: Scenario | null; score: number } {
  const t = normalize(text);
  if (!t) return { best: null, score: 0 };

  let best: Scenario | null = null;
  let bestScore = 0;

  for (const sc of SCENARIOS) {
    let score = 0;

    for (const { k, w } of sc.keywords) {
      const key = normalize(k);
      if (t.includes(key)) score += w;
    }

    
    if (t.includes("urgent") || t.includes("emergency") || t.includes("now")) {
      score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      best = sc;
    }
  }

  
  if (bestScore < 3) return { best: null, score: bestScore };

  return { best, score: bestScore };
}