import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end("Only POST method is allowed.");
  }

  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ error: "No image data provided." });
    }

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

**Instructions:**

- "total" must be the final amount charged, including any taxes or discounts.
- For "category", you must pick **only one** category per item from the following list:
  ["Grocery","Food","Entertainment","Transportation","Utilities","Sports","Restaurants","Healthcare","Education","Rent","Salary","Investment","Shopping","Bills","Subscriptions","Travel","Other","Insurance","Electronics","Clothing","Electricity"]
- **Do not invent or suggest any category not in this list.**
- If no category fits, use "Other".
- Always return valid JSON.
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/png",
          data: image,
        },
      },
    ]);

    const text = result.response.text();
    console.log("🔹 Raw Gemini response:");
    console.log(text);

    const cleanedText = text.replace(/```json|```/g, "").trim();

    let parsed = {};
    try {
      parsed = JSON.parse(cleanedText);
      console.log("✅ Parsed JSON:", parsed);
    } catch (err) {
      console.warn("⚠️ Failed to parse JSON:", cleanedText);
      // Fallback to empty transaction
      return res.status(200).json([
        {
          type: "expense",
          amount: "",
          category: "",
          date: "",
          description: "",
          account: "Personal Account",
        },
      ]);
    }

    const { items = [], total } = parsed;

    // If no items, fallback to empty transaction
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(200).json([
        {
          type: "expense",
          amount: "",
          category: "",
          date: "",
          description: "",
          account: "Personal Account",
        },
      ]);
    }

    const uniqueCategories = [...new Set(items.map((i) => i.category))];

    let output = [];

    if (uniqueCategories.length === 1) {
      // All categories same => single transaction
      const first = items[0];
      output.push({
        type: first.type,
        amount: total || items.reduce((sum, i) => sum + Number(i.amount), 0),
        category: first.category,
        date: first.date,
        description: first.description,
        account: first.account,
      });
    } else {
      // Multiple categories => group by category
      const grouped = {};
      for (const item of items) {
        if (!grouped[item.category]) {
          grouped[item.category] = {
            type: item.type,
            amount: 0,
            category: item.category,
            date: item.date,
            description: item.description,
            account: item.account,
          };
        }
        grouped[item.category].amount += Number(item.amount);
      }

      output = Object.values(grouped);
    }

    res.status(200).json(output);
  } catch (err) {
    console.error("❌ Gemini API Error:", err?.response?.data || err.message);
    // Also fallback here
    res.status(200).json([
      {
        type: "expense",
        amount: "",
        category: "",
        date: "",
        description: "",
        account: "Personal Account",
      },
    ]);
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};
