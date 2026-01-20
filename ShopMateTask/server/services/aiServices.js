require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateProductDescription(productName, category) {
  const prompt = `
        You are an e-commerce copywriter.
        Write a catchy, SEO-friendly product description (max 100 words).

        Product Name: ${productName}
        Category: ${category}
        `;

  try {
    const result = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
    });

    // ✅ SAFE TEXT EXTRACTION
    const text =
      result?.candidates?.[0]?.content?.parts?.[0]?.text;

    return text || 'Description not available.';
  } catch (error) {
    console.error('Error generating product description:', error);
    return 'Description not available.';
  }
}

module.exports = { generateProductDescription };