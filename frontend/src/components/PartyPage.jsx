import React, { useState } from 'react';
import { useParams, Link, Outlet } from 'react-router-dom';

const PartyPage = () => {
  const { id } = useParams();
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Party Details (ID: {id})</h1>

      <button
        onClick={() => setShowMenu(!showMenu)}
        className="bg-blue-600 text-white px-4 py-2 rounded mb-4"
      >
        {showMenu ? 'Close Menu' : 'Open Menu'}
      </button>

      {showMenu && (
        <div className="border p-4 bg-white rounded shadow-md w-48 mb-6">
          <nav className="flex flex-col gap-3">
            <Link
              to={`/party/${id}/holding`}
              className="text-blue-700 hover:underline"
              onClick={() => setShowMenu(false)}
            >
              Holding
            </Link>
            <Link
              to={`/party/${id}/ledger`}
              className="text-blue-700 hover:underline"
              onClick={() => setShowMenu(false)}
            >
              Ledger
            </Link>
          </nav>
        </div>
      )}

      {/* Nested routes will render here */}
      <Outlet />
    </div>
  );
};

export default PartyPage;
