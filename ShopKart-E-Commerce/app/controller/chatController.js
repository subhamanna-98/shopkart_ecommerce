const { GoogleGenerativeAI } = require("@google/generative-ai");
const Chat = require("../models/chatModel");
const Product = require("../models/Product");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateWithRetry(model, prompt, retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      const result = await model.generateContent(prompt);
      return result;
    } catch (error) {
      if ((error.status === 503 || error.message?.includes('503') || error.message?.includes('overloaded')) && i < retries - 1) {
        console.warn(`AI is busy (503). Retrying attempt ${i + 2} in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; 
      } else {
        throw error;
      }
    }
  }
}

class ChatController {
  static async handleMessage(req, res) {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ success: false, reply: "Please provide a message." });
      }
     
      const products = await Product.find({}).limit(10); 
      
      const productList = products.map(p => `- Name: ${p.name}, Price: ${p.price}, Description: ${p.description || 'N/A'}`).join('\n');

      const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
      
      const prompt = `
        You are a helpful and smart assistant for ShopKart e-commerce website. 
        Here is the list of available products in our store:
        ${productList}

        User says: "${message}". 
        Based on our store's product list above, give a helpful, accurate response. If they ask for the best product, suggest one from this list and explain why.
      `;

      
      const result = await generateWithRetry(model, prompt);
      const aiReply = result.response.text();

      await Chat.create({ message, reply: aiReply });

      return res.status(200).json({ success: true, reply: aiReply });
    } catch (error) {
      console.error("AI Error:", error);
      return res.status(500).json({ success: false, reply: "AI service is currently busy. Please try again." });
    }
  }
}

module.exports = ChatController;