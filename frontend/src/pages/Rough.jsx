import React, { useState, useEffect } from "react";

const mockApiData = [
  { id: 1, name: "Option 1" },
  { id: 2, name: "Option 2" },
  { id: 3, name: "Option 3" },
];

function formatDate(date) {
  return date.toISOString().split("T")[0]; // YYYY-MM-DD format for input[type=date]
}

export default function DropdownDatePicker() {
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    // Simulate fetching data from API
    setOptions(mockApiData);

    // Set default dropdown value to the first object's name
    if (mockApiData.length > 0) {
      setSelectedOption(mockApiData[0].name);
    }

    // Set date to yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    setSelectedDate(formatDate(yesterday));
  }, []);

  // Increase date by 1 day
  function incrementDate() {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + 1);
    setSelectedDate(formatDate(current));
  }

  // Decrease date by 1 day
  function decrementDate() {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() - 1);
    setSelectedDate(formatDate(current));
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow-md">
      <div className="mb-6">
        <label htmlFor="dropdown" className="block mb-2 font-semibold text-gray-700">
          Select an option:
        </label>
        <select
          id="dropdown"
          value={selectedOption}
          onChange={(e) => setSelectedOption(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.name}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-2 font-semibold text-gray-700">Pick a date:</label>
        <div className="flex items-center space-x-2">
          <button
            onClick={decrementDate}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
            aria-label="Decrease date"
          >
            &lt;
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={incrementDate}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
            aria-label="Increase date"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
