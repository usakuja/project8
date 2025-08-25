import express from 'express';
const router = express.Router();
// const Challan = require("../models/Challan");
import { Challan } from '../models/gasParty.js';

router.post("/", async (req, res) => {
  try {
    const newChallan = new Challan(req.body);
    await newChallan.save();
    res.status(201).json({ message: "Challan saved successfully" });
  } catch (err) {
    console.error("Error saving challan:", err);
    res.status(500).json({ error: "Server error" });
  }
});
// GET /challans/:id
router.get("/:id", async (req, res) => {
  try {
    const challan = await Challan.findById(req.params.id);
    if (!challan) {
      return res.status(404).json({ error: "Challan not found" });
    }
    res.status(200).json(challan);
  } catch (err) {
    console.error("Error fetching challan:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /challans/:id
router.put("/:id", async (req, res) => {
  try {
    const updatedChallan = await Challan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // returns the updated document
    );
    if (!updatedChallan) {
      return res.status(404).json({ error: "Challan not found" });
    }
    res.status(200).json({ message: "Challan updated successfully", challan: updatedChallan });
  } catch (err) {
    console.error("Error updating challan:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /challans/:id
router.delete("/:id", async (req, res) => {
  try {
    const deletedChallan = await Challan.findByIdAndDelete(req.params.id);
    if (!deletedChallan) {
      return res.status(404).json({ error: "Challan not found" });
    }
    res.status(200).json({ message: "Challan deleted successfully" });
  } catch (err) {
    console.error("Error deleting challan:", err);
    res.status(500).json({ error: "Server error" });
  }
});




export default router;
