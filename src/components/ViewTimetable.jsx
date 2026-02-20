import React, { useState, useMemo, useEffect } from 'react';
import RoleSelectModal from './RoleSelectModal';
import StudentYearSelect from './StudentYearSelect';
import FacultySelect from './FacultySelect';
import TimetableGrid from './TimetableGrid';
import './ViewTimetable.css';

const ViewTimetable = () => {
  const [step, setStep] = useState('role'); // 'role', 'student', 'faculty', 'timetable'
  const [role, setRole] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [csvData, setCsvData] = useState([]);
  const [csvLoaded, setCsvLoaded] = useState(false);

  // Load CSV data from localStorage
  useEffect(() => {
    const savedCsvData = localStorage.getItem('csvTimetableData');
    if (savedCsvData) {
      try {
        const parsed = JSON.parse(savedCsvData);
        setCsvData(parsed);
        setCsvLoaded(parsed.length > 0);
      } catch (e) {
        console.error('Error loading CSV data:', e);
      }
    }
  }, []);

  // Get available years from CSV data - Only Second Year, Third Year, Final Year
  const availableYears = useMemo(() => {
    if (csvLoaded && csvData.length > 0) {
      // Filter to only include Second Year, Third Year, Final Year
      const allYears = [...new Set(csvData.map(p => p.year))];
      return allYears.filter(y => 
        y === 'Second Year' || y === 'Third Year' || y === 'Final Year'
      );
    }
    return ['Second Year', 'Third Year', 'Final Year'];
  }, [csvData, csvLoaded]);

  // Get unique staff names from CSV data
  const availableStaff = useMemo(() => {
    if (csvLoaded && csvData.length > 0) {
      return [...new Set(csvData.map(p => p.staffName))].filter(Boolean).sort();
    }
    return [];
  }, [csvData, csvLoaded]);

  // Period timing based on year
  const getPeriodTimes = (year) => {
    if (year === 'First Year' || year === 'Second Year') {
      return [
        { period: 1, start: '09:30', end: '10:20' },
        { period: 2, start: '10:20', end: '11:10' },
        { period: 3, start: '11:30', end: '12:20' },
        { period: 4, start: '12:20', end: '01:10' },
        { period: 5, start: '02:00', end: '02:50' },
        { period: 6, start: '02:50', end: '03:40' },
        { period: 7, start: '04:00', end: '04:50' },
      ];
    }
    return [
      { period: 1, start: '09:30', end: '10:20' },
      { period: 2, start: '10:20', end: '11:10' },
      { period: 3, start: '11:30', end: '12:25' },
      { period: 4, start: '01:10', end: '02:00' },
      { period: 5, start: '02:00', end: '02:50' },
      { period: 6, start: '03:10', end: '04:00' },
      { period: 7, start: '04:00', end: '04:50' },
    ];
  };

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Get timetable data based on selection
  const timetableData = useMemo(() => {
    if (!csvLoaded || csvData.length === 0) {
      return null;
    }
    
    if (role === 'student' && selectedYear) {
      // Filter CSV data by year
      const yearData = csvData.filter(p => p.year === selectedYear);
      
      // Convert to timetable format
      const periods = yearData.map((p, index) => ({
        id: index,
        day: p.day,
        periodNumber: p.period,
        subjectCode: p.subjectCode,
        subjectName: p.subjectName,
        subjectType: p.subjectName === 'Break' ? 'Break' : 
                     p.subjectName === 'Lunch' ? 'Lunch' : 
                     p.subjectCode?.includes('LAB') ? 'Lab' : 'Theory',
        staffName: p.staffName,
        roomNumber: p.room,
        startTime: '',
        endTime: ''
      }));
      
      return {
        year: selectedYear,
        department: 'Computer Science',
        periods: periods
      };
    }
    return null;
  }, [role, selectedYear, csvData, csvLoaded]);

  // Get filtered periods for faculty (derived from CSV data)
  const facultyPeriods = useMemo(() => {
    if (role === 'faculty' && selectedStaff) {
      // Filter CSV data by staff name
      return csvData.filter(p => p.staffName === selectedStaff);
    }
    return [];
  }, [role, selectedStaff, csvData]);

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'student') {
      setStep('student');
    } else {
      setStep('faculty');
    }
  };

  const handleYearSelect = (year) => {
    setSelectedYear(year);
    setStep('timetable');
  };

  const handleStaffSelect = (staff) => {
    setSelectedStaff(staff);
    setStep('timetable');
  };

  const handleBack = () => {
    if (step === 'student' || step === 'faculty') {
      setStep('role');
      setRole(null);
    } else if (step === 'timetable') {
      setStep(role === 'student' ? 'student' : 'faculty');
      if (role === 'student') {
        setSelectedYear(null);
      } else {
        setSelectedStaff(null);
      }
    }
  };

  const handleClose = () => {
    setStep('role');
    setRole(null);
    setSelectedYear(null);
    setSelectedStaff(null);
  };

  // Render role selection modal
  if (step === 'role') {
    return (
      <RoleSelectModal 
        onSelect={handleRoleSelect}
        onClose={handleClose}
        csvLoaded={csvLoaded}
      />
    );
  }

  // Render student year selection
  if (step === 'student') {
    return (
      <StudentYearSelect
        years={availableYears}
        onSelect={handleYearSelect}
        onBack={handleBack}
        csvLoaded={csvLoaded}
      />
    );
  }

  // Render faculty staff selection
  if (step === 'faculty') {
    return (
      <FacultySelect
        staff={availableStaff}
        onSelect={handleStaffSelect}
        onBack={handleBack}
        csvLoaded={csvLoaded}
      />
    );
  }

  // Render timetable grid
  if (step === 'timetable') {
    if (role === 'student' && timetableData) {
      return (
        <div className="view-timetable-container">
          <TimetableGrid
            timetableData={timetableData}
            periodTimes={getPeriodTimes(selectedYear)}
            days={DAYS}
            title={`${selectedYear} Timetable`}
            subtitle="Computer Science Department"
            onBack={handleBack}
            isStudent={true}
          />
        </div>
      );
    }

    if (role === 'faculty' && facultyPeriods.length > 0) {
      return (
        <div className="view-timetable-container">
          <FacultyTimetableView
            periods={facultyPeriods}
            staffName={selectedStaff}
            periodTimes={getPeriodTimes('Third Year')}
            days={DAYS}
            onBack={handleBack}
          />
        </div>
      );
    }

    // No data found
    return (
      <div className="view-timetable-container">
        <div className="no-data-container">
          <div className="no-data-icon">📋</div>
          <h2>No Timetable Data Found</h2>
          <p>Please upload a CSV file with timetable data first.</p>
          <button className="btn btn-primary" onClick={handleBack}>
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  return null;
};

// Faculty Timetable View Component (horizontal layout with Year shown in cells)
const FacultyTimetableView = ({ periods, staffName, periodTimes, days, onBack }) => {
  // Group periods by day
  const periodsByDay = useMemo(() => {
    const grouped = {};
    days.forEach(day => {
      grouped[day] = periods.filter(p => p.day === day);
    });
    return grouped;
  }, [periods, days]);

  // Calculate total classes
  const totalClasses = periods.length;

  return (
    <div className="view-timetable-container">
      <div className="timetable-display">
        <div className="timetable-header">
          <button className="back-btn" onClick={onBack}>
            ← Back
          </button>
          <div className="timetable-title">
            <h2>📅 {staffName}'s Timetable</h2>
            <p className="timetable-info">
              {totalClasses} classes scheduled across all days
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="faculty-summary">
          <div className="summary-card">
            <span className="summary-label">Total Classes</span>
            <span className="summary-value">{totalClasses}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Unique Subjects</span>
            <span className="summary-value">
              {[...new Set(periods.map(p => p.subjectName))].length}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Days Active</span>
            <span className="summary-value">
              {[...new Set(periods.map(p => p.day))].length}
            </span>
          </div>
        </div>

        {/* Faculty Timetable Grid - Shows Year in each cell */}
        <div className="faculty-timetable-container">
          <div className="faculty-header-info">
            <h3>{staffName}</h3>
            <p className="staff-dept">Computer Science Department</p>
          </div>
          
          <div className="faculty-timetable-grid">
            {/* Header Row */}
            <div className="faculty-grid-cell faculty-grid-corner">
              <span>Day / Period</span>
            </div>
            {periodTimes.map(time => (
              <div key={time.period} className="faculty-grid-cell faculty-period-header">
                <div>P{time.period}</div>
                <div className="period-time-label">{time.start} - {time.end}</div>
              </div>
            ))}
            
            {/* Day Rows */}
            {days.map(day => {
              const dayPeriods = periodsByDay[day] || [];
              return (
                <React.Fragment key={day}>
                  <div className="faculty-grid-cell faculty-grid-day">
                    {day}
                  </div>
                  {periodTimes.map(time => {
                    const periodData = dayPeriods.find(p => p.period === time.period);
                    return (
                      <div 
                        key={`${day}-${time.period}`}
                        className={`faculty-grid-cell ${periodData ? 'has-class' : 'empty'}`}
                      >
                        {periodData ? (
                          <div className="faculty-cell-content">
                            <div className="faculty-cell-year">{periodData.year}</div>
                            <div className="faculty-cell-class">{periodData.subjectCode}</div>
                            <div className="faculty-cell-subject">{periodData.subjectName}</div>
                            <div className="faculty-cell-room">{periodData.room}</div>
                          </div>
                        ) : (
                          <span className="empty-cell">-</span>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewTimetable;
