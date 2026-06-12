# AstroCRM 🌌✨
> **AI-Powered CRM for Modern Astrologers**
>
> A beautiful, premium SaaS dashboard designed for astrologers to manage client profiles, consultation history, schedules, follow-ups, and AI-generated insights. 

---

## 🌟 Key Features

- 👤 **Client Management**: Track full client details, birth charts, transit notes, and contact details.
- 📅 **Smart Appointments**: Schedule, update, and manage consultation sessions with an elegant calendar layout.
- 🔮 **Astrological Consultations**: Record detailed consultation logs, remedies prescribed, and planetary transits.
- 🤖 **Groq-Powered AI Assistant**:
  - **Consultation Summaries**: Condense long notes into organized bullet points.
  - **Client Briefs**: Generate instant chart reviews and transit focus areas before a meeting.
  - **Remedy/Follow-up Suggester**: Predict and suggest appropriate follow-up actions and dates based on the consultation notes.
  - **AI Insights Dashboard**: Global trends of top issues (e.g. career Saturn transits, relationship Venus blockages) affecting your clientele.
- 📊 **Analytics Dashboard**: Beautiful HSL charts (using Recharts) to analyze monthly appointments, client demographics, and popular consultation types.
- 🔑 **Secure Authentication**: Built-in JWT-based authentication for astrologer accounts.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (via Vite)
- **Routing**: React Router 7
- **Styling**: Vanilla CSS (Premium Astrology Theme: Dark Mode with Royal Purple, Deep Indigo, Amber accents, Glassmorphism, and responsive design)
- **Icons**: Lucide React
- **Charts**: Recharts
- **API Client**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (local dev) or PostgreSQL (Neon/production support via SQLAlchemy)
- **ORM**: SQLAlchemy
- **AI Engine**: Groq SDK (`llama-3.1-8b-instant` / `mixtral-8x7b-32768`)
- **Security**: JWT tokens, OAuth2 Password Bearer, bcrypt hashing

---

## 📂 Project Structure

```
AstroCRM/
├── backend/
│   ├── app/
│   │   ├── core/         # Security, JWT configs
│   │   ├── models/       # SQLAlchemy tables (User, Client, Appointment, etc.)
│   │   ├── routes/       # FastAPI route endpoints
│   │   ├── schemas/      # Pydantic schemas (Request/Response validation)
│   │   ├── services/     # Groq AI Service integration
│   │   ├── database.py   # DB connection & Session setting
│   │   └── main.py       # FastAPI Entrypoint
│   ├── requirements.txt  # Python requirements
│   ├── seed.py           # Database seeder script
│   └── .env              # Backend environment configuration
└── frontend/
    ├── src/
    │   ├── assets/       # Static assets
    │   ├── context/      # AuthState Context provider
    │   ├── layouts/      # App layout wrapper (Sidebar + Header)
    │   ├── pages/        # Dashboard, Clients, Appointments, Insights, etc.
    │   ├── services/     # API Client services
    │   ├── App.jsx       # Routing & main controller
    │   └── index.css     # CSS reset and Design Tokens (Colors, variables)
    ├── package.json      # NPM dependencies & scripts
    └── vite.config.js    # Vite configuration
```

---

## 🚀 Setup & Installation

Follow these steps to run the application locally.

### 1. Prerequisites
- **Python**: version `3.8+`
- **Node.js**: version `18+`
- **Groq API Key**: Obtain from [Groq Console](https://console.groq.com/)

---

### 2. Backend Setup

1. **Navigate to the backend folder**:
   ```bash
   cd backend
   ```

2. **Create a Python Virtual Environment**:
   ```bash
   python -m venv venv
   ```

3. **Activate the Virtual Environment**:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     source venv/bin/activate
     ```

4. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure Environment Variables**:
   Create a `.env` file in the `backend/` folder (or edit the existing one) with the following fields:
   ```ini
   DATABASE_URL=sqlite:///./astrocrm.db
   SECRET_KEY=generate-a-secure-random-key-here
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   GROQ_API_KEY=your_groq_api_key_here
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   AUTO_CREATE_TABLES=false
   ```

   If you use SQLite locally, the backend creates tables automatically. For PostgreSQL, set `AUTO_CREATE_TABLES=true` only if you want the app to create missing tables on startup.

6. **Seed the Database**:
   Initialize database tables and generate demo clients, consultations, appointments, and follow-ups:
   ```bash
   python seed.py
   ```

7. **Run the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend API will run at `http://localhost:8000`. You can visit `http://localhost:8000/docs` to view the interactive Swagger API documentation.

---

### 3. Frontend Setup

1. **Navigate to the frontend folder**:
   ```bash
   cd ../frontend
   ```

2. **Install Packages**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the `frontend/` directory:
   ```ini
   VITE_API_URL=http://localhost:8000
   ```

   The frontend API client reads `VITE_API_URL`, and the backend reads `CORS_ORIGINS` to allow the frontend origin during local development.

4. **Run Vite Dev Server**:
   ```bash
   npm run dev
   ```
   The React app will start at `http://localhost:5173`. Open this URL in your web browser.

---

## 🔐 Demo Credentials

Use the following login credentials to access the pre-seeded demo environment:
- **Email**: `astrologer@demo.com`
- **Password**: `password123`

---

## 🎨 Design Theme & Aesthetics

AstroCRM is designed to mimic premium spiritual-astrological interfaces (inspired by modern SaaS platforms like `humarapandit.com`).
- **Color Palette**: Royal Indigo & Midnight Purple base, Golden/Amber highlights, Emerald accent for active status, Rose accent for cancellations/reminders.
- **Glassmorphism**: Soft background blurs and card borders that pop against deep stellar gradients.
- **Micro-Animations**: Hover highlights, sidebar slide-overs, and sparkling loading states for AI responses.
