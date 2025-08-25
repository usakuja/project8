import React from 'react';
import { useParams } from 'react-router-dom';

const Ledger = () => {
  const { id } = useParams();

  // TODO: Fetch real ledger data from backend for this party id

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-3">Ledger for Party {id}</h2>
      <p>This is a placeholder for the ledger data of party ID {id}.</p>
    </div>
  );
};

export default Ledger;
