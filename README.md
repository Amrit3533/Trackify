# 📌 Trackify — Full Stack Habit Tracker

Trackify is a full-stack habit tracking web application that helps users build consistency by tracking daily habits, analyzing weekly progress, maintaining streaks, and viewing monthly summaries — all with a clean, intuitive UI.

This project is designed as a real-world habit tracker, not just a CRUD app, and demonstrates strong frontend–backend integration, analytics, and product-oriented thinking.

---

## 🚀 Features

### ✅ Authentication
- User registration & login  
- Secure JWT-based authentication  
- User-specific habit data isolation  

### ✅ Habit Tracking (Weekly View)
- Checkbox-based habit completion  
- Dynamic Monday–Sunday week generation  
- Auto-save on interaction  
- “Mark all for today” bulk action  
- Reset tracker with confirmation  

### 📊 Analytics & Insights
- Weekly average completion percentage  
- Current streak calculation 🔥  
- Best day / Worst day insight  
- Habit-wise progress analysis  
- Color-coded performance indicators  

### 📅 Navigation
- Previous / Next week navigation  
- Previous / Next monthly navigation  
- Date-driven architecture (fully dynamic)  

### 📆 Monthly Summary (Read-Only)
- Aggregated habit completion for the entire month  
- Week-by-week data analysis  
- Safe read-only view (no accidental edits)  

---

## 🧠 Key Design Decisions
- Weekly view as default for best balance between usability and insight  
- Checkbox-based habits for cleaner UX and simpler analytics  
- Frontend-derived analytics (no extra backend APIs needed)  
- Mono-repo structure for frontend & backend management  
- Read-only monthly summary to prevent bulk data mistakes  

---

## 🛠 Tech Stack

**Frontend**
- React (Vite)  
- Axios  
- Recharts (data visualization)  

**Backend**
- Node.js  
- Express.js  
- MongoDB  
- Mongoose  
- JWT Authentication  

**Tooling**
- Git & GitHub  
- REST APIs  
- Mono-repo project structure  

## 📁 Project Structure
    Trackify/
    ├── backend/
    │   ├── config/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── server.js
    │   └── package.json
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── pages/
    │   │   ├── components/
    │   │   ├── utils/
    │   │   └── api/
    │   ├── index.html
    │   ├── vite.config.js
    │   └── package.json
    │
    ├── .gitignore
    └── README.md

## ⚙️ Setup Instructions (Local)

### 1️⃣ Clone the repository
    git clone https://github.com/USERNAME/trackify.git
    cd trackify

## 📁 Backend Setup
    cd backend
    npm install
    create a .env file
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_secret_key

## 📁 Run Backend
    npm start
## 📁 Frontend Setup
    cd ../frontend
    npm install
    npm run dev
    
## 📁 Frontend runs on:
    http://localhost:5173
## 📁 Backend runs on:
    http://localhost:5000
## 🎯 Learning Outcomes
    Full-stack application design
    
    JWT authentication & protected routes
    
    State management & debounced auto-save
    
    Date-driven UI architecture
    
    Data aggregation & analytics
    
    Clean UX & product-level decisions
## 📌 Future Enhancements
    Monthly heatmap view
    
    Habit targets & goal tracking
    
    Export reports (PDF / Excel)
    
    Notifications & reminders
    
    Mobile-friendly UI
## 👤 Author
    Amrit Kumar  
    Final Year B.Tech (CSE) Student
    Aspiring Full Stack / Software Engineer

## ⭐ Why This Project Matters
    Trackify goes beyond basic CRUD operations by focusing on:

    User behavior
    
    Consistency tracking
    
    Meaningful analytics
    
    Clean and safe UX patterns
    
    It reflects real-world product thinking, making it suitable for resumes, interviews, and final-year project evaluations.
🔥 If you like this project, don’t forget to ⭐ the repository!
