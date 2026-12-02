const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get overall portfolio metrics
router.get('/portfolio', (req, res) => {
  const queries = {
    // Total properties and units
    overview: `
      SELECT
        COUNT(DISTINCT p.id) as total_properties,
        COUNT(DISTINCT u.id) as total_units,
        COUNT(DISTINCT CASE WHEN u.status = 'occupied' THEN u.id END) as occupied_units,
        COUNT(DISTINCT t.id) as active_tenants,
        ROUND(CAST(COUNT(DISTINCT CASE WHEN u.status = 'occupied' THEN u.id END) AS FLOAT) /
              NULLIF(COUNT(DISTINCT u.id), 0) * 100, 1) as overall_occupancy
      FROM properties p
      LEFT JOIN units u ON p.id = u.property_id
      LEFT JOIN tenants t ON u.id = t.unit_id AND t.status = 'active'
    `,

    // Financial summary
    financial: `
      SELECT
        COALESCE(SUM(u.monthly_rent), 0) as potential_monthly_revenue,
        COALESCE(SUM(CASE WHEN u.status = 'occupied' THEN u.monthly_rent ELSE 0 END), 0) as actual_monthly_revenue,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE strftime('%Y-%m', payment_date) = strftime('%Y-%m', 'now')) as current_month_collected,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE strftime('%Y-%m', expense_date) = strftime('%Y-%m', 'now')) as current_month_expenses
      FROM units u
    `,

    // Issue statistics
    issues: `
      SELECT
        COUNT(*) as total_issues,
        COUNT(CASE WHEN status = 'red' THEN 1 END) as red_issues,
        COUNT(CASE WHEN status = 'yellow' THEN 1 END) as yellow_issues,
        COUNT(CASE WHEN status = 'green' THEN 1 END) as resolved_issues,
        COALESCE(AVG(CASE
          WHEN resolved_date IS NOT NULL
          THEN julianday(resolved_date) - julianday(reported_date)
        END), 0) as avg_resolution_days
      FROM issues
      WHERE reported_date >= date('now', '-30 days')
    `
  };

  const results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    db.get(query, [], (err, row) => {
      if (err) {
        console.error(`Error in ${key}:`, err);
        results[key] = {};
      } else {
        results[key] = row;
      }

      completed++;
      if (completed === total) {
        res.json(results);
      }
    });
  });
});

// Get property-specific metrics
router.get('/property/:id', (req, res) => {
  const queries = {
    // Property details
    details: `
      SELECT
        p.*,
        u.full_name as manager_name,
        COUNT(DISTINCT units.id) as total_units,
        COUNT(DISTINCT CASE WHEN units.status = 'occupied' THEN units.id END) as occupied_units,
        COALESCE(SUM(units.monthly_rent), 0) as potential_revenue,
        COALESCE(SUM(CASE WHEN units.status = 'occupied' THEN units.monthly_rent ELSE 0 END), 0) as actual_revenue
      FROM properties p
      LEFT JOIN users u ON p.manager_id = u.id
      LEFT JOIN units ON p.id = units.property_id
      WHERE p.id = ?
      GROUP BY p.id
    `,

    // Recent payments
    payments: `
      SELECT
        DATE(p.payment_date) as date,
        COUNT(*) as count,
        SUM(p.amount) as total
      FROM payments p
      JOIN units u ON p.unit_id = u.id
      WHERE u.property_id = ? AND p.payment_date >= date('now', '-90 days')
      GROUP BY DATE(p.payment_date)
      ORDER BY date DESC
    `,

    // Issues for this property
    issues: `
      SELECT
        status,
        category,
        COUNT(*) as count
      FROM issues
      WHERE property_id = ? AND (resolved_date IS NULL OR resolved_date >= date('now', '-30 days'))
      GROUP BY status, category
    `,

    // Expenses for this property
    expenses: `
      SELECT
        category,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expenses
      WHERE property_id = ? AND expense_date >= date('now', '-90 days')
      GROUP BY category
    `
  };

  const results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    const method = key === 'details' ? 'get' : 'all';
    db[method](query, [req.params.id], (err, data) => {
      if (err) {
        console.error(`Error in ${key}:`, err);
        results[key] = method === 'get' ? {} : [];
      } else {
        results[key] = data;
      }

      completed++;
      if (completed === total) {
        res.json(results);
      }
    });
  });
});

// Get payment collection rate
router.get('/collection-rate', (req, res) => {
  const query = `
    SELECT
      strftime('%Y-%m', payment_date) as month,
      COUNT(*) as payments_received,
      SUM(amount) as amount_collected,
      (SELECT COUNT(*) FROM tenants WHERE status = 'active') as active_tenants
    FROM payments
    WHERE payment_date >= date('now', '-12 months')
    GROUP BY month
    ORDER BY month DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch collection rate' });
    }
    res.json(rows);
  });
});

// Get maintenance costs by category
router.get('/maintenance-costs', (req, res) => {
  const { start_date, end_date } = req.query;

  let query = `
    SELECT
      category,
      COUNT(*) as issue_count,
      COALESCE(SUM(cost), 0) as total_cost,
      COALESCE(AVG(cost), 0) as avg_cost
    FROM issues
    WHERE cost > 0
  `;

  const params = [];

  if (start_date) {
    query += ' AND reported_date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND reported_date <= ?';
    params.push(end_date);
  }

  query += ' GROUP BY category ORDER BY total_cost DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch maintenance costs' });
    }
    res.json(rows);
  });
});

// Get tenant payment status
router.get('/tenant-status', (req, res) => {
  const query = `
    SELECT
      payment_status,
      COUNT(*) as count
    FROM tenants
    WHERE status = 'active'
    GROUP BY payment_status
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch tenant status' });
    }
    res.json(rows);
  });
});

module.exports = router;
