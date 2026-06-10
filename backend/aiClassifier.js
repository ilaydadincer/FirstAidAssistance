import OpenAI from "openai";
import ifrcTopics from "./ifrcTopics.js";

function getClient() {
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_API_KEY.trim()) {
    return null;
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

function safeParseJSON(rawText) {
  try {
    const cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

export async function classifyWithAI(userText) {
  const client = getClient();

  if (!client) {
    console.log("OPENAI_API_KEY not found. Skipping AI classification.");
    return null;
  }

  const topicList = ifrcTopics.map((t) => ({
    id: t.id,
    title: t.title,
  }));

  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text:
                "You are a classifier for a first aid mobile app. " +
                "Your only job is to map the user's text to exactly one IFRC topic id. " +
                "Do not provide treatment advice. " +
                "If there is no clear match, return null. " +
                'Return ONLY valid JSON in this exact format: {"matchedTopic":"string|null","confidence":"low|medium|high","reason":"string"}',
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `User text: ${userText}

Available topics:
${JSON.stringify(topicList)}`,
            },
          ],
        },
      ],
    });

    const parsed = safeParseJSON(response.output_text || "");

    if (!parsed?.matchedTopic || parsed.matchedTopic === "null") {
      return null;
    }

    const matched = ifrcTopics.find((t) => t.id === parsed.matchedTopic);

    return matched || null;
  } catch (error) {
    console.error("AI classification error:", error?.message || error);
    return null;
  }
}