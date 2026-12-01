# Sami Dev. — Full-Stack Developer Portfolio

A modern, full-stack developer portfolio built with Next.js, React, Tailwind CSS, and MongoDB. Featuring a premium user interface, dynamic content management, an AI-powered assistant, and web push notifications.

🌐 **Live Website:** [mohammadsami.vercel.app](https://mohammadsami.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)

## Overview

Sami Dev. is a personal developer portfolio designed to showcase my work, technical skills, professional experience, and creative projects.

Unlike a traditional static portfolio, this website includes full-stack functionality, an administrative dashboard, a dynamic blog, and an AI-powered assistant.

The goal is to combine professional presentation, modern web design, and practical full-stack engineering.

## Features

### Portfolio experience

- Responsive homepage with modern animations and transitions.
- Dedicated projects page to showcase development work.
- Professional resume and services pages.
- Contact page with an integrated contact form.
- Dynamic theme support and premium UI components.
- Mobile-friendly layouts and responsive navigation.
- Custom digital vCard for professional information sharing.

### Blog and content management

- Dynamic blog with individual post pages.
- Admin-only content creation and management.
- Rich-text editor with formatting support.
- Cover image uploads through Cloudinary.
- Draft and published post status.
- Categories, tags, excerpts, and reading time.
- Featured posts and SEO-friendly slugs.
- MongoDB-backed content storage.

### Admin dashboard

- Secure admin authentication.
- Admin dashboard for managing website content.
- Create, update, and delete blog posts.
- Manage project-related content.
- Protected administrative API routes.

### Smart functionality

- SamiAI: an AI-powered portfolio assistant.
- Web push notification functionality.
- Progressive Web App support.
- Performance monitoring through Vercel Speed Insights.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Framework | Next.js 14, React 18 |
| Styling | Tailwind CSS, CSS |
| Animation | Framer Motion |
| Backend | Next.js API Routes |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Rich Text Editor | Tiptap |
| Image Management | Cloudinary |
| AI Integration | Groq API |
| Notifications | Web Push API, VAPID |
| UI Components | Radix UI, Lucide Icons |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    U[Website Visitor] --> W[Next.js Application]
    A[Administrator] --> W

    W --> P[Public Portfolio Pages]
    W --> D[Admin Dashboard]

    P --> API[Next.js API Routes]
    D --> AUTH[Authentication]
    AUTH --> API

    API --> DB[(MongoDB)]
    API --> CL[Cloudinary]
    API --> AI[Groq AI]
    API --> PUSH[Web Push Service]

    DB --> BLOG[Blog Content]
    DB --> PROJECTS[Project Content]
    DB --> SUB[Push Subscriptions]
```

## Project Structure

```text
My-New-Portfolio/
├── app/                  # Next.js application routes
│   ├── api/              # Backend API endpoints
│   ├── admin/            # Admin dashboard
│   ├── blog/             # Blog pages
│   ├── projects/         # Projects page
│   ├── contact/          # Contact page
│   └── resume/           # Resume page
├── components/           # Reusable UI components
├── lib/                  # Shared utilities and helpers
├── models/               # Database models
├── public/               # Static assets
├── package.json          # Dependencies and scripts
└── next.config.mjs        # Next.js configuration
```

Note: The structure above represents the main application organization; additional routes and utilities may exist.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- MongoDB database or MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/Mohammad-Sami-Chowdhury/My-New-Portfolio.git
```

### 2. Navigate to the project

```bash
cd My-New-Portfolio
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Admin Authentication
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD_HASH_BASE64=your_base64_encoded_bcrypt_hash
AUTH_SECRET=your_auth_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# AI Integration
GROQ_API_KEY=your_groq_api_key

# Web Push Notifications
VAPID_SUBJECT=mailto:your_email@example.com
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
```

Use the exact environment variable names referenced by your application code. Never commit `.env.local` or private API credentials to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run the configured lint checks |

For a local production test:

```bash
npm run build
npm start
```

## Deployment

The portfolio is designed for deployment on Vercel.

1. Import the GitHub repository into Vercel.
2. Configure the required environment variables.
3. Connect the MongoDB database and external services.
4. Deploy the project.
5. Verify authentication, blog operations, image uploads, and notifications in production.

Since the project uses backend API routes and dynamic content, deploy it with Next.js server functionality rather than a static-only export.

## Security

- Admin routes require authentication.
- Passwords are stored as hashes rather than plain text.
- API credentials are kept in environment variables.
- Database and third-party service credentials must remain private.
- Sensitive operations should be validated on the server.

## Author

<text weight="medium">Mohammad Sami Chowdhury</text>

Full-Stack Web Developer

- Portfolio: [mohammadsami.vercel.app](https://mohammadsami.vercel.app)
- GitHub: [Mohammad-Sami-Chowdhury](https://github.com/Mohammad-Sami-Chowdhury)
- Email: contact.mohammadsami@gmail.com

## License

This project is publicly available for viewing and educational reference. Please contact the author before reusing the portfolio design or source code in another project.

---

<sub>Built with Next.js, React, and a passion for creating meaningful digital experiences.</sub>