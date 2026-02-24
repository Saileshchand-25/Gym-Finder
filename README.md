# GymFinder - Gym Marketplace Platform

A full-stack MERN application where gym owners can list their facilities and users can search, filter, and compare gyms by location, price, and amenities.

## 🚀 Features

### For Users
- **Search Gyms** by city/location
- **Advanced Filters**: Filter by price range, amenities, and sort options
- **Compare Gyms** side-by-side
- **View Details**: See gym information, pricing plans, amenities, and reviews
- **User Authentication**: Secure login and registration

### For Gym Owners
- **List Your Gym**: Create and manage gym listings
- **Dashboard**: View and manage all your gym listings
- **Upload Images**: Add photos to showcase your facility
- **Set Pricing Plans**: Create multiple membership tiers
- **Amenities Management**: Select from comprehensive amenities list

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling with custom design system

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing

## 📁 Project Structure

```
gym-finder/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components (Navbar, PrivateRoute)
│   │   ├── pages/         # Page components (Home, Search, Auth)
│   │   ├── context/       # Auth context
│   │   ├── services/      # API service layer
│   │   ├── App.jsx
│   │   └── index.css      # Global styles
│   └── package.json
├── server/                # Node.js backend
│   ├── models/           # MongoDB models (User, Gym, Review)
│   ├── routes/           # API routes
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Auth middleware
│   ├── server.js
│   └── package.json
└── README.md
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd /home/sailesh/Music/gym-finder
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure Environment Variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/gymfinder
   JWT_SECRET=your_secret_key_here
   PORT=5000
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas cloud database
   # Update MONGO_URI in .env with your Atlas connection string
   ```

6. **Start Backend Server**
   ```bash
   cd server
   npm run dev
   ```
   Server runs on `http://localhost:5000`

7. **Start Frontend**
   ```bash
   cd client
   npm run dev
   ```
   App runs on `http://localhost:5174` (or 5173)

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Gyms
- `GET /api/gyms` - Get all gyms (with filters)
- `GET /api/gyms/:id` - Get single gym
- `POST /api/gyms` - Create gym (gym-owner only)
- `PUT /api/gyms/:id` - Update gym (owner only)
- `DELETE /api/gyms/:id` - Delete gym (owner only)
- `GET /api/gyms/owner/me` - Get my gyms (gym-owner only)

### Query Parameters for Search
- `city` - Filter by city
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `amenities` - Comma-separated amenities
- `sort` - Sort by: `price-low`, `price-high`, `rating`

## 💡 Usage

### As a User
1. Visit the homepage
2. Enter your city in the search bar
3. Browse gyms or apply filters (price, amenities)
4. Click on a gym to view details
5. Register/Login to save favorites or leave reviews

### As a Gym Owner
1. Register with "Gym Owner" role
2. Navigate to Dashboard
3. Click "Add New Gym"
4. Fill in gym details:
   - Name, description, location
   - Pricing plans
   - Amenities
   - Contact information
5. Upload gym images
6. Publish listing

## 🎨 Design Features

- **Dark Theme**: Modern purple/blue color scheme
- **Glassmorphism**: Navigation with backdrop blur
- **Gradient Effects**: Eye-catching gradients throughout
- **Smooth Animations**: Fade-in, slide-up effects
- **Responsive Design**: Works on all devices
- **Interactive Cards**: Hover effects and transitions

## 🔧 Available Scripts

### Backend
```bash
npm start      # Start production server
npm run dev    # Start development server with nodemon
```

### Frontend
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

## 📝 Database Models

### User
- name, email, password (hashed)
- role: 'user' | 'gym-owner'

### Gym
- name, description, owner
- location: { address, city, state, zip, coordinates }
- amenities: array of strings
- pricing: [{ planName, price, duration, features }]
- images: array of URLs
- contact: { phone, email, website }
- rating: { average, count }

### Review
- gym, user, rating, comment
- Unique constraint: one review per user per gym

## 🚀 Deployment

### Backend (Render/Heroku)
1. Set environment variables
2. Deploy Node.js application
3. Use MongoDB Atlas for production database

### Frontend (Vercel/Netlify)
1. Build the React app
2. Deploy static files
3. Configure API base URL

## 🤝 Contributing

This is a demo project for learning purposes.

## 📄 License

MIT

## 👥 Contact

For questions or support, please contact the development team.

---

**Built with ❤️ using the MERN stack**
