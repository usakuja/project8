import React, { useState, useEffect } from "react";
import axios from "axios";

function DateSelector({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = value ? new Date(value) : new Date();
    return {
      year: date.getFullYear(),
      month: date.getMonth()
    };
  });

  useEffect(() => {
    if (value) {
      const date = new Date(value);
      setSelectedDate({
        year: date.getFullYear(),
        month: date.getMonth()
      });
    }
  }, [value]);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

  const handleApply = () => {
    const monthFormatted = String(selectedDate.month + 1).padStart(2, '0');
    onChange(`${selectedDate.year}-${monthFormatted}`);
    setIsOpen(false);
  };

  const handleCancel = () => {
    if (value) {
      const date = new Date(value);
      setSelectedDate({
        year: date.getFullYear(),
        month: date.getMonth()
      });
    }
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div 
        className="border border-gray-300 rounded-lg p-3 bg-white flex items-center justify-between cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{months[selectedDate.month]} {selectedDate.year}</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-64 p-4">
          <div className="flex justify-between items-center mb-4">
            <select
              value={selectedDate.month}
              onChange={(e) => setSelectedDate({...selectedDate, month: parseInt(e.target.value)})}
              className="border border-gray-300 rounded p-2 text-sm"
            >
              {months.map((month, index) => (
                <option key={month} value={index}>{month}</option>
              ))}
            </select>
            
            <select
              value={selectedDate.year}
              onChange={(e) => setSelectedDate({...selectedDate, year: parseInt(e.target.value)})}
              className="border border-gray-300 rounded p-2 text-sm"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          
          <div className="flex justify-end space-x-2">
            <button
              onClick={handleCancel}
              className="px-3 py-1 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GasLedger() {
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [initialName, setInitialName] = useState("");

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch dropdown options on mount
  useEffect(() => {
    const fetchDropdownOptions = async () => {
      try {
        const res = await axios.get("https://project8-backend-1vyv.onrender.com/Dog");
        setDropdownOptions(res.data);
        if (res.data.length > 0) {
          setSelectedName(res.data[0].name);
          setInitialName(res.data[0].name);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchDropdownOptions();
  }, []);

  // Fetch ledger data whenever selectedName or month changes
  useEffect(() => {
    if (!selectedName) return;

    setLoading(true);
    setError(null);

    fetch(
      `https://project8-backend-1vyv.onrender.com/ledger?partyName=${selectedName}&year=${month.split("-")[0]}&month=${month.split("-")[1]}`
    )
      .then(res => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [selectedName, month]);

  const gasTypes = data ? Object.keys(data.summaryByType) : [];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Gas Ledger</h1>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Party Name
          </label>
          <select
            value={selectedName}
            onChange={e => setSelectedName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {dropdownOptions.map(option => (
              <option key={option.name} value={option.name}>
                {option.name.charAt(0).toUpperCase() + option.name.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Month & Year
          </label>
          <DateSelector value={month} onChange={setMonth} />
        </div>
      </div>

      {/* Loading & error */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700 text-sm">Error: {error}</p>
        </div>
      )}

      {/* Summary */}
      {data && (
        <div className="mb-6 bg-blue-50 border border-blue-100 rounded-lg p-4">
          <h2 className="font-semibold text-gray-700 mb-3">Summary for {data.month}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {gasTypes.map(type => (
              <div
                key={type}
                className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 text-center"
              >
                <div className="capitalize font-medium text-xs text-gray-500 mb-1">
                  {type}
                </div>
                <div className="text-lg font-bold text-blue-600">
                  {data.summaryByType[type]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      {data && data.detailsByDate && data.detailsByDate.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  Date
                </th>
                {gasTypes.map(type => (
                  <th
                    key={type}
                    className="p-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 capitalize"
                  >
                    {type}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.detailsByDate.map(({ date, details }) => {
                const countsMap = {};
                details.forEach(({ type, count }) => {
                  countsMap[type] = count;
                });

                return (
                  <tr key={date} className="hover:bg-gray-50">
                    <td className="p-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                      {date}
                    </td>
                    {gasTypes.map(type => (
                      <td
                        key={type}
                        className="p-3 text-sm text-gray-900 text-center"
                      >
                        {countsMap[type] || 0}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : data && (
        <div className="text-center py-8 text-gray-500">
          No data available for the selected month
        </div>
      )}
    </div>
  );
}