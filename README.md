# YouTube Clone

A full-stack YouTube clone application built with React, Node.js, Express, and MongoDB. This project replicates the core functionality of YouTube including video streaming, user authentication, channel management, comments, and more.

## 🚀 Features

### Frontend Features
- **Home Page**: Video grid with search and category filtering
- **User Authentication**: Registration and login with JWT
- **Video Player**: Full-featured video player with comments
- **Channel Management**: Create, edit, and manage channels
- **Video Management**: Upload, edit, and delete videos
- **Comments System**: Add, edit, and delete comments
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Search & Filter**: Search videos by title and filter by category

### Backend Features
- **RESTful API**: Well-structured API endpoints
- **JWT Authentication**: Secure token-based authentication
- **MongoDB Integration**: Efficient data storage and retrieval
- **File Upload Support**: Handle video and image uploads
- **Data Validation**: Input validation and error handling
- **Protected Routes**: Secure API endpoints

## 🛠️ Technologies Used

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **CSS3** - Styling with responsive design

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **multer** - File upload handling

## 📁 Project Structure

```
youtube-clone/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── videoController.js    # Video management
│   │   ├── channelController.js  # Channel management
│   │   └── commentController.js  # Comment management
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   └── validation.js        # Input validation
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Video.js             # Video model
│   │   ├── Channel.js           # Channel model
│   │   └── Comment.js           # Comment model
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── videos.js            # Video routes
│   │   ├── channels.js          # Channel routes
│   │   └── comments.js          # Comment routes
│   ├── scripts/
│   │   └── seedData.js          # Database seeding script
│   ├── server.js                # Main server file
│   ├── package.json
│   └── env.example              # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx       # Navigation header
│   │   │   ├── Sidebar.jsx      # Category sidebar
│   │   │   ├── VideoCard.jsx    # Video card component
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Home page
│   │   │   ├── VideoPlayer.jsx  # Video player page
│   │   │   ├── Channel.jsx      # Channel page
│   │   │   ├── Login.jsx        # Login page
│   │   │   └── Register.jsx     # Registration page
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Authentication context
│   │   ├── utils/
│   │   │   └── api.js           # API utility functions
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # App entry point
│   │   └── index.css            # Global styles
│   ├── package.json
│   └── env.example              # Environment variables template
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd youtube-clone
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create `.env` files in both backend and frontend directories:
   
   **Backend (.env)**
   ```env
   MONGODB_URI=mongodb://localhost:27017/youtube-clone
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```
   
   **Frontend (.env)**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Database Setup**
   
   Make sure MongoDB is running, then seed the database:
   ```bash
   cd backend
   npm run seed
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

3. **Access the Application**
   Open your browser and navigate to `http://localhost:3000`

## 📊 Sample Data

The application comes with pre-seeded data including:
- 4 sample users
- 4 sample channels
- 6 sample videos
- Sample comments

### Test Credentials
- **Email**: john@example.com, **Password**: password123
- **Email**: jane@example.com, **Password**: password123
- **Email**: tech@example.com, **Password**: password123
- **Email**: music@example.com, **Password**: password123

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Videos
- `GET /api/videos` - Get all videos (with pagination, search, filter)
- `GET /api/videos/:id` - Get video by ID
- `POST /api/videos` - Create new video (protected)
- `PUT /api/videos/:id` - Update video (protected)
- `DELETE /api/videos/:id` - Delete video (protected)
- `POST /api/videos/:id/like` - Like/dislike video (protected)

### Channels
- `POST /api/channels` - Create channel (protected)
- `GET /api/channels/:id` - Get channel by ID
- `GET /api/channels/user/my-channels` - Get user's channels (protected)
- `PUT /api/channels/:id` - Update channel (protected)
- `DELETE /api/channels/:id` - Delete channel (protected)
- `POST /api/channels/:id/subscribe` - Subscribe to channel (protected)

### Comments
- `GET /api/comments/video/:videoId` - Get video comments
- `POST /api/comments/video/:videoId` - Add comment (protected)
- `PUT /api/comments/:commentId` - Update comment (protected)
- `DELETE /api/comments/:commentId` - Delete comment (protected)
- `POST /api/comments/:commentId/like` - Like/dislike comment (protected)

## 🎨 Features Overview

### Home Page
- Video grid with responsive layout
- Search functionality
- Category filtering (14 categories)
- Pagination support
- Video cards with thumbnails, titles, and metadata

### Video Player
- HTML5 video player
- Video information and description
- Like/dislike functionality
- Comments section with CRUD operations
- Channel information

### Channel Management
- Create and manage channels
- Upload videos with metadata
- Edit and delete videos
- Channel statistics
- Responsive channel layout

### User Authentication
- Secure registration and login
- JWT token-based authentication
- Protected routes
- User profile management

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface
- Adaptive layouts

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- Protected API routes
- CORS configuration
- Error handling

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or use a cloud MongoDB service
2. Configure environment variables for production
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or GitHub Pages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in `.env`
   - Verify network connectivity

2. **CORS Issues**
   - Check frontend URL in backend `.env`
   - Ensure both servers are running on correct ports

3. **Authentication Issues**
   - Verify JWT secret is set
   - Check token expiration
   - Ensure proper headers in API calls

4. **Build Issues**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all dependencies are installed

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information

## 🎯 Future Enhancements

- [ ] Video upload with progress tracking
- [ ] Real-time notifications
- [ ] Advanced search with filters
- [ ] Playlist functionality
- [ ] Live streaming support
- [ ] Video recommendations
- [ ] Social features (follow, share)
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Video transcoding
- [ ] CDN integration

---

**Built with ❤️ using React, Node.js, and MongoDB**


