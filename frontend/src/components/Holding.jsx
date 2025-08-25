import React from 'react';
import { useParams } from 'react-router-dom';

const Holding = () => {
  const { id } = useParams();

  // TODO: Fetch real holding data from backend for this party id

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-3">Holding for Party {id}</h2>
      <p>This is a placeholder for the holding data of party ID {id}.</p>
    </div>
  );
};

export default Holding;
