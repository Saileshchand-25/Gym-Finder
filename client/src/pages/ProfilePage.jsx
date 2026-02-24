import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { userAPI } from '../services/api';
import './ProfilePage.css';

const ProfilePage = () => {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (2MB limit)
            if (file.size > 2 * 1024 * 1024) {
                setError('Image size must be less than 2MB');
                return;
            }

            // Validate file type
            if (!file.type.match(/image\/(jpeg|jpg|png|gif)/)) {
                setError('Only JPEG, PNG, and GIF images are allowed');
                return;
            }

            setError('');
            setSelectedFile(file);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('profilePicture', selectedFile);

            const response = await userAPI.uploadProfilePicture(formData);

            // Update user context with new profile picture
            updateUser(response.data.data);

            // Clear selection
            setSelectedFile(null);
            setPreview(null);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to upload profile picture');
        } finally {
            setUploading(false);
        }
    };

    const profileImageUrl = user?.profilePicture
        ? `http://localhost:5000${user.profilePicture}`
        : null;

    return (
        <div className="profile-page">
            <div className="container">
                <div className="profile-card card">
                    <div className="profile-header">
                        <div className="profile-avatar-container">
                            <div className="profile-avatar">
                                {preview ? (
                                    <img src={preview} alt="Preview" />
                                ) : profileImageUrl ? (
                                    <img src={profileImageUrl} alt={user?.name} />
                                ) : (
                                    <span className="avatar-letter">{user?.name?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <label htmlFor="profile-pic-input" className="change-picture-btn">
                                📷 {profileImageUrl ? 'Change Picture' : 'Add Picture'}
                            </label>
                            <input
                                id="profile-pic-input"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/gif"
                                onChange={handleFileSelect}
                                style={{ display: 'none' }}
                            />
                        </div>

                        {selectedFile && (
                            <div className="upload-actions">
                                <button
                                    onClick={handleUpload}
                                    disabled={uploading}
                                    className="btn btn-primary btn-sm"
                                >
                                    {uploading ? 'Uploading...' : 'Upload'}
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedFile(null);
                                        setPreview(null);
                                        setError('');
                                    }}
                                    className="btn btn-outline btn-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}

                        {error && <div className="alert alert-danger">{error}</div>}

                        <h2>{user?.name}</h2>
                        <p className="profile-email">{user?.email}</p>
                        <span className={`role-badge ${user?.role === 'gym-owner' ? 'badge-primary' : 'badge-secondary'}`}>
                            {user?.role === 'gym-owner' ? '🏢 Gym Owner' : '👤 User'}
                        </span>
                    </div>

                    <div className="profile-details">
                        <h3>Account Information</h3>

                        <div className="detail-row">
                            <span className="detail-label">Full Name:</span>
                            <span className="detail-value">{user?.name}</span>
                        </div>

                        <div className="detail-row">
                            <span className="detail-label">Email Address:</span>
                            <span className="detail-value">{user?.email}</span>
                        </div>

                        <div className="detail-row">
                            <span className="detail-label">Account Type:</span>
                            <span className="detail-value">
                                {user?.role === 'gym-owner' ? 'Gym Owner' : 'Regular User'}
                            </span>
                        </div>

                        <div className="detail-row">
                            <span className="detail-label">Member Since:</span>
                            <span className="detail-value">
                                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                            </span>
                        </div>
                    </div>

                    <div className="profile-actions">
                        {user?.role === 'gym-owner' && (
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="btn btn-primary"
                            >
                                Go to Dashboard
                            </button>
                        )}
                        <button
                            onClick={handleLogout}
                            className="btn btn-danger"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
