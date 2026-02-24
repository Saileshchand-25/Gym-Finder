import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gymAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './DashboardPage.css';

const DashboardPage = () => {
    const [gyms, setGyms] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, isAdmin } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyGyms();
    }, []);

    const fetchMyGyms = async () => {
        try {
            const response = await gymAPI.getMyGyms();
            setGyms(response.data.data);
        } catch (error) {
            console.error('Error fetching gyms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this gym?')) {
            try {
                await gymAPI.deleteGym(id);
                setGyms(gyms.filter(gym => gym._id !== id));
            } catch (error) {
                console.error('Error deleting gym:', error);
                alert('Failed to delete gym');
            }
        }
    };

    return (
        <div className="dashboard-page">
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1>{isAdmin ? 'Admin Dashboard - All Gyms' : 'My Gyms Dashboard'}</h1>
                        <p className="dashboard-subtitle">Welcome back, {user?.name}!{isAdmin && ' (Administrator)'}</p>
                    </div>
                    <Link to="/add-gym" className="btn btn-primary">
                        + Add New Gym
                    </Link>
                </div>

                {loading ? (
                    <div className="loading">
                        <div className="spinner"></div>
                    </div>
                ) : gyms.length > 0 ? (
                    <div className="gyms-list">
                        {gyms.map(gym => (
                            <div key={gym._id} className="gym-item card">
                                <div className="gym-item-header">
                                    <div>
                                        <h3>{gym.name}</h3>
                                        <p className="gym-location">
                                            📍 {gym.location.city}, {gym.location.state}
                                        </p>
                                        {isAdmin && gym.owner && (
                                            <p className="gym-owner-info" style={{ fontSize: '0.8rem', color: '#666', marginTop: '4px' }}>
                                                Owner: {gym.owner.name} ({gym.owner.email})
                                            </p>
                                        )}
                                    </div>
                                    <div className="gym-status">
                                        <span className="badge badge-success">Active</span>
                                    </div>
                                </div>

                                <div className="gym-item-details">
                                    <div className="detail-item">
                                        <span className="detail-label">Rating:</span>
                                        <span className="detail-value">
                                            ⭐ {gym.rating.average || 'New'} ({gym.rating.count} reviews)
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Pricing:</span>
                                        <span className="detail-value">
                                            {gym.pricing && gym.pricing[0]
                                                ? `₹${gym.pricing[0].price}/month`
                                                : 'Not set'}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Amenities:</span>
                                        <span className="detail-value">{gym.amenities.length} amenities</span>
                                    </div>
                                </div>

                                <div className="gym-item-actions">
                                    <Link to={`/gym/${gym._id}`} className="btn btn-outline">
                                        View
                                    </Link>
                                    <Link to={`/edit-gym/${gym._id}`} className="btn btn-secondary">
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(gym._id)}
                                        className="btn btn-danger"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">🏋️</div>
                        <h3>No gyms yet</h3>
                        <p>Start by adding your first gym to the platform</p>
                        <Link to="/add-gym" className="btn btn-primary">
                            + Add Your First Gym
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
