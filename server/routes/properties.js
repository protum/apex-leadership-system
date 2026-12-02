const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all properties with unit counts and occupancy
router.get('/', (req, res) => {
  const query = `
    SELECT
      p.*,
      u.full_name as manager_name,
      COUNT(DISTINCT units.id) as total_units,
      COUNT(DISTINCT CASE WHEN units.status = 'occupied' THEN units.id END) as occupied_units,
      ROUND(CAST(COUNT(DISTINCT CASE WHEN units.status = 'occupied' THEN units.id END) AS FLOAT) /
            NULLIF(COUNT(DISTINCT units.id), 0) * 100, 1) as occupancy_rate
    FROM properties p
    LEFT JOIN users u ON p.manager_id = u.id
    LEFT JOIN units ON p.id = units.property_id
    GROUP BY p.id
    ORDER BY p.name
  `;

  db.all(query, [], (err, properties) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to fetch properties' });
    }
    res.json(properties);
  });
});

// Get single property with details
router.get('/:id', (req, res) => {
  const query = `
    SELECT
      p.*,
      u.full_name as manager_name,
      u.email as manager_email,
      u.phone as manager_phone
    FROM properties p
    LEFT JOIN users u ON p.manager_id = u.id
    WHERE p.id = ?
  `;

  db.get(query, [req.params.id], (err, property) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    res.json(property);
  });
});

// Create property
router.post('/', (req, res) => {
  const { name, location, address, property_type, manager_id, notes } = req.body;

  if (!name || !location || !property_type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO properties (name, location, address, property_type, manager_id, notes, status)
     VALUES (?, ?, ?, ?, ?, ?, 'green')`,
    [name, location, address, property_type, manager_id, notes],
    function(err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Failed to create property' });
      }
      res.status(201).json({ id: this.lastID, message: 'Property created successfully' });
    }
  );
});

// Update property
router.put('/:id', (req, res) => {
  const { name, location, address, property_type, manager_id, status, notes } = req.body;

  db.run(
    `UPDATE properties
     SET name = ?, location = ?, address = ?, property_type = ?,
         manager_id = ?, status = ?, notes = ?
     WHERE id = ?`,
    [name, location, address, property_type, manager_id, status, notes, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update property' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Property not found' });
      }
      res.json({ message: 'Property updated successfully' });
    }
  );
});

// Delete property
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM properties WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete property' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    res.json({ message: 'Property deleted successfully' });
  });
});

// Get units for a property
router.get('/:id/units', (req, res) => {
  const query = `
    SELECT
      u.*,
      t.full_name as tenant_name,
      t.phone as tenant_phone,
      t.payment_status
    FROM units u
    LEFT JOIN tenants t ON u.id = t.unit_id AND t.status = 'active'
    WHERE u.property_id = ?
    ORDER BY u.unit_number
  `;

  db.all(query, [req.params.id], (err, units) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch units' });
    }
    res.json(units);
  });
});

// Create unit
router.post('/:id/units', (req, res) => {
  const { unit_number, unit_type, bedrooms, bathrooms, size_sqm, monthly_rent, status, condition } = req.body;

  if (!unit_number || !unit_type || !monthly_rent) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO units (property_id, unit_number, unit_type, bedrooms, bathrooms, size_sqm, monthly_rent, status, condition)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.params.id, unit_number, unit_type, bedrooms, bathrooms, size_sqm, monthly_rent, status || 'vacant', condition || 'good'],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Unit number already exists for this property' });
        }
        return res.status(500).json({ error: 'Failed to create unit' });
      }
      res.status(201).json({ id: this.lastID, message: 'Unit created successfully' });
    }
  );
});

// Update unit
router.put('/:propertyId/units/:unitId', (req, res) => {
  const { unit_number, unit_type, bedrooms, bathrooms, size_sqm, monthly_rent, status, condition } = req.body;

  db.run(
    `UPDATE units
     SET unit_number = ?, unit_type = ?, bedrooms = ?, bathrooms = ?,
         size_sqm = ?, monthly_rent = ?, status = ?, condition = ?
     WHERE id = ? AND property_id = ?`,
    [unit_number, unit_type, bedrooms, bathrooms, size_sqm, monthly_rent, status, condition, req.params.unitId, req.params.propertyId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update unit' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Unit not found' });
      }
      res.json({ message: 'Unit updated successfully' });
    }
  );
});

// Delete unit
router.delete('/:propertyId/units/:unitId', (req, res) => {
  db.run(
    'DELETE FROM units WHERE id = ? AND property_id = ?',
    [req.params.unitId, req.params.propertyId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to delete unit' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Unit not found' });
      }
      res.json({ message: 'Unit deleted successfully' });
    }
  );
});

module.exports = router;
