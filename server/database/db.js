const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../database/biil.db');
const dbDir = path.dirname(dbPath);

// Ensure database directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          full_name TEXT NOT NULL,
          role TEXT NOT NULL,
          email TEXT,
          phone TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Properties table
      db.run(`
        CREATE TABLE IF NOT EXISTS properties (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          location TEXT NOT NULL,
          address TEXT,
          property_type TEXT NOT NULL,
          total_units INTEGER DEFAULT 0,
          manager_id INTEGER,
          status TEXT DEFAULT 'green',
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (manager_id) REFERENCES users(id)
        )
      `);

      // Units table (rental units within properties)
      db.run(`
        CREATE TABLE IF NOT EXISTS units (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          property_id INTEGER NOT NULL,
          unit_number TEXT NOT NULL,
          unit_type TEXT NOT NULL,
          bedrooms INTEGER,
          bathrooms INTEGER,
          size_sqm REAL,
          monthly_rent REAL NOT NULL,
          status TEXT DEFAULT 'vacant',
          condition TEXT DEFAULT 'good',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
          UNIQUE(property_id, unit_number)
        )
      `);

      // Tenants table
      db.run(`
        CREATE TABLE IF NOT EXISTS tenants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          full_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          id_number TEXT,
          unit_id INTEGER,
          lease_start DATE,
          lease_end DATE,
          monthly_rent REAL,
          deposit_amount REAL,
          status TEXT DEFAULT 'active',
          payment_status TEXT DEFAULT 'current',
          emergency_contact TEXT,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (unit_id) REFERENCES units(id)
        )
      `);

      // Issues table (Working Together issue tracking)
      db.run(`
        CREATE TABLE IF NOT EXISTS issues (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT NOT NULL,
          priority TEXT DEFAULT 'medium',
          status TEXT DEFAULT 'yellow',
          property_id INTEGER,
          unit_id INTEGER,
          reported_by INTEGER,
          assigned_to INTEGER,
          reported_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          due_date DATETIME,
          resolved_date DATETIME,
          resolution TEXT,
          cost REAL DEFAULT 0,
          FOREIGN KEY (property_id) REFERENCES properties(id),
          FOREIGN KEY (unit_id) REFERENCES units(id),
          FOREIGN KEY (reported_by) REFERENCES users(id),
          FOREIGN KEY (assigned_to) REFERENCES users(id)
        )
      `);

      // BPR (Business Plan Review) sessions
      db.run(`
        CREATE TABLE IF NOT EXISTS bpr_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_date DATE NOT NULL,
          week_number INTEGER,
          month TEXT,
          year INTEGER,
          facilitator_id INTEGER,
          attendees TEXT,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (facilitator_id) REFERENCES users(id)
        )
      `);

      // BPR Items (agenda items for each session)
      db.run(`
        CREATE TABLE IF NOT EXISTS bpr_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER NOT NULL,
          property_id INTEGER,
          metric_name TEXT NOT NULL,
          target_value REAL,
          actual_value REAL,
          status TEXT DEFAULT 'yellow',
          notes TEXT,
          action_items TEXT,
          FOREIGN KEY (session_id) REFERENCES bpr_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (property_id) REFERENCES properties(id)
        )
      `);

      // Payments table
      db.run(`
        CREATE TABLE IF NOT EXISTS payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          tenant_id INTEGER NOT NULL,
          unit_id INTEGER NOT NULL,
          amount REAL NOT NULL,
          payment_date DATE NOT NULL,
          payment_method TEXT,
          period_month TEXT,
          period_year INTEGER,
          status TEXT DEFAULT 'completed',
          reference TEXT,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (tenant_id) REFERENCES tenants(id),
          FOREIGN KEY (unit_id) REFERENCES units(id)
        )
      `);

      // Expenses table
      db.run(`
        CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          property_id INTEGER,
          unit_id INTEGER,
          category TEXT NOT NULL,
          amount REAL NOT NULL,
          expense_date DATE NOT NULL,
          vendor TEXT,
          description TEXT,
          receipt_number TEXT,
          approved_by INTEGER,
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (property_id) REFERENCES properties(id),
          FOREIGN KEY (unit_id) REFERENCES units(id),
          FOREIGN KEY (approved_by) REFERENCES users(id)
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('✅ Database tables initialized');
          createDefaultUser().then(resolve).catch(reject);
        }
      });
    });
  });
};

const createDefaultUser = () => {
  return new Promise((resolve, reject) => {
    const bcrypt = require('bcryptjs');
    const defaultPassword = bcrypt.hashSync('admin123', 10);

    db.run(
      `INSERT OR IGNORE INTO users (username, password, full_name, role, email)
       VALUES (?, ?, ?, ?, ?)`,
      ['admin', defaultPassword, 'System Administrator', 'admin', 'admin@biil.co.ug'],
      (err) => {
        if (err) {
          console.error('Error creating default user:', err);
          reject(err);
        } else {
          console.log('✅ Default admin user ready (username: admin, password: admin123)');
          resolve();
        }
      }
    );
  });
};

module.exports = {
  db,
  initializeDatabase
};
