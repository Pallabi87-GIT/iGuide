import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();
const AI_API = process.env.GEMINI_API_KEY;

// Initialize the Generative AI client with your API key
const genAI = new GoogleGenerativeAI(AI_API);

const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const extractResponseText = (response) => {
  if (!response) return "";
  if (typeof response.text === "function") {
    return response.text();
  }
  if (typeof response.text === "string") {
    return response.text;
  }
  if (response.candidates?.[0]?.content?.parts) {
    return response.candidates[0].content.parts.map((part) => part.text).join("");
  }
  return "";
};

//@ api/users/chat-with-ai
export const AIRecommendationController = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        success: false,
        message: "Question is required for the AI chat.",
      });
    }

    const formattedHistory = Array.isArray(req.body.chatHistory)
      ? req.body.chatHistory.flatMap((entry) => {
          if (entry.sender === "user") {
            return [{ role: "user", parts: [{ text: entry.text }] }];
          }
          if (entry.sender === "ai") {
            return [{ role: "model", parts: [{ text: entry.text }] }];
          }
          return [{ role: "user", parts: [{ text: entry.text }] }];
        })
      : [];

    const history =
      formattedHistory.length > 0 &&
      formattedHistory[formattedHistory.length - 1].role === "user" &&
      formattedHistory[formattedHistory.length - 1].parts?.[0]?.text === question
        ? formattedHistory.slice(0, -1)
        : formattedHistory;

    const systemInstructionContent = {
      role: "system",
      parts: [
        {
          text: `You are iGuide, a helpful AI travel assistant for Nepal.
You speak in friendly, informative language and always try to answer the user's question clearly.
You specialize in Nepal travel, including destinations, culture, food, accommodation, transportation, visas, safety, trekking alternatives, and local tips.
If the user asks follow-up questions, use the conversation history to keep the reply relevant.
If the user asks about something outside Nepal travel, say that you are a travel assistant and offer to help with Nepal travel information.`,
        },
      ],
    };

    const chatContents = [
      ...history,
      {
        role: "user",
        parts: [{ text: question }],
      },
    ];

    const result = await model.generateContent({
      systemInstruction: systemInstructionContent,
      contents: chatContents,
    });
    const recommendationMessage = extractResponseText(result?.response);

    if (!recommendationMessage) {
      console.error("AIRecommendationController invalid response", result);
      return res.status(400).json({
        success: false,
        message: "Did not get valid response from AI API",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Successfully fetched recommendation message",
      data: recommendationMessage,
    });
  } catch (error) {
    console.error("AIRecommendationController error", error);
    return res.status(500).json({
      success: false,
      message:
        error?.response?.data ||
        error?.message ||
        "An error occurred while fetching recommendations",
    });
  }
};
