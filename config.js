/**
 * Configuration for the AI Learning Assistant Chatbot.
 * 
 * To make this chatbot work:
 * 1. Go to Google AI Studio (https://aistudio.google.com/) and get a free Gemini API key.
 * 2. Replace 'YOUR_API_KEY_HERE' below with your actual API key.
 * 3. Save this file and open index.html in any web browser!
 */

const CONFIG = {
    // Your Google Gemini API Key. Keep this key private!
    GEMINI_API_KEY: "",

    // The Gemini model to use. 'gemini-2.5-flash' is fast, efficient, and perfect for chat.
    GEMINI_MODEL: "gemini-2.5-flash",

    // API base URL for content generation
    API_BASE_URL: "https://generativelanguage.googleapis.com/v1beta/models"
};
