import React, { useState } from 'react';

const FacultySelect = ({ staff, onSelect, onBack, csvLoaded }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter staff based on search
  const filteredStaff = staff.filter(s => 
    s.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="selection-screen">
      <div className="selection-header">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2>Select Staff Member</h2>
      </div>
      
      {!csvLoaded && (
        <div className="csv-warning-banner">
           No CSV data loaded. Please upload a CSV file first.
        </div>
      )}
      
      <div className="faculty-select-container">
        <label>Search Staff Name</label>
        <input
          type="text"
          className="form-input"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          disabled={!csvLoaded}
        />
        
        {searchTerm && (
          <div className="search-results-count">
            Found {filteredStaff.length} staff member(s)
          </div>
        )}
        
        <div className="staff-list">
          {filteredStaff.length > 0 ? (
            filteredStaff.map((name, index) => (
              <div 
                key={index} 
                className="staff-item"
                onClick={() => csvLoaded && onSelect(name)}
                style={!csvLoaded ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              >
                <div className="staff-avatar">
                  {name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="staff-info">
                  <div className="staff-name">{name}</div>
                  <div className="staff-role">Faculty Member</div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-staff-found">
              No staff members found matching "{searchTerm}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultySelect;
