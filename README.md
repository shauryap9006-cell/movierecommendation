# 🎬 MoodFlick — Mood-Based Movie Recommendations

![MoodFlick Splash](https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1200)

MoodFlick is a premium, cinematic web application that recommends movies based on your current emotional state. It uses a hybrid approach: a **Scikit-Learn Random Forest model** to find candidates and **Claude AI (Anthropic)** to provide smart, context-aware reasoning for each suggestion.

## ✨ Features

- **Emoji Mood Picker:** 8 custom mood categories with cinematic animations.
- **AI-Enhanced Recommendations:** Claude API re-ranks and explains why each movie matches your mood.
- **Premium UI:** Built with React + Tailwind CSS, featuring glassmorphism and gold accents.
- **Dynamic Animations:** High-end transitions powered by Framer Motion and GSAP.
- **TMDB Integration:** Live posters, ratings, and plot metadata.
- **Favourites & Reviews:** Save movies to your anonymous session and share your feedback.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP.
- **Backend:** Python, FastAPI, Motor (Async MongoDB).
- **Database:** MongoDB (Local).
- **ML:** Scikit-Learn (TF-IDF + Random Forest).
- **AI:** Claude 3.5 Sonnet API.

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js & npm
- MongoDB (running locally on port 27017)

### 2. Environment Setup
Create a `.env` file in the root directory:
```env
TMDB_API_KEY=your_tmdb_api_key
ANTHROPIC_API_KEY=your_claude_api_key
MONGO_URI=mongodb://localhost:27017/moodflick
```

### 3. Backend Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Train the ML model
python ml/train_model.py

# Start the FastAPI server
uvicorn backend.main:app --reload
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📂 Project Structure

```text
moodflick/
├── frontend/ (React + TS)
│   ├── src/components/ (Navbar, MoodCard, MovieCard)
│   ├── src/services/ (API axios layer)
│   └── src/App.tsx (Main logic)
├── backend/ (FastAPI)
│   ├── routes/ (API endpoints)
│   ├── services/ (ML, Claude, TMDB logic)
│   └── db/ (Mongo connection)
├── ml/
│   ├── data/ (Dataset CSVs)
│   └── saved_models/ (.pkl artifacts)
└── requirements.txt
```

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/recommend?mood={mood}` | Get AI-enhanced recommendations |
| GET | `/api/movie/{id}` | Get full movie details |
| POST | `/api/favourites` | Save to favourites |
| GET | `/api/favourites` | Get session favourites |

## ⚖️ License
MIT License. Created by MoodFlick Team.
