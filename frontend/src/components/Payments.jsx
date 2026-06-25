import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaRupeeSign, FaPlus } from "react-icons/fa";

function Payments({ search }) {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [formData, setFormData] = useState({
    memberId: "",
    amount: "",
    status: "Paid",
    paymentMethod: "Cash",
    date: new Date().toISOString().split('T')[0]
  });

  const fetchPayments = async () => {
    try {
      const res = await axios.get("/api/payments");
      setPayments(res.data);
    } catch (error) {
      console.error("Error fetching payments:", error);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await axios.get("/api/members");
      setMembers(res.data);
      if (res.data.length > 0 && !formData.memberId) {
        setFormData(prev => ({ ...prev, memberId: res.data[0]._id, amount: res.data[0].monthlyFee }));
      }
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchMembers();
  }, []);

  const filteredPayments = payments.filter((p) => {
    const q = (search || "").toLowerCase();
    return (
      (p.memberName && p.memberName.toLowerCase().includes(q)) ||
      (p.paymentMethod && p.paymentMethod.toLowerCase().includes(q)) ||
      (p.status && p.status.toLowerCase().includes(q)) ||
      (p.amount && String(p.amount).includes(q))
    );
  });

  // Update amount automatically when selecting a different member
  const handleMemberChange = (e) => {
    const selectedId = e.target.value;
    const selectedMember = members.find(m => m._id === selectedId);
    setFormData({
      ...formData,
      memberId: selectedId,
      amount: selectedMember ? selectedMember.monthlyFee : ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.memberId || !formData.amount) {
      alert("Please select a member and enter an amount");
      return;
    }
    
    try {
      await axios.post("/api/payments", formData);
      fetchPayments();
      // Reset form (keep selected member)
      setFormData(prev => ({
        ...prev,
        amount: prev.amount,
        status: "Paid",
        paymentMethod: "Cash",
        date: new Date().toISOString().split('T')[0]
      }));
    } catch (error) {
      console.error("Error recording payment:", error);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Paid" ? "Pending" : "Paid";
    try {
      await axios.put(`/api/payments/${id}`, { status: newStatus });
      fetchPayments();
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };

  return (
    <div className="payments-layout-grid">
      {/* Record Payment Form */}
      <div className="logger-form-card">
        <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Record New Payment</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          <div className="form-group-container">
            <label className="form-label-tag">Select Member *</label>
            <select
              className="form-select-dropdown"
              value={formData.memberId}
              onChange={handleMemberChange}
              required
            >
              <option value="">-- Choose Member --</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.gymId})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group-container">
            <label className="form-label-tag">Amount (₹) *</label>
            <input
              type="number"
              className="form-input-text"
              required
              placeholder="Enter payment amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div className="form-group-container">
            <label className="form-label-tag">Payment Method</label>
            <select
              className="form-select-dropdown"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI (GPay/PhonePe/Paytm)</option>
              <option value="Card">Credit/Debit Card</option>
            </select>
          </div>

          <div className="form-group-container">
            <label className="form-label-tag">Payment Status</label>
            <select
              className="form-select-dropdown"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="form-group-container">
            <label className="form-label-tag">Payment Date</label>
            <input
              type="date"
              className="form-input-text"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          <button type="submit" className="add-member-primary-btn" style={{ marginTop: "10px", width: "100%", justifyContent: "center" }}>
            <FaPlus /> Record Payment
          </button>
        </form>
      </div>

      {/* Payments History List */}
      <div className="payments-history-card">
        <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Payment History</h3>
        <div className="table-responsive-wrapper">
          <table className="data-table-element">
            <thead>
              <tr>
                <th>Member</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((p) => (
                  <tr key={p._id}>
                    <td><strong className="member-name-label">{p.memberName}</strong></td>
                    <td>₹{p.amount}</td>
                    <td>{new Date(p.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>{p.paymentMethod}</td>
                    <td>
                      <button
                        onClick={() => handleToggleStatus(p._id, p.status)}
                        className={`status-badge-chip ${p.status.toLowerCase()}`}
                        style={{ border: "none", cursor: "pointer" }}
                        title="Click to toggle status"
                      >
                        {p.status}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>No matching payments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Payments;
