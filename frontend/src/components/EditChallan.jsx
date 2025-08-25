import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const EditChallan = () => {
  const { id } = useParams(); // Challan ID from URL
  const navigate = useNavigate();

  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [challanData, setChallanData] = useState({});
  const [loading, setLoading] = useState(true);

  // Types for UI selection
  const availableTypes = ["o2", "co2", "lpg", "da", "n2", "ar", "as"];

  useEffect(() => {
    const fetchChallan = async () => {
      try {
        // Fetch dropdown options (names) and challan data simultaneously
        const [namesRes, challanRes] = await Promise.all([
          axios.get("https://project8-backend-1vyv.onrender.com/Dog"),
          axios.get(`https://project8-backend-1vyv.onrender.com/challan/${id}`)
        ]);

        setDropdownOptions(namesRes.data);

        const challan = challanRes.data;
        setSelectedName(challan.name);
        setSelectedDate(challan.date.split("T")[0]); // Just YYYY-MM-DD

        setSelectedTypes(challan.types.map(t => t.type));

        // Prepare challanData object: fullValues and emptyValues as arrays of strings
        const newChallanData = {};
        challan.types.forEach(({ type, fullValues, emptyValues, fullCount, emptyCount }) => {
          // For LPG (or any type that only uses counts), fill arrays with empty strings with length = count
          if (type === "lpg") {
            newChallanData[type] = {
              fullValues: Array(fullCount).fill(""),
              emptyValues: Array(emptyCount).fill(""),
            };
          } else {
            newChallanData[type] = {
              fullValues: fullValues.map(String),
              emptyValues: emptyValues.map(String),
            };
          }
        });

        setChallanData(newChallanData);
        setLoading(false);
      } catch (error) {
        console.error(error);
        alert("Failed to fetch challan data.");
        setLoading(false);
      }
    };

    fetchChallan();
  }, [id]);

  // Toggle types
  const handleTypeToggle = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
      setChallanData(prev => {
        const copy = { ...prev };
        delete copy[type];
        return copy;
      });
    } else {
      setSelectedTypes([...selectedTypes, type]);
      setChallanData(prev => ({
        ...prev,
        [type]: { fullValues: [], emptyValues: [] }
      }));
    }
  };

  // Input change handler
  const handleInputChange = (type, valueType, index, value) => {
    setChallanData(prev => {
      const updatedValues = [...prev[type][valueType]];
      updatedValues[index] = value;
      return {
        ...prev,
        [type]: {
          ...prev[type],
          [valueType]: updatedValues
        }
      };
    });
  };

  // Add empty input box
  const addInput = (type, valueType) => {
    setChallanData(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [valueType]: [...prev[type][valueType], ""]
      }
    }));
  };

  // Remove input box at index
  const removeInput = (type, valueType, index) => {
    setChallanData(prev => {
      const updated = prev[type][valueType].filter((_, i) => i !== index);
      return {
        ...prev,
        [type]: {
          ...prev[type],
          [valueType]: updated
        }
      };
    });
  };

  // Get count for type and valueType
  const getCounts = (type, valueType) => {
    if (!challanData[type]) return 0;
    return challanData[type][valueType].length;
  };

  // Adjust date by days (+/-)
  const adjustDate = (days) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split("T")[0]);
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare payload
    const payload = {
      name: selectedName,
      date: selectedDate,
      types: selectedTypes.map(type => {
        if (type === "lpg") {
          // For LPG: empty arrays but counts based on length of arrays
          return {
            type,
            fullValues: [],
            emptyValues: [],
            fullCount: challanData[type]?.fullValues.length || 0,
            emptyCount: challanData[type]?.emptyValues.length || 0,
          };
        } else {
          return {
            type,
            fullValues: (challanData[type]?.fullValues || [])
              .filter(val => val !== "")
              .map(Number),
            emptyValues: (challanData[type]?.emptyValues || [])
              .filter(val => val !== "")
              .map(Number),
            fullCount: getCounts(type, "fullValues"),
            emptyCount: getCounts(type, "emptyValues"),
          };
        }
      })
    };

    try {
      await axios.put(`https://project8-backend-1vyv.onrender.com/challan/${id}`, payload);
      alert("Challan updated successfully!");
      navigate("/challans");
    } catch (error) {
      console.error(error);
      alert("Failed to update challan.");
    }
  };

  // Delete challan handler
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this challan?")) return;

    try {
      await axios.delete(`https://project8-backend-1vyv.onrender.com/challan/${id}`);
      alert("Challan deleted successfully.");
      navigate("/daily-report");
    } catch (error) {
      console.error(error);
      alert("Failed to delete challan.");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">Edit Challan</h2>

      {/* Delete Button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={handleDelete}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Delete Challan
        </button>
      </div>

      {/* Name and Date */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-1">
          <label className="block mb-1 font-semibold">Select Name</label>
          <select
            value={selectedName}
            onChange={(e) => setSelectedName(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            {dropdownOptions.map((item) => (
              <option key={item._id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block mb-1 font-semibold">Select Date</label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustDate(-1)}
              type="button"
              className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              &lt;
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border rounded px-3 py-2 w-full"
            />
            <button
              onClick={() => adjustDate(1)}
              type="button"
              className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* Types Selection */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Select Types (1-7)</h3>
        <div className="flex flex-wrap gap-2">
          {availableTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeToggle(type)}
              className={`px-4 py-2 rounded-lg border-2 transition-all ${
                selectedTypes.includes(type)
                  ? "bg-blue-500 text-white border-blue-500"
                  : "bg-white text-blue-500 border-blue-500 hover:bg-blue-500 hover:text-white"
              }`}
            >
              {type.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Render Inputs for each selected Type */}
      {selectedTypes.map((type) => (
        <div
          key={type}
          className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50"
        >
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-lg font-semibold">{type.toUpperCase()}</h4>
            <div className="text-sm">
              <span className="text-green-600 mr-3">
                Full: {getCounts(type, "fullValues")}
              </span>
              <span className="text-red-600">
                Empty: {getCounts(type, "emptyValues")}
              </span>
            </div>
          </div>

          {/* Full Values */}
          <div className="mb-4">
            <h5 className="font-medium text-green-700 mb-2">Full Values</h5>
            {(challanData[type]?.fullValues || []).map((value, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  value={value}
                  onChange={(e) =>
                    handleInputChange(type, "fullValues", index, e.target.value)
                  }
                  placeholder={type === "lpg" ? "" : "Enter cylinder number"}
                  className="flex-1 px-3 py-2 border rounded"
                  disabled={type === "lpg"} // disable input for LPG (count only)
                />
                <button
                  type="button"
                  onClick={() => removeInput(type, "fullValues", index)}
                  className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addInput(type, "fullValues")}
              className={`px-4 py-2 rounded ${
                type === "lpg"
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
              disabled={type === "lpg"} // disable add button for LPG fullValues (use counts)
            >
              Add Full Value
            </button>
          </div>

          {/* Empty Values */}
          <div>
            <h5 className="font-medium text-red-700 mb-2">Empty Values</h5>
            {(challanData[type]?.emptyValues || []).map((value, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  value={value}
                  onChange={(e) =>
                    handleInputChange(type, "emptyValues", index, e.target.value)
                  }
                  placeholder={type === "lpg" ? "" : "Enter cylinder number"}
                  className="flex-1 px-3 py-2 border rounded"
                  disabled={type === "lpg"} // disable input for LPG (count only)
                />
                <button
                  type="button"
                  onClick={() => removeInput(type, "emptyValues", index)}
                  className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addInput(type, "emptyValues")}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Add Empty Value
            </button>
          </div>
        </div>
      ))}

      {/* Submit Button */}
      <form onSubmit={handleSubmit}>
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600"
        >
          Update Challan
        </button>
      </form>
    </div>
  );
};

export default EditChallan;
