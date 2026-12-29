const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenAI } = require("@google/genai");

const geminiApiKey = defineSecret("GEMINI_API_KEY");

async function generateWithRetry(ai, prompt) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
      });
    } catch (error) {
      lastError = error;

      const message = String(error?.message || "");

      const temporaryError =
        message.includes("503") ||
        message.includes("UNAVAILABLE") ||
        message.includes("429") ||
        message.includes("RESOURCE_EXHAUSTED");

      if (!temporaryError || attempt === 3) {
        throw error;
      }

      // Retry se pehle 2 seconds, phir 4 seconds wait
      await new Promise((resolve) =>
        setTimeout(resolve, attempt * 2000)
      );
    }
  }

  throw lastError;
}
exports.getJobRecommendations = onRequest(
  { maxInstances: 2, cors: true, secrets: [geminiApiKey] },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Only POST requests are allowed",
      });
    }

    try {
      const { skills, jobRole, jobDescription } = req.body || {};

      if (
        !Array.isArray(skills) ||
        !skills.every((skill) => typeof skill === "string") ||
        typeof jobRole !== "string" ||
        typeof jobDescription !== "string" ||
        skills.length === 0 ||
        !jobDescription.trim()
      ) {
        return res.status(400).json({
          error: "Please provide your skills and a job description.",
        });
      }

      const prompt = `
  You are a career assistant for a job portal.

  Target role:
  ${jobRole.slice(0, 200)}

  Candidate skills:
  ${skills.slice(0, 30).map((skill) => skill.slice(0, 100)).join(", ")}

  Job description:
  ${jobDescription.slice(0, 5000)}

    Explain:
    1. How well the candidate's skills match this job.
    2. Which required skills are missing.
    3. Three practical learning recommendations.

Give a clear, beginner-friendly answer.
`;

      const apiKey = geminiApiKey.value();
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY secret is not configured.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await generateWithRetry(ai, prompt);

      if (!response.text?.trim()) {
        throw new Error("Gemini returned an empty recommendation.");
      }

      return res.status(200).json({
        recommendation: response.text,
      });
    } catch (error) {
      console.error("Recommendation error:", error);

      const errorMessage = String(error?.message || "");

      if (
        errorMessage.includes("503") ||
        errorMessage.includes("UNAVAILABLE") ||
        errorMessage.includes("429") ||
        errorMessage.includes("RESOURCE_EXHAUSTED")
      ) {
        return res.status(503).json({
          error:
            "Gemini is temporarily unavailable or the request quota was reached. Please try again later.",
        });
      }

      return res.status(500).json({
        error:
          "Gemini recommendation failed. Check the function logs and verify the configured Gemini secret.",
      });
    }
  }
);