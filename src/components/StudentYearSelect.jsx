import React from 'react';

const StudentYearSelect = ({ years, onSelect, onBack, csvLoaded }) => {
  return (
    <div className="selection-screen">
      <div className="selection-header">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2>Select Year</h2>
      </div>
      
      {!csvLoaded && (
        <div className="csv-warning-banner">
           No CSV data loaded. Please upload a CSV file first.
        </div>
      )}
      
      <div className="year-options">
        {years.map(year => (
          <div 
            key={year} 
            className="year-card"
            onClick={() => csvLoaded && onSelect(year)}
            style={!csvLoaded ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          >
            <div className="year-label">{year}</div>
            <div className="year-description">
              {year === 'Second Year' && 'View Second Year timetable'}
              {year === 'Third Year' && 'View Third Year timetable'}
              {year === 'Final Year' && 'View Final Year timetable'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentYearSelect;
