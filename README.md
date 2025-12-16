# AstraCV

A professional, AI-powered resume builder application built with React, TypeScript, and the Google Gemini API. This tool helps users craft the perfect CV by leveraging Generative AI to enhance descriptions, generate summaries, and tailor content for specific job applications.

## Features

### 📝 Smart Editor
- **Real-time Preview:** See changes instantly as you type.
- **Drag & Drop:** Easily reorder sections (Experience, Education, Projects, etc.).
- **PDF Export:** Native browser print-to-PDF support for ATS-friendly formatting.
- **Customizable:** Change theme colors and layout.
- **Dynamic Social Links:** Add custom social profiles (LinkedIn, GitHub, Portfolio, etc.).

### ✨ AI-Powered Tools (Google Gemini)
- **Summary Generator:** Create a professional summary based on your experience history.
- **Bullet Point Enhancer:** Rewrite generic job descriptions into impactful, result-oriented bullet points.
- **Skill Suggester:** Automatically analyze your experience to suggest relevant technical and soft skills.
- **Resume Tailor:** Compare your resume against a target job description to get keyword suggestions and optimization tips.
- **Interview Coach:** Generate custom interview questions and answers based on your specific profile and target role.

## Technologies Used

- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS
- **AI Integration:** Google GenAI SDK (`@google/genai`)
- **Icons:** Lucide React

## Getting Started

### Prerequisites

You need a valid **Google Gemini API Key**. You can get one here: [Google AI Studio](https://aistudio.google.com/).

### Configuration

The application expects the API key to be available in the environment variable `API_KEY`.

### Usage Guide

1. **Fill in your details:** Start with personal info, experience, and education.
2. **Use AI Assistants:**
   - Click the **Wand** icon next to descriptions to enhance them.
   - Click **Generate with AI** in the summary section.
   - Click **Suggest Skills** in the skills section.
3. **Tailor for a Job:** Click "Target Job" in the top bar, paste a job description, and let the AI analyze gaps.
4. **Export:** Click "Save as PDF" to download your resume.

