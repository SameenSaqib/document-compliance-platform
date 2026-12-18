# Document Compliance Platform

## Project Overview

The Document Compliance Platform is an AI-powered web application that audits documents against predefined project criteria. It identifies missing requirements, detects errors, calculates compliance scores and provides suggestions for improvement.

## Features

- User registration and login
- Admin and user access
- Project and criteria management
- PDF, Word, Excel and CSV document analysis
- AI-powered document auditing
- Required sections, keywords and evidence checking
- Compliance score calculation
- Error detection and improvement suggestions
- Document comparison
- Version history and resubmission
- Automated administrative reports

## Technologies Used

- Next.js
- TypeScript
- Tailwind CSS
- MongoDB
- Mongoose
- JWT Authentication
- Groq API (GPT-OSS 20B)

## Installation and Setup

1. Download or clone the repository.
2. Open the project folder in VS Code.
3. Install the required dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the root directory using `.env.example` as a reference.
5. Add your MongoDB connection string, JWT secret and Groq API key.
6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000` or the address displayed in the terminal.

## How It Works

1. The administrator creates a project and assigns compliance criteria.
2. The user selects a project and uploads a document.
3. The AI agent analyzes the extracted document text.
4. The system displays compliance scores, missing requirements, errors and suggestions.
5. The user can improve and resubmit the document.
6. The administrator can view automated compliance reports.

## Project Status

Core application functionality and AI integration have been implemented.

Remaining tasks:

- n8n workflow integration
- Vercel deployment
- Hostinger VPS configuration

## Limitations

The AI audit analyzes extracted document text and does not directly inspect embedded images. AI-generated results may require human verification.

## Developer

**Name:** Sameen Saqib  
**Roll Number:** 24014119-098  
**Degree:** BS Computer Science  
**Course:** Advanced Web Development  
**University:** University of Gujrat