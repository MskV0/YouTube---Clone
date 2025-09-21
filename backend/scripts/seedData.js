import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Channel from '../models/Channel.js';
import Video from '../models/Video.js';
import Comment from '../models/Comment.js';
import connectDB from '../config/db.js';

dotenv.config();

const sampleUsers = [
  {
    username: 'JohnDoe',
    email: 'john@example.com',
    password: 'password123',
    avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=4285f4&color=ffffff&size=150'
  },
  {
    username: 'JaneSmith',
    email: 'jane@example.com',
    password: 'password123',
    avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=ea4335&color=ffffff&size=150'
  },
  {
    username: 'TechGuru',
    email: 'tech@example.com',
    password: 'password123',
    avatar: 'https://ui-avatars.com/api/?name=Tech+Guru&background=34a853&color=ffffff&size=150'
  },
  {
    username: 'MusicLover',
    email: 'music@example.com',
    password: 'password123',
    avatar: 'https://ui-avatars.com/api/?name=Music+Lover&background=fbbc04&color=ffffff&size=150'
  }
];

const sampleChannels = [
  {
    channelName: 'Code with John',
    description: 'Coding tutorials and tech reviews by John Doe.',
    channelBanner: 'https://picsum.photos/1200/300?random=1',
    subscribers: 5200
  },
  {
    channelName: 'Jane\'s Kitchen',
    description: 'Delicious recipes and cooking tips for everyone.',
    channelBanner: 'https://picsum.photos/1200/300?random=2',
    subscribers: 3200
  },
  {
    channelName: 'Tech Reviews',
    description: 'Latest technology reviews and gadget unboxings.',
    channelBanner: 'https://picsum.photos/1200/300?random=3',
    subscribers: 8500
  },
  {
    channelName: 'Music Vibes',
    description: 'Chill music and acoustic covers.',
    channelBanner: 'https://picsum.photos/1200/300?random=4',
    subscribers: 12000
  }
];

const sampleVideos = [
  {
    title: 'A quick tutorial to get started with React',
    description: 'Learn the basics of React.js in this comprehensive tutorial. We cover components, state, props, and more!',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=5',
    category: 'Education',
    tags: ['react', 'javascript', 'tutorial', 'web development'],
    duration: '15:30',
    views: 15200,
    likes: 1023,
    dislikes: 45
  },
  {
    title: 'How to Make Perfect Pasta',
    description: 'Step-by-step guide to making the most delicious pasta you\'ve ever tasted. Secret ingredients included!',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=6',
    category: 'Food',
    tags: ['pasta', 'cooking', 'recipe', 'italian'],
    duration: '12:45',
    views: 8900,
    likes: 756,
    dislikes: 23
  },
  {
    title: 'iPhone 15 Pro Max Review',
    description: 'Complete review of the latest iPhone 15 Pro Max. Camera quality, performance, and battery life tested.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=7',
    category: 'Technology',
    tags: ['iphone', 'review', 'apple', 'smartphone'],
    duration: '18:20',
    views: 25600,
    likes: 1890,
    dislikes: 67
  },
  {
    title: 'Acoustic Cover - Shape of You',
    description: 'Beautiful acoustic cover of Ed Sheeran\'s Shape of You. Hope you enjoy this rendition!',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=8',
    category: 'Music',
    tags: ['acoustic', 'cover', 'ed sheeran', 'music'],
    duration: '4:15',
    views: 45000,
    likes: 3200,
    dislikes: 89
  },
  {
    title: 'JavaScript ES6 Features Explained',
    description: 'Learn about the most important ES6 features including arrow functions, destructuring, and modules.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=9',
    category: 'Education',
    tags: ['javascript', 'es6', 'programming', 'tutorial'],
    duration: '22:10',
    views: 18900,
    likes: 1456,
    dislikes: 34
  },
  {
    title: 'Gaming Setup Tour 2024',
    description: 'Take a look at my complete gaming setup including PC specs, peripherals, and room organization.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnailUrl: 'https://picsum.photos/320/180?random=10',
    category: 'Gaming',
    tags: ['gaming', 'setup', 'pc', 'tour'],
    duration: '14:30',
    views: 12300,
    likes: 890,
    dislikes: 12
  }
];

const sampleComments = [
  {
    text: 'Great video! Very helpful.',
    likes: 15,
    dislikes: 0
  },
  {
    text: 'Thanks for sharing this tutorial. Really well explained!',
    likes: 8,
    dislikes: 1
  },
  {
    text: 'Could you make a video about React hooks next?',
    likes: 12,
    dislikes: 0
  },
  {
    text: 'This recipe looks amazing! Can\'t wait to try it.',
    likes: 6,
    dislikes: 0
  },
  {
    text: 'The camera quality is incredible on this phone!',
    likes: 23,
    dislikes: 2
  },
  {
    text: 'Beautiful cover! Your voice is amazing.',
    likes: 45,
    dislikes: 0
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Channel.deleteMany({});
    await Video.deleteMany({});
    await Comment.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`👥 Created ${createdUsers.length} users`);

    // Create channels
    const createdChannels = [];
    for (let i = 0; i < sampleChannels.length; i++) {
      const channelData = {
        ...sampleChannels[i],
        owner: createdUsers[i]._id
      };
      const channel = new Channel(channelData);
      await channel.save();
      createdChannels.push(channel);

      // Add channel to user
      createdUsers[i].channels.push(channel._id);
      await createdUsers[i].save();
    }
    console.log(`📺 Created ${createdChannels.length} channels`);

    // Create videos
    const createdVideos = [];
    for (let i = 0; i < sampleVideos.length; i++) {
      const channelIndex = i % createdChannels.length;
      const videoData = {
        ...sampleVideos[i],
        channelId: createdChannels[channelIndex]._id,
        uploader: createdChannels[channelIndex].owner
      };
      const video = new Video(videoData);
      await video.save();
      createdVideos.push(video);

      // Add video to channel
      createdChannels[channelIndex].videos.push(video._id);
      await createdChannels[channelIndex].save();
    }
    console.log(`🎥 Created ${createdVideos.length} videos`);

    // Create comments
    const createdComments = [];
    for (let i = 0; i < sampleComments.length; i++) {
      const videoIndex = i % createdVideos.length;
      const userIndex = (i + 1) % createdUsers.length; // Use different user for each comment
      const commentData = {
        ...sampleComments[i],
        videoId: createdVideos[videoIndex]._id,
        userId: createdUsers[userIndex]._id
      };
      const comment = new Comment(commentData);
      await comment.save();
      createdComments.push(comment);
    }
    console.log(`💬 Created ${createdComments.length} comments`);

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${createdUsers.length}`);
    console.log(`- Channels: ${createdChannels.length}`);
    console.log(`- Videos: ${createdVideos.length}`);
    console.log(`- Comments: ${createdComments.length}`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('Email: john@example.com, Password: password123');
    console.log('Email: jane@example.com, Password: password123');
    console.log('Email: tech@example.com, Password: password123');
    console.log('Email: music@example.com, Password: password123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
connectDB().then(() => {
  seedDatabase();
});

