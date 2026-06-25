import React from "react";
import { 
  LineChart, Line, 
  BarChart, Bar, 
  PieChart, Pie, Cell, 
  ResponsiveContainer, 
  XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from "recharts";

function Analytics() {
  // Mock data for beautiful analytics
  const registrationData = [
    { month: "Jan", signups: 12 },
    { month: "Feb", signups: 19 },
    { month: "Mar", signups: 15 },
    { month: "Apr", signups: 22 },
    { month: "May", signups: 30 },
    { month: "Jun", signups: 25 }
  ];

  const planData = [
    { name: "1 Month", value: 45, color: "#8b5cf6" },
    { name: "3 Months", value: 30, color: "#3b82f6" },
    { name: "6 Months", value: 15, color: "#10b981" },
    { name: "1 Year", value: 10, color: "#f59e0b" }
  ];

  const attendanceTrendData = [
    { day: "Mon", rate: 82 },
    { day: "Tue", rate: 88 },
    { day: "Wed", rate: 85 },
    { day: "Thu", rate: 90 },
    { day: "Fri", rate: 86 },
    { day: "Sat", rate: 78 }
  ];

  return (
    <div>
      <div className="dashboard-sections-grid equal" style={{ marginBottom: "24px" }}>
        
        {/* Signups Growth */}
        <div className="dashboard-section-card">
          <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Member Growth Trend</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={registrationData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)" }} />
                <Legend />
                <Line type="monotone" dataKey="signups" name="New Members" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Rates */}
        <div className="dashboard-section-card">
          <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Weekly Attendance Rate (%)</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)" }} />
                <Legend />
                <Bar dataKey="rate" name="Attendance Rate" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className="dashboard-sections-grid">
        
        {/* Popular Membership Plans */}
        <div className="dashboard-section-card">
          <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Membership Plan Popularity</h3>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", flexWrap: "wrap" }}>
            <div style={{ width: 220, height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {planData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
              {planData.map((item, idx) => (
                <li key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                  <span style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: item.color }}></span>
                  <span>{item.name}: <strong>{item.value}%</strong></span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Growth Stats Summary */}
        <div className="dashboard-section-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h3 className="card-title-text" style={{ marginBottom: "16px" }}>Performance Summary</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: "1.6" }}>
            Your member retention rate has increased by <strong>4.2%</strong> compared to the last quarter. 
            The most popular plans continue to be the <strong>1 Month</strong> and <strong>3 Months</strong> subscriptions, accounting for <strong>75%</strong> of all active registrations.
          </p>
          <div style={{ display: "flex", gap: "20px", marginTop: "24px" }}>
            <div style={{ flex: 1, backgroundColor: "var(--bg-primary)", padding: "16px", borderRadius: "12px", textAlign: "center" }}>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Active Retention</span>
              <h4 style={{ fontSize: "22px", fontWeight: 700, color: "var(--success)", marginTop: "4px" }}>92.4%</h4>
            </div>
            <div style={{ flex: 1, backgroundColor: "var(--bg-primary)", padding: "16px", borderRadius: "12px", textAlign: "center" }}>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Avg Class Size</span>
              <h4 style={{ fontSize: "22px", fontWeight: 700, color: "var(--primary)", marginTop: "4px" }}>18.5</h4>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Analytics;
