# YouTube Clone

A full-stack YouTube clone built with React, Node.js, Express, and MongoDB. This application provides a complete video sharing platform with user authentication, video upload, comments, subscriptions, and more.

## 🚀 Features

### Frontend Features
- **User Authentication**: Secure registration and login with JWT tokens
- **Video Streaming**: Watch videos with a custom video player
- **Search & Filter**: Search videos by title, description, or tags
- **Responsive Design**: Mobile-first design that works on all devices
- **Dark/Light Theme**: Toggle between dark and light themes
- **Video Comments**: Add, edit, and delete comments on videos
- **Channel Management**: Create and manage your own channels
- **Subscription System**: Subscribe to channels and get updates
- **Related Videos**: Discover similar content
- **Video Categories**: Browse videos by category (Gaming, Music, Education, etc.)

### Backend Features
- **RESTful API**: Well-structured API endpoints
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **MongoDB Integration**: NoSQL database for scalable data storage
- **File Upload Support**: Handle video and thumbnail uploads
- **Data Validation**: Input validation and sanitization
- **Error Handling**: Comprehensive error handling and logging
- **CORS Support**: Cross-origin resource sharing enabled

## 🛠️ Tech Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **React Router**: Client-side routing
- **Axios**: HTTP client for API requests
- **Lucide React**: Beautiful icons
- **CSS3**: Custom styling with responsive design

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/youtube-clone
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-secure-12345
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

4. Start the backend server:
```bash
npm start
```

The backend will be running on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be running on `http://localhost:5173`

## 🗄️ Database Schema

### User Model
```javascript
{
  username: String (unique, required)
  email: String (unique, required)
  password: String (hashed, required)
  avatar: String (default placeholder)
  channels: [ObjectId] (ref: Channel)
  subscribedChannels: [ObjectId] (ref: Channel)
  createdAt: Date
  updatedAt: Date
}
```

### Video Model
```javascript
{
  title: String (required)
  description: String
  videoUrl: String (required)
  thumbnailUrl: String
  category: String (required)
  tags: [String]
  views: Number (default: 0)
  likes: Number (default: 0)
  dislikes: Number (default: 0)
  channelId: ObjectId (ref: Channel)
  uploader: ObjectId (ref: User)
  isPublic: Boolean (default: true)
  createdAt: Date
  updatedAt: Date
}
```

### Channel Model
```javascript
{
  channelName: String (required)
  description: String
  channelBanner: String
  subscribers: Number (default: 0)
  owner: ObjectId (ref: User)
  videos: [ObjectId] (ref: Video)
  createdAt: Date
  updatedAt: Date
}
```

### Comment Model
```javascript
{
  text: String (required)
  videoId: ObjectId (ref: Video)
  userId: ObjectId (ref: User)
  likes: Number (default: 0)
  isEdited: Boolean (default: false)
  createdAt: Date
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get user profile (protected)

### Videos
- `GET /api/videos` - Get all videos (with pagination, search, filter)
- `GET /api/videos/:id` - Get video by ID
- `POST /api/videos` - Create new video (protected)
- `PUT /api/videos/:id` - Update video (protected)
- `DELETE /api/videos/:id` - Delete video (protected)
- `POST /api/videos/:id/like` - Like/dislike video (protected)

### Channels
- `GET /api/channels` - Get all channels
- `GET /api/channels/:id` - Get channel by ID
- `POST /api/channels` - Create new channel (protected)
- `PUT /api/channels/:id` - Update channel (protected)
- `DELETE /api/channels/:id` - Delete channel (protected)
- `POST /api/channels/:id/subscribe` - Subscribe to channel (protected)
- `GET /api/channels/user/my-channels` - Get user's channels (protected)

### Comments
- `GET /api/comments/video/:videoId` - Get video comments
- `POST /api/comments/video/:videoId` - Add comment (protected)
- `PUT /api/comments/:id` - Update comment (protected)
- `DELETE /api/comments/:id` - Delete comment (protected)
- `POST /api/comments/:id/like` - Like comment (protected)

## 🎨 UI Components

### Core Components
- **Header**: Navigation with search bar and theme toggle
- **Sidebar**: Category navigation and user menu
- **VideoCard**: Video thumbnail with metadata
- **VideoPlayer**: Custom video player with controls
- **LoadingSpinner**: Loading states
- **ProtectedRoute**: Route protection for authenticated users

### Pages
- **Home**: Video grid with search and filtering
- **VideoPlayer**: Video playback with comments and related videos
- **Channel**: Channel page with videos and subscription
- **Login/Register**: Authentication forms
- **Profile**: User profile management

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Input Validation**: Server-side validation for all inputs
- **CORS Configuration**: Proper cross-origin setup
- **Rate Limiting**: API rate limiting (can be added)
- **Environment Variables**: Sensitive data in environment variables

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or use a cloud MongoDB service
2. Update the `MONGODB_URI` in your environment variables
3. Deploy to platforms like Heroku, Railway, or DigitalOcean
4. Set production environment variables

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or GitHub Pages
3. Update the `VITE_API_URL` to point to your deployed backend

## 📁 Project Structure

```
youtube-clone/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── channelController.js  # Channel management
│   │   ├── commentController.js  # Comment handling
│   │   └── videoController.js    # Video operations
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Error handling
│   │   └── validation.js        # Input validation
│   ├── models/
│   │   ├── Channel.js           # Channel schema
│   │   ├── Comment.js           # Comment schema
│   │   ├── User.js              # User schema
│   │   └── Video.js             # Video schema
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── channels.js          # Channel routes
│   │   ├── comments.js          # Comment routes
│   │   └── videos.js            # Video routes
│   ├── scripts/
│   │   └── seedData.js          # Database seeding
│   ├── utils/
│   │   └── logger.js            # Logging utility
│   ├── .env.example             # Environment variables template
│   ├── package.json             # Backend dependencies
│   └── server.js                # Main server file
├── frontend/
│   ├── public/
│   │   └── vite.svg             # Vite logo
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx       # Navigation header
│   │   │   ├── LoadingSpinner.jsx # Loading component
│   │   │   ├── ProtectedRoute.jsx # Route protection
│   │   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   │   ├── VideoCard.jsx    # Video display card
│   │   │   └── VideoGrid.jsx    # Video grid layout
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Authentication context
│   │   ├── pages/
│   │   │   ├── Channel.jsx      # Channel page
│   │   │   ├── Home.jsx         # Homepage
│   │   │   ├── Login.jsx        # Login page
│   │   │   ├── Profile.jsx      # User profile
│   │   │   ├── Register.jsx     # Registration page
│   │   │   └── VideoPlayer.jsx  # Video player page
│   │   ├── utils/
│   │   │   └── api.js           # API utility functions
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # App entry point
│   │   └── index.css            # Global styles
│   ├── .env.example             # Frontend environment template
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
├── .gitignore                   # Git ignore rules
├── package.json                 # Root package.json
└── README.md                    # Project documentation
```

## 🔗 GitHub Repository

This project is available on GitHub: [YouTube Clone Repository](https://github.com/MskV0/YouTube---Clone)

### Getting Started with GitHub
1. Fork the repository
2. Clone your fork: `git clone https://github.com/MskV0/youtube---clone.git`
3. Create a new branch: `git checkout -b feature/your-feature-name`
4. Make your changes and commit: `git commit -m "Add your feature"`
5. Push to your branch: `git push origin feature/your-feature-name`
6. Create a Pull Request

### Repository Features
- 📝 Comprehensive documentation
- 🐛 Issue tracking
- 🔄 Pull request workflow
- 📊 GitHub Actions (can be added)
- 🏷️ Release management
- 📋 Project boards

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- YouTube for inspiration
- React and Node.js communities
- All open-source libraries used in this project

## 📞 Support

If you have any questions or need help, please:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

**Note**: This is a learning project and should not be used for production without proper security audits and additional features.