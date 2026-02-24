import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SearchPage from './pages/SearchPage';
import DashboardPage from './pages/DashboardPage';
import AddGymPage from './pages/AddGymPage';
import EditGymPage from './pages/EditGymPage';
import ProfilePage from './pages/ProfilePage';
import GymDetailPage from './pages/GymDetailPage';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/gym/:id" element={<GymDetailPage />} />

            {/* User Profile */}
            <Route path="/profile" element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            } />

            {/* Gym Owner Routes */}
            <Route path="/dashboard" element={
              <PrivateRoute gymOwnerOnly={true}>
                <DashboardPage />
              </PrivateRoute>
            } />
            <Route path="/add-gym" element={
              <PrivateRoute gymOwnerOnly={true}>
                <AddGymPage />
              </PrivateRoute>
            } />
            <Route path="/edit-gym/:id" element={
              <PrivateRoute gymOwnerOnly={true}>
                <EditGymPage />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
