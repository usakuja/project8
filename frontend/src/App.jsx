import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import CreateParty from './pages/CreateParty';
import PartyPage from './components/PartyPage';
import CreateChallan from './pages/CreateChallan';
import DropdownDatePicker from './pages/Rough';
import History from './pages/History';
import DailyReport from './pages/DailyReport';
import EditChallan from './components/EditChallan';
import HoldingDashboard from './pages/Holding';
import GasLedger from './pages/Ledger';

const App = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <div className="bg-red-400 text-white flex items-center justify-center min-h-screen">
              <h1 className="text-4xl font-bold">Home</h1>
            </div>
          }
        />
        <Route
          path="/create-challan"
          element={
            <CreateChallan />
          }
        />
        <Route
          path="/create-party"
          element={
            <div className="min-h-screen">
              <CreateParty />
            </div>
          }
        />
        <Route
          path="/daily-report"
          element={
            <DailyReport/>
          }
        />
        <Route
          path="/edit-challan/:id"
          element={<EditChallan />}
        />
        <Route
          path="/holding"
          element={
           <HoldingDashboard/>
          }
        />
        <Route
          path="/ledger"
          element={
            <GasLedger />
          }
        />
        <Route
          path="/history"
          element={
            <History />
          }
        />
        <Route path="/party/:id/*" element={<PartyPage />}></Route>
        <Route path="/rough" element={<DropdownDatePicker />} />
      </Routes>
    </>
  );
};

export default App;
