/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { Category, Priority } from "../types";

const getGeminiApiKey = () => {
  const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const apiKey = viteEnv?.VITE_GEMINI_API_KEY ?? viteEnv?.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing Gemini API key. Set VITE_GEMINI_API_KEY in .env.local and restart the dev server.");
  }

  return apiKey;
};

const getAi = () => new GoogleGenAI({ apiKey: getGeminiApiKey() });

export const aiService = {
  async generateTitle(message: string): Promise<string> {
    try {
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a short, catchy notification title (max 5 words) for this message: "${message}"`,
      });
      return response.text?.trim() || "New Notification";
    } catch (error) {
      console.error("AI Title Gen Error:", error);
      return "Notification Update";
    }
  },

  async generateSummary(message: string): Promise<string> {
    try {
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Summarize this notification message in one short sentence (max 15 words): "${message}"`,
      });
      return response.text?.trim() || message.substring(0, 50) + "...";
    } catch (error) {
      console.error("AI Summary Gen Error:", error);
      return message.substring(0, 50) + "...";
    }
  },

  async detectPriority(message: string): Promise<Priority> {
    try {
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the priority of this notification message. Return ONLY one word: 'low', 'medium', 'high', or 'urgent'. Message: "${message}"`,
      });
      const priority = response.text?.toLowerCase().trim() as Priority;
      return ['low', 'medium', 'high', 'urgent'].includes(priority) ? priority : 'medium';
    } catch (error) {
      console.error("AI Priority Detection Error:", error);
      return "medium";
    }
  },

  async suggestAudience(category: Category, message: string): Promise<string> {
    try {
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Suggest the best audience for this notification. Category: ${category}. Message: "${message}". Return a short phrase like "All Users", "Admins Only", "Premium Users", etc.`,
      });
      return response.text?.trim() || "All Users";
    } catch (error) {
      console.error("AI Audience Suggestion Error:", error);
      return "All Users";
    }
  }
};
