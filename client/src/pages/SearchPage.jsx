import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { gymAPI } from '../services/api';
import './SearchPage.css';

const SearchPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [gyms, setGyms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        city: searchParams.get('city') || '',
        sort: ''
    });



    useEffect(() => {
        fetchGyms();
    }, [searchParams]);

    const fetchGyms = async () => {
        setLoading(true);
        try {
            const params = {
                city: filters.city,
                sort: filters.sort
            };

            const response = await gymAPI.getAllGyms(params);
            setGyms(response.data.data);
        } catch (error) {
            console.error('Error fetching gyms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters({ ...filters, [name]: value });
    };



    const handleSearch = () => {
        const params = new URLSearchParams();
        if (filters.city) params.set('city', filters.city);
        if (filters.sort) params.set('sort', filters.sort);
        setSearchParams(params);
        fetchGyms();
    };

    return (
        <div className="search-page">
            <div className="container">
                <div className="search-layout">
                    {/* Filters Sidebar */}
                    <aside className="filters-sidebar">
                        <h3 className="filter-title">Filters</h3>

                        <div className="filter-group">
                            <label className="form-label">City</label>
                            <input
                                type="text"
                                name="city"
                                className="form-input"
                                placeholder="Enter city"
                                value={filters.city}
                                onChange={handleFilterChange}
                            />
                        </div>



                        <div className="filter-group">
                            <label className="form-label">Sort By</label>
                            <select
                                name="sort"
                                className="form-select"
                                value={filters.sort}
                                onChange={handleFilterChange}
                            >
                                <option value="">Recent</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Highest Rated</option>
                            </select>
                        </div>

                        <button onClick={handleSearch} className="btn btn-primary btn-block">
                            Apply Filters
                        </button>
                    </aside>

                    {/* Gym Results */}
                    <main className="search-results">
                        <div className="results-header">
                            <h2>Found {gyms.length} gyms</h2>
                        </div>

                        {loading ? (
                            <div className="loading">
                                <div className="spinner"></div>
                            </div>
                        ) : gyms.length > 0 ? (
                            <div className="gyms-grid">
                                {gyms.map(gym => (
                                    <Link to={`/gym/${gym._id}`} key={gym._id} className="gym-card card">
                                        <div className="gym-image">
                                            {gym.images && gym.images[0] ? (
                                                <img src={`http://localhost:5000${gym.images[0]}`} alt={gym.name} />
                                            ) : (
                                                <div className="gym-placeholder">🏋️</div>
                                            )}
                                        </div>
                                        <div className="gym-info">
                                            <h3 className="gym-name">{gym.name}</h3>
                                            <p className="gym-location">
                                                📍 {gym.location.city}, {gym.location.state}
                                            </p>
                                            <p className="gym-description">{gym.description.slice(0, 100)}...</p>

                                            <div className="gym-amenities">
                                                {gym.amenities.slice(0, 3).map(amenity => (
                                                    <span key={amenity} className="badge">{amenity}</span>
                                                ))}
                                                {gym.amenities.length > 3 && (
                                                    <span className="badge">+{gym.amenities.length - 3} more</span>
                                                )}
                                            </div>

                                            <div className="gym-footer">
                                                {gym.pricing && gym.pricing[0] && (
                                                    <span className="gym-price">
                                                        ₹{gym.pricing[0].price}/month
                                                    </span>
                                                )}
                                                <span className="gym-rating">
                                                    ⭐ {gym.rating.average || 'New'}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="no-results">
                                <p>No gyms found. Try adjusting your filters.</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default SearchPage;
