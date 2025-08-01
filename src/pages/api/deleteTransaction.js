// /pages/api/deleteTransaction.js

import { ObjectId } from "mongodb";
import { connectToDatabase } from "../../lib/mongo";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed. Use DELETE." });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Missing id in query parameters." });
  }

  try {
    const { db } = await connectToDatabase();
    const collection = db.collection("transactions");

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Transaction not found." });
    }

    return res.status(200).json({ success: true, message: "Transaction deleted." });
  } catch (err) {
    console.error("❌ Error deleting transaction:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
