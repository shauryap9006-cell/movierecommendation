# 🎬 MoodFlick — Mood-Based Movie Recommendation App
## Product Requirements Document (PRD)

**Version:** 1.0  
**Date:** April 17, 2026  
**Status:** Draft  
**Deployment Target:** Localhost (Development)

---

## 1. Product Overview

### 1.1 Product Summary
MoodFlick is a web application that recommends movies based on the user's current emotional mood. It combines a trained ML model (scikit-learn) with Claude AI to deliver smart, context-aware movie recommendations. Users interact through an emoji-based mood picker and receive rich movie cards with posters, ratings, genres, and sharing options — all without needing to log in.

### 1.2 Problem Statement
Users often don't know what movie to watch. Existing platforms recommend based on watch history or genre, but not on how the user *feels right now*. MoodFlick bridges that gap by making mood the primary input.

### 1.3 Goals
- Provide instant, mood-aware movie recommendations
- Display rich movie info (poster, genre, rating, plot) via TMDB API
- Allow users to search, filter, rate, review, save, and share movies
- Run entirely on localhost with no user authentication required

---

## 2. Target Users

| User Type | Description |
|---|---|
| Casual Viewer | Wants a quick movie suggestion based on how they feel |
| Movie Enthusiast | Wants to explore mood-based categories and filter by genre |
| Reviewer | Wants to rate and write reviews for watched movies |

---

## 3. Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript | Lightweight, no framework overhead |
| Backend | Python + FastAPI | Best for ML integration, async, fast |
| Database | MongoDB (local) | Flexible schema for reviews & favourites |
| ML Model | scikit-learn (TF-IDF + cosine similarity or classifier) | Trained on IMDb Kaggle CSV |
| AI Layer | Claude API (claude-sonnet) | Enhances recommendations with context |
| Movie Data | TMDB API (free tier) | Posters, trailers, ratings, metadata |
| Dataset | IMDb dataset (Kaggle CSV) | Base data for mood-genre mapping & training |

---

## 4. Supported Moods

The app will support all 8 mood categories:

| Emoji | Mood | Example Genres Mapped |
|---|---|---|
| 😄 | Happy / Excited | Comedy, Animation, Family |
| 😢 | Sad / Melancholy | Drama, Romance, Indie |
| 😠 | Angry / Frustrated | Action, Crime, Martial Arts |
| 💕 | Romantic / Lovey | Romance, Drama, Chick Flick |
| 😱 | Scared / Thriller-seeking | Horror, Thriller, Suspense |
| 😴 | Bored / Need Adventure | Adventure, Sci-Fi, Fantasy |
| 😌 | Relaxed / Chill | Documentary, Slice of Life, Comedy |
| 💪 | Motivated / Inspired | Biography, Sports, Self-help Drama |

---

## 5. Features & Requirements

### 5.1 Core Features

#### F1 — Emoji Mood Picker (Home Page)
- Display 8 large, animated emoji mood cards on landing page
- Clicking a mood triggers the recommendation engine
- Visual feedback (glow, scale animation) on selection

#### F2 — Movie Recommendations
- Show minimum 10 recommended movies per mood
- Each movie card must include:
  - Movie poster (via TMDB API)
  - Title + Release Year
  - Genre tags
  - IMDb Rating
  - Short plot summary (truncated to 2 lines)
  - "Save" button (heart icon)
  - "Share" button
- Cards arranged in responsive grid (4 cols desktop, 2 tablet, 1 mobile)

#### F3 — Recommendation Engine (ML + AI Hybrid)
- **Stage 1 — ML Model:**
  - Trained on IMDb Kaggle CSV using scikit-learn
  - Input: mood label
  - Output: ranked list of movie IDs/titles
  - Algorithm: TF-IDF vectorizer on plot/description + mood classifier (Random Forest or Logistic Regression)
  - Model saved as `.pkl` file and loaded by FastAPI
- **Stage 2 — Claude AI Enhancement:**
  - Pass top ML results + mood context to Claude API
  - Claude re-ranks, filters, and explains recommendations
  - Adds a short personalized reason like: *"Since you're feeling adventurous, you'll love the non-stop pace of..."*

#### F4 — Search Bar
- Global search bar in the header
- Search by movie title, genre, or actor
- Results fetched from TMDB API + local MongoDB cache
- Debounced input (300ms) to avoid excessive API calls

#### F5 — Filter by Genre
- Horizontal scrollable genre pill filter bar
- Genres: Action, Comedy, Drama, Horror, Romance, Sci-Fi, Thriller, Animation, Documentary, Adventure, Biography, Fantasy
- Filters apply on top of current mood results
- Multi-select supported

#### F6 — Save Favourites
- Heart icon on each movie card
- Saved movies stored in MongoDB (`favourites` collection) keyed by `localStorage` user session ID (anonymous)
- Dedicated "My Favourites" page accessible from nav
- Remove from favourites option

#### F7 — Rating & Review System
- Star rating (1–5) on each movie detail page
- Text review box (max 500 characters)
- Reviews stored in MongoDB (`reviews` collection)
- Display average rating + all reviews on movie detail page
- Timestamp shown on each review

#### F8 — Share Recommendations
- Share button on each movie card
- Options: Copy link, Share to WhatsApp, Share to Twitter/X
- Shareable URL format: `http://localhost:5000/movie/{tmdb_id}`
- Page renders movie details even when accessed directly via URL

---

## 6. Page Structure / Sitemap

```
/                    → Home (Mood Picker)
/recommendations     → Mood results page
/movie/:id           → Movie detail page (poster, info, reviews, rating)
/favourites          → Saved movies page
/search?q=           → Search results page
```

---

## 7. API Design (FastAPI Backend)

### Base URL: `http://localhost:8000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/recommend?mood={mood}` | Get ML + AI movie recommendations by mood |
| GET | `/movie/{tmdb_id}` | Get full movie details from TMDB + local DB |
| GET | `/search?q={query}` | Search movies by title/genre/actor |
| POST | `/favourites` | Save a movie to favourites |
| DELETE | `/favourites/{tmdb_id}` | Remove from favourites |
| GET | `/favourites` | Get all saved favourites (by session) |
| POST | `/reviews` | Submit a rating + review |
| GET | `/reviews/{tmdb_id}` | Get all reviews for a movie |

---

## 8. Database Schema (MongoDB)

### Collection: `favourites`
```json
{
  "_id": "ObjectId",
  "session_id": "string",
  "tmdb_id": "integer",
  "title": "string",
  "poster_path": "string",
  "saved_at": "datetime"
}
```

### Collection: `reviews`
```json
{
  "_id": "ObjectId",
  "tmdb_id": "integer",
  "session_id": "string",
  "rating": "integer (1-5)",
  "review_text": "string",
  "created_at": "datetime"
}
```

### Collection: `movies_cache`
```json
{
  "_id": "ObjectId",
  "tmdb_id": "integer",
  "title": "string",
  "genres": ["string"],
  "overview": "string",
  "poster_path": "string",
  "vote_average": "float",
  "release_date": "string",
  "mood_tags": ["string"],
  "cached_at": "datetime"
}
```

---

## 9. ML Model Specification

### 9.1 Dataset
- Source: IMDb dataset from Kaggle (CSV)
- Expected columns used: `title`, `genre`, `description`/`overview`, `rating`, `year`
- Mood labels to be mapped manually or via keyword tagging on genres/descriptions

### 9.2 Training Pipeline
```
CSV Load → Data Cleaning → Mood Label Assignment → 
TF-IDF Vectorization (on overview + genre) → 
Train Classifier (Random Forest) → 
Evaluate (accuracy, F1) → Save model as model.pkl
```

### 9.3 Model Files
| File | Description |
|---|---|
| `model.pkl` | Trained scikit-learn classifier |
| `vectorizer.pkl` | Fitted TF-IDF vectorizer |
| `label_encoder.pkl` | Mood label encoder |
| `train_model.py` | Script to retrain the model |

---

## 10. Claude AI Integration

- **When called:** After ML model returns top 20 candidates
- **Input to Claude:** Mood label + list of top 20 movie titles + their plots
- **Output from Claude:** Top 10 re-ranked movies with a short personalized reason per movie
- **Model used:** `claude-sonnet-4-20250514`
- **API key storage:** `.env` file (never committed to version control)

---

## 11. TMDB API Integration

- **Base URL:** `https://api.themoviedb.org/3`
- **Used endpoints:**
  - `GET /search/movie?query=` — search
  - `GET /movie/{id}` — full details
  - `GET /movie/{id}/images` — posters
- **Poster URL format:** `https://image.tmdb.org/t/p/w500/{poster_path}`
- **API Key:** Free registration at themoviedb.org → stored in `.env`

---

## 12. Frontend Design Direction

- **Aesthetic:** Dark cinematic theme — deep navy/black backgrounds, gold accents, film-grain texture overlay
- **Typography:** Display font (e.g. Playfair Display) for headings + clean sans-serif for body
- **Animations:** Mood cards with hover glow, movie cards with slide-in on load, smooth page transitions
- **Responsive:** Mobile-first, fully responsive across all screen sizes
- **No frameworks:** Pure HTML, CSS (custom properties), Vanilla JS

---

## 13. Folder Structure

```
moodflick/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   ├── api.js
│   │   └── ui.js
│   └── assets/
│       └── icons/, images/
│
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── routes/
│   │   ├── recommend.py
│   │   ├── movies.py
│   │   ├── favourites.py
│   │   └── reviews.py
│   ├── services/
│   │   ├── ml_service.py    # Load model, run predictions
│   │   ├── claude_service.py # Claude API calls
│   │   └── tmdb_service.py  # TMDB API calls
│   ├── models/
│   │   └── schemas.py       # Pydantic models
│   └── db/
│       └── mongo.py         # MongoDB connection
│
├── ml/
│   ├── train_model.py
│   ├── data/
│   │   └── imdb_dataset.csv
│   └── saved_models/
│       ├── model.pkl
│       ├── vectorizer.pkl
│       └── label_encoder.pkl
│
├── .env                     # API keys (never commit)
├── requirements.txt
└── README.md
```

---

## 14. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Recommendation response time | < 3 seconds |
| TMDB poster load time | < 2 seconds |
| ML model inference time | < 500ms |
| Mobile responsiveness | All screen sizes ≥ 320px |
| Browser support | Chrome, Firefox, Edge (latest) |

---

## 15. Development Phases

### Phase 1 — ML Model (Week 1)
- [ ] Clean and explore IMDb CSV
- [ ] Map mood labels to movies
- [ ] Train and evaluate model
- [ ] Save model files

### Phase 2 — Backend API (Week 2)
- [ ] Set up FastAPI project
- [ ] Connect MongoDB
- [ ] Build `/recommend`, `/movie`, `/search` endpoints
- [ ] Integrate ML model + Claude API
- [ ] Integrate TMDB API

### Phase 3 — Frontend (Week 3)
- [ ] Build home page with mood picker
- [ ] Build recommendations grid page
- [ ] Build movie detail page
- [ ] Build favourites page
- [ ] Build search results page
- [ ] Connect all pages to backend API

### Phase 4 — Polish & Test (Week 4)
- [ ] Add animations and transitions
- [ ] Test all features end-to-end
- [ ] Fix bugs and edge cases
- [ ] Write README with setup instructions

---

## 16. Environment Variables (.env)

```
TMDB_API_KEY=your_tmdb_api_key_here
ANTHROPIC_API_KEY=your_claude_api_key_here
MONGO_URI=mongodb://localhost:27017/moodflick
```

---

*End of PRD — MoodFlick v1.0*
