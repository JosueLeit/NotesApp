# 📝 Notes Taking App

![Django](https://img.shields.io/badge/Backend-Django-092E20?style=for-the-badge&logo=django)
![Next.js](https://img.shields.io/badge/Frontend-Next.js-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Styling-TailwindCSS-38B2AC?style=for-the-badge&logo=tailwindcss)
![Auth](https://img.shields.io/badge/Auth-Session%20%2B%20CSRF-blue?style=for-the-badge)
![Voice](https://img.shields.io/badge/Voice-Web%20Speech%20API-red?style=for-the-badge)

A modern full-stack notes-taking application built with **Django (backend)** and **Next.js 16 (App Router)** featuring real-time auto-save, category filtering, and browser-based voice dictation.

---

# 🚀 Features

- 🔐 Email & password authentication
- ⚡ Automatic note creation (no manual save)
- 💾 Debounced auto-save (PATCH updates)
- 🎨 Category-based colored UI
- 📅 Smart date formatting
- 🧠 Voice dictation into focused input
- ✨ Custom animated UI components
- 📊 Optimized backend aggregation endpoints

---

# ⚙️ Tech Stack

## Backend
- Django
- Django REST Framework
- Session-based authentication
- CSRF protection
- Aggregation queries

## Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Web Speech API

---

# 📂 Project Structure

    project-root/
    │
    ├── backend/
    │ ├── manage.py
    │ ├── .venv/
    │ ├── notes/
    │ ├── backend/
    │ └── db.sqlite3
    │
    └── frontend/
    ├── src/
    │ ├── app/
    │ ├── components/
    │ ├── lib/
    │ └── types/
    ├── tailwind.config.js
    ├── postcss.config.mjs
    └── package.json

---

# ⚙️ Installation

---

## 1️⃣ Backend Setup

### Requirements
- Python 3.10+
- pip
- virtualenv (recommended)
### Setup

```bash
cd backend
python -m venv venv
.venv\Scripts\activate  # Windows
# source .venv/bin/activate  (For Mac/Linux)

pip install -r requirements.txt
python manage.py migrate

```


To start server:

```bash
python manage.py runserver
```
To start Test:
```bash
coverage run manage.py test
```
To start Coverage:
```bash
coverage report -m
```
Backend runs at:

```bash
http://localhost:8000
```


## 2️⃣ Frontend Setup

### Requirements
- Node.js 18+
- npm
### Install & Run

```bash
cd frontend
npm install
```
To start frontend:
```bash
npm run dev
```
To start Test:
```bash
npm test
```
To start coverage:
```bash
npm run test:coverage
```
Frontend runs at:

```bash
http://localhost:3000
```

## ⚠️ Voice recognition works best when:

- Using `http://localhost`
- Or HTTPS
- Avoid LAN IP addresses (browser restrictions may block microphone)

---

# 🔐 Authentication Flow

- Cookie-based session authentication
- CSRF token required
- `/auth/me` endpoint used for auth validation
- Protected routes redirect unauthenticated users

### Design Decision:
Session-based auth was chosen for seamless Djnago integration and secure CSRF handling.
---

# 💾 Auto-Save Strategy

- Notes created immediately on click
- No manual save button
- Debounced PATCH updates
- Optimistic UI updates
- only `title`, `content`, `category` sent to backend

### Design Decision:
Reduces unnecessary API calls while preserving real-time user experience.
---

# 🎨 UI & Design Decisions

- Global background color: `#FAF1E3`
- Headline font: Inria Serif
- Custom category dropdown (not native select)
- SVG-based UI icons
- 50% opacity background using RGBA conversion
- Pixel-accurate Figma implementation
- Smooth animated voice widget
---
# 🎙 Voice Dictation System
### Implementation
- Web Speech API (browser-based)
- Animated open/close control
- Real-time interim transcript display
- Final speech segments appended to focused input
- Focus-aware insertion (Title or Content field)
### Key Technical Decision
Instead of inserting the full running transcript: 
- Only finalized speech chunks are appended
- Prevents duplicate text on focus change
- No forced recognition restart
- Smooth UX across field switching

---

# 📊 Category Count Optimization

Backend endpoint:

```bash
GET /api/notes/count
```
Uses Django aggregation:
```bash
Note.objects.filter(user = request.user).aggregate(
    total=Count("id")
)
```

### Design Decision
Server-side aggregation prevents unnecessary frontend computation.

---

# 🧠 Engineering Decisions Summary
| Area     | Decision              | Reason                    |
|----------|-----------------------|---------------------------|
| Auth     | Session + CSRF        | Clean Django integration  |
| Save     | Debounced PATCH       | Prevent API overload      |
| Voice    | Final chunk insertion | Avoid duplication         |
| UI       | Custom dropdown       | Design accuracy           |
| Styling  | Tailwind CSS          | Fast iteration            |
| State    | Optimistic updates    | Better UX                 |

---

# ⚠️ Known Constraints
- Voice recognition works best in Chrome / Edge
- Microphone permission required
- Limited support on insecure origins
- Browser-based speech only (no server transcription)
---

# 🔮 Future Improvements
- Cursor-position voice insertion
- Backend speech processing (e.g., Whisper API)
- Rich text editor
- Search functionality
- Pagination
- Dark mode
- PWA support
- Undo delete functionality
---
# 🎬 Video Introduction
https://www.loom.com/share/270f1b4ed43e4d2180bb1c867df7f31d