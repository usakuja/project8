import express from 'express';
const router = express.Router();

import { Challan } from '../models/gasParty.js';
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Date is required in YYYY-MM-DD format' });
    }

    // Parse date and set start & end of day for accurate query
    const start = new Date(date + 'T00:00:00.000Z');
const end = new Date(date + 'T00:00:00.000Z');
end.setDate(end.getDate() + 1);


    // Find all records for the date
    const records = await Challan.find({
      date: { $gte: start, $lt: end }
    });

    const result = records.map(record => ({
      _id: record._id,
      name: record.name,
      types: record.types.map(t => ({
        type: t.type,
        fullCount: t.fullCount || 0,
        emptyCount: t.emptyCount || 0
      }))
    }));

    res.json(result);
  } catch (err) {
    console.error('Error fetching gas records:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
