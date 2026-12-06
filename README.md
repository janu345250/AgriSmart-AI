# 🌱 AgriSmart AI

### Smart Agriculture. Smarter Decisions.

AgriSmart AI is an AI-powered smart agriculture platform designed to support farmers with intelligent agricultural insights, crop recommendations, disease detection, fertilizer guidance, irrigation support, weather information, and market insights.

The project combines machine learning, web technologies, and agricultural data to help make farming decisions more informed and accessible.

## ✨ Features

- **Crop Recommendations:** Machine-learning-based crop recommendation.
- **Plant Disease Detection:** AI-based crop disease detection.
- **Fertilizer Advisory:** Fertilizer recommendations to support crop growth.
- **Soil Insights:** Soil-related information and management.
- **Smart Irrigation:** Irrigation management support.
- **Weather Information:** Weather-related agricultural insights.
- **Market Insights:** Agricultural market information.
- **AI Chatbot:** Interactive agricultural assistance.
- **Farm Management:** Manage farm-related information and activities.
- **Reports:** Generate agricultural reports.
- **Task Management:** Organize farming activities.
- **User Authentication:** User login and authentication functionality.

## 🛠️ Technology Stack

### Frontend
- React 19
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Recharts
- Leaflet

### Backend
- Python
- Flask
- Flask-SQLAlchemy
- Flask-JWT-Extended
- Flask-CORS

### Machine Learning
- Scikit-learn
- NumPy
- Joblib
- Pillow

### Database
- SQLite (default configuration)
- PostgreSQL support

## 📁 Project Structure

```text
AgriSmart-AI/
│
├── backend/
│   ├── ml/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── app.py
│   ├── run.py
│   ├── seed_data.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
│
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/janu345250/AgriSmart-AI.git
cd AgriSmart-AI
```

### 2. Set up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python run.py
```

Backend URL:

`http://127.0.0.1:5000`

### 3. Set up the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 🔐 Environment Configuration

The backend includes an `.env.example` file.

For integrations requiring API credentials, configure your environment variables locally. Never commit actual API keys, passwords, or secret credentials to GitHub.

## 🎯 Project Objective

The objective of AgriSmart AI is to explore how artificial intelligence, machine learning, and modern web development can contribute to smarter agricultural practices and accessible farming assistance.


⭐ If you find this project interesting, consider giving the repository a star!

**AgriSmart AI — Empowering Agriculture Through Intelligence.** 🌱
