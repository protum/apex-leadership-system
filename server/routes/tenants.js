const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get all tenants
router.get('/', (req, res) => {
  const query = `
    SELECT
      t.*,
      u.unit_number,
      u.property_id,
      p.name as property_name,
      p.location as property_location
    FROM tenants t
    LEFT JOIN units u ON t.unit_id = u.id
    LEFT JOIN properties p ON u.property_id = p.id
    ORDER BY t.full_name
  `;

  db.all(query, [], (err, tenants) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch tenants' });
    }
    res.json(tenants);
  });
});

// Get single tenant
router.get('/:id', (req, res) => {
  const query = `
    SELECT
      t.*,
      u.unit_number,
      u.unit_type,
      u.property_id,
      p.name as property_name,
      p.location as property_location
    FROM tenants t
    LEFT JOIN units u ON t.unit_id = u.id
    LEFT JOIN properties p ON u.property_id = p.id
    WHERE t.id = ?
  `;

  db.get(query, [req.params.id], (err, tenant) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }
    res.json(tenant);
  });
});

// Create tenant
router.post('/', (req, res) => {
  const {
    full_name, phone, email, id_number, unit_id,
    lease_start, lease_end, monthly_rent, deposit_amount,
    emergency_contact, notes
  } = req.body;

  if (!full_name || !phone || !unit_id || !monthly_rent) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Start transaction
  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    // Insert tenant
    db.run(
      `INSERT INTO tenants (full_name, phone, email, id_number, unit_id, lease_start, lease_end,
                           monthly_rent, deposit_amount, status, payment_status, emergency_contact, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'current', ?, ?)`,
      [full_name, phone, email, id_number, unit_id, lease_start, lease_end,
       monthly_rent, deposit_amount, emergency_contact, notes],
      function(err) {
        if (err) {
          db.run('ROLLBACK');
          return res.status(500).json({ error: 'Failed to create tenant' });
        }

        const tenantId = this.lastID;

        // Update unit status to occupied
        db.run(
          'UPDATE units SET status = ? WHERE id = ?',
          ['occupied', unit_id],
          (err) => {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Failed to update unit status' });
            }

            db.run('COMMIT');
            res.status(201).json({ id: tenantId, message: 'Tenant created successfully' });
          }
        );
      }
    );
  });
});

// Update tenant
router.put('/:id', (req, res) => {
  const {
    full_name, phone, email, id_number, unit_id,
    lease_start, lease_end, monthly_rent, deposit_amount,
    status, payment_status, emergency_contact, notes
  } = req.body;

  db.run(
    `UPDATE tenants
     SET full_name = ?, phone = ?, email = ?, id_number = ?, unit_id = ?,
         lease_start = ?, lease_end = ?, monthly_rent = ?, deposit_amount = ?,
         status = ?, payment_status = ?, emergency_contact = ?, notes = ?
     WHERE id = ?`,
    [full_name, phone, email, id_number, unit_id, lease_start, lease_end,
     monthly_rent, deposit_amount, status, payment_status, emergency_contact, notes, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update tenant' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Tenant not found' });
      }
      res.json({ message: 'Tenant updated successfully' });
    }
  );
});

// Terminate lease
router.post('/:id/terminate', (req, res) => {
  const { unit_id } = req.body;

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    // Update tenant status
    db.run(
      'UPDATE tenants SET status = ? WHERE id = ?',
      ['terminated', req.params.id],
      function(err) {
        if (err) {
          db.run('ROLLBACK');
          return res.status(500).json({ error: 'Failed to terminate lease' });
        }

        // Update unit to vacant
        db.run(
          'UPDATE units SET status = ? WHERE id = ?',
          ['vacant', unit_id],
          (err) => {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Failed to update unit status' });
            }

            db.run('COMMIT');
            res.json({ message: 'Lease terminated successfully' });
          }
        );
      }
    );
  });
});

// Get tenant payment history
router.get('/:id/payments', (req, res) => {
  const query = `
    SELECT * FROM payments
    WHERE tenant_id = ?
    ORDER BY payment_date DESC
  `;

  db.all(query, [req.params.id], (err, payments) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch payments' });
    }
    res.json(payments);
  });
});

// Record payment
router.post('/:id/payments', (req, res) => {
  const { amount, payment_date, payment_method, period_month, period_year, reference, notes } = req.body;

  if (!amount || !payment_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Get tenant's unit_id
  db.get('SELECT unit_id FROM tenants WHERE id = ?', [req.params.id], (err, tenant) => {
    if (err || !tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    db.run(
      `INSERT INTO payments (tenant_id, unit_id, amount, payment_date, payment_method,
                            period_month, period_year, status, reference, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
      [req.params.id, tenant.unit_id, amount, payment_date, payment_method,
       period_month, period_year, reference, notes],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to record payment' });
        }
        res.status(201).json({ id: this.lastID, message: 'Payment recorded successfully' });
      }
    );
  });
});

module.exports = router;
