# 🚀 StudySlate AI — Interactive AI Whiteboard Tutor

StudySlate AI is an AI-powered learning platform designed to help students understand difficult concepts through interactive explanations, visual learning, and AI assistance.

Built using Node.js, Express, and Google's Gemini API, StudySlate helps students learn smarter instead of simply memorizing answers.

## ✨ Features

### 1. AI Whiteboard Tutor
- Ask questions and receive AI-powered explanations.
- Upload images of notes and questions.
- Get step-by-step explanations.
- Support for multiple languages.

### 2. Multiple Learning Modes
- **Topic Mode:** Understand concepts with clear explanations.
- **Exam Prep Mode:** Prepare for examinations.
- **Homework Mode:** Get help understanding academic problems.

### 3. EduSim AI — Interactive STEM Labs

StudySlate integrates EduSim AI to provide interactive learning experiences.

Available features:
- Physics Lab — Projectile Motion
- Electronics Lab — Ohm's Law
- Mathematics Lab — Equations
- Smart Quiz Engine
- AI Learning Assistant
- Progress Tracker

Students can explore scientific and mathematical concepts through interactive simulations and learning activities.

## 🛠️ Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Google Gemini API
- Chart.js

## 📂 Project Structure

```text
StudySlate-AI/
│
├── edusim/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── vendor/
│
├── index.html
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/piyush9045/StudySlate-AI.git
```

### 2. Open the project folder

```bash
cd StudySlate-AI
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your own Gemini API key.

### 5. Start the application

```bash
npm start
```

### 6. Open in browser

```text
http://localhost:5000
```

EduSim AI is accessible through the **Launch EduSim AI** button on the StudySlate homepage.

## 🔐 Security

- API keys are stored in environment variables.
- `.env` is excluded from Git using `.gitignore`.
- Never publish your API key in a public repository.

## 🎯 Project Goal

The goal of StudySlate AI is to make education more interactive, accessible, and understandable by combining AI-powered tutoring with practical STEM simulations.

**Learn by understanding. Explore by experimenting.**