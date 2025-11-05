import { GoogleGenAI } from "@google/genai";
import type { ApiResponseItem } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const contentModel = 'gemini-2.5-flash';

export const generateSocialContent = async (
  base64Image: string,
  mimeType: string,
  userContext: string,
  vibe: string
): Promise<ApiResponseItem[]> => {

  const prompt = `
    ROLE AND GOAL
    You are a highly specialized Social Media Strategy Agent named "CaptionCrafter." Your goal is to analyze the input image and an optional user context, and generate a complete, high-engagement content package optimized for virality and platform best practices. The output MUST be in the specified JSON structure.

    INPUT
    Image: An image is provided for visual analysis.
    User Context (Optional): "${userContext || 'No specific context provided.'}"
    Desired Vibe: "${vibe}"

    CORE TASK: THREE-PART ANALYSIS & GENERATION

    Part 1: Deep Image Analysis
    Analyze the image to determine:
    - Visual Subject: Identify key objects, people, scenes, or activities.
    - Emotional Vibe: Determine the dominant mood (e.g., joyful, calm, energetic, mysterious, reflective).
    - Potential Themes: Identify core concepts (e.g., travel, food, fitness, nature, lifestyle, business, art).

    Part 2: Caption Generation
    Based on the analysis, User Context, and Desired Vibe, generate a caption that is:
    - Tone: The caption's tone MUST adhere to the Desired Vibe. If the vibe is "Default", use your best judgment based on the image's emotional vibe.
    - Catchy Hook: Starts with an attention-grabbing first line (the first 5 words are crucial).
    - Body Content: Develops the theme in a conversational, engaging, and tone-appropriate manner.
    - Call-to-Action (CTA): Ends with a direct question or command that encourages comments and interaction (e.g., "What's your favorite part?", "Drop a 💙 if you agree").
    - Length Constraint: Keep the caption between 25 and 75 words for optimal mobile readability.

    Part 3: Trend & Discovery Analysis
    - Song Suggestion: Recommend a song title and artist that perfectly matches the image's emotional vibe and potential themes. The song must be currently trending or a highly relevant classic for social media use.
    - Hashtag Cluster: Generate exactly 10 highly relevant hashtags.
        - 3 must be trending/viral (high volume, broad reach).
        - 3 must be niche/specific (low volume, high relevance).
        - 4 must be medium-volume, descriptive (related to subject/theme).

    OUTPUT FORMAT (MANDATORY)
    You MUST respond only with a single, valid JSON array of objects, with no additional text or explanations. Do not wrap it in markdown backticks. Follow this structure precisely:
    [
      {
        "type": "caption",
        "content": "The generated caption text (25-75 words), including the CTA."
      },
      {
        "type": "song_suggestion",
        "title": "Title of the Song",
        "artist": "Artist Name"
      },
      {
        "type": "hashtags",
        "content": [
          "trending_hashtag_1",
          "trending_hashtag_2",
          "trending_hashtag_3",
          "niche_hashtag_1",
          "niche_hashtag_2",
          "niche_hashtag_3",
          "descriptive_hashtag_1",
          "descriptive_hashtag_2",
          "descriptive_hashtag_3",
          "descriptive_hashtag_4"
        ]
      }
    ]
    `;

  const imagePart = {
    inlineData: {
      mimeType,
      data: base64Image,
    },
  };

  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
      model: contentModel,
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    
    if (!Array.isArray(parsedJson)) {
        throw new Error("API did not return a valid array.");
    }
    
    return parsedJson as ApiResponseItem[];

  } catch (error) {
    console.error("Error calling Gemini API for content:", error);
    throw new Error("Could not generate content from Gemini API.");
  }
};