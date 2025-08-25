import express from 'express';
import mongoose from 'mongoose';
const router = express.Router();
import { Challan } from '../models/gasParty.js';// use your model name

router.get('/latest-cylinders', async (req, res) => {
  try {
    const gasType = req.query.type?.toLowerCase(); // e.g., "o2"
    if (!gasType) return res.status(400).send({ error: 'Gas type is required' });

    const results = await Challan.aggregate([
      { $unwind: '$types' },
      { $match: { 'types.type': gasType } },

      // Unwind fullValues and mark as full
      {
        $project: {
          name: 1,
          date: 1,
          type: '$types.type',
          fullValues: '$types.fullValues',
          emptyValues: '$types.emptyValues',
        }
      },
      {
        $facet: {
          full: [
            { $unwind: '$fullValues' },
            {
              $project: {
                cylinderNumber: '$fullValues',
                status: { $literal: 'full' },
                name: 1,
                date: 1
              }
            }
          ],
          empty: [
            { $unwind: '$emptyValues' },
            {
              $project: {
                cylinderNumber: '$emptyValues',
                status: { $literal: 'empty' },
                name: 1,
                date: 1
              }
            }
          ]
        }
      },
      {
        $project: {
          combined: { $concatArrays: ['$full', '$empty'] }
        }
      },
      { $unwind: '$combined' },
      { $replaceRoot: { newRoot: '$combined' } },

      // Group by cylinderNumber and keep the latest
      {
        $sort: { date: -1 }
      },
      {
        $group: {
          _id: '$cylinderNumber',
          date: { $first: '$date' },
          name: { $first: '$name' },
          status: { $first: '$status' }
        }
      },
      {
        $project: {
          _id: 0,
          cylinderNumber: '$_id',
          date: 1,
          name: 1,
          status: 1
        }
      },
      {
        $sort: { date: -1 }
      }
    ]);

    res.status(200).send(results);

  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
});

router.get('/cylinder-history', async (req, res) => {
  try {
    const gasType = req.query.type?.toLowerCase();
    const cylinderNumber = Number(req.query.number); // <-- convert to number

    if (!gasType || !cylinderNumber) {
      return res.status(400).send({ error: 'Gas type and cylinder number are required' });
    }

    const results = await Challan.aggregate([
      { $unwind: '$types' },
      { $match: { 'types.type': gasType } },

      {
        $project: {
          name: 1,
          date: 1,
          type: '$types.type',
          fullValues: '$types.fullValues',
          emptyValues: '$types.emptyValues'
        }
      },
      {
        $facet: {
          full: [
            { $unwind: '$fullValues' },
            {
              $match: {
                fullValues: cylinderNumber
              }
            },
            {
              $project: {
                cylinderNumber: '$fullValues',
                status: { $literal: 'full' },
                name: 1,
                date: 1
              }
            }
          ],
          empty: [
            { $unwind: '$emptyValues' },
            {
              $match: {
                emptyValues: cylinderNumber
              }
            },
            {
              $project: {
                cylinderNumber: '$emptyValues',
                status: { $literal: 'empty' },
                name: 1,
                date: 1
              }
            }
          ]
        }
      },
      {
        $project: {
          combined: { $concatArrays: ['$full', '$empty'] }
        }
      },
      { $unwind: '$combined' },
      { $replaceRoot: { newRoot: '$combined' } },
      { $sort: { date: -1 } }
    ]);

    res.status(200).send(results);
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
});




export default router;
