# AnimalEye-AI

## 🧠 Description
AnimalEye-AI is an AI-powered web application that identifies animals from images and provides useful information such as species, diet, lifespan, and danger level.

---

## 🚀 Features
- Upload image of any animal
- AI-based animal detection
- Shows species, diet, lifespan
- Displays danger level
- Fun facts included

---

## 🛠️ Tech Stack
- HTML, CSS, JavaScript (Frontend)
- Node.js (Backend)
- OpenRouter API (AI)

---

## 🔑 API Key Setup (IMPORTANT)

This project requires an API key to work.

### Step 1: Get API Key
Go to: https://openrouter.ai/

### Step 2: Add API Key in code

Open `server.js` and find this line:

```js
const OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY_HERE";
```

Replace with your actual key:

```js
const OPENROUTER_API_KEY = "sk-xxxxxxxxxxxxxxxx";
```

---

## ▶️ How to Run (VS Code)

### Step 1: Open project in VS Code

### Step 2: Open terminal and run:

npm install

### Step 3: Start server:

node server.js

### Step 4: Open browser:

http://localhost:3000

---

## 📸 Screenshot
(Add your project screenshot here)

---

## 🔮 Future Improvements
- Add offline model support
- Improve accuracy
- Add multiple API fallback system
