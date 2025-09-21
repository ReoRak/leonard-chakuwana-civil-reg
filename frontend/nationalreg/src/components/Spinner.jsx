import React from 'react';

const Spinner = ({ size = 48, text = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-4" style={{ minHeight: 120 }}>
    <div className="spinner-border text-primary" style={{ width: size, height: size }} role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
    {text && <div className="mt-2 text-secondary" style={{fontSize:'1.1rem'}}>{text}</div>}
  </div>
);

export default Spinner;
