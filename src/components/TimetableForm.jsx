import React, { useState, useEffect } from 'react';

const TimetableForm = ({ onGenerate, initialData, isReadOnly }) => {
  const [csvError, setCsvError] = useState('');
  const [csvData, setCsvData] = useState([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [isUploaded, setIsUploaded] = useState(false);

  // Load CSV data from localStorage on mount
  useEffect(() => {
    const savedCsvData = localStorage.getItem('csvTimetableData');
    if (savedCsvData) {
      try {
        const parsed = JSON.parse(savedCsvData);
        setCsvData(parsed);
        setIsUploaded(parsed.length > 0);
        if (parsed.length > 0) {
          setCsvFileName('Previously uploaded CSV');
        }
      } catch (e) {
        console.error('Error loading CSV data:', e);
      }
    }
  }, []);

  // CSV columns: Department, Year, Day, Period, SubjectCode, SubjectName, StaffName, Room
  const REQUIRED_CSV_COLUMNS = ['Department', 'Year', 'Day', 'Period', 'SubjectCode', 'SubjectName', 'StaffName', 'Room'];

  // Parse CSV
  const parseCSV = (text) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV file is empty or has only header row');
    }

    // Parse header
    const header = lines[0].split(',').map(col => col.trim());
    const headerMap = {};
    REQUIRED_CSV_COLUMNS.forEach((col, index) => {
      const foundIndex = header.findIndex(h => h.toLowerCase() === col.toLowerCase());
      if (foundIndex >= 0) {
        headerMap[col] = foundIndex;
      }
    });

    // Check for missing required columns
    const missingColumns = REQUIRED_CSV_COLUMNS.filter(col => headerMap[col] === undefined);
    if (missingColumns.length > 0) {
      throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
    }

    // Parse data rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      if (values.length < REQUIRED_CSV_COLUMNS.length) {
        continue;
      }

      const row = {};
      REQUIRED_CSV_COLUMNS.forEach(col => {
        const colIndex = headerMap[col];
        row[col] = values[colIndex] || '';
      });

      // Normalize year
      let year = row['Year'];
      if (year === '1st' || year === '1') year = 'First Year';
      else if (year === '2nd' || year === '2') year = 'Second Year';
      else if (year === '3rd' || year === '3') year = 'Third Year';
      else if (year === '4th' || year === '4' || year === 'Final') year = 'Final Year';

      data.push({
        id: Date.now() + i,
        department: row['Department'],
        year: year,
        day: row['Day'],
        period: parseInt(row['Period']) || 1,
        subjectCode: row['SubjectCode'],
        subjectName: row['SubjectName'],
        staffName: row['StaffName'],
        room: row['Room']
      });
    }

    return data;
  };

  // Handle CSV upload
  const handleCSVUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setCsvError('Only .csv files are allowed');
      setCsvData([]);
      setIsUploaded(false);
      return;
    }

    setCsvFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const parsedData = parseCSV(text);
        
        if (parsedData.length === 0) {
          throw new Error('No valid data rows found in CSV');
        }

        setCsvData(parsedData);
        setCsvError('');
        setIsUploaded(true);
        
        // Save to localStorage
        localStorage.setItem('csvTimetableData', JSON.stringify(parsedData));
      } catch (error) {
        setCsvError(error.message);
        setCsvData([]);
        setIsUploaded(false);
      }
    };
    
    reader.onerror = () => {
      setCsvError('Error reading file');
      setCsvData([]);
      setIsUploaded(false);
    };
    
    reader.readAsText(file);
  };

  // Clear CSV data
  const handleClearCSV = () => {
    setCsvData([]);
    setIsUploaded(false);
    setCsvError('');
    setCsvFileName('');
    localStorage.removeItem('csvTimetableData');
  };

  // Generate timetable data
  const handleGenerate = () => {
    if (csvData.length === 0) {
      setCsvError('Please upload a CSV file first');
      return;
    }

    // Get unique years from data
    const uploadedYears = [...new Set(csvData.map(p => p.year))];

    onGenerate({
      csvData: csvData,
      uploadedYears: uploadedYears
    });
  };

  return (
    <div className="form-container">
      <h2 className="form-title">Create Timetable</h2>
      <p className="form-subtitle">Upload a CSV file to generate timetables automatically</p>

      {/* CSV Upload Section - Only this section */}
      <div className="form-section">
        <h3 className="form-section-title">Upload Timetable CSV</h3>
        <p className="form-section-subtitle">
          CSV Columns: Department, Year, Day, Period, SubjectCode, SubjectName, StaffName, Room
        </p>
        
        <div className="csv-upload-container">
          <div className="csv-upload-area">
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              id="csvFileInput"
              className="csv-file-input"
              disabled={isReadOnly}
            />
            <label htmlFor="csvFileInput" className="csv-upload-label">
              <span className="csv-upload-icon">📁</span>
              <span className="csv-upload-text">
                {csvFileName ? csvFileName : 'Choose a CSV file or drag and drop'}
              </span>
              <span className="csv-upload-hint">Only .csv files are accepted</span>
            </label>
          </div>
          
          {csvError && (
            <div className="csv-error">
              {csvError}
            </div>
          )}
        </div>

        {isUploaded && (
          <div className="upload-success-banner">
             CSV uploaded successfully! Ready to generate timetables.
          </div>
        )}
      </div>

      {/* Generate Button */}
      <div style={{ marginTop: '40px', display: 'flex', gap: '16px' }}>
        <button
          className="btn btn-success"
          onClick={handleGenerate}
          disabled={isReadOnly || !isUploaded}
        >
           Generate Timetable
        </button>
        
        {isUploaded && (
          <button
            className="btn btn-secondary"
            onClick={handleClearCSV}
            disabled={isReadOnly}
          >
             Clear & Re-upload
          </button>
        )}
      </div>
    </div>
  );
};

export default TimetableForm;
