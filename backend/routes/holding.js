
import express from 'express';
const router = express.Router();
import {Challan} from "../models/gasParty.js";

router.get('/:partyName', async (req, res) => {
  const { partyName } = req.params;

  try {
    // Step 1: Get all stock entries for the party, sorted by date
    const records = await Challan.find({ name: partyName }).sort({ date: 1 });

    const stockTables = {};      // Key: gas type, Value: array of stock rows
    const runningStocks = {};    // Key: gas type, Value: last current stock

    // Step 2: Go through each record by date
    for (const record of records) {
      const date = record.date.toISOString().split('T')[0];

      for (const gas of record.types || []) {
        const type = gas.type;
        const fullCount = gas.fullCount || 0;
        const emptyCount = gas.emptyCount || 0;

        const prevStock = runningStocks[type] || 0;
        const currentStock = prevStock + fullCount - emptyCount;

        if (!stockTables[type]) stockTables[type] = [];
        stockTables[type].push({
          date,
          prevStock,
          fullCount,
          emptyCount,
          currentStock,
        });

        runningStocks[type] = currentStock;
      }
    }

    res.json({
      party: partyName,
      finalStock: runningStocks,
      tables: stockTables
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/nos/:partyName', async (req, res) => {
  try {
    const partyName = req.params.partyName;

    // Step 1: Get all records sorted oldest to newest
    const allRecords = await Challan.find({ name: partyName }).sort({ date: 1 });

    // Map structure: cylinderNo -> { type, lastStatus: 'full'|'empty', lastDate }
    const cylinderStatusMap = new Map();

    for (const record of allRecords) {
      const dateStr = record.date.toISOString().split('T')[0];

      for (const { type, fullValues = [], emptyValues = [] } of record.types || []) {
        // Mark cylinders in fullValues as full at this date
        for (const cylNo of fullValues) {
          const prev = cylinderStatusMap.get(cylNo);
          if (!prev || new Date(dateStr) >= new Date(prev.lastDate)) {
            cylinderStatusMap.set(cylNo, { type, lastStatus: 'full', lastDate: dateStr });
          }
        }

        // Mark cylinders in emptyValues as empty at this date
        for (const cylNo of emptyValues) {
          const prev = cylinderStatusMap.get(cylNo);
          if (!prev || new Date(dateStr) >= new Date(prev.lastDate)) {
            cylinderStatusMap.set(cylNo, { type, lastStatus: 'empty', lastDate: dateStr });
          }
        }
      }
    }

    // Step 2: Filter cylinders currently full (latest status = full)
    // Group by type
    const result = {};

    for (const [cylNo, { type, lastStatus, lastDate }] of cylinderStatusMap.entries()) {
      if (lastStatus === 'full') {
        if (!result[type]) result[type] = [];
        result[type].push({ cylinderNo: Number(cylNo), suppliedDate: lastDate });
      }
    }

    // Optional: sort each type array by suppliedDate ascending
    for (const type in result) {
      result[type].sort((a, b) => new Date(a.suppliedDate) - new Date(b.suppliedDate));
    }

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


export default router;