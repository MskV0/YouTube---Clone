# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)

### 2. Installation
```bash
# Clone and install all dependencies
git clone <your-repo-url>
cd youtube-clone
npm run install-all
```

### 3. Environment Setup
Create these files:

**backend/.env**
```env
MONGODB_URI=mongodb://localhost:27017/youtube-clone
JWT_SECRET=your-super-secret-jwt-key-here
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Database Setup
```bash
# Seed the database with sample data
npm run seed
```

### 5. Run the Application
```bash
# Start both frontend and backend
npm run dev
```

### 6. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 7. Test Credentials
- **Email**: john@example.com
- **Password**: password123

## 🎯 What You Can Do

### As a Guest User:
- Browse videos on homepage
- Search videos by title
- Filter by categories
- Watch videos
- View channel pages

### As a Registered User:
- All guest features +
- Create channels
- Upload videos
- Edit/delete your videos
- Add/edit/delete comments
- Like/dislike videos

## 🔧 Troubleshooting

### MongoDB Connection Issues
```bash
# Start MongoDB (if local)
mongod

# Or use MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/youtube-clone
```

### Port Already in Use
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000
```

### Clear Cache
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📱 Features Overview

### Home Page
- Video grid with 6 sample videos
- Search functionality
- 14 category filters
- Responsive design

### Video Player
- HTML5 video player
- Comments system
- Like/dislike buttons
- Channel information

### Channel Management
- Create channels
- Upload videos
- Manage video metadata
- Channel statistics

### Authentication
- Secure registration/login
- JWT token authentication
- Protected routes

## 🎨 Sample Data Included

- **4 Users**: john@example.com, jane@example.com, tech@example.com, music@example.com
- **4 Channels**: Code with John, Jane's Kitchen, Tech Reviews, Music Vibes
- **6 Videos**: React tutorial, Pasta recipe, iPhone review, Music cover, etc.
- **Comments**: Sample comments on videos

## 🚀 Next Steps

1. **Customize**: Modify the UI/UX to your preference
2. **Add Features**: Implement playlists, subscriptions, etc.
3. **Deploy**: Use Heroku, Vercel, or your preferred platform
4. **Scale**: Add video transcoding, CDN, etc.

## 📞 Need Help?

1. Check the main README.md for detailed documentation
2. Review the API endpoints in the README
3. Check the troubleshooting section
4. Create an issue if you encounter problems

---

**Happy Coding! 🎉**


