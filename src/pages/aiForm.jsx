import React, { useState, useRef } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function AiForm() {
  const [mode, setMode] = useState("");
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [textInput, setTextInput] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const formRefs = useRef({});
  const fileInputRef = useRef(null);
  const router = useRouter();

  const handleProcess = async () => {
    setTransactions([]);
    setMessage("");
    setLoading(true);

    try {
      let data = [];

      if (mode === "scan") {
        if (!image) {
          setMessage("Please choose an image.");
          setLoading(false);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = reader.result.replace(/^data:image\/\w+;base64,/, "");
          try {
            const res = await fetch("/api/scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ image: base64 }),
            });

            const data = await res.json();
            console.log("✅ /api/scan result:", data);

            if (Array.isArray(data)) {
              setTransactions(data);
            } else if (Array.isArray(data.items)) {
              setTransactions(data.items);
            } else {
              setTransactions([]);
            }
          } catch (err) {
            console.error("❌ Scan failed:", err);
            setMessage("Scanning failed.");
          }
          setLoading(false);
        };

        reader.readAsDataURL(image);
        return;
      }

      if (mode === "text") {
        if (!textInput.trim()) {
          setMessage("Please enter some text.");
          setLoading(false);
          return;
        }
        const res = await fetch("/api/parseSentence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: textInput }),
        });
        data = await res.json();
        if (data.items && Array.isArray(data.items)) {
          setTransactions(data.items);
        } else {
          setTransactions([]);
        }
        setLoading(false);
      }
    } catch (err) {
      console.error("Processing failed:", err);
      setMessage("❌ Processing failed.");
      setLoading(false);
    }
  };

  const handleSave = async (e, index) => {
  e.preventDefault();
  const form = formRefs.current[index];
  if (!form) return;

  const formData = new FormData(form);
  const transaction = Object.fromEntries(formData.entries());

  // 🔍 Validate inputs before sending
  transaction.amount = parseFloat(transaction.amount);
  transaction.type = transaction.type?.trim();
  transaction.date = transaction.date?.trim();

  if (!transaction.amount || !transaction.date || !transaction.type) {
    toast.error("Please fill all required fields (amount, type, date).");
    return;
  }

  try {
    const res = await fetch("/api/saveTransaction", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(transaction),
    });

    const result = await res.json();

    if (res.ok) {
      toast.success("✅ Transaction saved.");
    } else {
      console.error("❌ Save failed:", result.error);
      toast.error(`❌ Save failed: ${result.error}`);
    }
  } catch (err) {
    console.error("❌ Save failed:", err);
    toast.error("❌ Save failed. Server error.");
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0ffff] to-white py-12 px-4 flex flex-col items-center font-sans">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl px-8 py-10 border border-cyan-100">
        <div className="mb-4">
          <button
            onClick={() => router.push("/")}
            className="text-sm text-cyan-700 hover:underline"
          >
            ⬅ Back to Transactions
          </button>
        </div>

        <h1 className="text-4xl font-extrabold text-gray-800 text-center mb-2">
          Add Transaction
        </h1>
        <p className="text-md text-gray-500 text-center mb-6">
          Smart Receipt & Text Scanner
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-6">
          <button
            onClick={() => {
              setMode("scan");
              setTextInput("");
              setTransactions([]);
              setMessage("");
              setTimeout(() => fileInputRef.current.click(), 100);
            }}
            className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-2 rounded-lg font-medium shadow transition"
          >
            📷 Upload Receipt
          </button>
          <button
            onClick={() => {
              setMode("text");
              setImage(null);
              setFileName("");
              setTransactions([]);
              setMessage("");
            }}
            className="bg-gray-700 hover:bg-gray-800 text-white px-6 py-2 rounded-lg font-medium shadow"
          >
            📝 Enter Text
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setImage(e.target.files[0]);
              setFileName(e.target.files[0].name);
            }
          }}
        />

        {mode === "scan" && fileName && (
          <p className="text-sm text-gray-600 mb-4 text-center">📄 {fileName}</p>
        )}

        {mode === "text" && (
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows="4"
            placeholder="Paste or type receipt text..."
            className="w-full p-4 rounded-xl border border-gray-300 mb-6 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-300"
          />
        )}

        {mode && (
          <button
            onClick={handleProcess}
            disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-3 rounded-xl text-base font-semibold mb-6 transition"
          >
            {loading ? "Processing..." : "➤ Process"}
          </button>
        )}

        {(transactions.length > 0 ? transactions : [{}]).map((txn, index) => (
          <form
            key={index}
            ref={(el) => (formRefs.current[index] = el)}
            onSubmit={(e) => handleSave(e, index)}
            className="bg-[#f0f9ff] p-6 rounded-2xl border border-cyan-100 shadow-md mb-6"
          >
            <FormField label="Type" name="type" defaultValue={txn.type || ""} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Amount" name="amount" defaultValue={txn.amount || ""} />
              <FormField label="Account" name="account" defaultValue={txn.account || "Personal Account"} />
            </div>
            <FormField label="Category" name="category" defaultValue={txn.category || ""} />
            <FormField label="Date" name="date" type="date" defaultValue={txn.date || ""} />
            <FormField label="Description" name="description" defaultValue={txn.description || ""} />

            <div className="flex justify-between gap-4 mt-6">
              <button
  type="button"
  onClick={() => {
    setTextInput("");          // Clear text input
    setImage(null);            // Clear uploaded image
    setFileName("");           // Clear filename
    setTransactions([]);       // Remove all transactions
    setMessage("");            // Clear any status messages
  }}
  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-100"
>
  Cancel
</button>

              <button
                type="submit"
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-lg font-semibold"
              >
                Save Transaction
              </button>
            </div>
          </form>
        ))}

        {message && (
          <p className="text-base font-medium text-center mt-4 text-gray-800">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

function FormField({ label, name, defaultValue, type = "text" }) {
  return (
    <div className="mb-4">
      <label className="block text-base font-semibold text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        className="w-full p-3 text-base border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
      />
    </div>
  );
}
