import { connectToDatabase } from "../../lib/mongo";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { db } = await connectToDatabase();

    const transaction = req.body;

    // Optional: Validate fields
    if (!transaction.amount || !transaction.date || !transaction.type) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await db.collection("transactions").insertOne(transaction);

    res.status(200).json({ success: true, insertedId: result.insertedId });
  } catch (err) {
    console.error("Save error:", err);
    res.status(500).json({ error: "Failed to save transaction" });
  }
}
