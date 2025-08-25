import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CreateParty = () => {
  const [partyName, setPartyName] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [parties, setParties] = React.useState([]);

  React.useEffect(() => {
    fetchParties();
  }, []);

  const fetchParties = async () => {
    try {
      const response = await axios.get('https://project8-backend-1vyv.onrender.com/Dog');
      setParties(response.data);
    } catch (error) {
      console.error('Failed to fetch parties:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const sanitizedPartyName = partyName.trim().toLowerCase();

    if (!sanitizedPartyName) {
      setMessage('Party name cannot be empty.');
      return;
    }

    try {
      await axios.post('https://project8-backend-1vyv.onrender.com/Dog', { name: sanitizedPartyName });
      setMessage(`Party "${sanitizedPartyName}" created successfully!`);
      setPartyName('');
      fetchParties();
    } catch (error) {
      if (error.response) {
        if (error.response.status === 409) {
          setMessage(`Error: A party named "${sanitizedPartyName}" already exists.`);
        } else if (error.response.status === 500) {
          setMessage('Server error. Please try again later.');
        } else {
          setMessage('An unexpected error occurred.');
        }
      } else {
        setMessage('Network error.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-green-400 flex flex-col items-center justify-start p-4 pt-20">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-md mb-6">
        <h2 className="text-2xl font-bold mb-4">Create Party</h2>
        {message && (
          <div className="mb-4 text-sm text-red-600">
            {message}
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="partyName" className="block text-sm font-medium mb-2">
            Party Name
          </label>
          <input
            id="partyName"
            type="text"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            placeholder="Enter party name"
            className="border border-gray-300 p-2 w-full rounded"
          />
        </div>

        <button
          type="submit"
          className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600"
        >
          Create Party
        </button>
      </form>

      <div className="w-full max-w-md">
  <h3 className="text-xl font-semibold mb-3">Existing Parties</h3>
  {parties.length === 0 ? (
    <p>No parties found.</p>
  ) : (
    parties
      .slice() // clone array so original is not mutated
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      .map((party) => (
        <Link
          key={party.name}
          to={`/party/${party.name}`}
          className="block bg-white border border-gray-300 rounded px-4 py-2 mb-2 hover:bg-green-100"
        >
          {party.name}
        </Link>
      ))
  )}
</div>

    </div>
  );
};

export default CreateParty;
