import React, { useRef, useState } from "react";

export default function AutoFilledForm({ extractedData = {} }) {
 
  const formRef = useRef();
  const [message, setMessage] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(formRef.current);
    const transaction = Object.fromEntries(formData.entries());
    const payload = {
      ...transaction,
      isRecurring,
    };

    if (isRecurring) {
      payload.recurrence = {
        frequency: formData.get("recurrence_frequency"),
        duration: parseInt(formData.get("recurrence_duration") || "1", 10),
      };
    }

    try {
      const res = await fetch("/api/saveTransaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setMessage(res.ok ? "✅ Transaction saved." : "❌ Save failed.");
    } catch (err) {
      console.error("❌ Save error:", err);
      setMessage("❌ Save failed.");
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      style={{
        backgroundColor: "#f9f9f9",
        padding: "20px",
        borderRadius: "8px",
        boxShadow: "0 0 10px rgba(0,0,0,0.1)",
      }}
    >

      
      <FormField label="Type" name="type" defaultValue={extractedData.type || "expense"} />
      <FormField label="Amount" name="amount" defaultValue={String(extractedData.amount || "")} />
      <FormSelect label="Account" name="account" defaultValue={extractedData.account || "Personal Account"} />
      <FormField label="Category" name="category" defaultValue={extractedData.category || ""} />
      <FormField label="Date" name="date" defaultValue={extractedData.date || ""} />
      <FormTextArea label="Description" name="description" defaultValue={extractedData.description || ""} />

      {/* Recurring */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ fontWeight: "bold" }}>
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            style={{ marginRight: "10px" }}
          />
          Make this a recurring transaction
        </label>
      </div>

      {isRecurring && (
        <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: "bold" }}>Frequency</label>
            <select
              name="recurrence_frequency"
              defaultValue="monthly"
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                marginTop: "5px",
              }}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: "bold" }}>Duration (months)</label>
            <input
              name="recurrence_duration"
              type="number"
              min="1"
              defaultValue="6"
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                marginTop: "5px",
              }}
            />
          </div>
        </div>
      )}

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

      {message && (
        <p style={{ marginTop: "20px", fontWeight: "bold", textAlign: "center" }}>{message}</p>
      )}
    </form>
  );
}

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
