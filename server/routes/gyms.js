const express = require('express');
const router = express.Router();
const {
    getGyms,
    getGym,
    createGym,
    updateGym,
    deleteGym,
    getMyGyms,
    getNearbyGyms,
    getGymStats,
    getGymReviews,
    createReview
} = require('../controllers/gymController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
    .get(getGyms)
    .post(protect, authorize('gym-owner', 'admin'), createGym);

router.route('/owner/me')
    .get(protect, authorize('gym-owner', 'admin'), getMyGyms);

// Image upload route
router.post('/:id/images', protect, authorize('gym-owner', 'admin'), upload.array('images', 5), async (req, res) => {
    try {
        const Gym = require('../models/Gym');
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({ success: false, message: 'Gym not found' });
        }

        // Check if user owns this gym OR is an admin
        if (gym.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to upload images for this gym' });
        }

        // Add image URLs
        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        gym.images = [...gym.images, ...imageUrls];
        await gym.save();

        res.status(200).json({ success: true, data: gym });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Nearby gyms route (must be before /:id to avoid route conflicts)
router.get('/nearby', getNearbyGyms);

// Global stats route
router.get('/stats', getGymStats);

router.route('/:id')
    .get(getGym)
    .put(protect, authorize('gym-owner', 'admin'), updateGym)
    .delete(protect, authorize('gym-owner', 'admin'), deleteGym);

// Reviews routes
router.route('/:id/reviews')
    .get(getGymReviews)
    .post(protect, createReview);

module.exports = router;
