const OpenAI = require('openai');
const Chat = require('../models/Chat.model');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const chatWithGPT = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.userId;
    console.log("Processing chat request for user:", userId);

    const completion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: message }],
      model: "gpt-3.5-turbo",
      max_tokens: 150
    });

    const response = completion.choices[0].message.content;
    console.log("ChatGPT response:", response);

    res.json({ message: response });

  } catch (error) {
    console.error("ChatGPT Error:", error);
    res.status(500).json({ 
      error: "Lỗi hệ thống, vui lòng thử lại sau"
    });
  }
};

module.exports = { chatWithGPT };
