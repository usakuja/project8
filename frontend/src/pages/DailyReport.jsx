import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function DailyReport() {
  const [date, setDate] = useState("");
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const inputRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() - 2);
    const formatted = defaultDate.toISOString().split("T")[0];
    setDate(formatted);
  }, []);

  useEffect(() => {
    if (date) fetchData();
  }, [date]);

  const fetchData = async () => {
    try {
      const response = await fetch(`https://project8-backend-1vyv.onrender.com/daily-report?date=${date}`);
      if (!response.ok) throw new Error("Failed to fetch data");
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
      setData([]);
    }
  };

  const changeDateBy = (days) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(d.toISOString().split("T")[0]);
  };

  const displayDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB");
  };

  const getGasTypes = () => {
    const gasTypesSet = new Set();
    data.forEach((party) => {
      party.types.forEach((t) => gasTypesSet.add(t.type));
    });
    return Array.from(gasTypesSet);
  };

  const gasTypes = getGasTypes();

  const totals = gasTypes.reduce((acc, type) => {
    acc[type] = { fullCount: 0, emptyCount: 0 };
    return acc;
  }, {});

  data.forEach((party) => {
    party.types.forEach(({ type, fullCount, emptyCount }) => {
      if (totals[type]) {
        totals[type].fullCount += fullCount;
        totals[type].emptyCount += emptyCount;
      }
    });
  });

  // ✅ Sort data alphabetically by party name
  data.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="py-20 max-w-6xl mx-auto p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-semibold mb-4">Daily Gas Report</h2>

      <div className="flex flex-col items-center sm:flex-row sm:justify-start sm:items-center gap-3 mb-6">
        <div className="relative w-full sm:w-auto" onClick={() => inputRef.current?.showPicker()}>
          <input
            ref={inputRef}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-full sm:w-52 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="absolute top-1/2 right-3 transform -translate-y-1/2 text-green-600 pointer-events-none">
            ✅
          </span>
        </div>
      </div>

      <div className="flex justify-center sm:justify-start gap-4 mb-4 text-gray-600 text-sm">
        <button onClick={() => changeDateBy(-1)} className="hover:text-blue-600">
          ← {displayDate(new Date(new Date(date).setDate(new Date(date).getDate() - 1)))}
        </button>
        <button onClick={() => changeDateBy(1)} className="hover:text-blue-600">
          {displayDate(new Date(new Date(date).setDate(new Date(date).getDate() + 1)))} →
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {data.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-gray-700 border-r">Party Name</th>
                {gasTypes.map((type) => (
                  <th key={type} className="px-3 py-2 text-left font-medium text-gray-700 border-r">
                    {type.toUpperCase()}
                  </th>
                ))}
                <th className="px-3 py-2 text-left font-medium text-gray-700">Edit</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map(({ _id, name, types }) => (
                <tr key={_id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 border-r border-gray-300 font-medium text-gray-800">
                    {name}
                  </td>
                  {gasTypes.map((type) => {
                    const gas = types.find((t) => t.type === type);
                    const full = gas?.fullCount || 0;
                    const empty = gas?.emptyCount || 0;

                    if (full === 0 && empty === 0) return <td key={type} className="px-3 py-2 border-r" />;

                    return (
                      <td key={type} className="px-3 py-2 border-r whitespace-nowrap text-sm sm:text-base">
                        {full > 0 && (
                          <span className="text-green-600 font-semibold">{full}F</span>
                        )}
                        {full > 0 && empty > 0 && <span>, </span>}
                        {empty > 0 && (
                          <span className="text-red-600 font-semibold">{empty}E</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-blue-600 hover:text-blue-800 cursor-pointer">
                    <button
                      onClick={() => navigate(`/edit-challan/${_id}`)}
                      title="Edit Challan"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ✏️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 font-semibold">
              <tr>
                <td className="px-3 py-2 border-r border-gray-300">Totals</td>
                {gasTypes.map((type) => {
                  const { fullCount, emptyCount } = totals[type];
                  return (
                    <td key={type} className="px-3 py-2 border-r border-gray-300 text-sm sm:text-base">
                      {fullCount > 0 && (
                        <span className="text-green-700">{fullCount}F</span>
                      )}
                      {fullCount > 0 && emptyCount > 0 && <span>, </span>}
                      {emptyCount > 0 && (
                        <span className="text-red-700">{emptyCount}E</span>
                      )}
                    </td>
                  );
                })}
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        !error && <p className="text-gray-600">No data available for selected date.</p>
      )}
    </div>
  );
}

export default DailyReport;
