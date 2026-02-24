import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PrivateRoute = ({ children, gymOwnerOnly = false }) => {
    const { user, loading, isGymOwner, isAdmin } = useAuth();

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (gymOwnerOnly && !isGymOwner && !isAdmin) {
        return <Navigate to="/" />;
    }

    return children;
};

export default PrivateRoute;
