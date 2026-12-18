# Document Compliance Platform

## Project Overview

The Document Compliance Platform is an AI-powered web application developed to analyze documents against predefined project criteria. It helps users identify missing information, detect errors, calculate compliance scores and receive suggestions before submitting their documents.

The administrator can manage projects, define compliance criteria, review submissions and generate automated reports.

## Project Features

- User registration and login
- Role-based authentication (Admin and User)
- Project management
- Compliance criteria builder
- PDF, Word, Excel and CSV document analysis
- Required sections, keywords and evidence checking
- Missing information detection
- Error detection
- AI-powered compliance auditing
- Compliance score calculation
- AI-generated improvement suggestions
- Document comparison
- Document submission and resubmission
- Version history
- Automated administrative reports
- Printable compliance reports

## Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web development |
| TypeScript | Programming language |
| Tailwind CSS | User interface styling |
| MongoDB | Database |
| Mongoose | Database connection and models |
| JWT | User authentication |
| bcryptjs | Password hashing |
| Groq API | AI-powered document auditing |
| GPT-OSS 20B | Large Language Model |

## Prerequisites

Before running the project, make sure the following are available:

- Node.js and npm
- Visual Studio Code or another code editor
- MongoDB database or MongoDB Atlas account
- Groq API key
- Internet connection for AI auditing

## Installation and Setup

### Step 1: Download the Project

Download the repository from GitHub and extract the downloaded ZIP file.

Open the project folder in Visual Studio Code.

### Step 2: Install Dependencies

Open the terminal inside the project folder and run:

```bash
npm install
```

This command automatically installs the required packages listed in `package.json`, including the database, authentication, document processing and AI integration packages.

### Step 3: Configure Environment Variables

Create a file named `.env.local` in the root directory of the project.

Use the provided `.env.example` file as a reference.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

Replace the placeholder values with your actual credentials.

- MongoDB URI: Connection string for the MongoDB database.
- JWT Secret: A strong, private secret used for authentication.
- Groq API Key: Required for AI-powered document analysis.

A Groq API key can be obtained from:

https://console.groq.com/keys

MongoDB Atlas is available at:

https://www.mongodb.com/atlas

### Step 4: Run the Project

Execute the following command:

```bash
npm run dev
```

Open the following address in your browser:

```text
http://localhost:3000
```

If port 3000 is occupied, use the alternative address displayed in the terminal.

### Step 5: Configure Administrator Access

Register an account through the website.

For administrator access, open the MongoDB database, locate the registered account in the users collection and change its role from `user` to `admin`.

Log out and log in again to access the administrator features.

## How the Project Works

1. The administrator creates compliance criteria containing required sections, keywords and evidence.
2. The administrator creates a project and assigns the criteria.
3. The user registers and logs into the platform.
4. The user selects a project and uploads a document.
5. The system extracts the document content.
6. The AI agent analyzes the extracted content against the assigned criteria.
7. The system generates a compliance score, missing requirements, detected errors and improvement suggestions.
8. The user can improve the document before submission.
9. The document and its AI audit results are stored in MongoDB.
10. Users can update and resubmit documents while maintaining previous versions.
11. The administrator can view and print automated compliance reports.

## AI Agent Integration

The platform uses the Groq API with the `openai/gpt-oss-20b` model to perform document compliance auditing.

The AI agent receives the document content and project criteria and generates:

- Compliance score (0–100%)
- Missing requirements
- Detected errors
- Improvement suggestions
- Overall document summary

The generated audit results are stored in MongoDB and used in administrative reports.

## Database Collections

| Collection | Purpose |
|---|---|
| Users | Stores registered users and roles |
| Projects | Stores project information |
| Criteria | Stores compliance requirements |
| Submissions | Stores documents, audit results and version history |

## Project Structure

```text
document-compliance-platform/
├── src/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── models/
├── public/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Administrator features are protected through role-based authorization.
- Database credentials and API keys are stored in environment variables.
- The `.env.local` file is excluded from the repository.

## Limitations

- AI auditing requires a working Groq API key and internet connection.
- AI analysis is based on extracted document text and does not directly inspect embedded images.
- AI-generated compliance results may require human verification.
- Confidential documents should not be submitted without authorization.

## Current Project Status

### Implemented

- Frontend and backend development
- Authentication and role-based access
- MongoDB integration
- CRUD operations
- Document analysis
- Project-specific compliance criteria
- AI agent integration
- Document comparison
- Version history and resubmission
- Automated compliance reports

### Remaining Tasks

- n8n workflow automation
- Vercel deployment
- Hostinger VPS configuration

## Developer Information

## Project Team

| Name | Roll Number |
|---|---|
| Sameen Saqib | 24014119-098 |
| Yahya | 24014119-055 |
| Danish | 24014119-169 |

## Academic Information

- **Degree:** BS Computer Science
- **Semester:** 5th
- **Course:** Advanced Web Development
- **University:** University of Gujrat


