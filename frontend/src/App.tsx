import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import Home from './pages/Home';
import FormRenderer from './components/FormRenderer';
import AdminCreateForm from './pages/AdminCreateForm';
import AdminResponses from './pages/AdminResponses';
import LandingPage from './pages/LandingPage'; // Import the new page
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 🌍 PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} /> {/* Safe Home Page */}
        <Route path="/form/:id" element={<FormRenderer />} /> {/* Student Form Link */}

        {/* 🔐 ADMIN LOGIN (Hidden URL) */}
        <Route path="/admin" element={<AdminLogin />} />

        {/* 🛡️ PROTECTED DASHBOARD ROUTES */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/create" 
          element={
            <ProtectedRoute>
              <AdminCreateForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/edit/:id" 
          element={
            <ProtectedRoute>
              <AdminCreateForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/responses/:id" 
          element={
            <ProtectedRoute>
              <AdminResponses />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;