const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'https://preview.builtwithrocket.new/gymmanager-s554759',
  user: 'khindrisajal@gmail.com	',
  password: 'Sajal@2872',   // 👈 put your MySQL password
  database: 'mysql'             // 👈 your database name
});

db.connect((err) => {
  if (err) {
    console.log("❌ Database connection failed:", err);
  } else {
    console.log("✅ Database connected");
  }
});

module.exports = db;