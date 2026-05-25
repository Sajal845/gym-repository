import React, { useState } from "react";
import "./App.css";
import Sidebar from "./components/Sidebar";

function App() {
 const [activePage, setActivePage] = useState("home");

  const [members, setMembers] = useState([]);

  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    fee: "",
    plan: "",
    photo: "",
  });
  
  {/* LANDING PAGE */}

{activePage === "home" && (
  <div className="landing-page">

    <div className="landing-content">

      <h1>
        Transform Your Fitness Journey 💪
      </h1>

      <p>
        Smart Gym Management System
      </p>

      <button
        onClick={() =>
          setActivePage("dashboard")
        }
      >
        Enter Dashboard
      </button>

    </div>

  </div>

)}

  // ADD MEMBER

  const addMember = (e) => {
    e.preventDefault();

    const newMember = {
      ...formData,
      gymId: `GYM${1000 + members.length + 1}`,
    };

    setMembers([...members, newMember]);

    setFormData({
      name: "",
      phone: "",
      fee: "",
      plan: "",
      photo: "",
    });
  };
  {/* DASHBOARD */}

{activePage === "dashboard" && (

  <div>

    {/* HERO SECTION */}

    <div className="dashboard-banner">

      <div>

        <h1>
          Welcome Back 👋
        </h1>

        <p>
          Manage your gym members,
          attendance and payments easily.
        </p>

        <button>
          Explore Dashboard
        </button>

      </div>

      <img
        src="https://cdn-icons-png.flaticon.com/512/1048/1048953.png"
        alt="gym"
      />

    </div>

    {/* STATS */}

    <div className="cards">

      <div className="card">
        <h3>Total Members</h3>
        <p>{members.length}</p>
      </div>

      <div className="card">
        <h3>Revenue</h3>
        <p>₹45K</p>
      </div>

      <div className="card">
        <h3>Pending Fees</h3>
        <p>12</p>
      </div>

      <div className="card">
        <h3>Attendance</h3>
        <p>85%</p>
      </div>

    </div>

    {/* QUICK BOXES */}

    <div className="quick-actions">

      <div className="action-box">
        <h2>💪 Active Members</h2>
        <p>
          {members.length} Active
        </p>
      </div>

      <div className="action-box">
        <h2>🔥 Workout</h2>
        <p>
          Chest & Triceps
        </p>
      </div>

      <div className="action-box">
        <h2>🏆 Best Trainer</h2>
        <p>
          Rahul Sharma
        </p>
      </div>

    </div>

  </div>
)}

  // SEARCH FILTER

  const filteredMembers = members.filter((member) =>
    member.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">

      {/* SIDEBAR */}

      <Sidebar setActivePage={setActivePage} />

      {/* MAIN */}

      <div className="main">

        <h1 className="title">
          Gym Members
        </h1>

        {/* SEARCH */}

        <input
          type="text"
          placeholder="Search Member..."
          className="search-bar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* FORM */}

        <form
          className="member-form"
          onSubmit={addMember}
        >

          <input
            type="text"
            placeholder="Member Name"
            value={formData.name}
            onChange={(e) =>
              setFormData({
                ...formData,
                name: e.target.value,
              })
            }
            required
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={(e) =>
              setFormData({
                ...formData,
                phone: e.target.value,
              })
            }
            required
          />

          <input
            type="number"
            placeholder="Monthly Fee"
            value={formData.fee}
            onChange={(e) =>
              setFormData({
                ...formData,
                fee: e.target.value,
              })
            }
            required
          />

          <select
            value={formData.plan}
            onChange={(e) =>
              setFormData({
                ...formData,
                plan: e.target.value,
              })
            }
            required
          >
            <option value="">
              Select Plan
            </option>

            <option value="1 Month">
              1 Month
            </option>

            <option value="3 Months">
              3 Months
            </option>

            <option value="6 Months">
              6 Months
            </option>

            <option value="1 Year">
              1 Year
            </option>

          </select>

          {/* PHOTO */}

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];

              if (file) {
                const imageUrl =
                  URL.createObjectURL(file);

                setFormData({
                  ...formData,
                  photo: imageUrl,
                });
              }
            }}
          />

          <button type="submit">
            Add Member
          </button>

        </form>

        {/* MEMBERS */}

        <div className="member-grid">

          {filteredMembers.map((member, index) => (
            <div
              className="member-card"
              key={index}
            >

              {member.photo ? (
                <img
                  src={member.photo}
                  alt="member"
                  className="member-photo"
                />
              ) : (
                <div className="avatar">
                  {member.name.charAt(0)}
                </div>
              )}

              <h2>{member.name}</h2>
              <h3 className="gym-id">
                {member.gymId}
              </h3>

              <p>📞 {member.phone}</p>

              <p>💰 ₹{member.fee}</p>

              <span>{member.plan}</span>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

export default App;