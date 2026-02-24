const mongoose = require('mongoose');

const gymSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide gym name'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please provide description'],
        maxlength: 1000
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    location: {
        address: {
            type: String,
            required: [true, 'Please provide address']
        },
        city: {
            type: String,
            required: [true, 'Please provide city']
        },
        state: {
            type: String,
            required: [true, 'Please provide state']
        },
        zip: {
            type: String,
            required: [true, 'Please provide zip code']
        },
        coordinates: {
            type: {
                type: String,
                enum: ['Point']
            },
            coordinates: {
                type: [Number] // [longitude, latitude]
            }
        }
    },
    amenities: [{
        type: String,
        enum: [
            'Pool', 'Sauna', 'Steam Room', 'Personal Training',
            'Group Classes', 'Cardio Equipment', 'Free Weights',
            'Locker Rooms', 'Showers', 'Parking', 'WiFi',
            'Cafe', 'Childcare', '24/7 Access', 'Air Conditioning'
        ]
    }],
    pricing: [{
        planName: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        duration: {
            type: String,
            enum: ['monthly', 'quarterly', 'yearly'],
            default: 'monthly'
        },
        features: [String]
    }],
    images: [{
        type: String
    }],
    contact: {
        phone: String,
        email: String,
        website: String
    },
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for search optimization
gymSchema.index({ city: 1, 'pricing.price': 1 });
gymSchema.index({ 'location.city': 'text', name: 'text', description: 'text' });
gymSchema.index({ 'location.coordinates': '2dsphere' }); // For geospatial queries

module.exports = mongoose.model('Gym', gymSchema);
