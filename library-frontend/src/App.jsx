import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import StudentHistory from './pages/StudentHistory';
import LibrarianDashboard from './pages/LibrarianDashboard';
import ManageBooks from './pages/ManageBooks';
import ManageStudents from './pages/ManageStudents';
import AdminDashboard from './pages/AdminDashboard';
import ManageLibrarians from './pages/ManageLibrarians';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import AdminStudents from './pages/AdminStudents';
function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (u) => { setUser(u); localStorage.setItem('user', JSON.stringify(u)); };
  const handleLogout = () => { setUser(null); localStorage.removeItem('user'); };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />

        {/* Student */}
        <Route path="/student" element={user?.role === 'STUDENT' ? <StudentDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/student/history" element={user?.role === 'STUDENT' ? <StudentHistory user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/student/profile" element={user?.role === 'STUDENT' ? <Profile user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />

        {/* Librarian */}
        <Route path="/librarian" element={user?.role === 'LIBRARIAN' ? <LibrarianDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/librarian/books" element={user?.role === 'LIBRARIAN' ? <ManageBooks user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/librarian/students" element={user?.role === 'LIBRARIAN' ? <ManageStudents user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />

        {/* Admin */}
       <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
<Route path="/admin/librarians" element={user?.role === 'ADMIN' ? <ManageLibrarians user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
<Route path="/admin/reports" element={user?.role === 'ADMIN' ? <Reports user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
<Route path="/admin/settings" element={user?.role === 'ADMIN' ? <Settings user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
<Route path="/admin/profile" element={user?.role === 'ADMIN' ? <Profile user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />

<Route
  path="/admin/students"
  element={
    user?.role === 'ADMIN'
      ? <AdminStudents user={user} onLogout={handleLogout} />
      : <Navigate to="/login" />
  }
/>
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;