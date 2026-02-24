import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gymAPI } from '../services/api';
import './AddGymPage.css';

const AddGymPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        phone: '',
        email: '',
        website: '',
        amenities: [],
        pricing: [{ planName: '', price: '', duration: 'monthly', features: [] }]
    });
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const amenitiesList = [
        'Pool', 'Sauna', 'Steam Room', 'Personal Training',
        'Group Classes', 'Cardio Equipment', 'Free Weights',
        'Locker Rooms', 'Showers', 'Parking', 'WiFi',
        'Cafe', 'Childcare', '24/7 Access', 'Air Conditioning'
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAmenityToggle = (amenity) => {
        setFormData({
            ...formData,
            amenities: formData.amenities.includes(amenity)
                ? formData.amenities.filter(a => a !== amenity)
                : [...formData.amenities, amenity]
        });
    };

    const handlePricingChange = (index, field, value) => {
        const newPricing = [...formData.pricing];
        newPricing[index][field] = value;
        setFormData({ ...formData, pricing: newPricing });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + images.length > 5) {
            setError('Maximum 5 images allowed');
            return;
        }

        setImages([...images, ...files]);

        // Create previews
        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
        setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    };

    const addPricingPlan = () => {
        setFormData({
            ...formData,
            pricing: [...formData.pricing, { planName: '', price: '', duration: 'monthly', features: [] }]
        });
    };

    const removePricingPlan = (index) => {
        const newPricing = formData.pricing.filter((_, i) => i !== index);
        setFormData({ ...formData, pricing: newPricing });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const gymData = {
                name: formData.name,
                description: formData.description,
                location: {
                    address: formData.address,
                    city: formData.city,
                    state: formData.state,
                    zip: formData.zip
                },
                amenities: formData.amenities,
                pricing: formData.pricing.filter(p => p.planName && p.price),
                contact: {
                    phone: formData.phone,
                    email: formData.email,
                    website: formData.website
                }
            };

            const response = await gymAPI.createGym(gymData);
            const gymId = response.data.data._id;

            // Upload images if any
            if (images.length > 0) {
                const imageFormData = new FormData();
                images.forEach(image => {
                    imageFormData.append('images', image);
                });
                await gymAPI.uploadGymImages(gymId, imageFormData);
            }

            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create gym');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-gym-page">
            <div className="container">
                <div className="page-header">
                    <h1>Add New Gym</h1>
                    <p>Fill in the details below to list your gym on GymFinder</p>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <form onSubmit={handleSubmit} className="gym-form">
                    {/* Basic Information */}
                    <div className="form-section">
                        <h3>Basic Information</h3>

                        <div className="form-group">
                            <label className="form-label">Gym Name *</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="e.g., Elite Fitness Center"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description *</label>
                            <textarea
                                name="description"
                                className="form-textarea"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                placeholder="Describe your gym, facilities, and what makes it special..."
                            />
                        </div>
                    </div>

                    {/* Location */}
                    <div className="form-section">
                        <h3>Location</h3>

                        <div className="form-group">
                            <label className="form-label">Address *</label>
                            <input
                                type="text"
                                name="address"
                                className="form-input"
                                value={formData.address}
                                onChange={handleChange}
                                required
                                placeholder="Street address"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">City *</label>
                                <input
                                    type="text"
                                    name="city"
                                    className="form-input"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    placeholder="City"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">State *</label>
                                <input
                                    type="text"
                                    name="state"
                                    className="form-input"
                                    value={formData.state}
                                    onChange={handleChange}
                                    required
                                    placeholder="State"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">ZIP Code *</label>
                                <input
                                    type="text"
                                    name="zip"
                                    className="form-input"
                                    value={formData.zip}
                                    onChange={handleChange}
                                    required
                                    placeholder="ZIP"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="form-section">
                        <h3>Contact Information</h3>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Phone *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className="form-input"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    placeholder="Phone number"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-input"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Contact email"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Website (Optional)</label>
                            <input
                                type="url"
                                name="website"
                                className="form-input"
                                value={formData.website}
                                onChange={handleChange}
                                placeholder="https://yourwebsite.com"
                            />
                        </div>
                    </div>

                    {/* Images */}
                    <div className="form-section">
                        <h3>Gym Photos (Optional)</h3>
                        <p className="form-hint">Upload up to 5 photos of your gym</p>

                        <div className="form-group">
                            <label className="form-label">Upload Images</label>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageChange}
                                className="form-input"
                            />
                        </div>

                        {imagePreviews.length > 0 && (
                            <div className="image-previews">
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className="image-preview-item">
                                        <img src={preview} alt={`Preview ${index + 1}`} />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="btn-remove-image"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Amenities */}
                    <div className="form-section">
                        <h3>Amenities</h3>
                        <div className="amenities-grid">
                            {amenitiesList.map(amenity => (
                                <label key={amenity} className="checkbox-card">
                                    <input
                                        type="checkbox"
                                        checked={formData.amenities.includes(amenity)}
                                        onChange={() => handleAmenityToggle(amenity)}
                                    />
                                    <span>{amenity}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Pricing */}
                    <div className="form-section">
                        <h3>Pricing Plans</h3>

                        {formData.pricing.map((plan, index) => (
                            <div key={index} className="pricing-plan-form">
                                <div className="pricing-header">
                                    <h4>Plan {index + 1}</h4>
                                    {formData.pricing.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removePricingPlan(index)}
                                            className="btn-remove"
                                        >
                                            × Remove
                                        </button>
                                    )}
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Plan Name</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={plan.planName}
                                            onChange={(e) => handlePricingChange(index, 'planName', e.target.value)}
                                            placeholder="e.g., Basic, Premium"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Price (₹)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={plan.price}
                                            onChange={(e) => handlePricingChange(index, 'price', e.target.value)}
                                            placeholder="Monthly price"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Duration</label>
                                        <select
                                            className="form-select"
                                            value={plan.duration}
                                            onChange={(e) => handlePricingChange(index, 'duration', e.target.value)}
                                        >
                                            <option value="monthly">Monthly</option>
                                            <option value="quarterly">Quarterly</option>
                                            <option value="yearly">Yearly</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={addPricingPlan}
                            className="btn btn-outline"
                        >
                            + Add Another Plan
                        </button>
                    </div>

                    {/* Submit */}
                    <div className="form-actions">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="btn btn-outline"
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Gym Listing'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddGymPage;
