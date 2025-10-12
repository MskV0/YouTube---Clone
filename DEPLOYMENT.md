# Deployment Guide

This guide will help you deploy the YouTube Clone application to various platforms.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git
- Account on your chosen deployment platform

## 📦 Backend Deployment

### Option 1: Railway

1. **Connect your repository**
   - Go to [Railway](https://railway.app)
   - Sign up/login with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your YouTube Clone repository

2. **Configure environment variables**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/youtube-clone
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-secure-12345
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-domain.com
   ```

3. **Deploy**
   - Railway will automatically detect it's a Node.js project
   - The backend will be deployed and you'll get a URL like `https://your-app.railway.app`

### Option 2: Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Create Heroku app**
   ```bash
   cd backend
   heroku create your-youtube-clone-backend
   ```

3. **Set environment variables**
   ```bash
   heroku config:set MONGODB_URI="your-mongodb-connection-string"
   heroku config:set JWT_SECRET="your-jwt-secret"
   heroku config:set NODE_ENV="production"
   heroku config:set FRONTEND_URL="https://your-frontend-domain.com"
   ```

4. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

### Option 3: DigitalOcean App Platform

1. **Create a new app**
   - Go to [DigitalOcean App Platform](https://cloud.digitalocean.com/apps)
   - Click "Create App"
   - Connect your GitHub repository

2. **Configure the app**
   - Source: `/backend`
   - Build Command: `npm install`
   - Run Command: `npm start`

3. **Set environment variables**
   - Add all required environment variables in the app settings

## 🎨 Frontend Deployment

### Option 1: Vercel

1. **Connect repository**
   - Go to [Vercel](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your YouTube Clone repository

2. **Configure build settings**
   - Framework Preset: Vite
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Set environment variables**
   ```
   VITE_API_URL=https://your-backend-domain.com/api
   ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically deploy and give you a URL

### Option 2: Netlify

1. **Connect repository**
   - Go to [Netlify](https://netlify.com)
   - Sign up/login with GitHub
   - Click "New site from Git"
   - Select your repository

2. **Configure build settings**
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`

3. **Set environment variables**
   - Go to Site settings → Environment variables
   - Add `VITE_API_URL`

4. **Deploy**
   - Click "Deploy site"

### Option 3: GitHub Pages

1. **Install gh-pages**
   ```bash
   cd frontend
   npm install --save-dev gh-pages
   ```

2. **Add deploy script to package.json**
   ```json
   {
     "scripts": {
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **Build and deploy**
   ```bash
   npm run build
   npm run deploy
   ```

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)

1. **Create cluster**
   - Go to [MongoDB Atlas](https://cloud.mongodb.com)
   - Create a new cluster
   - Choose your preferred region

2. **Configure access**
   - Create a database user
   - Whitelist your IP addresses (or use 0.0.0.0/0 for all IPs)

3. **Get connection string**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

### Local MongoDB (Development only)

1. **Install MongoDB**
   ```bash
   # macOS
   brew install mongodb-community

   # Ubuntu
   sudo apt-get install mongodb

   # Windows
   # Download from https://www.mongodb.com/try/download/community
   ```

2. **Start MongoDB**
   ```bash
   mongod
   ```

3. **Use connection string**
   ```
   MONGODB_URI=mongodb://localhost:27017/youtube-clone
   ```

## 🔧 Environment Variables

### Backend (.env)
```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/youtube-clone

# JWT
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-secure-12345

# Server
PORT=5000
NODE_ENV=production

# CORS
FRONTEND_URL=https://your-frontend-domain.com
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend-domain.com/api
```

## 🚀 Full Stack Deployment

### Option 1: Vercel (Full Stack)

1. **Deploy backend**
   - Create a new Vercel project
   - Set root directory to `backend`
   - Configure environment variables

2. **Deploy frontend**
   - Create another Vercel project
   - Set root directory to `frontend`
   - Set `VITE_API_URL` to your backend URL

### Option 2: Railway (Full Stack)

1. **Deploy both services**
   - Create two separate Railway projects
   - One for backend, one for frontend
   - Configure environment variables for each

### Option 3: Docker (Advanced)

1. **Create Dockerfile for backend**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   EXPOSE 5000
   CMD ["npm", "start"]
   ```

2. **Create Dockerfile for frontend**
   ```dockerfile
   FROM node:18-alpine as build
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   RUN npm run build

   FROM nginx:alpine
   COPY --from=build /app/dist /usr/share/nginx/html
   EXPOSE 80
   CMD ["nginx", "-g", "daemon off;"]
   ```

## 🔍 Post-Deployment Checklist

- [ ] Backend is accessible and returns health check
- [ ] Frontend loads without errors
- [ ] User registration works
- [ ] User login works
- [ ] Video upload works
- [ ] Video playback works
- [ ] Comments work
- [ ] Search functionality works
- [ ] Responsive design works on mobile
- [ ] HTTPS is enabled
- [ ] Environment variables are secure

## 🐛 Troubleshooting

### Common Issues

1. **CORS errors**
   - Ensure `FRONTEND_URL` is set correctly in backend
   - Check that the frontend URL matches exactly

2. **Database connection issues**
   - Verify MongoDB connection string
   - Check IP whitelist in MongoDB Atlas
   - Ensure database user has correct permissions

3. **Build failures**
   - Check Node.js version compatibility
   - Ensure all dependencies are installed
   - Check for TypeScript errors (if using TypeScript)

4. **Environment variables not loading**
   - Verify variable names match exactly
   - Check for typos in variable names
   - Ensure variables are set in the correct environment

### Getting Help

- Check the application logs
- Use browser developer tools
- Check deployment platform logs
- Review the main README.md for setup instructions

## 📊 Monitoring

### Health Checks
- Backend: `GET /api/health`
- Frontend: Check if the app loads without errors

### Logs
- Monitor application logs for errors
- Set up alerts for critical errors
- Monitor database performance

### Performance
- Monitor response times
- Check database query performance
- Monitor memory and CPU usage

---

**Note**: Always test your deployment in a staging environment before deploying to production.
