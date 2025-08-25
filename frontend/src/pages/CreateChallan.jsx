import React, { useState, useEffect } from "react";
import axios from "axios";

const CreateChallan = () => {
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const availableTypes = ["o2", "co2", "lpg", "da", "n2", "ar", "as"];
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [challanData, setChallanData] = useState({});

  // Store initial states to reset after submit
  const [initialName, setInitialName] = useState("");
  const [initialDate, setInitialDate] = useState("");

  useEffect(() => {
    const fetchDropdownOptions = async () => {
      try {
        const res = await axios.get("https://project8-backend-1vyv.onrender.com/Dog");
        setDropdownOptions(res.data);
        if (res.data.length > 0) {
          setSelectedName(res.data[0].name);
          setInitialName(res.data[0].name);  // Save initial name
        }
      } catch (err) {
        console.error(err);
      }
    };

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yDate = yesterday.toISOString().split("T")[0];
    setSelectedDate(yDate);
    setInitialDate(yDate);  // Save initial date

    fetchDropdownOptions();
  }, []);

  const handleTypeToggle = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
      setChallanData((prev) => {
        const copy = { ...prev };
        delete copy[type];
        return copy;
      });
    } else {
      setSelectedTypes([...selectedTypes, type]);
      setChallanData((prev) => ({
        ...prev,
        [type]: { fullValues: [], emptyValues: [] },
      }));
    }
  };

  const addInput = (type, valueType) => {
    setChallanData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [valueType]: [...prev[type][valueType], ""],
      },
    }));
  };

  const removeInput = (type, valueType, index) => {
    const updated = challanData[type][valueType].filter((_, i) => i !== index);
    setChallanData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [valueType]: updated,
      },
    }));
  };

  const handleInputChange = (type, valueType, index, value) => {
    const updatedValues = [...challanData[type][valueType]];
    updatedValues[index] = value;
    setChallanData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [valueType]: updatedValues,
      },
    }));
  };

  const getCounts = (type, valueType) => {
    if (!challanData[type]) return 0;
    return challanData[type][valueType].length;
  };

  const adjustDate = (days) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split("T")[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: selectedName,
      date: selectedDate,
      types: selectedTypes.map((type) => ({
        type,
        fullValues: challanData[type].fullValues
          .filter((val) => val !== "")
          .map((val) => Number(val)),
        emptyValues: challanData[type].emptyValues
          .filter((val) => val !== "")
          .map((val) => Number(val)),
        fullCount: getCounts(type, "fullValues"),
        emptyCount: getCounts(type, "emptyValues"),
      })),
    };

    try {
      await axios.post("https://project8-backend-1vyv.onrender.com/challan", payload);
      alert("Challan created successfully!");

      // Reset states here:
      setSelectedName(initialName);
      setSelectedDate(initialDate);
      setSelectedTypes([]);
      setChallanData({});
    } catch (error) {
      console.error(error);
      alert("Failed to create challan.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">Create Challan</h2>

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
              {type}
            </button>
          ))}
        </div>
      </div>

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

          <div className="mb-4">
            <h5 className="font-medium text-green-700 mb-2">Full Values</h5>
            {challanData[type]?.fullValues?.map((value, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={value}
                  onChange={(e) =>
                    handleInputChange(type, "fullValues", index, e.target.value)
                  }
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder={`Full value ${index + 1}`}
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
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Add Full Value
            </button>
          </div>

          <div>
            <h5 className="font-medium text-red-700 mb-2">Empty Values</h5>
            {challanData[type]?.emptyValues?.map((value, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={value}
                  onChange={(e) =>
                    handleInputChange(type, "emptyValues", index, e.target.value)
                  }
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder={`Empty value ${index + 1}`}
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

      {selectedTypes.length > 0 ? (
        <form onSubmit={handleSubmit}>
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600"
          >
            Create Challan
          </button>
        </form>
      ) : (
        <p className="text-center text-gray-500">
          Please select at least one type to create a challan
        </p>
      )}
    </div>
  );
};

export default CreateChallan;
