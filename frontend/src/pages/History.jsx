import React, { useState, useEffect } from 'react';

const History = () => {
  const [textInput, setTextInput] = useState('');
  const [dropdownValue, setDropdownValue] = useState('');
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [customerFilter, setCustomerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Fetch from dropdown API
  const fetchTableForDropdown = async (selectedOption) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://project8-backend-1vyv.onrender.com/history-summary/latest-cylinders?type=${selectedOption}`
      );
      const data = await res.json();
      const sortedData = data.sort((a, b) => new Date(a.date) - new Date(b.date));
      setTableData(sortedData);
    } catch (err) {
      console.error('Dropdown API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch from submit (text search)
  
// Add this helper function inside your component (above return)
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const options = { day: '2-digit', month: 'long', year: 'numeric' };
  const formatted = date.toLocaleDateString('en-GB', options);
  return formatted.replace(' ', '-'); // e.g. "12 March 2025" => "12-March-2025"
};

// Update fetchTableForSubmit function:
const fetchTableForSubmit = async () => {
  if (!dropdownValue || !textInput) {
    alert('Please select a type and enter cylinder number');
    return;
  }

  setLoading(true);
  try {
    const res = await fetch(`https://project8-backend-1vyv.onrender.com/history-summary/cylinder-history?type=${dropdownValue}&number=${textInput}`);
    const data = await res.json();

    // Sort by date descending
    const sortedData = data.sort((a, b) => new Date(b.date) - new Date(a.date));

    setTableData(sortedData);
  } catch (err) {
    console.error('Submit API Error:', err);
  } finally {
    setLoading(false);
  }
};

  // Fetch when dropdown changes
  useEffect(() => {
    if (dropdownValue) {
      fetchTableForDropdown(dropdownValue);
    }
  }, [dropdownValue]);

  // Unique customer names for filter dropdown
  const customerNames = [...new Set(tableData.map((item) => item.name))];

  // Apply customer + status filter
  const filteredTableData = tableData.filter((item) => {
    return (
      (customerFilter === '' || item.name === customerFilter) &&
      (statusFilter === '' || item.status.toLowerCase() === statusFilter.toLowerCase())
    );
  });

  return (
    <div className="pt-30 max-w-2xl mx-auto p-4 bg-white shadow-md rounded">
      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchTableForSubmit();
        }}
        className="space-y-4"
      >
        {/* Text Input */}
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Enter text"
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
        />

        {/* Dropdown */}
        <select
          value={dropdownValue}
          onChange={(e) => setDropdownValue(e.target.value)}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
        >
          <option value="">Select Option</option>
          <option value="o2">Oxygen</option>
          <option value="co2">CO2</option>
          <option value="lpg">LPG</option>
          <option value="da">DA</option>
          <option value="n2">Nitrogen</option>
          <option value="ar">Argon</option>
          <option value="as">Argoshield</option>
        </select>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
        >
          {loading ? 'Loading...' : 'Submit'}
        </button>
      </form>

      {/* Filters */}
      {tableData.length > 0 && (
        <>
          <div className="flex space-x-4 mt-6">
            {/* Customer Name Dropdown */}
            <select
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
            >
              <option value="">All Customers</option>
              {customerNames.map((name, idx) => (
                <option key={idx} value={name}>
                  {name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className="px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
>
  <option value="">Full.MT</option>
  <option value="full">Full</option>
  <option value="empty">Empty</option>
</select>

          </div>

          {/* Filtered Table */}
          {filteredTableData.length > 0 ? (
            <div className="mt-6 overflow-x-auto">
              {/* <table className="w-full text-left table-auto border border-gray-300 text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 border">Date</th>
                    <th className="px-4 py-2 border">Cylinder No.</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTableData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border">
                        {new Date(row.date).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-2 border">{row.cylinderNumber}</td>
                      <td className="px-4 py-2 border">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table> */}
              <table className="w-full text-left table-auto border border-gray-300 text-sm">
  <thead>
    <tr className="bg-gray-100">
      <th className="px-4 py-2 border">Date</th>
      <th className="px-4 py-2 border">Party Name</th>
      <th className="px-4 py-2 border">Cylinder No.</th>
      <th className="px-4 py-2 border">Status</th>
    </tr>
  </thead>
  <tbody>
    {filteredTableData.map((row, i) => (
      <tr key={i} className="hover:bg-gray-50">
        <td className="px-4 py-2 border">{formatDate(row.date)}</td>
        <td className="px-4 py-2 border">{row.name}</td>
        <td className="px-4 py-2 border">{row.cylinderNumber}</td>
        <td className="px-4 py-2 border">{row.status}</td>
      </tr>
    ))}
  </tbody>
</table>

            </div>
          ) : (
            <p className="mt-4 text-gray-500">No matching records found.</p>
          )}
        </>
      )}
    </div>
  );
};

export default History;
