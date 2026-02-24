import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAuthenticated, isGymOwner, isAdmin } = useAuth();

    return (
        <nav className="navbar">
            <div className="container nav-container">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon"></span>
                    <span className="logo-text">Gym<span>Finder</span></span>
                </Link>

                <div className="nav-links">
                    <Link to="/search" className="nav-link">Find Gyms</Link>

                    {isAuthenticated ? (
                        <>
                            {(isGymOwner || isAdmin) && (
                                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                            )}
                            <Link to="/profile" className="nav-link">Profile</Link>
                            <button onClick={logout} className="btn btn-outline btn-sm">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
