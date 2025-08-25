import express from 'express';
const router = express.Router();
import {Challan} from "../models/gasParty.js"; // ⬅️ Replace with your actual model name

// GET /api/ledger?partyName=abc&year=2025&month=8
router.get('/', async (req, res) => {
  try {
    const { partyName, year, month } = req.query;

    if (!partyName || !year || !month) {
      return res.status(400).json({ error: 'partyName, year, and month are required' });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const docs = await Challan.find({
      name: partyName,
      date: { $gte: startDate, $lt: endDate }
    }).lean();

    const summaryByType = {};
    const detailsByDate = {};

    docs.forEach(doc => {
      const dateStr = doc.date.toISOString().split('T')[0];
      if (!detailsByDate[dateStr]) detailsByDate[dateStr] = {};

      doc.types.forEach(typeObj => {
        const type = typeObj.type;
        const count = typeObj.fullCount || 0;

        summaryByType[type] = (summaryByType[type] || 0) + count;
        detailsByDate[dateStr][type] = (detailsByDate[dateStr][type] || 0) + count;
      });
    });

    const formattedDetails = Object.entries(detailsByDate).map(([date, typeCounts]) => {
      const details = Object.entries(typeCounts).map(([type, count]) => ({ type, count }));
      return { date, details };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

    return res.json({
      party: partyName,
      month: `${year}-${month.toString().padStart(2, '0')}`,
      summaryByType,
      detailsByDate: formattedDetails
    });

  } catch (error) {
    console.error('Error fetching ledger:', error);
    res.status(500).json({ error: 'Server error while generating ledger' });
  }
});

export default router;
