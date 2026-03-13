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
      {title:'Introduction to React',      videoUrl:'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration:'12:34', order:1},
      {title:'JSX and Components',          videoUrl:'https://www.youtube.com/watch?v=Y6aYx_KKM7A', duration:'18:22', order:2},
      {title:'Props and State',             videoUrl:'https://www.youtube.com/watch?v=IYvD9oBCuJI', duration:'24:10', order:3},
      {title:'useEffect Hook',              videoUrl:'https://www.youtube.com/watch?v=0ZJgIjIuY7U', duration:'20:45', order:4},
      {title:'React Router v6',             videoUrl:'https://www.youtube.com/watch?v=Ul3y1LXxzdU', duration:'28:33', order:5},
    ]
  },
  {
    title:'Node.js & Express: Build REST APIs',
    description:'Learn backend development with Node.js and Express.',
    category:'Web Development', level:'Intermediate', price:999, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=640&q=80',
    duration:'36 hours', tags:['nodejs','express','backend'], rating:4.7, totalRatings:1892,
    lessons:[
      {title:'Node.js Fundamentals',       videoUrl:'https://www.youtube.com/watch?v=TlB_eWDSMt4', duration:'20:10', order:1},
      {title:'Express Framework Setup',     videoUrl:'https://www.youtube.com/watch?v=L72fhGm1tfE', duration:'16:30', order:2},
      {title:'RESTful API Design',          videoUrl:'https://www.youtube.com/watch?v=-MTSQjw5DrM', duration:'22:15', order:3},
      {title:'MongoDB & Mongoose',          videoUrl:'https://www.youtube.com/watch?v=DZBGEVgL2eE', duration:'25:40', order:4},
      {title:'JWT Authentication',          videoUrl:'https://www.youtube.com/watch?v=mbsmsi7l3r4', duration:'28:22', order:5},
    ]
  },
  {
    title:'Machine Learning with Python',
    description:'Comprehensive ML course from linear regression to neural networks.',
    category:'Data Science', level:'Intermediate', price:1499, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&q=80',
    duration:'58 hours', tags:['python','machine learning'], rating:4.9, totalRatings:3102,
    lessons:[
      {title:'Python for Data Science',     videoUrl:'https://www.youtube.com/watch?v=vmEHCJofslg', duration:'25:30', order:1},
      {title:'NumPy & Pandas',              videoUrl:'https://www.youtube.com/watch?v=r-uOLxNrNk8', duration:'35:20', order:2},
      {title:'Linear Regression',           videoUrl:'https://www.youtube.com/watch?v=nk2CQITm_eo', duration:'30:15', order:3},
      {title:'Neural Networks Basics',      videoUrl:'https://www.youtube.com/watch?v=aircAruvnKk', duration:'40:10', order:4},
    ]
  },
  {
    title:'UI/UX Design Mastery: Figma to Code',
    description:'Professional UX research, wireframing, and prototyping in Figma.',
    category:'Design', level:'Beginner', price:0, isFree:true,
    thumbnail:'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&q=80',
    duration:'28 hours', tags:['design','figma','ux'], rating:4.6, totalRatings:982,
    lessons:[
      {title:'Introduction to UX Design',  videoUrl:'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', duration:'18:20', order:1},
      {title:'Wireframing in Figma',        videoUrl:'https://www.youtube.com/watch?v=FTFaQWZBqQ8', duration:'30:10', order:2},
      {title:'Prototyping & Animation',     videoUrl:'https://www.youtube.com/watch?v=Cx2dkpBxst8', duration:'28:35', order:3},
    ]
  },
  {
    title:'Python Programming: Complete Beginner Course',
    description:'Learn Python from zero. Write programs, automate tasks, build projects.',
    category:'Programming', level:'Beginner', price:0, isFree:true,
    thumbnail:'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=640&q=80',
    duration:'30 hours', tags:['python','programming','beginner'], rating:4.7, totalRatings:5421,
    lessons:[
      {title:'Python Setup & Hello World',  videoUrl:'https://www.youtube.com/watch?v=rfscVS0vtbw', duration:'12:20', order:1},
      {title:'Variables & Data Types',       videoUrl:'https://www.youtube.com/watch?v=khKv-8q7YmY', duration:'18:30', order:2},
      {title:'Functions & Modules',          videoUrl:'https://www.youtube.com/watch?v=9Os0o3wzS_I', duration:'25:10', order:3},
      {title:'Object-Oriented Programming', videoUrl:'https://www.youtube.com/watch?v=JeznW_7DlB0', duration:'35:45', order:4},
    ]
  },
  {
    title:'Full-Stack JavaScript: MERN Stack',
    description:'Build complete web apps with MongoDB, Express, React, and Node.js.',
    category:'Web Development', level:'Advanced', price:1599, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?w=640&q=80',
    duration:'70 hours', tags:['mern','react','nodejs'], rating:4.9, totalRatings:2890,
    lessons:[
      {title:'MERN Stack Architecture',     videoUrl:'https://www.youtube.com/watch?v=7CqJlxBYj-M', duration:'20:10', order:1},
      {title:'Express API Structure',        videoUrl:'https://www.youtube.com/watch?v=pKd0Rpw7O48', duration:'25:40', order:2},
      {title:'Authentication System',        videoUrl:'https://www.youtube.com/watch?v=enopDSs3DRw', duration:'35:44', order:3},
      {title:'Deployment on Vercel',         videoUrl:'https://www.youtube.com/watch?v=MusIvEKjqsc', duration:'22:18', order:4},
    ]
  },
  {
    title:'DevOps & Cloud: AWS, Docker, Kubernetes',
    description:'Master modern DevOps, Docker, Kubernetes, and AWS.',
    category:'DevOps', level:'Advanced', price:1799, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=640&q=80',
    duration:'64 hours', tags:['devops','aws','docker'], rating:4.8, totalRatings:1456,
    lessons:[
      {title:'Docker Containers Deep Dive',  videoUrl:'https://www.youtube.com/watch?v=3c-iBn73dDE', duration:'40:15', order:1},
      {title:'Kubernetes Architecture',       videoUrl:'https://www.youtube.com/watch?v=X48VuDVv0do', duration:'38:10', order:2},
      {title:'AWS Core Services',             videoUrl:'https://www.youtube.com/watch?v=Z3SYDTMP3ME', duration:'45:22', order:3},
      {title:'CI/CD with GitHub Actions',     videoUrl:'https://www.youtube.com/watch?v=R8_veQiYBjI', duration:'35:30', order:4},
    ]
  },
  {
    title:'Cybersecurity Fundamentals',
    description:'Core security principles, ethical hacking basics, and web app security.',
    category:'Cybersecurity', level:'Intermediate', price:1199, isFree:false,
    thumbnail:'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=640&q=80',
    duration:'45 hours', tags:['security','ethical hacking'], rating:4.7, totalRatings:1123,
    lessons:[
      {title:'Security Mindset & Threats',   videoUrl:'https://www.youtube.com/watch?v=inWWhr5tnEA', duration:'18:30', order:1},
      {title:'Web Application Attacks',       videoUrl:'https://www.youtube.com/watch?v=WlmKwIe9z1Q', duration:'30:40', order:2},
      {title:'Penetration Testing Basics',    videoUrl:'https://www.youtube.com/watch?v=3Kq1MIfTWCE', duration:'35:22', order:3},
    ]
  },
];

const QUIZZES = [
  {
    title:'React Fundamentals Quiz', passMark:60,
    questions:[
      {question:'What is JSX?', options:['A JS syntax extension','A CSS framework','A database','A testing lib'], correct:0, explanation:'JSX extends JavaScript syntax.'},
      {question:'Which hook handles side effects?', options:['useState','useEffect','useContext','useReducer'], correct:1, explanation:'useEffect handles side effects.'},
      {question:'What does useState return?', options:['A value','A setter','Array of [value,setter]','An object'], correct:2, explanation:'useState returns [value, setter].'},
      {question:'How to pass data parent→child?', options:['state','props','context','refs'], correct:1, explanation:'Props pass data down.'},
      {question:'What is the Virtual DOM?', options:['Real browser DOM','JS copy of DOM','CSS engine','SSR'], correct:1, explanation:'Virtual DOM is a lightweight JS representation.'},
    ]
  },
  {
    title:'Python Basics Quiz', passMark:70,
    questions:[
      {question:'How to create a variable?', options:['var x=5','int x=5','x=5','let x=5'], correct:2, explanation:'Simple assignment in Python.'},
      {question:'Which type is mutable?', options:['Tuple','String','List','Integer'], correct:2, explanation:'Lists are mutable.'},
      {question:'How to define a function?', options:['function f():','def f():','fun f():','void f():'], correct:1, explanation:'def keyword.'},
      {question:'What does len() return?', options:['Creates list','Length','Converts int','Loops'], correct:1, explanation:'len() returns length.'},
      {question:'String concat operator?', options:['&','.', '+','*'], correct:2, explanation:'+ concatenates strings.'},
    ]
  },
];

module.exports = async function autoSeed() {
  try {
    console.log('🌱 Auto-seeding database...');
    const createdUsers = [];
    for (const u of USERS) {
      const user = await User.create(u);
      createdUsers.push(user);
      console.log('  ✅ User:', user.email);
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
      console.log('  📚 Course:', course.title);
    }
    for (let i = 0; i < QUIZZES.length; i++) {
      await Quiz.create({ ...QUIZZES[i], course: createdCourses[i]._id });
    }
    console.log('✅ Auto-seed complete! Demo accounts ready.');
    console.log('   admin@eduverse.com / admin123');
    console.log('   sarah@eduverse.com / pass123');
    console.log('   alex@eduverse.com  / pass123');
  } catch (err) {
    console.error('❌ Auto-seed error:', err.message);
  }
};