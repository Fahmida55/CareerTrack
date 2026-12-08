const Skill = require('../models/Skill');
const Project = require('../models/Project');
const Roadmap = require('../models/Roadmap');
const Job = require('../models/Job');

// ফ্রি/বাই-ডিফল্ট স্মার্ট ক্যারিয়ার অ্যানালাইজার (যদি API Key না থাকে)
const generateSmartFallback = ({ user, skills, projects, roadmap, type, prompt }) => {
  const goal = user.careerGoal || 'Software Engineer';
  const userSkillNames = skills.map((s) => s.name.toLowerCase());

  const roleRequirements = {
    frontend: ['HTML/CSS', 'Tailwind CSS', 'JavaScript', 'React.js', 'TypeScript', 'Git'],
    backend: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST API', 'JWT Auth', 'Git'],
    data: ['Python', 'SQL', 'Excel', 'Pandas', 'Data Visualization', 'Statistics'],
    default: ['JavaScript', 'React.js', 'Node.js', 'MongoDB', 'Data Structures', 'Git'],
  };

  const lowerGoal = goal.toLowerCase();
  let required = roleRequirements.default;
  if (lowerGoal.includes('front')) required = roleRequirements.frontend;
  else if (lowerGoal.includes('back')) required = roleRequirements.backend;
  else if (lowerGoal.includes('data')) required = roleRequirements.data;

  const missingSkills = required.filter(
    (req) => !userSkillNames.some((us) => us.includes(req.toLowerCase().split('.')[0]))
  );

  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const completedRoadmap = roadmap.filter((m) => m.completed).length;

  if (type === 'skill-gap') {
    return `📊 Skill Gap Analysis for "${goal}":\n\n` +
      `• আপনার বর্তমান স্কিল সংখ্যা: ${skills.length}টি (${skills.map((s) => `${s.name} ${s.progress}%`).join(', ') || 'এখনো কোনো স্কিল যোগ করা হয়নি'})\n` +
      `• আপনার গোলের জন্য জরুরি কিন্তু এখনো লিস্টে নেই: ${
        missingSkills.length > 0 ? missingSkills.join(', ') : 'দারুণ! মূল স্কিলগুলো আপনার লিস্টে আছে।'
      }\n\n` +
      `✅ পরামর্শ: পরের ধাপে "${missingSkills[0] || 'System Design & Testing'}" স্কিলটি Skill Tracker-এ যোগ করে অনুশীলন শুরু করুন।`;
  }

  if (type === 'roadmap') {
    return `🗺️ Personalized Learning Roadmap for "${goal}":\n\n` +
      `১. Foundation: ${required.slice(0, 2).join(' ও ')} মজবুত করুন।\n` +
      `২. Core Stack: ${required.slice(2, 4).join(', ')} দিয়ে ছোট মিনি-অ্যাপ বানান।\n` +
      `৩. Real Projects: অন্তত ২–৩টি পূর্ণাঙ্গ প্রজেক্ট (যেমন CareerTracker) GitHub ও Vercel/Render-এ ডিপ্লয় করুন।\n` +
      `৪. Interview Prep: প্রতিদিন ১–২টি প্রবলেম সলভিং এবং মক ইন্টারভিউ প্র্যাকটিস করুন।\n\n` +
      `📌 বর্তমান স্ট্যাটাস: আপনার রোডম্যাপে ${completedRoadmap}/${roadmap.length}টি মাইলস্টোন সম্পন্ন হয়েছে।`;
  }

  if (type === 'project-ideas') {
    return `💡 Top Project Ideas for "${goal}":\n\n` +
      `১. AI-Powered Resume & Job Tracker (Auth + CRUD + PDF Export)\n` +
      `২. Real-Time Team Task & Kanban Board (Drag & Drop + MongoDB)\n` +
      `৩. E-Commerce Dashboard with Analytics Charts & Payment Flow\n\n` +
      `🚀 আপনার এখন ${projects.length}টি প্রজেক্ট আছে (${completedProjects}টি Completed)। প্রতিটি প্রজেক্টের GitHub এবং Live Demo লিংক যুক্ত করতে ভুলবেন না!`;
  }

  // General Career Suggestions / Custom prompt
  return `🤖 Career Assistant Insights for ${user.name} (${goal}):\n\n` +
    `${prompt ? `আপনার প্রশ্ন: "${prompt}"\n\n` : ''}` +
    `• আপনার প্রোফাইল সারাংশ: ${skills.length}টি স্কিল, ${projects.length}টি প্রজেক্ট এবং ${completedRoadmap}টি রোডম্যাপ ধাপ সম্পন্ন।\n` +
    `• পরবর্তী সেরা পদক্ষেপ:\n` +
    `  ১. যে স্কিলগুলোর প্রোগ্রেস ৭০%-এর কম, সেগুলো এই সপ্তাহে অনুশীলন করুন।\n` +
    `  ২. গ্যাপ থাকা স্কিল (${missingSkills.slice(0, 3).join(', ') || 'Advanced Concepts'}) শিখে প্রজেক্টে ব্যবহার করুন।\n` +
    `  ৩. Resume Builder থেকে আপডেটেড CV এক্সপোর্ট করে Job Tracker-এ অন্তত ৫টি কোম্পানিতে অ্যাপ্লাই করুন।`;
};

const askAI = async (req, res) => {
  try {
    const { type = 'suggestions', prompt = '' } = req.body;
    const user = req.user;

    const [skills, projects, roadmap, jobs] = await Promise.all([
      Skill.find({ user: user._id }),
      Project.find({ user: user._id }),
      Roadmap.find({ user: user._id }),
      Job.find({ user: user._id }),
    ]);

    const userContext = `
User Name: ${user.name}
Career Goal: ${user.careerGoal}
Skills: ${skills.map((s) => `${s.name} (${s.level}, ${s.progress}%)`).join(', ') || 'None yet'}
Projects: ${projects.map((p) => `${p.title} [${p.status}] (${p.techStack})`).join('; ') || 'None yet'}
Roadmap Progress: ${roadmap.filter((m) => m.completed).length}/${roadmap.length} completed
Job Applications: ${jobs.length} total
`;

    let taskInstruction = 'Give practical, personalized career suggestions and next steps.';
    if (type === 'skill-gap') {
      taskInstruction = 'Perform a clear Skill Gap Analysis comparing their current skills against their career goal. List missing skills and priority order.';
    } else if (type === 'roadmap') {
      taskInstruction = 'Create a clear step-by-step Learning Roadmap tailored to their career goal and current progress.';
    } else if (type === 'project-ideas') {
      taskInstruction = 'Suggest 3 strong portfolio project ideas with recommended tech stacks tailored to their goal.';
    } else if (prompt) {
      taskInstruction = `Answer the user's question directly and helpfully: "${prompt}"`;
    }

    const fullPrompt = `You are CareerTracker AI Assistant. Be concise, practical, and encouraging. Use clear bullet points.\n\n${userContext}\nTask: ${taskInstruction}`;

    // ১. যদি .env-এ GEMINI_API_KEY থাকে (Google AI Studio)
    if (process.env.GEMINI_API_KEY) {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': process.env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: fullPrompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return res.json({ reply: text, source: 'Gemini AI' });
        }
      }
    }

    // ২. যদি .env-এ OPENAI_API_KEY থাকে
    if (process.env.OPENAI_API_KEY) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: fullPrompt }],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          return res.json({ reply: text, source: 'OpenAI' });
        }
      }
    }

    // ৩. API Key না থাকলে বিল্ট-ইন স্মার্ট অ্যানালাইজার
    const fallbackReply = generateSmartFallback({
      user,
      skills,
      projects,
      roadmap,
      type,
      prompt,
    });

    res.json({ reply: fallbackReply, source: 'Smart Career Engine' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { askAI };