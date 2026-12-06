# MediSense AI 🏥

**An AI-Powered Healthcare Management Web Application**

MediSense AI is a healthcare management web application designed to provide users with a simple platform to manage health records, appointments, and access an AI-powered health information assistant.

## 🌐 Live Demo

**Frontend:** https://medisense-ai-health-app.netlify.app

**Backend:** https://medisense-ai-backend-mbs9.onrender.com

## 📌 Project Overview

MediSense AI aims to make basic healthcare information and record management more accessible through a user-friendly web application.

The application combines a responsive frontend, a Node.js backend, and a Supabase database to provide essential healthcare management features.

## ✨ Features

- **User Authentication:** User registration and login.
- **Health Dashboard:** A central dashboard for accessing application features.
- **Health Records:** Add and store health record information.
- **Appointment Management:** Add and view appointment details.
- **AI Health Assistant:** Provides educational responses to general health-related questions.
- **Database Integration:** Stores user records and appointments using Supabase.
- **Responsive Interface:** Designed for convenient access through a web browser.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Webpage structure |
| CSS | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Supabase | Authentication and database |
| Netlify | Frontend deployment |
| Render | Backend deployment |
| Git & GitHub | Version control and source code hosting |

## 📂 Project Structure

```text
MediSense-AI/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── records.html
│   ├── records.js
│   ├── appointments.html
│   ├── appointments.js
│   ├── assistant.html
│   └── assistant.js
│
├── backend/
│   ├── server.js
│   ├── supabase.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/jayanthiyadav/MediSense-AI.git
```

### 2. Open the project folder

```bash
cd MediSense-AI
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder.

Add your own Supabase project credentials:

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Do not upload your `.env` file or secret credentials to GitHub.

### 5. Start the backend

```bash
npm run dev
```

The backend will run locally at:

```text
http://localhost:5000
```

### 6. Run the frontend

Open `frontend/index.html` using a local development server such as the VS Code Live Server extension.

## 🗄️ Database

MediSense AI uses Supabase for authentication and database management.

Main database tables:

- **health_records:** Stores health record information associated with authenticated users.
- **appointments:** Stores appointment details associated with authenticated users.

Row Level Security (RLS) policies help restrict access to each user's own records.

## 🚀 Deployment

The application is deployed using:

- **Netlify:** Frontend hosting.
- **Render:** Backend hosting.
- **Supabase:** Authentication and database services.

## 🎯 Project Objective

The main objective of MediSense AI is to develop a user-friendly healthcare management platform that combines web technologies, database management, and AI-based educational assistance.

## 🔮 Future Enhancements

- Interactive dashboard charts and statistics.
- Improved AI assistant capabilities.
- Health record editing and deletion.
- Appointment reminders.
- Enhanced user profile management.
- Additional accessibility and responsive design improvements.

## ⚠️ Disclaimer

MediSense AI is an educational project and prototype. The AI Assistant provides general educational information only. It is not a substitute for professional medical advice, diagnosis, or treatment.

## 👩‍💻 Developer

**Jayanthi Yadav**

GitHub: https://github.com/jayanthiyadav

---

**MediSense AI – Making Healthcare Information More Accessible Through Technology.**
