const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User   = require('./models/User');
const Course = require('./models/Course');
const Quiz   = require('./models/Quiz');

const USERS = [
  { name:'Admin User',    email:'admin@eduverse.com',  password:'admin123', role:'admin' },
  { name:'Sarah Johnson', email:'sarah@eduverse.com',  password:'pass123',  role:'instructor' },
  { name:'Mark Chen',     email:'mark@eduverse.com',   password:'pass123',  role:'instructor' },
  { name:'Priya Sharma',  email:'priya@eduverse.com',  password:'pass123',  role:'instructor' },
  { name:'Alex Rivera',   email:'alex@eduverse.com',   password:'pass123',  role:'student' },
  { name:'Emma Watson',   email:'emma@eduverse.com',   password:'pass123',  role:'student' },
];

const COURSES = [
  {
    title:'Complete React Developer Bootcamp 2024',
    description:'Master React from scratch. Build real-world projects using React 18, hooks, context, and more.',
    category:'Web Development', level:'Beginner', price:1299, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=640&q=80',
    duration:'42 hours', tags:['react','javascript','frontend'], rating:4.8, totalRatings:2341,
    lessons:[
      {title:'Introduction to React',       videoUrl:'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration:'12:34', order:1},
      {title:'JSX and Components',           videoUrl:'https://www.youtube.com/watch?v=Y6aYx_KKM7A', duration:'18:22', order:2},
      {title:'Props and State',              videoUrl:'https://www.youtube.com/watch?v=IYvD9oBCuJI', duration:'24:10', order:3},
      {title:'useEffect Hook',               videoUrl:'https://www.youtube.com/watch?v=0ZJgIjIuY7U', duration:'20:45', order:4},
      {title:'useContext and Global State',  videoUrl:'https://www.youtube.com/watch?v=5LrDIWkK_Bc', duration:'22:18', order:5},
      {title:'React Router v6',              videoUrl:'https://www.youtube.com/watch?v=Ul3y1LXxzdU', duration:'28:33', order:6},
      {title:'Custom Hooks',                 videoUrl:'https://www.youtube.com/watch?v=6ThXsUwLWvc', duration:'15:44', order:7},
      {title:'Performance Optimization',     videoUrl:'https://www.youtube.com/watch?v=i_LwhlFUIRo', duration:'19:12', order:8},
      {title:'Testing React Apps',           videoUrl:'https://www.youtube.com/watch?v=8Xwi8lyiyuI', duration:'30:55', order:9},
      {title:'Deploying to Production',      videoUrl:'https://www.youtube.com/watch?v=2HBIzEx6IZA', duration:'16:40', order:10},
    ]
  },
  {
    title:'Node.js & Express: Build REST APIs',
    description:'Learn backend development with Node.js and Express. Build production-ready REST APIs.',
    category:'Web Development', level:'Intermediate', price:999, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=640&q=80',
    duration:'36 hours', tags:['nodejs','express','backend'], rating:4.7, totalRatings:1892,
    lessons:[
      {title:'Node.js Fundamentals',        videoUrl:'https://www.youtube.com/watch?v=TlB_eWDSMt4', duration:'20:10', order:1},
      {title:'Express Framework Setup',      videoUrl:'https://www.youtube.com/watch?v=L72fhGm1tfE', duration:'16:30', order:2},
      {title:'RESTful API Design',           videoUrl:'https://www.youtube.com/watch?v=-MTSQjw5DrM', duration:'22:15', order:3},
      {title:'MongoDB & Mongoose',           videoUrl:'https://www.youtube.com/watch?v=DZBGEVgL2eE', duration:'25:40', order:4},
      {title:'JWT Authentication',           videoUrl:'https://www.youtube.com/watch?v=mbsmsi7l3r4', duration:'28:22', order:5},
      {title:'Middleware & Error Handling',  videoUrl:'https://www.youtube.com/watch?v=lY6icfhap2o', duration:'18:55', order:6},
      {title:'File Uploads with Multer',     videoUrl:'https://www.youtube.com/watch?v=fgTGADljAeg', duration:'14:30', order:7},
      {title:'API Security Best Practices',  videoUrl:'https://www.youtube.com/watch?v=x-8CPIM0RuY', duration:'21:18', order:8},
    ]
  },
  {
    title:'Machine Learning with Python',
    description:'Comprehensive ML course covering algorithms from linear regression to neural networks.',
    category:'Data Science', level:'Intermediate', price:1499, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&q=80',
    duration:'58 hours', tags:['python','machine learning','tensorflow'], rating:4.9, totalRatings:3102,
    lessons:[
      {title:'Python for Data Science',      videoUrl:'https://www.youtube.com/watch?v=vmEHCJofslg', duration:'25:30', order:1},
      {title:'NumPy & Pandas Deep Dive',      videoUrl:'https://www.youtube.com/watch?v=r-uOLxNrNk8', duration:'35:20', order:2},
      {title:'Data Visualization',            videoUrl:'https://www.youtube.com/watch?v=a9UrKTVEeZA', duration:'22:45', order:3},
      {title:'Linear Regression',             videoUrl:'https://www.youtube.com/watch?v=nk2CQITm_eo', duration:'30:15', order:4},
      {title:'Classification Algorithms',     videoUrl:'https://www.youtube.com/watch?v=0B5eIE_1vpU', duration:'28:40', order:5},
      {title:'Neural Networks Basics',        videoUrl:'https://www.youtube.com/watch?v=aircAruvnKk', duration:'40:10', order:6},
      {title:'Deep Learning with TensorFlow', videoUrl:'https://www.youtube.com/watch?v=tpCFfeUEGs8', duration:'45:22', order:7},
      {title:'Model Deployment',              videoUrl:'https://www.youtube.com/watch?v=aZ29p0UrQ0E', duration:'20:30', order:8},
    ]
  },
  {
    title:'UI/UX Design Mastery: Figma to Code',
    description:'Learn professional UX research, wireframing, and prototyping in Figma.',
    category:'Design', level:'Beginner', price:0, isFree:true,
    thumbnail:'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&q=80',
    duration:'28 hours', tags:['design','figma','ux','ui'], rating:4.6, totalRatings:982,
    lessons:[
      {title:'Introduction to UX Design', videoUrl:'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', duration:'18:20', order:1},
      {title:'Design Thinking Process',   videoUrl:'https://www.youtube.com/watch?v=_r0VX-aU_T8', duration:'22:15', order:2},
      {title:'User Research Methods',     videoUrl:'https://www.youtube.com/watch?v=t2WVRqvzRxs', duration:'25:40', order:3},
      {title:'Wireframing in Figma',      videoUrl:'https://www.youtube.com/watch?v=FTFaQWZBqQ8', duration:'30:10', order:4},
      {title:'Prototyping & Animation',   videoUrl:'https://www.youtube.com/watch?v=Cx2dkpBxst8', duration:'28:35', order:5},
      {title:'Design Systems',            videoUrl:'https://www.youtube.com/watch?v=EK-pHkc5EL4', duration:'35:20', order:6},
      {title:'Handoff to Developers',     videoUrl:'https://www.youtube.com/watch?v=B242nuM3y2s', duration:'16:45', order:7},
    ]
  },
  {
    title:'Python Programming: Complete Beginner Course',
    description:'Learn Python from absolute zero. Write programs, automate tasks, and build projects.',
    category:'Programming', level:'Beginner', price:0, isFree:true,
    thumbnail:'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=640&q=80',
    duration:'30 hours', tags:['python','programming','beginner'], rating:4.7, totalRatings:5421,
    lessons:[
      {title:'Python Setup & Hello World',      videoUrl:'https://www.youtube.com/watch?v=rfscVS0vtbw', duration:'12:20', order:1},
      {title:'Variables & Data Types',           videoUrl:'https://www.youtube.com/watch?v=khKv-8q7YmY', duration:'18:30', order:2},
      {title:'Control Flow: If/Else',            videoUrl:'https://www.youtube.com/watch?v=f4KOjWS_KZs', duration:'20:15', order:3},
      {title:'Loops: For & While',               videoUrl:'https://www.youtube.com/watch?v=94UHCEmprCY', duration:'22:40', order:4},
      {title:'Functions & Modules',              videoUrl:'https://www.youtube.com/watch?v=9Os0o3wzS_I', duration:'25:10', order:5},
      {title:'Lists, Tuples & Dictionaries',     videoUrl:'https://www.youtube.com/watch?v=W8KRzm-HUcc', duration:'28:35', order:6},
      {title:'File I/O & Exceptions',            videoUrl:'https://www.youtube.com/watch?v=Uh2ebFW8OYM', duration:'20:20', order:7},
      {title:'Object-Oriented Programming',      videoUrl:'https://www.youtube.com/watch?v=JeznW_7DlB0', duration:'35:45', order:8},
    ]
  },
  {
    title:'Full-Stack JavaScript: MERN Stack',
    description:'Build complete web apps with MongoDB, Express, React, and Node.js.',
    category:'Web Development', level:'Advanced', price:1599, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?w=640&q=80',
    duration:'70 hours', tags:['mern','react','nodejs','mongodb'], rating:4.9, totalRatings:2890,
    lessons:[
      {title:'MERN Stack Architecture',       videoUrl:'https://www.youtube.com/watch?v=7CqJlxBYj-M', duration:'20:10', order:1},
      {title:'MongoDB Atlas Setup',            videoUrl:'https://www.youtube.com/watch?v=084rmLU1UgA', duration:'15:30', order:2},
      {title:'Express API Structure',          videoUrl:'https://www.youtube.com/watch?v=pKd0Rpw7O48', duration:'25:40', order:3},
      {title:'React Frontend Setup',           videoUrl:'https://www.youtube.com/watch?v=w7ejDZ8SWv8', duration:'18:22', order:4},
      {title:'Connecting Frontend & Backend',  videoUrl:'https://www.youtube.com/watch?v=1r-F3FIONl8', duration:'30:15', order:5},
      {title:'Authentication System',          videoUrl:'https://www.youtube.com/watch?v=enopDSs3DRw', duration:'35:44', order:6},
      {title:'State Management',               videoUrl:'https://www.youtube.com/watch?v=poQXNp9ItL4', duration:'28:30', order:7},
      {title:'Deployment on Vercel',           videoUrl:'https://www.youtube.com/watch?v=MusIvEKjqsc', duration:'22:18', order:8},
    ]
  },
  {
    title:'DevOps & Cloud: AWS, Docker, Kubernetes',
    description:'Master modern DevOps. Docker, Kubernetes, CI/CD, and AWS.',
    category:'DevOps', level:'Advanced', price:1799, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=640&q=80',
    duration:'64 hours', tags:['devops','aws','docker','kubernetes'], rating:4.8, totalRatings:1456,
    lessons:[
      {title:'DevOps Culture & Principles',  videoUrl:'https://www.youtube.com/watch?v=j5Zsa_eOXeY', duration:'15:30', order:1},
      {title:'Linux for DevOps',              videoUrl:'https://www.youtube.com/watch?v=wBp0Rb-ZJak', duration:'28:20', order:2},
      {title:'Docker Containers Deep Dive',   videoUrl:'https://www.youtube.com/watch?v=3c-iBn73dDE', duration:'40:15', order:3},
      {title:'Docker Compose & Networking',   videoUrl:'https://www.youtube.com/watch?v=MVIcrpVNxvE', duration:'32:40', order:4},
      {title:'Kubernetes Architecture',       videoUrl:'https://www.youtube.com/watch?v=X48VuDVv0do', duration:'38:10', order:5},
      {title:'AWS Core Services',             videoUrl:'https://www.youtube.com/watch?v=Z3SYDTMP3ME', duration:'45:22', order:6},
      {title:'CI/CD with GitHub Actions',     videoUrl:'https://www.youtube.com/watch?v=R8_veQiYBjI', duration:'35:30', order:7},
      {title:'Infrastructure as Code',        videoUrl:'https://www.youtube.com/watch?v=SLB_c_ayRMo', duration:'30:18', order:8},
    ]
  },
  {
    title:'Cybersecurity Fundamentals',
    description:'Core security principles, ethical hacking basics, and web application security.',
    category:'Cybersecurity', level:'Intermediate', price:1199, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=640&q=80',
    duration:'45 hours', tags:['security','ethical hacking','network'], rating:4.7, totalRatings:1123,
    lessons:[
      {title:'Security Mindset & Threats',     videoUrl:'https://www.youtube.com/watch?v=inWWhr5tnEA', duration:'18:30', order:1},
      {title:'Network Security Basics',         videoUrl:'https://www.youtube.com/watch?v=E03gh1Nl5Xw', duration:'25:15', order:2},
      {title:'Web Application Attacks',         videoUrl:'https://www.youtube.com/watch?v=WlmKwIe9z1Q', duration:'30:40', order:3},
      {title:'Cryptography Principles',         videoUrl:'https://www.youtube.com/watch?v=AQDCe585Lnc', duration:'22:10', order:4},
      {title:'Penetration Testing Basics',      videoUrl:'https://www.youtube.com/watch?v=3Kq1MIfTWCE', duration:'35:22', order:5},
      {title:'Security Auditing & Compliance',  videoUrl:'https://www.youtube.com/watch?v=hpPpR14TWDQ', duration:'20:55', order:6},
    ]
  },
];

const QUIZZES = [
  {
    title:'React Fundamentals Quiz', passMark:60,
    questions:[
      {question:'What is JSX in React?', options:['A JavaScript syntax extension','A CSS framework','A database query language','A testing library'], correct:0, explanation:'JSX is a syntax extension for writing HTML-like markup in JavaScript.'},
      {question:'Which hook is used for side effects?', options:['useState','useEffect','useContext','useReducer'], correct:1, explanation:'useEffect handles side effects like data fetching.'},
      {question:'What does useState return?', options:['A value only','A setter function only','An array with value and setter','An object'], correct:2, explanation:'useState returns [value, setter].'},
      {question:'How do you pass data parent to child?', options:['Using state','Using props','Using context','Using refs'], correct:1, explanation:'Props pass data from parent to child.'},
      {question:'What is the Virtual DOM?', options:['A real browser DOM','A JS representation of the DOM','A CSS engine','Server-side rendering'], correct:1, explanation:'The Virtual DOM is a lightweight JS object representation of the real DOM.'},
    ]
  },
  {
    title:'Python Basics Quiz', passMark:70,
    questions:[
      {question:'How do you create a variable in Python?', options:['var x = 5','int x = 5','x = 5','let x = 5'], correct:2, explanation:'Variables are created by simple assignment in Python.'},
      {question:'Which data type is mutable?', options:['Tuple','String','List','Integer'], correct:2, explanation:'Lists are mutable.'},
      {question:'How do you define a function?', options:['function myFunc():','def myFunc():','fun myFunc():','void myFunc():'], correct:1, explanation:'Functions use the def keyword.'},
      {question:'What does len() do?', options:['Creates a list','Returns the length','Converts to int','Loops items'], correct:1, explanation:'len() returns the number of items.'},
      {question:'String concatenation operator?', options:['&','.', '+','*'], correct:2, explanation:'+ concatenates strings in Python.'},
    ]
  },
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!\n');

    await User.deleteMany({});
    await Course.deleteMany({});
    await Quiz.deleteMany({});
    console.log('Cleared existing data\n');

    // NOTE: User.create triggers the pre-save hook which hashes the password
    const createdUsers = [];
    for (const u of USERS) {
      const user = await User.create(u);
      createdUsers.push(user);
      console.log('Created user:', user.email, '| role:', user.role);
    }

    const instructors = createdUsers.filter(u => u.role === 'instructor');

    const createdCourses = [];
    for (let i = 0; i < COURSES.length; i++) {
      const instructor = instructors[i % instructors.length];
      const course = await Course.create({
        ...COURSES[i],
        instructor: instructor._id,
        instructorName: instructor.name
      });
      createdCourses.push(course);
      console.log('Created course:', course.title);
    }

    for (let i = 0; i < QUIZZES.length; i++) {
      await Quiz.create({ ...QUIZZES[i], course: createdCourses[i]._id });
      console.log('Created quiz for:', createdCourses[i].title);
    }

    console.log('\n=== SEEDING COMPLETE ===');
    console.log('Admin:      admin@eduverse.com / admin123');
    console.log('Instructor: sarah@eduverse.com / pass123');
    console.log('Student:    alex@eduverse.com  / pass123');
    process.exit(0);
  } catch (err) {
    console.error('SEED ERROR:', err.message);
    process.exit(1);
  }
}

seed();