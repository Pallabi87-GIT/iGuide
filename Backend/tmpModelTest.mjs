import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();
const apiKey = process.env.GEMINI_API_KEY;
console.log('API key loaded:', !!apiKey);
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'text-bison@001' });
console.log('generateContent exists', typeof model.generateContent);
console.log('model object keys', Object.keys(model));
