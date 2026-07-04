/*
* Author: Htin Kyaw
* Description: API route for interacting with Azure OpenAI to rewrite article content.
*/

import express from "express";
import OpenAI from "openai";

const router = express.Router();

// Function to get or create OpenAI client lazily
let client = null;
function getOpenAIClient() {
  if (!client) {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT;

    // Validate environment variables
    if (!endpoint || !apiKey || !deploymentName) {
      throw new Error(
        "Azure OpenAI configuration is incomplete. Please check your .env file. " +
        `Missing: ${!endpoint ? 'AZURE_OPENAI_ENDPOINT ' : ''}${!apiKey ? 'AZURE_OPENAI_API_KEY ' : ''}${!deploymentName ? 'AZURE_OPENAI_DEPLOYMENT' : ''}`
      );
    }

    console.log("Initializing Azure OpenAI client with:", {
      endpoint,
      deploymentName,
      apiKeyPresent: !!apiKey
    });

    client = new OpenAI({
      apiKey: apiKey,
      baseURL: `${endpoint}/openai/deployments/${deploymentName}`,
      defaultQuery: { "api-version": "2024-12-01-preview" },
      defaultHeaders: { "api-key": apiKey }
    });
  }
  return client;
}

/**
 * POST /api/ai/rewrite-content
 * Rewrite article content using Azure OpenAI
 * Request body: { content: string }
 * Response: { rewrittenContent: string }
 */
router.post("/rewrite-content", async (req, res) => {
  try {
    const { content } = req.body;

    console.log("Request Body:", req.body);

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Content is required" });
    }

    // Strip HTML tags for processing (we'll keep the format in the prompt)
    const textContent = content.replace(/<[^>]*>/g, '');

    if (textContent.trim().length === 0) {
      return res.status(400).json({ message: "Content cannot be empty" });
    }

    // For reasoning models (like o1-mini/gpt-5-mini), use only user role
    // System messages are not supported by these models
    const messages = [
      {
        role: "user",
        content: `You are a professional content editor. Rewrite the following content to be more engaging, well-structured, and professional. Maintain the original intent but improve clarity and flow. Return only the rewritten content in HTML format using proper tags (<p>, <strong>, <em>, <h2>, <h3>, <ul>, <ol>, <li>, <img>, <br>). Do not include any explanations.\n\nContent to rewrite:\n${content}`
      }
    ];

    // Get the OpenAI client (initialized lazily)
    const client = getOpenAIClient();

    const response = await client.chat.completions.create({
      messages: messages,
      max_completion_tokens: 4000  // Increased for reasoning models which use tokens for thinking
    });

    const rewrittenContent = response.choices[0]?.message?.content;

    if (!rewrittenContent) {
      return res.status(500).json({ message: "Failed to generate rewritten content" });
    }

    return res.status(200).json({ rewrittenContent: rewrittenContent.trim() });

  } catch (error) {
    console.error("Error rewriting content:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      status: error.status,
      type: error.type,
      response: error.response?.data
    });
    return res.status(500).json({
      message: "Failed to rewrite content",
      error: error.message,
      details: error.response?.data || error.toString()
    });
  }
});

export default router;
