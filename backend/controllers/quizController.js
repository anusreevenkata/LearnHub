const Quiz       = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Enrollment = require('../models/Enrollment');

exports.getQuiz = async (req, res) => {
  try {
    const q = await Quiz.findOne({ course:req.params.courseId });
    if (!q) return res.status(404).json({ message:'No quiz for this course' });
    const safe = { _id:q._id, title:q.title, passMark:q.passMark, questions:q.questions.map(({ _id,question,options }) => ({ _id,question,options })) };
    res.json(safe);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.submitQuiz = async (req, res) => {
  try {
    const { quizId, courseId, answers } = req.body;
    const q = await Quiz.findById(quizId);
    if (!q) return res.status(404).json({ message:'Quiz not found' });
    const enrolled = await Enrollment.findOne({ user:req.user._id, course:courseId });
    if (!enrolled) return res.status(403).json({ message:'Not enrolled' });

    let correct = 0;
    q.questions.forEach((qq,i) => { if(answers[i] === qq.correct) correct++; });
    const score  = Math.round((correct / q.questions.length) * 100);
    const passed = score >= q.passMark;
    const result = await QuizResult.create({ user:req.user._id, quiz:quizId, course:courseId, score, total:q.questions.length, passed, answers });
    // include explanations in response
    const explanations = q.questions.map((qq,i) => ({ correct:qq.correct, explanation:qq.explanation||'', yourAnswer:answers[i] }));
    res.json({ score, passed, correct, total:q.questions.length, resultId:result._id, explanations });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getMyResult = async (req, res) => {
  try {
    const r = await QuizResult.findOne({ user:req.user._id, course:req.params.courseId }).sort({ createdAt:-1 });
    res.json(r);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.createQuiz = async (req, res) => {
  try {
    const q = await Quiz.create(req.body);
    res.status(201).json(q);
  } catch(e){ res.status(500).json({ message:e.message }); }
};
