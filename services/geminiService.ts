import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini client safely
let ai: GoogleGenAI | null = null;
try {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  } else {
    console.warn("API_KEY is missing. Gemini features will not work.");
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI", error);
}

const MODEL_NAME = 'gemini-2.5-flash';

export const generateResumeSummary = async (jobTitle: string, experience: string): Promise<string> => {
  if (!ai) throw new Error("API Key not configured");
  
  const prompt = `
    You are an expert resume writer. Write a professional, concise, and impactful resume summary (max 3-4 sentences) for a candidate with the following profile:
    Job Title: ${jobTitle}
    Experience/Key Highlights: ${experience}
    
    Do not include any preamble or explanations. Just return the summary text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || "Could not generate summary.";
  } catch (error) {
    console.error("Error generating summary:", error);
    throw error;
  }
};

export const enhanceJobDescription = async (text: string, jobTitle: string): Promise<string> => {
  if (!ai) throw new Error("API Key not configured");

  const prompt = `
    You are an expert resume writer. Improve the following job description bullet points for a ${jobTitle} role. 
    Make them more result-oriented, use strong action verbs, and quantify achievements where possible if numbers are implied (or leave placeholders like [X]%).
    Keep the format as bullet points.
    
    Original Text:
    ${text}

    Return ONLY the improved text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Error enhancing description:", error);
    throw error;
  }
};

export const suggestSkills = async (jobTitle: string, description: string): Promise<string[]> => {
  if (!ai) throw new Error("API Key not configured");

  const prompt = `
    Based on the job title "${jobTitle}" and the following experience description, suggest a list of 10-15 relevant hard and soft skills for a resume.
    
    Description context: ${description}
    
    Return the output as a simple comma-separated list. No bullet points, no labels.
    Example output: React, Node.js, Leadership, Communication
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    const text = response.text?.trim() || "";
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Error suggesting skills:", error);
    throw error;
  }
};

export const tailorResume = async (resumeData: any, jobDescription: string): Promise<string> => {
  if (!ai) throw new Error("API Key not configured");

  // Filter out large/unnecessary data to save tokens if needed, but sending full text is usually fine.
  const resumeContext = JSON.stringify({
    summary: resumeData.summary,
    experience: resumeData.experience,
    projects: resumeData.projects,
    skills: resumeData.skills
  });

  const prompt = `
    Act as a professional career coach and recruiter. I am providing you with my Current Resume data (JSON) and a Job Description I want to apply for.
    
    Analyze the gap between my resume and the job description. Provide actionable advice on how to tailor my resume.
    
    Format your response in Markdown with these specific sections:
    1. **Keywords to Add**: Important technical terms or soft skills found in the JD but missing from my resume.
    2. **Experience to Highlight**: Which of my current roles/projects are most relevant? What should I expand on?
    3. **Summary Suggestions**: How should I rewrite my professional summary to align with this role?

    Current Resume:
    ${resumeContext}

    Target Job Description:
    ${jobDescription}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || "Could not analyze resume.";
  } catch (error) {
    console.error("Error tailoring resume:", error);
    throw error;
  }
};

export const generateTailoredResumeData = async (resumeData: any, jobDescription: string): Promise<any> => {
  if (!ai) throw new Error("API Key not configured");

  const prompt = `
    Role: Professional Resume Writer.
    Task: Rewrite the provided resume JSON to specifically target the provided Job Description.
    
    Guidelines:
    1. Update the "summary" to be strong and relevant to the new role.
    2. Update "skills" to prioritize keywords from the Job Description.
    3. Enhance "experience" and "projects" descriptions to emphasize relevant results and technologies found in the Job Description. Do not invent new jobs, just improve the phrasing of existing ones.
    4. Maintain all other fields (personalInfo, contact, structure) exactly as they are.
    5. Return the complete JSON object.

    Input Resume (JSON):
    ${JSON.stringify(resumeData)}

    Target Job Description:
    ${jobDescription}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text?.trim() || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating tailored resume JSON:", error);
    throw error;
  }
};

export const generateInterviewPrep = async (resumeData: any, jobDescription: string): Promise<string> => {
  if (!ai) throw new Error("API Key not configured");

  const resumeContext = JSON.stringify({
    summary: resumeData.summary,
    experience: resumeData.experience,
    projects: resumeData.projects,
    skills: resumeData.skills
  });

  const prompt = `
    Act as a senior hiring manager and interview coach.
    I will provide a candidate's resume and optionally a job description they are interviewing for.

    Generate a targeted Interview Preparation Guide to help the candidate succeed.

    Structure the response in Markdown with these sections:
    1. **Technical & Competency Questions**: 3-4 questions based on the candidate's actual skills and projects. Include a brief "Answer Angle" for each, suggesting which specific resume project to mention.
    2. **Behavioral Questions**: 3 common behavioral questions (e.g. conflict, leadership). For each, suggest a specific "STAR Story Idea" derived from their experience descriptions.
    3. **Role-Specific Fit**: If a Job Description is provided, list 2 questions specifically about the domain/industry. If not provided, list 2 general fit questions.
    4. **Questions to Ask the Interviewer**: 3 strategic questions the candidate should ask to show insight and interest.

    Resume:
    ${resumeContext}

    Target Job Description:
    ${jobDescription || "Not provided (Base questions purely on resume content)"}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || "Could not generate interview prep.";
  } catch (error) {
    console.error("Error generating interview prep:", error);
    throw error;
  }
};

export const generateCoverLetter = async (resumeData: any, jobDescription: string, company: string, manager: string): Promise<string> => {
  if (!ai) throw new Error("API Key not configured");

  const resumeContext = JSON.stringify({
    personalInfo: resumeData.personalInfo,
    summary: resumeData.summary,
    experience: resumeData.experience,
    skills: resumeData.skills
  });

  const prompt = `
    Role: Expert Career Coach.
    Task: Write a compelling, professional Cover Letter for the candidate based on their resume and the target job.
    
    Details:
    - Candidate Name: ${resumeData.personalInfo.fullName}
    - Company: ${company}
    - Hiring Manager: ${manager || "Hiring Manager"}
    
    Instructions:
    1. Structure it professionally (Header, Greeting, Opening Hook, Body Paragraphs matching skills to needs, Call to Action, Sign-off).
    2. Use a tone that is confident but respectful.
    3. Specifically reference 1-2 key achievements from the resume that prove fitness for the job description provided.
    4. Return ONLY the text of the letter (Markdown format is okay).

    Resume Context:
    ${resumeContext}

    Target Job Description:
    ${jobDescription}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || "Could not generate cover letter.";
  } catch (error) {
    console.error("Error generating cover letter:", error);
    throw error;
  }
};