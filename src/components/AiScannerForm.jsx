import React, { useState, useRef } from "react";

export default function AiScannerForm() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const formRef = useRef();

  const handleUpload = async () => {
    if (!image) return;
    setResult(null);
    setMessage("");
    setLoading(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;

      try {
        const res = await fetch("/api/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64 }),
        });

        const data = await res.json();
        setResult(data);
      } catch (err) {
        console.error("Scan failed:", err);
        setMessage("Scanning failed.");
      }

      setLoading(false);
    };

    reader.readAsDataURL(image); // Trigger onloadend
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = new FormData(formRef.current);
    const transaction = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/saveTransaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transaction),
      });

      const data = await res.json();
      setMessage(res.ok ? "✅ Transaction saved." : "❌ Save failed.");
    } catch (err) {
      console.error("Save failed:", err);
      setMessage("❌ Save failed.");
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "auto", fontFamily: "Arial, sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>🧾 AI Receipt Scanner</h2>

      {/* File Upload */}
      <div style={{ marginBottom: "1rem", textAlign: "center" }}>
        <label
          style={{
            padding: "10px 16px",
            background: "#007BFF",
            color: "#fff",
            cursor: "pointer",
            borderRadius: "5px",
            marginRight: "10px",
            display: "inline-block",
          }}
        >
          Choose File
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              setImage(null);
              setResult(null);
              setMessage("");
              if (e.target.files?.[0]) {
                setImage(e.target.files[0]);
                setFileName(e.target.files[0].name);
              }
              e.target.value = "";
            }}
          />
        </label>

        {fileName && <span style={{ fontSize: "14px" }}>📄 {fileName}</span>}
      </div>

      {/* Upload Button */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <button
          onClick={handleUpload}
          disabled={!image || loading}
          style={{
            padding: "10px 20px",
            backgroundColor: "#28a745",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {loading ? "Scanning..." : "Upload & Scan"}
        </button>
      </div>

      {/* Form */}
      {result && (
        <form
          ref={formRef}
          onSubmit={handleSave}
          style={{
            backgroundColor: "#f9f9f9",
            padding: "20px",
            borderRadius: "8px",
            boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          }}
        >
          <FormField label="Type" name="type" defaultValue={result.type || "expense"} />
          <FormField label="Amount" name="amount" defaultValue={result.amount} />
          <FormSelect label="Account" name="account" defaultValue={result.account || "Personal Account"} />
          <FormField label="Category" name="category" defaultValue={result.category || ""} />
          <FormField label="Date" name="date" defaultValue={result.date || ""} />
          <FormTextArea label="Description" name="description" defaultValue={result.description || ""} />

          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <button
              type="submit"
              style={{
                padding: "10px 24px",
                backgroundColor: "#333",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Submit Transaction
            </button>
          </div>
        </form>
      )}

      {message && (
        <p style={{ marginTop: "20px", fontWeight: "bold", textAlign: "center" }}>{message}</p>
      )}
    </div>
  );
}

// Reusable Input Component
function FormField({ label, name, defaultValue }) {
  return (
    <div style={{ marginBottom: "15px" }}>
      <label style={{ fontWeight: "bold" }}>{label}</label>
      <input
        name={name}
        defaultValue={defaultValue}
        required
        style={{
          width: "100%",
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid #ccc",
          marginTop: "5px",
        }}
      />
    </div>
  );
}

// Reusable TextArea
function FormTextArea({ label, name, defaultValue }) {
  return (
    <div style={{ marginBottom: "15px" }}>
      <label style={{ fontWeight: "bold" }}>{label}</label>
      <textarea
        name={name}
        defaultValue={defaultValue}
        rows="3"
        required
        style={{
          width: "100%",
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid #ccc",
          marginTop: "5px",
        }}
      />
    </div>
  );
}

// Reusable Select Component
function FormSelect({ label, name, defaultValue }) {
  return (
    <div style={{ marginBottom: "15px" }}>
      <label style={{ fontWeight: "bold" }}>{label}</label>
      <select
        name={name}
        defaultValue={defaultValue}
        required
        style={{
          width: "100%",
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid #ccc",
          marginTop: "5px",
        }}
      >
        <option value="Personal Account">Personal Account</option>
        <option value="Business Account">Business Account</option>
        <option value="Credit Card">Credit Card</option>
      </select>
    </div>
  );
}
