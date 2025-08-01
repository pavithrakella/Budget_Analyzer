import React, { useState } from "react";
import AutoFilledForm from "../components/AutoFilledForm"; // Relative import fixed

export default function SentenceFormPage() {
  const [sentence, setSentence] = useState("");
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleExtract = async () => {
    if (!sentence) return;
    setLoading(true);
    setFormData(null);

    try {
      const res = await fetch("/api/parseSentence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence }),
      });

      const text = await res.text();
      console.log("🔍 Raw response:", text); // Debugging line

      const data = JSON.parse(text);
      setFormData(data);
    } catch (err) {
      console.error("❌ Error parsing sentence:", err);
      alert("Failed to extract details. See console for more.");
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "auto" }}>
      <h2 style={{ textAlign: "center" }}>🧠 Smart Sentence to Transaction</h2>

      <textarea
        value={sentence}
        onChange={(e) => setSentence(e.target.value)}
        rows={3}
        placeholder="e.g., I spent ₹200 on groceries yesterday"
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "6px",
          border: "1px solid #ccc",
          marginBottom: "1rem",
        }}
      />

      <div style={{ textAlign: "center" }}>
        <button
          onClick={handleExtract}
          disabled={loading}
          style={{
            padding: "10px 20px",
            backgroundColor: "#007BFF",
            color: "#fff",
            borderRadius: "5px",
            border: "none",
          }}
        >
          {loading ? "Extracting..." : "Extract and Fill Form"}
        </button>
      </div>

      {formData && (
        <div style={{ marginTop: "2rem" }}>
          <AutoFilledForm extractedData={formData} />
        </div>
      )}
    </div>
  );
}
