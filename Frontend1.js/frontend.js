import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    monthlyFee: "",
    lastPaidMonth: "",
    photo: null,
  });

  const fetchMembers = async () => {
    const res = await axios.get("http://localhost:5000/members");
    setMembers(res.data);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    for (let key in form) data.append(key, form[key]);

    await axios.post("http://localhost:5000/add", data);
    fetchMembers();
  };

  const updateFee = async (id) => {
    const month = prompt("Enter Month:");
    const fee = prompt("Enter Fee:");

    await axios.put(`http://localhost:5000/update/${id}`, {
      monthlyFee: fee,
      lastPaidMonth: month,
    });

    fetchMembers();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Gym Management</h2>

      <form onSubmit={handleSubmit}>
        <input placeholder="Name" onChange={(e) => setForm({...form, name: e.target.value})} />
        <input placeholder="Phone" onChange={(e) => setForm({...form, phone: e.target.value})} />
        <input placeholder="Fee" onChange={(e) => setForm({...form, monthlyFee: e.target.value})} />
        <input placeholder="Month" onChange={(e) => setForm({...form, lastPaidMonth: e.target.value})} />
        <input type="file" onChange={(e) => setForm({...form, photo: e.target.files[0]})} />
        <button type="submit">Add Member</button>
      </form>

      <hr />

      {members.map((m) => (
        <div key={m._id} style={{ border: "1px solid gray", margin: "10px", padding: "10px" }}>
          <h3>{m.name}</h3>
          <p>Phone: {m.phone}</p>
          <p>Fee: {m.monthlyFee}</p>
          <p>Last Paid: {m.lastPaidMonth}</p>

          {m.photo && (
            <img
              src={`http://localhost:5000/uploads/${m.photo}`}
              alt="member"
              width="100"
            />
          )}

          <br />
          <button onClick={() => updateFee(m._id)}>Update Fee</button>
        </div>
      ))}
    </div>
  );
}

export default App;