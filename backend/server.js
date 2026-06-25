const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./db");

const app = express();

// Initialize Database Connection
db.connect();

// Middleware
app.use(cors());
app.use(express.json());

// Serve Static Uploaded Files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Mount Routes
const memberRoutes = require("./routes/memberRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");

app.use("/api/members", memberRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);

// Detailed Interactive API Documentation on root `/`
app.get("/", (req, res) => {
  const activeMode = db.isMongoActive() ? "MongoDB (Mongoose)" : "Local JSON File";
  
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Gym Admin API Documentation</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: 'Inter', sans-serif;
          background-color: #0f172a;
          color: #f1f5f9;
          margin: 0;
          padding: 40px 20px;
        }
        .container {
          max-width: 950px;
          margin: 0 auto;
        }
        header {
          margin-bottom: 40px;
          border-bottom: 1px solid #334155;
          padding-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        h1 {
          font-size: 28px;
          margin: 0;
          color: #818cf8;
        }
        .status-badge {
          background-color: #1e293b;
          border: 1px solid #475569;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
        }
        .status-badge strong {
          color: #34d399;
        }
        .route-card {
          background-color: #1e293b;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 16px;
          transition: transform 0.2s;
        }
        .route-card:hover {
          transform: translateY(-2px);
          border-color: #4f46e5;
        }
        .route-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 10px;
        }
        .route-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .method {
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 12px;
          text-transform: uppercase;
          min-width: 75px;
          text-align: center;
        }
        .method.get { background-color: rgba(16, 185, 129, 0.15); color: #10b981; }
        .method.post { background-color: rgba(99, 102, 241, 0.15); color: #6366f1; }
        .method.put { background-color: rgba(245, 158, 11, 0.15); color: #f59e0b; }
        .method.delete { background-color: rgba(239, 68, 68, 0.15); color: #ef4444; }
        .path {
          font-family: monospace;
          font-size: 16px;
          font-weight: 600;
          color: #e2e8f0;
        }
        .description {
          color: #94a3b8;
          font-size: 14px;
        }
        .section-title {
          font-size: 20px;
          color: #cbd5e1;
          margin: 35px 0 15px 0;
          font-weight: 600;
          border-left: 4px solid #6366f1;
          padding-left: 10px;
        }
        .try-btn {
          background-color: #312e81;
          color: #e0e7ff;
          border: 1px solid #4338ca;
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .try-btn:hover {
          background-color: #3730a3;
        }
        .playground-panel {
          display: none;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #334155;
          animation: slideDown 0.2s ease-out;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .playground-panel.active {
          display: block;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-bottom: 12px;
        }
        .input-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .input-group label {
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
        }
        .param-input, .select-input {
          background-color: #0f172a;
          border: 1px solid #334155;
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 13px;
          outline: none;
        }
        .param-input:focus, .select-input:focus {
          border-color: #6366f1;
        }
        .execute-btn {
          background-color: #10b981;
          color: white;
          border: none;
          padding: 8px 24px;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .execute-btn:hover {
          background-color: #059669;
        }
        .response-container {
          margin-top: 15px;
          background-color: #0f172a;
          border-radius: 8px;
          border: 1px solid #334155;
          padding: 15px;
        }
        .response-meta {
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 8px;
          display: flex;
          justify-content: space-between;
        }
        .response-body {
          font-family: monospace;
          font-size: 13px;
          color: #34d399;
          white-space: pre-wrap;
          max-height: 250px;
          overflow-y: auto;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <header>
          <h1>🏋️ Gym Management API</h1>
          <div class="status-badge">Database Status: Active Mode: <strong>${activeMode}</strong></div>
        </header>

        <!-- Dashboard Section -->
        <div class="section-title">📊 Dashboard Stats API</div>
        
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method get">GET</span>
              <span class="path">/api/dashboard/stats</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('stats')">Try It Out</button>
          </div>
          <div class="description">Gathers aggregated dashboard stats including members counts, total revenue, pending transaction count, and recent list logs.</div>
          
          <div class="playground-panel" id="panel-stats">
            <button class="execute-btn" onclick="runGetStats()">Execute</button>
            <div class="response-container" id="resp-stats" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-stats">200 OK</strong></span></div>
              <pre class="response-body" id="body-stats"></pre>
            </div>
          </div>
        </div>

        <!-- Members Section -->
        <div class="section-title">👥 Gym Members APIs</div>
        
        <!-- GET members -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method get">GET</span>
              <span class="path">/api/members</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('getmembers')">Try It Out</button>
          </div>
          <div class="description">Lists all members in the database.</div>
          
          <div class="playground-panel" id="panel-getmembers">
            <button class="execute-btn" onclick="runGetMembers()">Execute</button>
            <div class="response-container" id="resp-getmembers" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-getmembers">200 OK</strong></span></div>
              <pre class="response-body" id="body-getmembers"></pre>
            </div>
          </div>
        </div>

        <!-- POST add member -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method post">POST</span>
              <span class="path">/api/members</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('postmember')">Try It Out</button>
          </div>
          <div class="description">Creates a new member profile (JSON values input form).</div>
          
          <div class="playground-panel" id="panel-postmember">
            <div class="form-grid">
              <div class="input-group">
                <label>Name</label>
                <input type="text" id="postmember-name" class="param-input" value="Sarah Connor">
              </div>
              <div class="input-group">
                <label>Phone</label>
                <input type="text" id="postmember-phone" class="param-input" value="9998887770">
              </div>
              <div class="input-group">
                <label>Monthly Fee (₹)</label>
                <input type="number" id="postmember-fee" class="param-input" value="1600">
              </div>
              <div class="input-group">
                <label>Plan</label>
                <select id="postmember-plan" class="select-input">
                  <option value="1 Month">1 Month</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="1 Year">1 Year</option>
                </select>
              </div>
              <div class="input-group">
                <label>Status</label>
                <select id="postmember-status" class="select-input">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <button class="execute-btn" onclick="runPostMember()">Execute</button>
            <div class="response-container" id="resp-postmember" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-postmember">200 OK</strong></span></div>
              <pre class="response-body" id="body-postmember"></pre>
            </div>
          </div>
        </div>

        <!-- PUT update member -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method put">PUT</span>
              <span class="path">/api/members/:id</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('putmember')">Try It Out</button>
          </div>
          <div class="description">Modifies member details. Enter the Member ID to update.</div>
          
          <div class="playground-panel" id="panel-putmember">
            <div class="form-grid">
              <div class="input-group">
                <label>Member ID *</label>
                <input type="text" id="putmember-id" class="param-input" placeholder="e.g. m1">
              </div>
              <div class="input-group">
                <label>Name</label>
                <input type="text" id="putmember-name" class="param-input" placeholder="Optional">
              </div>
              <div class="input-group">
                <label>Phone</label>
                <input type="text" id="putmember-phone" class="param-input" placeholder="Optional">
              </div>
              <div class="input-group">
                <label>Monthly Fee (₹)</label>
                <input type="number" id="putmember-fee" class="param-input" placeholder="Optional">
              </div>
            </div>
            <button class="execute-btn" onclick="runPutMember()">Execute</button>
            <div class="response-container" id="resp-putmember" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-putmember">200 OK</strong></span></div>
              <pre class="response-body" id="body-putmember"></pre>
            </div>
          </div>
        </div>

        <!-- DELETE member -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method delete">DELETE</span>
              <span class="path">/api/members/:id</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('deletemember')">Try It Out</button>
          </div>
          <div class="description">Deletes a member profile.</div>
          
          <div class="playground-panel" id="panel-deletemember">
            <div class="form-grid" style="grid-template-columns: 1fr;">
              <div class="input-group">
                <label>Member ID *</label>
                <input type="text" id="deletemember-id" class="param-input" placeholder="Enter ID to delete">
              </div>
            </div>
            <button class="execute-btn" onclick="runDeleteMember()">Execute</button>
            <div class="response-container" id="resp-deletemember" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-deletemember">200 OK</strong></span></div>
              <pre class="response-body" id="body-deletemember"></pre>
            </div>
          </div>
        </div>

        <!-- Payments Section -->
        <div class="section-title">💳 Billing & Payments</div>
        
        <!-- GET payments -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method get">GET</span>
              <span class="path">/api/payments</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('getpayments')">Try It Out</button>
          </div>
          <div class="description">Lists all billing transactions history.</div>
          
          <div class="playground-panel" id="panel-getpayments">
            <button class="execute-btn" onclick="runGetPayments()">Execute</button>
            <div class="response-container" id="resp-getpayments" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-getpayments">200 OK</strong></span></div>
              <pre class="response-body" id="body-getpayments"></pre>
            </div>
          </div>
        </div>

        <!-- POST add payment -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method post">POST</span>
              <span class="path">/api/payments</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('postpayment')">Try It Out</button>
          </div>
          <div class="description">Records a billing transaction for a member.</div>
          
          <div class="playground-panel" id="panel-postpayment">
            <div class="form-grid">
              <div class="input-group">
                <label>Member ID *</label>
                <input type="text" id="postpayment-memberId" class="param-input" placeholder="e.g. m1">
              </div>
              <div class="input-group">
                <label>Amount (₹) *</label>
                <input type="number" id="postpayment-amount" class="param-input" value="1500">
              </div>
              <div class="input-group">
                <label>Status</label>
                <select id="postpayment-status" class="select-input">
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div class="input-group">
                <label>Payment Method</label>
                <select id="postpayment-method" class="select-input">
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                </select>
              </div>
            </div>
            <button class="execute-btn" onclick="runPostPayment()">Execute</button>
            <div class="response-container" id="resp-postpayment" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-postpayment">200 OK</strong></span></div>
              <pre class="response-body" id="body-postpayment"></pre>
            </div>
          </div>
        </div>

        <!-- Attendance Section -->
        <div class="section-title">📅 Daily Attendance APIs</div>
        
        <!-- GET attendance logs -->
        <div class="route-card">
          <div class="route-header">
            <div class="route-left">
              <span class="method get">GET</span>
              <span class="path">/api/attendance?date=YYYY-MM-DD</span>
            </div>
            <button class="try-btn" onclick="togglePlayground('getattendance')">Try It Out</button>
          </div>
          <div class="description">Retrieves attendance checklist logs. Optional filter date.</div>
          
          <div class="playground-panel" id="panel-getattendance">
            <div class="form-grid" style="grid-template-columns: 1fr;">
              <div class="input-group">
                <label>Filter Date (Format: YYYY-MM-DD)</label>
                <input type="text" id="getattendance-date" class="param-input" placeholder="e.g. 2026-06-25">
              </div>
            </div>
            <button class="execute-btn" onclick="runGetAttendance()">Execute</button>
            <div class="response-container" id="resp-getattendance" style="display:none;">
              <div class="response-meta"><span>Response Status: <strong id="status-getattendance">200 OK</strong></span></div>
              <pre class="response-body" id="body-getattendance"></pre>
            </div>
          </div>
        </div>
      </div>

      <script>
        function togglePlayground(id) {
          const panel = document.getElementById('panel-' + id);
          panel.classList.toggle('active');
        }

        async function makeRequest(method, url, bodyObj, idKey) {
          const statusEl = document.getElementById('status-' + idKey);
          const bodyEl = document.getElementById('body-' + idKey);
          const respContainer = document.getElementById('resp-' + idKey);
          
          respContainer.style.display = 'block';
          bodyEl.textContent = 'Processing request...';
          statusEl.textContent = 'Pending...';

          try {
            const options = {
              method,
              headers: { 'Content-Type': 'application/json' }
            };
            if (method !== 'GET' && method !== 'DELETE') {
              options.body = JSON.stringify(bodyObj);
            }

            const response = await fetch(url, options);
            const data = await response.json();
            
            statusEl.textContent = response.status + ' ' + response.statusText;
            bodyEl.textContent = JSON.stringify(data, null, 2);
          } catch (error) {
            statusEl.textContent = 'Error';
            bodyEl.textContent = error.toString();
          }
        }

        // Functions for specific buttons
        function runGetStats() {
          makeRequest('GET', '/api/dashboard/stats', null, 'stats');
        }

        function runGetMembers() {
          makeRequest('GET', '/api/members', null, 'getmembers');
        }

        function runPostMember() {
          const payload = {
            name: document.getElementById('postmember-name').value,
            phone: document.getElementById('postmember-phone').value,
            monthlyFee: Number(document.getElementById('postmember-fee').value),
            plan: document.getElementById('postmember-plan').value,
            status: document.getElementById('postmember-status').value
          };
          makeRequest('POST', '/api/members', payload, 'postmember');
        }

        function runPutMember() {
          const id = document.getElementById('putmember-id').value;
          if (!id) { alert('Member ID is required'); return; }
          const payload = {};
          
          const name = document.getElementById('putmember-name').value;
          const phone = document.getElementById('putmember-phone').value;
          const fee = document.getElementById('putmember-fee').value;
          
          if (name) payload.name = name;
          if (phone) payload.phone = phone;
          if (fee) payload.monthlyFee = Number(fee);
          
          makeRequest('PUT', '/api/members/' + encodeURIComponent(id), payload, 'putmember');
        }

        function runDeleteMember() {
          const id = document.getElementById('deletemember-id').value;
          if (!id) { alert('Member ID is required'); return; }
          makeRequest('DELETE', '/api/members/' + encodeURIComponent(id), null, 'deletemember');
        }

        function runGetPayments() {
          makeRequest('GET', '/api/payments', null, 'getpayments');
        }

        function runPostPayment() {
          const payload = {
            memberId: document.getElementById('postpayment-memberId').value,
            amount: Number(document.getElementById('postpayment-amount').value),
            status: document.getElementById('postpayment-status').value,
            paymentMethod: document.getElementById('postpayment-method').value
          };
          makeRequest('POST', '/api/payments', payload, 'postpayment');
        }

        function runGetAttendance() {
          const date = document.getElementById('getattendance-date').value;
          let path = '/api/attendance';
          if (date) path += '?date=' + encodeURIComponent(date);
          makeRequest('GET', path, null, 'getattendance');
        }
      </script>
    </body>
    </html>
  `);
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server started on http://localhost:${PORT}`);
});
