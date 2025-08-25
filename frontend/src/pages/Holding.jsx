import React, { useEffect, useState } from "react";
import axios from "axios";

const HoldingDashboard = () => {
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [stockSummary, setStockSummary] = useState(null);
  const [cylindersData, setCylindersData] = useState(null);
  const [view, setView] = useState("summary"); // summary, stockTable, cylindersList
  const [loading, setLoading] = useState(false);

  // Fetch dropdown options on mount
  useEffect(() => {
    const fetchDropdownOptions = async () => {
      try {
        const res = await axios.get("https://project8-backend-1vyv.onrender.com/Dog");
        setDropdownOptions(res.data);
        if (res.data.length > 0) {
          setSelectedName(res.data[0].name);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchDropdownOptions();
  }, []);

  // Fetch stock summary and cylinder list when selectedName changes
  useEffect(() => {
    if (!selectedName) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [stockRes, cylindersRes] = await Promise.all([
          axios.get(`https://project8-backend-1vyv.onrender.com/holding/${selectedName}`),
          axios.get(`https://project8-backend-1vyv.onrender.com/holding/nos/${selectedName}`),
        ]);
        setStockSummary(stockRes.data);
        setCylindersData(cylindersRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedName]);

  // Format date helper
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString();

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-center">Gas Holding Dashboard</h1>

      {/* Dropdown */}
      <div className="mb-6">
        <label htmlFor="partySelect" className="block mb-2 font-semibold">
          Select Party:
        </label>
        <select
          id="partySelect"
          className="w-full p-2 border rounded-md"
          value={selectedName}
          onChange={(e) => setSelectedName(e.target.value)}
        >
          {dropdownOptions.map(({ name }) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-center">Loading...</p>}

      {!loading && stockSummary && cylindersData && (
        <>
          {/* Summary of latest stock values */}
          <div className="mb-6 bg-gray-100 rounded-md p-4 shadow-sm">
            <h2 className="text-xl font-semibold mb-2">Latest Stock Summary</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries(stockSummary.finalStock).map(([gasType, count]) => (
                <div
                  key={gasType}
                  className="bg-white p-3 rounded-md shadow flex flex-col items-center"
                >
                  <span className="text-lg font-medium capitalize">{gasType}</span>
                  <span className="text-2xl font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Toggle buttons */}
          <div className="flex justify-center space-x-4 mb-6">
            <button
              onClick={() => setView("stockTable")}
              className={`px-4 py-2 rounded-md font-semibold border ${
                view === "stockTable"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-blue-600 border-blue-600"
              }`}
            >
              Stock Table
            </button>
            <button
              onClick={() => setView("cylindersList")}
              className={`px-4 py-2 rounded-md font-semibold border ${
                view === "cylindersList"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-blue-600 border-blue-600"
              }`}
            >
              Cylinders List
            </button>
          </div>

          {/* View: Stock Table */}
          {view === "stockTable" && (
            <div className="overflow-x-auto mb-6">
              {Object.entries(stockSummary.tables).map(([gasType, records]) => (
                <div key={gasType} className="mb-8">
                  <h3 className="text-lg font-semibold mb-2 capitalize">{gasType} Stock Details</h3>
                  <table className="min-w-full border border-gray-300 rounded-md overflow-hidden">
                    <thead className="bg-gray-200">
                      <tr>
                        <th className="px-4 py-2 border-r border-gray-300 text-left">Date</th>
                        <th className="px-4 py-2 border-r border-gray-300 text-right">Previous Stock</th>
                        <th className="px-4 py-2 border-r border-gray-300 text-right">Full Count</th>
                        <th className="px-4 py-2 border-r border-gray-300 text-right">Empty Count</th>
                        <th className="px-4 py-2 text-right">Current Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...records]
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .map(({ date, prevStock, fullCount, emptyCount, currentStock }) => (
                          <tr key={date} className="odd:bg-white even:bg-gray-50">
                            <td className="px-4 py-2 border-r border-gray-300">{formatDate(date)}</td>
                            <td className="px-4 py-2 border-r border-gray-300 text-right">{prevStock}</td>
                            <td className="px-4 py-2 border-r border-gray-300 text-right">{fullCount}</td>
                            <td className="px-4 py-2 border-r border-gray-300 text-right">{emptyCount}</td>
                            <td className="px-4 py-2 text-right font-semibold">{currentStock}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {/* View: Cylinders List */}
          {view === "cylindersList" && (
            <div className="space-y-6 mb-6">
              {Object.entries(cylindersData).map(([gasType, cylinders]) => (
                <div key={gasType}>
                  <h3 className="text-lg font-semibold mb-2 capitalize">{gasType} Cylinders Held</h3>
                  <div className="bg-white rounded-md shadow p-4 max-h-72 overflow-y-auto">
                    <table className="min-w-full border border-gray-300 rounded-md overflow-hidden">
                      <thead className="bg-gray-200">
                        <tr>
                          <th className="px-4 py-2 border-r border-gray-300 text-left">Cylinder No</th>
                          <th className="px-4 py-2 text-left">Supplied Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cylinders.map(({ cylinderNo, suppliedDate }) => (
                          <tr key={cylinderNo} className="odd:bg-white even:bg-gray-50">
                            <td className="px-4 py-2 border-r border-gray-300">{cylinderNo}</td>
                            <td className="px-4 py-2">{formatDate(suppliedDate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HoldingDashboard;
