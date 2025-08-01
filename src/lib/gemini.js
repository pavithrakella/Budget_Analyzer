import axios from "axios";

export async function scanWithGemini(imageBase64) {
  const API_URL = "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent";
  const API_KEY = process.env.GEMINI_API_KEY;

  const request = {
    contents: [
      {
        parts: [
          {
            text: `From the given receipt image, extract the following fields and return only JSON:
{
  "type": "expense",
  "amount": "string (like $52.89 or 500 INR)",
  "account": "Personal Account",
  "category": "e.g. food, shopping, electronics, etc.",
  "date": "YYYY-MM-DD",
  "description": "address or item summary"
}`
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: imageBase64.split(",")[1],
            },
          },
        ],
      },
    ],
  };

  const response = await axios.post(`${API_URL}?key=${API_KEY}`, request, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  let text = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  text = text.replace(/```json|```/g, "").trim();

  return JSON.parse(text);
}
