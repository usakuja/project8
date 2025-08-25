import express from 'express';
import { Dog } from '../models/gasParty.js';

const router = express.Router();

router.post('/', async (request, response) => {
  try {
    const { name } = request.body;
    const trimmedName = name.trim().toLowerCase();

    const existingDog = await Dog.findOne({ name: trimmedName });
    if (existingDog) {
      return response.status(409).send({ error: 'Party name already exists' });
    }

    const dog = new Dog({ name: trimmedName });
    await dog.save();

    return response.status(201).send(dog);
  } catch (error) {
    // ✅ Handle duplicate key error (just in case)
    if (error.code === 11000) {
      return response.status(409).send({ error: 'Party name already exists' });
    }

    console.error(error);
    return response.status(500).send({ error: 'Internal server error' });
  }
});


router.get('/', async (request, response) => {
    try {
        const dogs = await Dog.find().sort({ name: 1 }); // Sort by name ascending
        return response.status(200).send(dogs);
    } catch (error) {
        console.error(error);
        return response.status(500).send({ message: 'Server error' });
    }
});


export default router;