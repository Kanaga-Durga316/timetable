import React from 'react';

const RoleSelectModal = ({ onSelect, onClose, csvLoaded }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2> View Timetable</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <p className="modal-description">
            Select your role to view the appropriate timetable
          </p>
          
          {!csvLoaded && (
            <div className="csv-warning-banner">
               No CSV data loaded. Please upload a CSV file on the Create Timetable page first.
            </div>
          )}
          
          <div className="role-options">
            <div 
              className="role-card student-role" 
              onClick={() => onSelect('student')}
            >
              <div className="role-icon">👨‍🎓</div>
              <div className="role-label">Student</div>
              <div className="role-description">
                View complete timetable for your year
              </div>
            </div>
            
            <div 
              className="role-card faculty-role" 
              onClick={() => onSelect('faculty')}
            >
              <div className="role-icon"></div>
              <div className="role-label">Faculty</div>
              <div className="role-description">
                View your assigned periods
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectModal;
