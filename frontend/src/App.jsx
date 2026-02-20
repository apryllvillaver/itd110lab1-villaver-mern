import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5001/api/students';

function App() {
  const [students, setStudents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // 🌟 NEW STATES FOR CONTROLS
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('default');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: 'BSIT',
    prelimGrade: '',
    midtermGrade: '',
    finalGrade: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEditing ? `${API_URL}/${editId}` : API_URL;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          prelimGrade: Number(formData.prelimGrade),
          midtermGrade: Number(formData.midtermGrade),
          finalGrade: Number(formData.finalGrade)
        })
      });

      if (response.ok) {
        resetForm();
        fetchStudents(); 
      } else {
        const errorData = await response.json();
        alert(`Save Failed: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Network Error:', error);
    }
  };

  const handleEdit = (student) => {
    setIsEditing(true);
    setEditId(student._id);
    setFormData({
      name: student.name,
      email: student.email,
      course: student.course,
      prelimGrade: student.prelimGrade !== undefined ? student.prelimGrade : '',
      midtermGrade: student.midtermGrade !== undefined ? student.midtermGrade : '',
      finalGrade: student.finalGrade !== undefined ? student.finalGrade : ''
    });
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this student record?')) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchStudents();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ name: '', email: '', course: 'BSIT', prelimGrade: '', midtermGrade: '', finalGrade: '' });
  };

  const getBadge = (status) => {
    if (!status) return <span className="status-badge"><span className="dot dot-gray"></span> Pending</span>;
    if (status.includes('Passed')) return <span className="status-badge"><span className="dot dot-green"></span> Passed</span>;
    if (status.includes('Failed')) return <span className="status-badge"><span className="dot dot-red"></span> Failed</span>;
    if (status.includes('Dropped')) return <span className="status-badge"><span className="dot dot-gray"></span> Dropped</span>;
    return <span className="status-badge"><span className="dot dot-gray"></span> Pending</span>;
  };

  // 🌟 FILTERING AND SORTING LOGIC
  let processedStudents = [...students];

  // 1. Filter
  if (filter !== 'All') {
    processedStudents = processedStudents.filter(student => student.status && student.status.includes(filter));
  }

  // 2. Sort
  if (sort === 'nameAsc') {
    processedStudents.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'gradeDesc') {
    processedStudents.sort((a, b) => (b.averageGrade || 0) - (a.averageGrade || 0));
  } else if (sort === 'gradeAsc') {
    processedStudents.sort((a, b) => (a.averageGrade || 0) - (b.averageGrade || 0));
  }

  return (
    <div className="app-container">
      <div className="glass-panel top-panel">
        <header className="app-header">
          <h2><span className="text-dark">EduDash</span> <span className="text-purple">Analytics</span></h2>
        </header>
        
        <form className="glass-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" placeholder="e.g. Juan Dela Cruz" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="juan@student.edu" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Course</label>
            <select value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})}>
              <option value="BSIT">BSIT</option>
              <option value="BSCS">BSCS</option>
              <option value="BSIS">BSIS</option>
              <option value="BSCpE">BSCpE</option>
            </select>
          </div>
          <div className="form-group">
            <label>Prelim Grade (0-100)</label>
            <input type="number" min="0" max="100" placeholder="e.g. 85" value={formData.prelimGrade} onChange={(e) => setFormData({...formData, prelimGrade: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Midterm Grade (0-100)</label>
            <input type="number" min="0" max="100" placeholder="e.g. 88" value={formData.midtermGrade} onChange={(e) => setFormData({...formData, midtermGrade: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Final Grade (0-100)</label>
            <input type="number" min="0" max="100" placeholder="e.g. 92" value={formData.finalGrade} onChange={(e) => setFormData({...formData, finalGrade: e.target.value})} required />
          </div>
          
          <div className="btn-group">
            {isEditing && <button type="button" onClick={resetForm} className="btn-pill btn-cancel">Cancel Data</button>}
            <button type="submit" className="btn-pill btn-submit">{isEditing ? 'Update Data' : '+ Add Student'}</button>
          </div>
        </form>
      </div>

      <div className="glass-panel bottom-panel">
        <div className="directory-header">
          <h3 className="section-title">Enrolled Students Directory</h3>
          
          {/* 🌟 NEW CONTROL BAR */}
          <div className="controls-bar">
            <select className="control-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Passed">Passed 🟢</option>
              <option value="Failed">Failed 🔴</option>
              <option value="Dropped">Dropped ⚪</option>
            </select>

            <select className="control-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="default">Sort by: Default (Newest)</option>
              <option value="nameAsc">Name: A to Z</option>
              <option value="gradeDesc">Grade: High to Low</option>
              <option value="gradeAsc">Grade: Low to High</option>
            </select>

            <div className="view-toggle">
              <button 
                className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} 
                onClick={() => setViewMode('grid')}
              >
                ⊞ Grid
              </button>
              <button 
                className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`} 
                onClick={() => setViewMode('list')}
              >
                ≡ List
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Class: 'grid-view' or 'list-view' */}
        <div className={`${viewMode}-view`}>
          {processedStudents.map(student => (
            <div key={student._id} className="student-card">
              <div className="card-header">
                <span className="course-pill">{student.course}</span>
                {getBadge(student.status)}
              </div>
              
              <div className="card-body">
                <h3>{student.name}</h3>
                
                <div className="stats-grid">
                  <div className="stat-item">
                    <span>Email:</span>
                    <span className="stat-value text-gray">{student.email}</span>
                  </div>
                  <div className="stat-item">
                    <span>Prelim:</span>
                    <strong className="stat-value">{student.prelimGrade !== undefined ? student.prelimGrade : 'N/A'}</strong>
                  </div>
                  <div className="stat-item">
                    <span>Midterm:</span>
                    <strong className="stat-value">{student.midtermGrade !== undefined ? student.midtermGrade : 'N/A'}</strong>
                  </div>
                  <div className="stat-item">
                    <span>Final:</span>
                    <strong className="stat-value">{student.finalGrade !== undefined ? student.finalGrade : 'N/A'}</strong>
                  </div>
                  <div className="stat-item highlight-stat">
                    <span>Average:</span>
                    <strong className="stat-value">{student.averageGrade !== undefined ? `${student.averageGrade}%` : 'N/A'}</strong>
                  </div>
                </div>

                <div className="action-buttons">
                  <button onClick={() => handleEdit(student)} className="btn-pill btn-edit">Edit</button>
                  <button onClick={() => handleDelete(student._id)} className="btn-pill btn-delete">Remove</button>
                </div>
              </div>
            </div>
          ))}
          {processedStudents.length === 0 && <p className="empty-state">No matching students found.</p>}
        </div>
      </div>
    </div>
  );
}

export default App;