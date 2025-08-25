import express from 'express';
import { PORT, mongoDBURL } from './config.js';
import mongoose from 'mongoose';
import booksRoute from './routes/partyRoutes.js';
import cors from 'cors';
const app= express();
app.use(express.json());
app.use(cors());
app.get('/', (request, response) => {
  console.log(request);
  return response.status(234).send('Welcome To MERN Stack Tutorial');
});

app.use('/Dog', booksRoute);

import challanRoutes from "./routes/challan.js";
app.use("/challan", challanRoutes);

import gasRoutes from './routes/historySummary.js';
app.use('/history-summary', gasRoutes);

import PartyGasRecord from './routes/dailyReport.js';
app.use('/daily-report', PartyGasRecord);

import Holdings from './routes/holding.js';
app.use('/holding', Holdings);


import Ledger from './routes/ledger.js';
app.use('/ledger', Ledger);
mongoose
  .connect(mongoDBURL)
  .then(() => {
    console.log('App connected to database');
    app.listen(PORT, () => {
      console.log(`App is listening to port: ${PORT}`);
    });
  })
  .catch((error) => {
    console.log(error);
  });