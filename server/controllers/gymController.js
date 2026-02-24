const Gym = require('../models/Gym');

// @desc    Get all gyms with filters
// @route   GET /api/gyms
// @access  Public
exports.getGyms = async (req, res) => {
    try {
        const { city, minPrice, maxPrice, amenities, search, sort } = req.query;

        let query = { isActive: true };

        // City filter
        if (city) {
            query['location.city'] = new RegExp(city, 'i');
        }

        // Price range filter
        if (minPrice || maxPrice) {
            query['pricing.price'] = {};
            if (minPrice) query['pricing.price'].$gte = Number(minPrice);
            if (maxPrice) query['pricing.price'].$lte = Number(maxPrice);
        }

        // Amenities filter
        if (amenities) {
            const amenitiesArray = amenities.split(',');
            query.amenities = { $all: amenitiesArray };
        }

        // Text search
        if (search) {
            query.$text = { $search: search };
        }

        // Execute query
        let gymsQuery = Gym.find(query).populate('owner', 'name email');

        // Sorting
        if (sort === 'price-low') {
            gymsQuery = gymsQuery.sort({ 'pricing.0.price': 1 });
        } else if (sort === 'price-high') {
            gymsQuery = gymsQuery.sort({ 'pricing.0.price': -1 });
        } else if (sort === 'rating') {
            gymsQuery = gymsQuery.sort({ 'rating.average': -1 });
        } else {
            gymsQuery = gymsQuery.sort({ createdAt: -1 });
        }

        const gyms = await gymsQuery;

        res.status(200).json({
            success: true,
            count: gyms.length,
            data: gyms
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single gym
// @route   GET /api/gyms/:id
// @access  Public
exports.getGym = async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id).populate('owner', 'name email');

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        res.status(200).json({
            success: true,
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new gym
// @route   POST /api/gyms
// @access  Private (gym-owner only)
exports.createGym = async (req, res) => {
    try {
        req.body.owner = req.user.id;

        // Ensure coordinates are only set if provided correctly
        if (req.body.location && (!req.body.location.coordinates || !req.body.location.coordinates.coordinates)) {
            delete req.body.location.coordinates;
        }

        const gym = await Gym.create(req.body);

        res.status(201).json({
            success: true,
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update gym
// @route   PUT /api/gyms/:id
// @access  Private (owner only)
exports.updateGym = async (req, res) => {
    try {
        let gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        // Make sure user is gym owner or admin
        if (gym.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this gym'
            });
        }

        // Ensure coordinates are only set if provided correctly
        if (req.body.location && (!req.body.location.coordinates || !req.body.location.coordinates.coordinates)) {
            delete req.body.location.coordinates;
        }

        gym = await Gym.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete gym
// @route   DELETE /api/gyms/:id
// @access  Private (owner only)
exports.deleteGym = async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        // Make sure user is gym owner or admin
        if (gym.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this gym'
            });
        }

        await gym.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get gyms by owner
// @route   GET /api/gyms/owner/me
// @access  Private (gym-owner only)
exports.getMyGyms = async (req, res) => {
    try {
        let gyms;
        if (req.user.role === 'admin') {
            gyms = await Gym.find().populate('owner', 'name email');
        } else {
            gyms = await Gym.find({ owner: req.user.id });
        }

        res.status(200).json({
            success: true,
            count: gyms.length,
            data: gyms
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get nearby gyms based on coordinates
// @route   GET /api/gyms/nearby
// @access  Public
exports.getNearbyGyms = async (req, res) => {
    try {
        const { lat, lng, maxDistance = 25000 } = req.query; // maxDistance in meters, default 25km

        if (!lat || !lng) {
            return res.status(400).json({
                success: false,
                message: 'Please provide latitude and longitude'
            });
        }

        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);
        const distance = parseInt(maxDistance);

        // Use aggregation with $geoNear for distance-based search
        const gyms = await Gym.aggregate([
            {
                $geoNear: {
                    near: {
                        type: 'Point',
                        coordinates: [longitude, latitude] // [lng, lat] format for GeoJSON
                    },
                    distanceField: 'distance',
                    maxDistance: distance,
                    spherical: true,
                    query: { isActive: true }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'owner',
                    foreignField: '_id',
                    as: 'owner'
                }
            },
            {
                $unwind: {
                    path: '$owner',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    name: 1,
                    description: 1,
                    location: 1,
                    amenities: 1,
                    pricing: 1,
                    images: 1,
                    contact: 1,
                    rating: 1,
                    distance: 1,
                    'owner.name': 1,
                    'owner.email': 1
                }
            },
            {
                $limit: 20 // Limit to 20 nearest gyms
            }
        ]);

        res.status(200).json({
            success: true,
            count: gyms.length,
            data: gyms
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get global gym stats (total gyms, total cities)
// @route   GET /api/gyms/stats
// @access  Public
exports.getGymStats = async (req, res) => {
    try {
        const totalGyms = await Gym.countDocuments({ isActive: true });
        const cities = await Gym.distinct('location.city', { isActive: true });

        // Mock happy users for now or pull from User model if needed
        const happyUsers = 10000; // Constant as requested in theme or could be User.countDocuments()

        res.status(200).json({
            success: true,
            data: {
                totalGyms,
                totalCities: cities.length,
                happyUsers
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get reviews for a gym
// @route   GET /api/gyms/:id/reviews
// @access  Public
exports.getGymReviews = async (req, res) => {
    try {
        const Review = require('../models/Review');
        const reviews = await Review.find({ gym: req.params.id })
            .populate('user', 'name profilePicture')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.createReview = async (req, res) => {
    try {
        const Review = require('../models/Review');
        const { rating, comment } = req.body;
        const gymId = req.params.id;
        const userId = req.user.id;

        // Check if gym exists
        const gym = await Gym.findById(gymId);
        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        // Check for duplicate review
        const alreadyReviewed = await Review.findOne({
            gym: gymId,
            user: userId
        });

        if (alreadyReviewed) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this gym'
            });
        }

        const review = await Review.create({
            gym: gymId,
            user: userId,
            rating,
            comment
        });

        // Initialize rating object if missing or null
        if (!gym.rating) {
            gym.rating = { average: 0, count: 0 };
        }

        // Update gym rating
        const reviews = await Review.find({ gym: gymId });
        gym.rating.count = reviews.length;
        gym.rating.average = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

        await gym.save();

        res.status(201).json({
            success: true,
            data: review
        });
    } catch (error) {
        console.error('Create Review Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while creating review'
        });
    }
};

