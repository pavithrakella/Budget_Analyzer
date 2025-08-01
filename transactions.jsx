import React, { useState, useEffect } from "react";
import { PieChart,Pie,Tooltip,Legend,ResponsiveContainer,Cell,Sector} from "recharts";

export default function TransactionsTable() {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filterDate, setFilterDate] = useState("");
  // const [sortField, setSortField] = useState("date");
  // const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPieMonth, setSelectedPieMonth] = useState("");
  const [editTransaction, setEditTransaction] = useState(null);
  const [message, setMessage] = useState("");
  const [activeIndex, setActiveIndex] = useState(null);



  const pageSize = 10;

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/getTransactions");
      const data = await res.json();
      setTransactions(data);
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    const res = await fetch(`/api/deleteTransaction?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTransactions((prev) => prev.filter((txn) => txn._id !== id));
      setMessage("✅ Transaction deleted.");
    }
  };

  const handleEdit = (transaction) => {
  setEditTransaction(transaction);
  window.scrollTo({ top: 0, behavior: "smooth" });
};


  // const handleSort = (field) => {
  //   if (sortField === field) {
  //     setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  //   } else {
  //     setSortField(field);
  //     setSortOrder("asc");
  //   }
  // };

  const CATEGORY_OPTIONS = ["Grocery","Food","Entertainment","Transportation","Utilities","Sports","Restaurants","Healthcare","Education","Rent","Salary","Investment","Shopping","Bills","Subscriptions","Travel","Other","Insurance","Electronics","Clothing","Electricity"];

  const filtered = transactions
    .filter((txn) =>
      selectedCategory ? txn.category === selectedCategory : true
    )
    .filter((txn) => (filterDate ? txn.date === filterDate : true))
    .filter((txn) => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        txn.description?.toLowerCase().includes(term) ||
        txn.category?.toLowerCase().includes(term) ||
        txn.account?.toLowerCase().includes(term) ||
        txn.type?.toLowerCase().includes(term) ||
        String(txn.amount).includes(term) ||
        txn.date.includes(term)
      );
    })
    // .sort((a, b) => {
    //   const aVal = a[sortField];
    //   const bVal = b[sortField];
    //   if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    //   if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    //   return 0;
    // });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div style={{ padding: "2rem", maxWidth: "1000px", margin: "auto" }}>
      <h2>📊 Transactions</h2>

      <div
        style={{
          marginBottom: "1rem",
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <input
          type="text"
          placeholder="Search any field..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Categories</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filterDate}
          onChange={(e) => {
            setFilterDate(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>
       {editTransaction && (
  <form
    onSubmit={async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const updated = Object.fromEntries(formData.entries());

      // Convert amount to number
      updated.amount = parseFloat(updated.amount);

      try {
        const res = await fetch("/api/editTransaction", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...updated,
            _id: editTransaction._id,
          }),
        });
        if (res.ok) {
          // Update state optimistically
          setTransactions((prev) =>
            prev.map((txn) =>
              txn._id === editTransaction._id ? { ...txn, ...updated } : txn
            )
          );
          setEditTransaction(null);
          setMessage("✅ Transaction updated.");
        } else {
          alert("Failed to update transaction.");
        }
      } catch (err) {
        console.error("Error updating:", err);
        alert("Error updating transaction.");
      }
    }}
    style={{
      background: "#fff",
      padding: "1rem",
      border: "1px solid #ccc",
      borderRadius: "8px",
      marginBottom: "1rem",
    }}
  >
    <h3>Edit Transaction</h3>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
      <input name="date" type="date" defaultValue={editTransaction.date} required />
      <input name="type" defaultValue={editTransaction.type} placeholder="Type" required />
      <input name="amount" type="number" step="0.01" defaultValue={editTransaction.amount} placeholder="Amount" required />
      <input name="category" defaultValue={editTransaction.category} placeholder="Category" required />
      <input name="account" defaultValue={editTransaction.account} placeholder="Account" required />
      <input name="description" defaultValue={editTransaction.description} placeholder="Description" />
    </div>
    <div style={{ marginTop: "0.5rem" }}>
      <button
        type="submit"
        style={{ background: "#28a745", color: "#fff", padding: "0.5rem 1rem", marginRight: "0.5rem" }}
      >
        Save
      </button>
      <button
        type="button"
        onClick={() => setEditTransaction(null)}
        style={{ background: "#ccc", padding: "0.5rem 1rem" }}
      >
        Cancel
      </button>
    </div>
  </form>
)}

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "#f9f9f9",
        }}
      >
        <thead>
          <tr>
            {[
              { label: "Date", field: "date" },
              { label: "Type", field: "type" },
              { label: "Amount", field: "amount" },
              { label: "Category", field: "category" },
              { label: "Description", field: "description" },
              { label: "Account", field: "account" },
              { label: "Actions", field: null },
            ].map((col) => (
              <th
                key={col.label}
                style={{
                  border: "1px solid #ddd",
                  padding: "8px",
                  cursor: col.field ? "pointer" : "default",
                }}
                // onClick={() => col.field && handleSort(col.field)}
                
              >
                {col.label}
                {/* {col.field === sortField && (
                  <span>{sortOrder === "asc" ? " ▲" : " ▼"}</span>
                )} */}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginated.length > 0 ? (
            paginated.map((txn) => (
              <tr key={txn._id}>
                <td>{txn.date}</td>
                <td>{txn.type}</td>
                <td>{txn.amount}</td>
                <td>{txn.category}</td>
                <td>{txn.description}</td>
                <td>{txn.account}</td>
                <td>
                  <button
                    onClick={() => handleEdit(txn)}
                    style={{
                      marginRight: "0.5rem",
                      background: "#3498db",
                      color: "#fff",
                      border: "none",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(txn._id)}
                    style={{
                      background: "#e74c3c",
                      color: "#fff",
                      border: "none",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: "center" }}>
                No transactions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            style={{
              fontWeight: currentPage === i + 1 ? "bold" : "normal",
              margin: "0 0.25rem",
            }}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
      {message && (
  <p style={{ marginTop: "1rem", fontWeight: "bold" }}>{message}</p>
)}
     <div style={{ marginTop: "2rem" }}>
  <h3>📈 Monthly Transactions by Category</h3>

  {/* Month Picker */}
  <div style={{ marginBottom: "1rem" }}>
    <label>
      Select Month:&nbsp;
      <input
        type="month"
        value={selectedPieMonth}
        onChange={(e) => setSelectedPieMonth(e.target.value)}
      />
    </label>
  </div>

  {selectedPieMonth ? (() => {
    const [yearStr, monthStr] = selectedPieMonth.split("-");
    const month = Number(monthStr) - 1; // month index (0-11)
    const year = Number(yearStr);

    const monthTransactions = transactions.filter((txn) => {
      const txnDate = new Date(txn.date);
      return (
        txnDate.getMonth() === month &&
        txnDate.getFullYear() === year
      );
    });

    if (monthTransactions.length === 0) {
      return <p>No transactions for this month.</p>;
    }

    const data = CATEGORY_OPTIONS.map((category) => {
      const total = monthTransactions.reduce((sum, txn) => {
        if (txn.category !== category) return sum;
        const amount = Number(txn.amount || 0);
        return sum + amount;
      }, 0);
      return { name: category, value: total };
    }).filter((d) => d.value > 0);

    return (
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={120}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
             onClick={(_, index) => setActiveIndex(index)}
              activeIndex={activeIndex}
              activeShape={(props) => (
              <Sector
                {...props}
                  stroke="#333"
                  strokeWidth={3}
              />
        )}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={[
                  "#0088FE",
                  "#00C49F",
                  "#FFBB28",
                  "#FF8042",
                  "#A28FD0",
                  "#FF6666",
                  "#00A6B4",
                  "#C49C94",
                  "#FFBBCC",
                  "#B6FF00",
                  "#FF007B",
                  "#FFB347",
                  "#9370DB",
                  "#3CB371",
                  "#FFD700",
                  "#ADFF2F",
                ][index % 16]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" />
        </PieChart>
      </ResponsiveContainer>
    );
  })() : (
    <p>Please select a month to view the chart.</p>
  )}
</div>

    </div>
  );
}
