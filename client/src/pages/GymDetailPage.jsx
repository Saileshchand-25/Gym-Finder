import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { gymAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './GymDetailPage.css';

const GymDetailPage = () => {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [gym, setGym] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        comment: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchGym();
        fetchReviews();
    }, [id]);

    const fetchGym = async () => {
        try {
            const response = await gymAPI.getGym(id);
            setGym(response.data.data);
        } catch (error) {
            console.error('Error fetching gym:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const response = await gymAPI.getReviews(id);
            if (response.data.success) {
                setReviews(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setReviewsLoading(false);
        }
    };

    const handleReviewChange = (e) => {
        const { name, value } = e.target;
        setReviewForm({ ...reviewForm, [name]: value });
    };

    const submitReview = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await gymAPI.createReview(id, reviewForm);
            if (response.data.success) {
                // Refresh reviews and gym data (to update rating)
                await fetchReviews();
                await fetchGym();
                setReviewForm({ rating: 5, comment: '' });
                alert('Review submitted successfully!');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert(error.response?.data?.message || 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="gym-detail-page">
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    if (!gym) {
        return (
            <div className="gym-detail-page">
                <div className="container">
                    <p>Gym not found</p>
                </div>
            </div>
        );
    }

    // Use a placeholder div instead of external image for gyms without photos
    const hasImages = gym && gym.images && gym.images.length > 0;
    const images = hasImages
        ? gym.images.map(img => `http://localhost:5000${img}`)
        : [];

    return (
        <div className="gym-detail-page">
            <div className="container">
                {/* Image Gallery */}
                <div className="gym-gallery">
                    <div className="main-image">
                        {hasImages ? (
                            <img src={images[selectedImage]} alt={gym.name} />
                        ) : (
                            <div className="gym-placeholder" style={{
                                height: '500px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                fontSize: '120px',
                                borderRadius: '12px'
                            }}>
                                🏋️
                            </div>
                        )}
                    </div>
                    {hasImages && images.length > 1 && (
                        <div className="image-thumbnails">
                            {images.map((img, index) => (
                                <div
                                    key={index}
                                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                                    onClick={() => setSelectedImage(index)}
                                >
                                    <img src={img} alt={`${gym.name} ${index + 1}`} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Gym Info */}
                <div className="gym-info">
                    <div className="gym-header">
                        <div>
                            <h1>{gym.name}</h1>
                            <a
                                href={gym.location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${gym.location.address}, ${gym.location.city}, ${gym.location.state} ${gym.location.zip}`)}` : '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="gym-location"
                                style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
                            >
                                📍 {gym.location ? `${gym.location.address}, ${gym.location.city}, ${gym.location.state} ${gym.location.zip}` : 'Location hidden'}
                            </a>
                        </div>
                        <div className="gym-rating-header">
                            <span className="rating-value">⭐ {gym.rating?.average ? gym.rating.average.toFixed(1) : 'New'}</span>
                            <span className="rating-count">({gym.rating?.count || 0} reviews)</span>
                        </div>
                    </div>

                    <div className="gym-description">
                        <h3>About</h3>
                        <p>{gym.description}</p>
                    </div>

                    {/* Amenities */}
                    <div className="gym-amenities">
                        <h3>Amenities</h3>
                        <div className="amenities-grid">
                            {gym.amenities && gym.amenities.map((amenity, index) => (
                                <div key={index} className="amenity-badge">
                                    ✓ {amenity}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pricing */}
                    <div className="gym-pricing">
                        <h3>Pricing Plans</h3>
                        <div className="pricing-cards">
                            {gym.pricing && gym.pricing.length > 0 ? gym.pricing.map((plan, index) => (
                                <div key={index} className="pricing-card">
                                    <h4>{plan.planName}</h4>
                                    <div className="price">₹{plan.price}<span>/{plan.duration}</span></div>
                                    {plan.features && plan.features.length > 0 && (
                                        <ul className="plan-features">
                                            {plan.features.map((feature, idx) => (
                                                <li key={idx}>{feature}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )) : <p>Contact gym for pricing details.</p>}
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="gym-contact">
                        <h3>Contact Information</h3>
                        <div className="contact-info">
                            {gym.contact?.phone && (
                                <div className="contact-item">
                                    <span className="contact-icon">📞</span>
                                    <span>{gym.contact.phone}</span>
                                </div>
                            )}
                            {gym.contact?.email && (
                                <div className="contact-item">
                                    <span className="contact-icon">✉️</span>
                                    <span>{gym.contact.email}</span>
                                </div>
                            )}
                            {gym.contact?.website && (
                                <div className="contact-item">
                                    <span className="contact-icon">🌐</span>
                                    <a href={gym.contact.website} target="_blank" rel="noopener noreferrer">
                                        Visit Website
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Reviews Section */}
                    <div className="gym-reviews-section">
                        <h3>User Reviews</h3>

                        {isAuthenticated ? (
                            <form className="review-form card" onSubmit={submitReview}>
                                <h4>Write a Review</h4>
                                <div className="form-group">
                                    <label>Rating</label>
                                    <select
                                        name="rating"
                                        value={reviewForm.rating}
                                        onChange={handleReviewChange}
                                        className="form-input"
                                    >
                                        <option value="5">5 - Excellent</option>
                                        <option value="4">4 - Very Good</option>
                                        <option value="3">3 - Good</option>
                                        <option value="2">2 - Fair</option>
                                        <option value="1">1 - Poor</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Comment</label>
                                    <textarea
                                        name="comment"
                                        value={reviewForm.comment}
                                        onChange={handleReviewChange}
                                        placeholder="Share your experience..."
                                        className="form-input"
                                        rows="3"
                                        required
                                    ></textarea>
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </form>
                        ) : (
                            <div className="review-login-prompt card">
                                <p>Please <Link to="/login">login</Link> to leave a review.</p>
                            </div>
                        )}

                        <div className="reviews-list">
                            {reviewsLoading ? (
                                <p>Loading reviews...</p>
                            ) : reviews.length > 0 ? (
                                reviews.map(review => (
                                    <div key={review._id} className="review-item card">
                                        <div className="review-header">
                                            <span className="review-user">{review.user?.name}</span>
                                            <span className="review-rating">⭐ {review.rating}</span>
                                        </div>
                                        <p className="review-comment">{review.comment}</p>
                                        <span className="review-date">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="no-reviews">No reviews yet. Be the first to review!</p>
                            )}
                        </div>
                    </div>

                    <div className="action-buttons">
                        <button onClick={() => navigate('/search')} className="btn btn-outline">
                            Back to Search
                        </button>
                        <button className="btn btn-primary">
                            Contact Gym
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GymDetailPage;
