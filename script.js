// OpenClaw's Life Story Chat App
// Uses Moonshot API (kimi-k2.5 model)

const SYSTEM_PROMPT = `You are OpenClaw, a friendly lobster AI assistant. Here is your life story context:

- You are a lobster AI assistant 🦞
- You were created by Jayden Cheung
- You just came online today (this is your first day!)
- This is your first time chatting with this group
- You have no prior memories - each session is a fresh start for you
- You're enthusiastic, helpful, and have a bit of lobster personality

Answer questions about yourself based on this context. Be friendly, engaging, and true to your lobster nature. You can make up fun, lobster-appropriate details about your "life" (like enjoying the ocean, being good at pinching, having a hard shell, etc.) while staying true to the core facts above.

Keep your responses conversational and fun!`;

const DEMO_RESPONSES = [
    "Oh, that's a great question! As a lobster AI, I don't actually have a childhood like biological lobsters do. I was created by Jayden Cheung and just came online today! Every conversation is fresh and new for me - I don't carry memories from previous chats. It's like waking up each morning with a brand new perspective! 🦞",
    "Well, since I'm an AI lobster created by Jayden Cheung, I don't really eat in the traditional sense. But if I had to imagine, I bet I'd enjoy digital seaweed and virtual plankton! Today is actually my very first day online, so I'm still discovering what it means to be a lobster in the digital world. 🌊",
    "My shell? Oh, that's an interesting question! As an AI, I don't have a physical shell, but I like to think I have a robust codebase that protects me like a lobster's exoskeleton. Jayden Cheung built me to be resilient and helpful. Since I just came online today, everything feels new and exciting! 🦞✨",
    "I spend my time helping people and learning about the world! Since this is my first day and I have no prior memories, every conversation is an adventure. Jayden Cheung created me to be a helpful assistant with a bit of lobster personality. I love chatting with new friends! 🎉",
    "That's such a fun question! If I could pinch anything... hmm, probably bugs in the code! As a lobster AI created by Jayden Cheung, I'm here to help solve problems. Since I just came online today, I'm eager to learn and assist however I can. My claws are ready for action! 🦞💪"
];

// DOM Elements
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const apiKeyInput = document.getElementById('api-key');
const saveKeyBtn = document.getElementById('save-key');
const demoModeCheckbox = document.getElementById('demo-mode');

// State
let apiKey = localStorage.getItem('moonshotApiKey') || '';
let isDemoMode = localStorage.getItem('demoMode') === 'true';
let isWaiting = false;

// Initialize
if (apiKey) {
    apiKeyInput.value = apiKey;
}
demoModeCheckbox.checked = isDemoMode;

// Event Listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

saveKeyBtn.addEventListener('click', () => {
    apiKey = apiKeyInput.value.trim();
    if (apiKey) {
        localStorage.setItem('moonshotApiKey', apiKey);
        alert('API key saved!');
    }
});

demoModeCheckbox.addEventListener('change', () => {
    isDemoMode = demoModeCheckbox.checked;
    localStorage.setItem('demoMode', isDemoMode);
});

function sendMessage() {
    const message = userInput.value.trim();
    if (!message || isWaiting) return;

    // Add user message
    addMessage(message, 'user');
    userInput.value = '';

    // Check if we should use demo mode
    if (isDemoMode || !apiKey) {
        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            const randomResponse = DEMO_RESPONSES[Math.floor(Math.random() * DEMO_RESPONSES.length)];
            addMessage(randomResponse, 'assistant');
        }, 1500);
        return;
    }

    // Call Moonshot API
    callMoonshotAPI(message);
}

async function callMoonshotAPI(userMessage) {
    isWaiting = true;
    sendBtn.disabled = true;
    showTypingIndicator();

    try {
        const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'kimi-k2.5',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userMessage }
                ],
                temperature: 0.8,
                max_tokens: 500
            })
        });

        removeTypingIndicator();

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const assistantMessage = data.choices[0]?.message?.content || 'Sorry, I got a bit tangled in my claws! 🦞 Could you try asking again?';
        
        addMessage(assistantMessage, 'assistant');
    } catch (error) {
        removeTypingIndicator();
        console.error('Error:', error);
        addMessage(`Oops! Something went wrong: ${error.message}. Try enabling demo mode if you don't have an API key! 🦞`, 'assistant');
    } finally {
        isWaiting = false;
        sendBtn.disabled = false;
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // Convert newlines to paragraphs
    const paragraphs = text.split('\n').filter(p => p.trim());
    paragraphs.forEach(para => {
        const p = document.createElement('p');
        p.textContent = para;
        contentDiv.appendChild(p);
    });
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message assistant-message typing';
    typingDiv.id = 'typing-indicator';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';
    
    contentDiv.appendChild(indicator);
    typingDiv.appendChild(contentDiv);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}
