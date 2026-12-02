/**
 * Non-Destructive Development Demo Data Seeder
 *
 * Safely ensures categories, 2 sample authors (Sreya Das & Subrata Das),
 * simple realistic blog posts, and a few short comments exist in MongoDB
 * without overwriting existing user accounts.
 *
 * Usage:
 *   cd server && npm run seed:demo
 */

const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { User, Category, BlogPost, Comment } = require('../models');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const SAMPLE_CATEGORIES = [
  {
    name: 'Technology',
    description: 'Articles about coding, web development, and everyday tech.',
  },
  {
    name: 'Food',
    description: 'Simple home recipes, snacks, and favourite food spots.',
  },
  {
    name: 'Travel',
    description: 'Weekend trips, hill stations, and travel experiences.',
  },
  {
    name: 'Lifestyle',
    description: 'Daily routines, hobbies, and simple living tips.',
  },
  {
    name: 'Education',
    description: 'Study tips, college projects, and learning notes.',
  },
];

const SAMPLE_AUTHORS = [
  {
    name: 'Sreya Das',
    email: 'sreya0410@gmail.com',
    password: 'Password@123',
    role: 'user',
    profile: {
      bio: 'Computer science student building web projects and sharing simple notes.',
      avatarUrl: '',
    },
  },
  {
    name: 'Subrata Das',
    email: 'subrata.das@blogcms.com',
    password: 'Password@123',
    role: 'user',
    profile: {
      bio: 'Enjoys photography, weekend travel, good food, and learning new things.',
      avatarUrl: '',
    },
  },
];

async function seedDemoData() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log('✅ MongoDB connected.\n');

    // 1. Ensure Categories exist (without overwriting existing ones)
    const categoryMap = {};
    for (const catData of SAMPLE_CATEGORIES) {
      let cat = await Category.findOne({ name: catData.name });
      if (!cat) {
        cat = await Category.create(catData);
        console.log(`🏷 Created category: ${cat.name}`);
      } else if (!cat.description) {
        cat.description = catData.description;
        await cat.save();
        console.log(`📝 Added description to existing category: ${cat.name}`);
      }
      categoryMap[cat.name] = cat;
    }

    // 2. Ensure Sreya Das and Subrata Das exist (never overwrite existing accounts)
    const authorMap = {};
    for (const authorData of SAMPLE_AUTHORS) {
      let user = await User.findOne({ email: authorData.email });
      if (!user) {
        user = await User.create(authorData);
        console.log(`👤 Created sample author: ${user.name}`);
      } else {
        console.log(`ℹ️ Using existing user: ${user.name} (${user.email})`);
      }
      authorMap[authorData.email] = user;
    }

    const sreya = authorMap['sreya0410@gmail.com'];
    const subrata = authorMap['subrata.das@blogcms.com'];

    // 3. Seed simple realistic posts if none exist
    const existingPublishedCount = await BlogPost.countDocuments({ status: 'published' });
    if (existingPublishedCount > 0) {
      console.log(`ℹ️ Database already contains ${existingPublishedCount} published post(s). Skipping post seed.`);
    } else {
      const samplePosts = [
        {
          title: 'How I Built My First MERN Stack Project',
          category: categoryMap['Technology']._id,
          author: sreya._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
          content: `For my college software engineering project, I decided to build an Online Blog CMS using MongoDB, Express, React, and Node.js.\n\nAt first, connecting the frontend to the backend seemed confusing, especially setting up authentication with JWT tokens. Once I broke the project into clear folders for models, routes, and controllers, everything became much easier to understand and test.`,
        },
        {
          title: 'Why I Prefer React for Frontend Projects',
          category: categoryMap['Technology']._id,
          author: subrata._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
          content: `React makes building web interfaces much cleaner because you can split pages into small reusable components like a Navbar, BlogCard, or CommentSection.\n\nWhenever you update one component, it updates everywhere it is used. Pairing React Router with Axios also keeps navigation and API calls organized.`,
        },
        {
          title: 'Quick 15-Minute Masala Oats for Busy Mornings',
          category: categoryMap['Food']._id,
          author: sreya._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80',
          content: `When you have early morning classes, making a proper breakfast can feel impossible. Masala oats are my go-to quick meal because they take only 15 minutes.\n\nJust saute chopped onions, tomatoes, carrots, and peas with a pinch of turmeric and chili powder, add rolled oats and water, and cook for five minutes. Simple, filling, and healthy.`,
        },
        {
          title: 'My Favourite Street Food Stops in Kolkata',
          category: categoryMap['Food']._id,
          author: subrata._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
          content: `Nothing beats evening snacks around college street and Park Street. From hot kathi rolls to crispy phuchka, every corner has something delicious and affordable.\n\nIf you are visiting with friends, start with masala chai in a clay cup and explore the small stalls nearby.`,
        },
        {
          title: 'A Peaceful Weekend Trip to Darjeeling',
          category: categoryMap['Travel']._id,
          author: subrata._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
          content: `We took an overnight train and reached Darjeeling early in the morning. Watching the mist clear over the tea gardens while drinking hot local tea was the best part of the trip.\n\nEven a short two-day break in the hills helps you recharge completely before exams begin.`,
        },
        {
          title: 'Tips for Packing Light on Short Weekend Trips',
          category: categoryMap['Travel']._id,
          author: sreya._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
          content: `For a two- or three-day trip, carrying a single backpack is much easier than dragging a heavy suitcase around.\n\nStick to comfortable walking shoes, mix-and-match clothes, a power bank, and a small pouch for essentials. Travelling light gives you more freedom to move around.`,
        },
        {
          title: 'Simple Evening Habits to Reduce Screen Time',
          category: categoryMap['Lifestyle']._id,
          author: sreya._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
          content: `After spending all day looking at a laptop for classes and coding, my eyes used to feel tired every night. Setting a simple rule to put the phone away 30 minutes before sleep helped a lot.\n\nListening to calm music or reading a few pages of a book makes falling asleep much easier.`,
        },
        {
          title: 'How I Prepare for Software Engineering Viva Exams',
          category: categoryMap['Education']._id,
          author: subrata._id,
          status: 'published',
          coverImageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
          content: `For college viva exams, memorizing code line by line rarely helps. Instead, focus on explaining how your project works in simple words.\n\nMake sure you can clearly describe your database models, how the frontend sends requests to the backend API, and how login authentication is handled.`,
        },
        {
          title: 'Notes for Next Post: Adding Dark Mode Later',
          category: categoryMap['Technology']._id,
          author: sreya._id,
          status: 'draft',
          coverImageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
          content: `Draft notes: Test CSS variables for switching between light cream mode and dark mode in future updates.`,
        },
      ];

      const createdPosts = [];
      for (const postData of samplePosts) {
        const created = await BlogPost.create(postData);
        createdPosts.push(created);
      }
      console.log(`📰 Seeded ${createdPosts.length} simple posts (8 published + 1 draft).`);

      const existingComments = await Comment.countDocuments();
      if (existingComments === 0 && createdPosts.length >= 3) {
        await Comment.insertMany([
          {
            post: createdPosts[0]._id,
            user: subrata._id,
            text: 'Really helpful breakdown! Breaking the backend into routes and controllers makes it so much easier.',
          },
          {
            post: createdPosts[2]._id,
            user: subrata._id,
            text: 'Tried this recipe today morning, super quick and tasty!',
          },
          {
            post: createdPosts[4]._id,
            user: sreya._id,
            text: 'Darjeeling tea gardens look amazing in the morning mist.',
          },
        ]);
        console.log('💬 Seeded 3 simple sample comments.');
      }
    }

    console.log('\n🎉 Demo data check and seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Demo seeding failed:', error.message);
    process.exit(1);
  }
}

seedDemoData();
