const express = require('express');
const { authMiddleware } = require('../middleware');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const { Configuration, OpenAIApi } = require('openai');

const router = express.Router();

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// Generate a unique quiz for the user
router.get('/generate', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User  not found' });

    // Collect quiz IDs user has taken
    const takenQuizIds = user.quizzesTaken.map(q => q.quizId);

    // Prompt OpenAI to generate a unique quiz (5 questions, MCQ)
    const prompt = `
Generate a unique 5-question multiple choice quiz about planting plants.
Each question should have 4 options and one correct answer.
Avoid repeating quizzes with IDs: ${takenQuizIds.join(', ') || 'none'}.
Return the quiz in JSON format like:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["option1", "option2", "option3", "option4"],
      "answer": "correct option"
    },
    ...
  ]
}
`;

    const completion = await openai.createChatCompletion({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
    });

    let quizData;
    try {
      quizData = JSON.parse(completion.data.choices[0].message.content);
    } catch (e) {
      return res.status(500).json({ message: 'Failed to parse quiz data from AI' });
    }

    // Save quiz to DB
    const quiz = new Quiz({ questions: quizData.questions });
    await quiz.save();

    // Add quiz to user's taken quizzes
    user.quizzesTaken.push({ quizId: quiz._id.toString(), date: new Date() });
    await user.save();

    res.json({ quizId: quiz._id, questions: quiz.questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating quiz' });
  }
});

// Get quiz by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;