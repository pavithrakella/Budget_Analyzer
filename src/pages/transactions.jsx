import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import AiForm from "./aiForm";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CATEGORY_BADGE_CLASSES = {
  Grocery: "bg-green-500",
  Food: "bg-red-400",
  Entertainment: "bg-pink-500",
  Transportation: "bg-yellow-500",
  Utilities: "bg-indigo-500",
  Sports: "bg-blue-500",
  Restaurants: "bg-orange-500",
  Healthcare: "bg-purple-500",
  Education: "bg-cyan-500",
  Rent: "bg-blue-700",
  Salary: "bg-green-700",
  Investment: "bg-teal-500",
  Shopping: "bg-pink-600",
  Bills: "bg-gray-600",
  Subscriptions: "bg-purple-600",
  Travel: "bg-orange-600",
  Other: "bg-gray-500",
  Insurance: "bg-indigo-600",
  Electronics: "bg-yellow-600",
  Clothing: "bg-red-600",
  Electricity: "bg-blue-400",
};

const CATEGORY_STYLES = {
  Grocery: "#22c55e",
  Food: "#f87171",
  Entertainment: "#ec4899",
  Transportation: "#facc15",
  Utilities: "#6366f1",
  Sports: "#3b82f6",
  Restaurants: "#fb923c",
  Healthcare: "#a855f7",
  Education: "#22d3ee",
  Rent: "#1e3a8a",
  Salary: "#15803d",
  Investment: "#14b8a6",
  Shopping: "#db2777",
  Bills: "#4b5563",
  Subscriptions: "#9333ea",
  Travel: "#ea580c",
  Other: "#6b7280",
  Insurance: "#4f46e5",
  Electronics: "#ca8a04",
  Clothing: "#dc2626",
  Electricity: "#60a5fa",
};

const getCategoryStyle = (category) => `inline-block px-3 py-1 text-xs font-semibold rounded-lg text-white ${CATEGORY_BADGE_CLASSES[category] || "bg-gray-400"}`;

export default function TransactionsTable() {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [sortField, setSortField] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPieMonth, setSelectedPieMonth] = useState("");
  const [editTransaction, setEditTransaction] = useState(null);

  const pageSize = 10;

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/getTransactions");
      const data = await res.json();
      setTransactions(data);
    })();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleEdit = (txn) => {
    setEditTransaction(txn);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/deleteTransaction?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTransactions((prev) => prev.filter((txn) => txn._id !== id));
      toast.success("Transaction deleted successfully");
    } else {
      toast.error("Failed to delete transaction");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updated = Object.fromEntries(formData.entries());
    updated.amount = parseFloat(updated.amount);

    const res = await fetch("/api/editTransaction", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...updated, _id: editTransaction._id }),
    });

    if (res.ok) {
      setTransactions((prev) =>
        prev.map((txn) =>
          txn._id === editTransaction._id ? { ...txn, ...updated } : txn
        )
      );
      setEditTransaction(null);
      toast.success("Transaction updated successfully");
    } else {
      toast.error("Failed to update transaction");
    }
  };

  const CATEGORY_OPTIONS = Object.keys(CATEGORY_STYLES);

  const filtered = transactions
    .filter((txn) => !selectedCategory || txn.category === selectedCategory)
    .filter((txn) => !filterDate || txn.date === filterDate)
    .filter((txn) => {
      const t = searchTerm.toLowerCase();
      return (
        txn.description?.toLowerCase().includes(t) ||
        txn.category?.toLowerCase().includes(t) ||
        txn.account?.toLowerCase().includes(t) ||
        txn.type?.toLowerCase().includes(t) ||
        String(txn.amount).includes(t) ||
        txn.date.includes(t)
      );
    })
    .sort((a, b) => {
      const av = a[sortField],
        bv = b[sortField];
      return (av < bv ? -1 : av > bv ? 1 : 0) * (sortOrder === "asc" ? 1 : -1);
    });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
   <div className="max-w-7xl mx-auto p-3 relative">
      <div className="absolute top-6 right-6">
        <Link href="/aiForm">
          <button className="bg-gradient-to-tr from-cyan-600 to-blue-600 text-white px-5 py-2 rounded-lg shadow hover:scale-105 transition font-semibold">
            ➕ Add Transaction
          </button>
        </Link>
      </div>
       
      {editTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <form onSubmit={handleSave} className="bg-white p-6 rounded-lg shadow w-full max-w-xl">
            <h3 className="text-lg font-semibold mb-4">Edit Transaction</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input name="date" type="date" defaultValue={editTransaction.date} required className="border p-2 rounded" />
              <input name="type" defaultValue={editTransaction.type} placeholder="Type" required className="border p-2 rounded" />
              <input name="amount" type="number" step="0.01" defaultValue={editTransaction.amount} placeholder="Amount" required className="border p-2 rounded" />
              <input name="category" defaultValue={editTransaction.category} placeholder="Category" required className="border p-2 rounded" />
              <input name="account" defaultValue={editTransaction.account} placeholder="Account" required className="border p-2 rounded" />
              <input name="description" defaultValue={editTransaction.description} placeholder="Description" className="border p-2 rounded" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">Save</button>
              <button type="button" onClick={() => setEditTransaction(null)} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* rest of the component remains unchanged including the table and pie chart */}
      
<h2 className="text-3xl font-semibold text-blue-900 mb-6 pt-2">
        📊 Transactions
      </h2>
      <div className="mb-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search transactions..."
          className="border px-3 py-2 rounded w-full md:w-1/3"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="border px-3 py-2 rounded w-full md:w-1/4"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="date"
          className="border px-3 py-2 rounded w-full md:w-1/4"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
        <table className="min-w-full">
          <thead className="bg-gradient-to-r from-cyan-100 to-blue-100">
            <tr>
              {["Date", "Type", "Amount", "Category", "Description", "Account", "Actions"].map(
                (label) => (
                  <th
                    key={label}
                    onClick={() => label !== "Actions" && handleSort(label.toLowerCase())}
                    className="px-6 py-3 text-left text-sm font-semibold text-blue-800 cursor-pointer hover:underline"
                  >
                    {label}
                    {label.toLowerCase() === sortField && (
                      <span>{sortOrder === "asc" ? " ▲" : " ▼"}</span>
                    )}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {paginated.map((txn) => (
              <tr key={txn._id} className="border-t hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">{txn.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">{txn.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-green-600 font-semibold">
                  ₹{txn.amount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getCategoryStyle(txn.category)}>{txn.category}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{txn.description}</td>
                <td className="px-6 py-4 whitespace-nowrap">{txn.account}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleEdit(txn)} className="text-blue-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(txn._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

     <div className="flex justify-center items-center gap-2 mt-6">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-4 py-2 rounded ${
              currentPage === i + 1 ? "bg-cyan-600 text-white" : "bg-gray-100"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-bold text-blue-900 mb-4">
          📈 Monthly Category Distribution
        </h3>
        <div className="mb-4">
          <label className="font-medium text-blue-700">
            Select Month:&nbsp;
            <input
              type="month"
              value={selectedPieMonth}
              onChange={(e) => setSelectedPieMonth(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1"
            />
          </label>
        </div>

        {selectedPieMonth ? (() => {
  const [year, month] = selectedPieMonth.split("-");
  const monthTxns = transactions.filter((txn) => {
    const d = new Date(txn.date);
    return (
      d.getFullYear() === Number(year) &&
      d.getMonth() + 1 === Number(month)
    );
  });

  const data = CATEGORY_OPTIONS.map((category) => {
    const value = monthTxns
      .filter((t) => t.category === category)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return { name: category, value };
  }).filter((d) => d.value > 0);

  return data.length > 0 ? (
    <>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={130}
            label={({ name, percent }) =>
              `${name}: ${(percent * 100).toFixed(1)}%`
            }
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={CATEGORY_STYLES[entry.name] || "#999"}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" />
        </PieChart>
      </ResponsiveContainer>
      <p className="mt-4 text-lg font-semibold text-center text-blue-800">
        Total Spending: ₹{data.reduce((sum, item) => sum + item.value, 0).toFixed(2)}
      </p>
    </>
  ) : (
    <p>No transactions for this month.</p>
  );
})() : (
  <p>Please select a month to view chart.</p>
)}

      </div>

    </div>
  );
}

