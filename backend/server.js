import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import multer from "multer";
import OpenAI from "openai";
import { classifyWithAI } from "./aiClassifier.js";
import ifrcTopics from "./ifrcTopics.js";
import { matchScenario } from "./matchScenario.js";

dotenv.config();

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (req, res) => {
  res.json({ message: "Backend is running" });
});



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

function findTopicById(id) {
  return ifrcTopics.find((topic) => topic.id === id);
}

function normalizeTopicId(id) {
  if (!id) return null;

  const value = String(id).toLowerCase().trim();

  if (value === "unclear") return "unclear";

  if (value.includes("burn")) return "burns";

  if (
    value.includes("cut") ||
    value.includes("graze") ||
    value.includes("scrape")
  ) {
    return "cuts-grazes";
  }

  if (value.includes("bleed") || value.includes("blood")) {
    return "severe-bleeding";
  }

  if (
    value.includes("fracture") ||
    value.includes("sprain") ||
    value.includes("strain") ||
    value.includes("broken")
  ) {
    return "fractures-sprains-strains";
  }

  if (
    value.includes("spinal") ||
    value.includes("neck") ||
    value.includes("spine")
  ) {
    return "spinal-injury";
  }

  if (value.includes("head")) return "head-injury";

  if (
    value.includes("dog") ||
    value.includes("cat") ||
    value.includes("mammal") ||
    value.includes("animal bite")
  ) {
    return "mammal-bites";
  }

  if (
    value.includes("insect") ||
    value.includes("bee") ||
    value.includes("wasp") ||
    value.includes("sting")
  ) {
    return "insect-bites-stings";
  }

  if (value.includes("snake")) return "snakebites";
  if (value.includes("poison")) return "poisoning";
  if (value.includes("chest") || value.includes("heart")) return "chest-pain";
  if (value.includes("stroke")) return "stroke";

  if (value.includes("allerg") || value.includes("anaphylaxis")) {
    return "allergic-reaction-anaphylaxis";
  }

  if (value.includes("diabetic") || value.includes("sugar")) {
    return "diabetic-emergency";
  }

  if (value.includes("seizure") || value.includes("convulsion")) {
    return "seizure";
  }

  return value;
}

function buildResponseFromTopic(topic, extra = {}) {
  if (!topic) {
    return {
      matchedTopic: null,
      situation: "No clear guideline match",
      risk: "Moderate",
      steps: [
        "The situation could not be matched clearly.",
        "Try describing what happened in more detail.",
        "If the situation is serious or worsening, contact emergency services immediately.",
      ],
      emergency: false,
      implemented: false,
      ...extra,
    };
  }

  return {
    matchedTopic: topic.id,
    situation: topic.situation || `Possible ${topic.title.toLowerCase()}`,
    risk: topic.risk || "Moderate",
    steps: topic.steps || [
      "Stay calm and make sure the area is safe.",
      "Keep the person comfortable and monitor their condition closely.",
      "Seek medical help if symptoms are severe, worsening, or unclear.",
    ],
    emergency: topic.emergency ?? false,
    implemented: true,
    page: topic.page,
    source: topic.source || "IFRC Guidelines 2020",
    ...extra,
  };
}



async function transcribeAudioWithFallback(audioPath) {
  const modelsToTry = ["gpt-4o-mini-transcribe", "whisper-1"];
  let lastError = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying transcription with ${model}, attempt ${attempt}`);

        const transcription = await client.audio.transcriptions.create({
          file: fs.createReadStream(audioPath),
          model,
        });

        const transcriptText = transcription?.text?.trim();

        if (transcriptText) {
          return transcriptText;
        }
      } catch (error) {
        lastError = error;

        console.error(
          `Transcription failed with ${model}, attempt ${attempt}:`,
          error?.message || error
        );

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  throw lastError;
}



app.post("/analyze-text", async (req, res) => {
  try {
    console.log("Request received at /analyze-text");
    console.log("Text body:", req.body);

    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        error: "Text is required.",
      });
    }

    let matched = matchScenario(text);

    const aiMatched = await classifyWithAI(text);
    if (aiMatched) {
      matched = aiMatched;
    }

    const response = buildResponseFromTopic(matched);
    return res.json(response);
  } catch (error) {
    console.error("analyze-text error:", error);

    return res.status(500).json({
      matchedTopic: null,
      situation: "Text analysis failed",
      risk: "Moderate",
      steps: [
        "The server could not analyze the text right now.",
        "Please try again with a clearer description.",
        "If this is urgent, contact emergency services immediately.",
      ],
      emergency: false,
    });
  }
});



app.post("/analyze-voice", upload.single("audio"), async (req, res) => {
  try {
    console.log("Request received at /analyze-voice");

    if (!req.file) {
      return res.status(400).json({ error: "Audio file is required." });
    }

    console.log("Received audio:", req.file.originalname || req.file.filename);

    const audioPath = req.file.path;
    const transcriptText = await transcribeAudioWithFallback(audioPath);

    fs.unlink(audioPath, () => {});

    if (!transcriptText) {
      return res.json({
        transcript: "",
        matchedTopic: null,
        situation: "No speech detected",
        risk: "Moderate",
        steps: [
          "Please try recording again in a quieter place.",
          "Speak clearly and describe the injury or condition.",
          "If this is urgent, contact emergency services immediately.",
        ],
        emergency: false,
      });
    }

    let matched = matchScenario(transcriptText);

    const aiMatched = await classifyWithAI(transcriptText);
    if (aiMatched) {
      matched = aiMatched;
    }

    const response = buildResponseFromTopic(matched, {
      transcript: transcriptText,
    });

    return res.json(response);
  } catch (error) {
    console.error("analyze-voice error:", error);

    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }

    return res.status(500).json({
      transcript: "",
      matchedTopic: null,
      situation: "Voice analysis failed",
      risk: "Moderate",
      steps: [
        "The server could not analyze the voice input right now.",
        "Please try again in a quieter place or use Text Assistance.",
        "If this is urgent, contact emergency services immediately.",
      ],
      emergency: false,
    });
  }
});



app.post("/analyze-image", upload.single("image"), async (req, res) => {
  try {
    console.log("Request received at /analyze-image");

    if (!req.file) {
      return res.status(400).json({ error: "Image file is required." });
    }

    console.log("Received image:", req.file.originalname || req.file.filename);

    const base64Image = fs.readFileSync(req.file.path, {
      encoding: "base64",
    });

    const mimeType = req.file.mimetype || "image/jpeg";

    const allowedImageTopics = [
      "burns",
      "cuts-grazes",
      "severe-bleeding",
      "fractures-sprains-strains",
      "spinal-injury",
      "head-injury",
      "mammal-bites",
      "insect-bites-stings",
      "snakebites",
      "aquatic-animal-injuries",
      "poisoning",
      "breathing-difficulties",
      "asthma-attack",
      "choking",
      "chest-pain",
      "stroke",
      "allergic-reaction-anaphylaxis",
      "diabetic-emergency",
      "seizure",
      "shock",
      "frostbite",
      "hyperthermia",
      "hypothermia",
      "unclear",
    ];

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text:
                "You are an image classifier for a first aid mobile app. " +
                "Your job is ONLY to classify the visible injury or condition. " +
                "Do not give treatment advice. Do not diagnose with certainty. " +
                "If there is visible blood, a small wound, or skin damage, do NOT choose unclear; choose cuts-grazes or severe-bleeding depending on severity. " +
                "If the image is non-medical or does not show a visible injury or condition, choose unclear. " +
                `Return ONLY valid JSON. matchedTopic must be exactly one of these ids: ${allowedImageTopics.join(
                  ", "
                )}. ` +
                'Format: {"matchedTopic":"string","confidence":"high|medium|low","visibleSigns":["string","string"],"reason":"string"}',
            },
            {
              type: "input_image",
              image_url: `data:${mimeType};base64,${base64Image}`,
            },
          ],
        },
      ],
    });

    fs.unlink(req.file.path, () => {});

    console.log("Image classifier raw output:", response.output_text);

    const parsed = safeParseJSON(response.output_text || "");

    if (!parsed || !parsed.matchedTopic) {
      return res.json({
        matchedTopic: "unclear",
        situation: "Image unclear",
        risk: "Moderate",
        steps: [
          "Retake the image in better lighting.",
          "Try describing the situation using Text Assistance.",
          "If the situation is serious or worsening, contact emergency services immediately.",
        ],
        emergency: false,
        confidence: "low",
        visibleSigns: [],
      });
    }

    const normalizedId = normalizeTopicId(parsed.matchedTopic);

    if (normalizedId === "unclear") {
      return res.json({
        matchedTopic: "unclear",
        situation: "Image unclear",
        risk: "Moderate",
        steps: [
          "The image could not be matched to a clear first aid topic.",
          "Retake the photo from a clearer angle and better lighting.",
          "Use Text Assistance to describe what happened, especially if symptoms are serious.",
        ],
        emergency: false,
        confidence: parsed.confidence || "low",
        visibleSigns: parsed.visibleSigns || [],
      });
    }

    const topic = findTopicById(normalizedId);

    const guidelineResponse = buildResponseFromTopic(topic, {
      confidence: parsed.confidence || "medium",
      visibleSigns: Array.isArray(parsed.visibleSigns)
        ? parsed.visibleSigns
        : [],
    });

    return res.json(guidelineResponse);
  } catch (error) {
    console.error("analyze-image error:", error);

    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }

    if (error?.code === "insufficient_quota" || error?.status === 429) {
      return res.status(200).json({
        matchedTopic: null,
        situation: "AI image analysis is temporarily unavailable",
        risk: "Moderate",
        steps: [
          "The image was uploaded successfully, but the AI service is unavailable right now.",
          "Please try again later or use Text Assistance.",
          "If this is an emergency, contact emergency services immediately.",
        ],
        emergency: false,
        confidence: "low",
      });
    }

    return res.status(500).json({
      matchedTopic: null,
      situation: "Image analysis failed",
      risk: "Moderate",
      steps: [
        "The server could not analyze the image at this time.",
        "Please try again with a clearer image or use Text Assistance.",
        "If this is urgent, contact emergency services immediately.",
      ],
      emergency: false,
      confidence: "low",
    });
  }
});



app.listen(process.env.PORT || 3001, () => {
  console.log(`Server running on port ${process.env.PORT || 3001}`);
});