import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gray-900 text-white p-4 fixed top-0 left-0 right-0 z-50">
      <div className="flex flex-col justify-between items-center">
        <div className="text-lg font-bold">Books</div>

        {/* Hamburger button - visible on small screens */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden focus:outline-none"
          aria-label="Toggle menu"
        >
          {/* Hamburger icon */}
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            {isOpen ? (
              // X icon when menu is open
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              // Hamburger icon when menu is closed
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>

        {/* Menu Links */}
        <div
          className={`flex-col md:flex md:flex-row md:space-x-4 md:items-center ${
            isOpen ? 'flex' : 'hidden'
          }`}
        >
          <Link to="/" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/create-challan" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Create Challan</Link>
          <Link to="/create-party" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Create Party</Link>
          <Link to="/daily-report" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Daily Report</Link>
          <Link to="/holding" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Holding</Link>
          <Link to="/ledger" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>Ledger</Link>
          <Link to="/history" className="block px-2 py-1 hover:underline" onClick={() => setIsOpen(false)}>History</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
