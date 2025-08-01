// /pages/api/editTransaction.js

import { ObjectId } from "mongodb";
import { connectToDatabase } from "../../lib/mongo";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ error: "Method not allowed. Use PUT." });
  }

  const { _id, ...updateFields } = req.body;

  if (!_id) {
    return res.status(400).json({ error: "Missing transaction _id." });
  }

  try {
    const { db } = await connectToDatabase();
    const collection = db.collection("transactions");

    const result = await collection.updateOne(
      { _id: new ObjectId(_id) },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Transaction not found." });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("❌ Edit error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
