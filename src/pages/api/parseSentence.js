// src/pages/api/parseSentence.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function replaceRelativeDates(inputText) {
  const today = new Date();
  const formatDate = (d) => d.toISOString().split("T")[0];

  const replacements = {
    today: formatDate(new Date()),
    yesterday: formatDate(new Date(new Date().setDate(today.getDate() - 1))),
    "last week": formatDate(new Date(new Date().setDate(today.getDate() - 6))),
  };

  let output = inputText;
  for (const [key, value] of Object.entries(replacements)) {
    const regex = new RegExp(`\\b${key}\\b`, "gi");
    output = output.replace(regex, value);
  }
  return output;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end("Only POST method is allowed.");
  }

  try {
    const { text } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an AI assistant that extracts structured transaction details from receipts.

Return a JSON object in this format:

{
  "items": [
    {
      "amount": number,
      "category": string,
      "type": "expense",
      "date": "YYYY-MM-DD",
      "description": string,
      "account": "Personal Account"
    }
  ],
  "total": number
}

"total" must be the final amount charged, including any taxes or discounts.

Additionally:

- For "category", you must pick **only one** category per item from the following list:
  ["Grocery","Food","Entertainment","Transportation","Utilities","Sports","Restaurants","Healthcare","Education","Rent","Salary","Investment","Shopping","Bills","Subscriptions","Travel","Other","Insurance","Electronics","Clothing","Electricity"]

- **Do not invent or suggest any category not in this list.** If no category fits, use "Other".

- If the date is expressed relatively (e.g., "last month", "yesterday", "tomorrow", "next week", "last year"), convert it to an absolute date in "YYYY-MM-DD" format. Use today's date as reference.

- If the date is not specified at all, leave the date field as an empty string "".

- Always return valid JSON only, with no extra commentary.
`;

    const processedText = replaceRelativeDates(text);

    const result = await model.generateContent([
      { text: prompt },
      { text: processedText },
    ]);

    const raw = result.response.text();
    console.log("Gemini raw output:", raw);

    const cleaned = raw.replace(/```json|```/g, "").trim();

    let parsedJson;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch (err) {
      console.warn("⚠️ Failed to parse Gemini output:", cleaned);
      return res.status(200).json({ items: [], total: 0 });
    }

    // 🔧 Fix incorrect or past years in date fields
    const currentYear = new Date().getFullYear();

    const fixedItems = parsedJson.items?.map((item) => {
      if (item.date) {
        const parsedDate = new Date(item.date);
        if (!isNaN(parsedDate)) {
          if (parsedDate.getFullYear() < currentYear) {
            const fixedDate = new Date(
              currentYear,
              parsedDate.getMonth(),
              parsedDate.getDate()
            );
            item.date = fixedDate.toISOString().split("T")[0];
          }
        }
      }
      return item;
    }) || [];

    res.status(200).json({
      items: fixedItems,
      total: parsedJson.total || 0,
    });
  } catch (err) {
    console.error("❌ Gemini API Error:", err?.response?.data || err.message);
    res.status(500).json({
      error: "Failed to parse text",
      detail: err?.response?.data || err.message,
    });
  }
}
