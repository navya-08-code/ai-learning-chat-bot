/**
 * AI Learning Assistant - Simplified Application Logic
 * 
 * Manages chat history state, form event listeners, UI DOM updates,
 * and calls the Fetch API to speak with the Google Gemini API.
 */

// Select DOM Elements
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const typingIndicator = document.getElementById("typing-indicator");
const clearBtn = document.getElementById("clear-btn");

// Global array to maintain conversation history (essential for continuous chat context)
let conversationHistory = [];

// Quick warning alert if API key is not configured yet
if (!CONFIG || CONFIG.GEMINI_API_KEY === "YOUR_API_KEY_HERE" || CONFIG.GEMINI_API_KEY.trim() === "") {
    alert("Warning: Please configure your Gemini API Key in config.js to enable the chatbot!");
}

/**
 * Sends conversation memory to Google's Gemini API endpoint.
 * Uses async/await and Fetch API.
 * 
 * @returns {Promise<string>} - Text response from the model
 */
async function getAIResponse() {
    const url = `${CONFIG.API_BASE_URL}/${CONFIG.GEMINI_MODEL}:generateContent?key=${CONFIG.GEMINI_API_KEY}`;
    
    // Optional System instruction to guide the AI behavior/persona
    const systemInstruction = {
        parts: [{
            text: "You are a friendly and encouraging AI Learning Assistant. " +
                  "Help students understand topics easily. Use analogies and keep explanations concise. " +
                  "Format code blocks using ``` and bold text using **."
        }]
    };

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: conversationHistory,
            systemInstruction: systemInstruction
        })
    });

    if (!response.ok) {
        const errorDetails = await response.json().catch(() => ({}));
        throw new Error(errorDetails.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

/**
 * Adds a speech bubble in the chat display window.
 * 
 * @param {string} sender - 'user' or 'ai'
 * @param {string} text - Message text
 */
function appendMessage(sender, text) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", sender);

    const bubble = document.createElement("div");
    bubble.classList.add("message-bubble");

    if (sender === "ai") {
        // If message is from AI, apply simple markdown formatting
        bubble.innerHTML = formatSimpleMarkdown(text);
    } else {
        // Safe textContent assignment to prevent XSS from user inputs
        bubble.textContent = text;
    }

    messageDiv.appendChild(bubble);
    chatMessages.appendChild(messageDiv);

    // Auto-scroll the log container to the latest bubble
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Super simple regex markdown formatter for beginner review.
 * 
 * @param {string} text - Raw markdown response text
 * @returns {string} - Styled HTML string
 */
function formatSimpleMarkdown(text) {
    // Escape HTML symbols first to protect layout safety
    let cleanText = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Replace Markdown rules with HTML tags:
    return cleanText
        .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>") // Code blocks
        .replace(/`([^`\n]+)`/g, "<code>$1</code>")                  // Inline code
        .replace(/\*\*([\s\S]*?)\*\*/g, "<strong>$1</strong>")         // Bold text
        .replace(/^\s*[\-\*]\s+(.*)$/gm, "<li>$1</li>");              // Bullet points
}

// Form Submit Handler
chatForm.addEventListener("submit", async (e) => {
    e.preventDefault(); // Stop standard browser page refresh

    const text = userInput.value.trim();
    if (!text) return; // Prevent submitting empty entries

    // Reset input field
    userInput.value = "";

    // 1. Display User Message on right side
    appendMessage("user", text);

    // 2. Add message to local conversation memory
    conversationHistory.push({
        role: "user",
        parts: [{ text: text }]
    });

    // 3. Show "AI is typing..." indicator
    typingIndicator.classList.remove("hidden");

    try {
        // Check internet status
        if (!navigator.onLine) {
            throw new Error("You are offline. Please check your internet connection.");
        }

        // 4. Request response from Gemini API
        const aiResponse = await getAIResponse();

        // 5. Hide typing indicator
        typingIndicator.classList.add("hidden");

        // 6. Display AI response on left side
        appendMessage("ai", aiResponse);

        // 7. Add AI response to local conversation memory
        conversationHistory.push({
            role: "model",
            parts: [{ text: aiResponse }]
        });

    } catch (error) {
        typingIndicator.classList.add("hidden");
        
        // Show user-friendly error message in chat bubbles
        appendMessage("ai", `Error: ${error.message}`);
        
        // Clear last user prompt from memory to maintain conversational alignment
        conversationHistory.pop();
    }
});

// Clear conversation event handler
clearBtn.addEventListener("click", () => {
    if (confirm("Clear current conversation history?")) {
        conversationHistory = [];
        chatMessages.innerHTML = `
            <div class="message ai">
                <div class="message-bubble">
                    Chat history cleared! Ask me another question to begin again.
                </div>
            </div>
        `;
    }
});
