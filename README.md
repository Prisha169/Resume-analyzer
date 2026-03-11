 Resume Analyzer

Overview
Resume Analyzer is a web application built with **React + Vite** for the front-end and **Node.js** for the back-end.  
It allows users to upload resumes and provides **personalized feedback**, visual insights, and suggestions for improvement. The app highlights strengths, identifies weaknesses, suggests improvements, and can filter resumes based on job descriptions or desired skills.

Features
- Upload resumes via **file upload, drag-and-drop, or folder upload**
- Extracts key information from resumes:  
  - Name, contact info  
  - Skills and expertise  
  - Education and experience
- Provides **feedback and tips**:  
  - Strengths: what is strong in the resume  
  - Weaknesses: missing sections or unclear points  
  - Suggestions: how to improve  
  - Next trends: recommendations based on latest job market requirements
- Generates **visual charts** for skills, experience, and other data
- Filters resumes based on **job descriptions** or desired skills

 Tech Stack
- **Front-end:** React + Vite  
- **Back-end:** Node.js  
- **Visualizations:** Charts for skills, experience, etc.  
- **Resume Formats Supported:** PDF, DOCX

 Installation & Running Locally

### Front-end
```bash
cd frontend
npm install
npm run dev
cd backend
npm install
node server.js
