import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { gymAPI } from '../services/api';
import './HomePage.css';

const HomePage = () => {
    const [stats, setStats] = useState({
        totalGyms: 0,
        totalCities: 0,
        happyUsers: 0,
    });
    const [nearbyGyms, setNearbyGyms] = useState([]);
    const [searchCity, setSearchCity] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
        fetchNearbyGyms();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await gymAPI.getStats();
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchNearbyGyms = async () => {
        // For now, let's just fetch all gyms as "featured" or similar if location is not available
        try {
            const response = await gymAPI.getAllGyms({ limit: 6 });
            if (response.data.success) {
                setNearbyGyms(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching gyms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchCity.trim()) {
            navigate(`/search?city=${encodeURIComponent(searchCity.trim())}`);
        } else {
            navigate('/search');
        }
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1 className="hero-title">Find Your Perfect Gym</h1>
                    <p className="hero-subtitle">
                        Discover and compare gyms in your area. Find the best price, location, and amenities.
                    </p>

                    <form className="search-form" onSubmit={handleSearch}>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Enter your city"
                            value={searchCity}
                            onChange={(e) => setSearchCity(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary search-btn">
                            Search Gyms
                        </button>
                    </form>

                    <div className="hero-stats">
                        <div className="stat">
                            <span className="stat-number">{stats.totalGyms}+</span>
                            <span className="stat-label">Gyms Listed</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">{stats.totalCities}+</span>
                            <span className="stat-label">Cities</span>
                        </div>
                        <div className="stat">
                            <span className="stat-number">{stats.happyUsers}+</span>
                            <span className="stat-label">Happy Users</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="section features-section">
                <div className="container">

                    <div className="features-grid grid-3">
                        <div className="feature-card card">
                            <div className="feature-icon">🏋️</div>
                            <h3 className="feature-title">Top Equipment</h3>
                            <p className="feature-description">Access state-of-the-art weights and machines at all our listed gyms.</p>
                        </div>
                        <div className="feature-card card">
                            <div className="feature-icon">👥</div>
                            <h3 className="feature-title">Expert Trainers</h3>
                            <p className="feature-description">Get guidance from certified professionals to reach your fitness goals.</p>
                        </div>
                        <div className="feature-card card">
                            <div className="feature-icon">💰</div>
                            <h3 className="feature-title">Best Prices</h3>
                            <p className="feature-description">Compare membership plans and find the best value for your budget.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Nearby/Featured Gyms Section */}
            <section className="section nearby-gyms-section">
                <div className="container">
                    <h2 className="section-title">Explore Featured Gyms</h2>
                    {loading ? (
                        <div className="loading-state">Loading gyms...</div>
                    ) : nearbyGyms.length > 0 ? (
                        <div className="nearby-gyms-grid">
                            {nearbyGyms.map(gym => (
                                <Link to={`/gym/${gym._id}`} key={gym._id} className="gym-card-mini card">
                                    <div className="gym-card-header">
                                        <h3 className="gym-name">{gym.name}</h3>
                                        <span className="distance-badge">⭐ {gym.rating.average || 'New'}</span>
                                    </div>
                                    <p className="gym-location">📍 {gym.location.city}</p>
                                    <p className="gym-price">
                                        {gym.pricing && gym.pricing[0] ? `From ₹${gym.pricing[0].price}` : 'Price on request'}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="no-gyms-message">
                            <p>No gyms found yet. Be the first to list your gym!</p>
                            <Link to="/add-gym" className="btn btn-outline" style={{ marginTop: '1rem' }}>
                                Add Your Gym
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="section cta-section">
                <div className="container">
                    <div className="cta-card">
                        <h2 className="cta-title">Are you a Gym Owner?</h2>
                        <p className="cta-text">
                            List your gym today and reach thousands of potential members in your city.
                        </p>
                        <Link to="/register" className="btn btn-primary">Get Started Now</Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
