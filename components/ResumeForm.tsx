import React, { useState } from 'react';
import { ResumeData, Experience, Education, Language, Project, SectionType } from '../types';
import { Trash2, Plus, Sparkles, Wand2, ChevronDown, ChevronUp, GripVertical, Download, Palette, Target, MessageSquare, Globe, Linkedin, Github, Twitter, PenTool, ChevronRight } from 'lucide-react';
import * as geminiService from '../services/geminiService';
import TailorModal from './TailorModal';
import InterviewPrepModal from './InterviewPrepModal';
import CoverLetterModal from './CoverLetterModal';

interface ResumeFormProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  onPrint: () => void;
}

const ResumeForm: React.FC<ResumeFormProps> = ({ data, onChange, onPrint }) => {
  const [activeSection, setActiveSection] = useState<string | null>('personal');
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [draggedSectionIndex, setDraggedSectionIndex] = useState<number | null>(null);
  const [isTailorModalOpen, setIsTailorModalOpen] = useState(false);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false);
  
  // Social Links State
  const socialKeys = ['website', 'linkedin', 'github', 'twitter'] as const;
  type SocialKey = typeof socialKeys[number];
  const [manuallyVisibleSocials, setManuallyVisibleSocials] = useState<Set<SocialKey>>(new Set());

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const handlePersonalInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [name]: value }
    });
  };

  const handleThemeColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     onChange({ ...data, themeColor: e.target.value });
  };

  // --- Social Links Logic ---
  const isSocialVisible = (key: SocialKey) => {
    return (data.personalInfo[key] && data.personalInfo[key].trim() !== '') || manuallyVisibleSocials.has(key);
  };

  const handleAddSocial = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value as SocialKey;
    if (key && socialKeys.includes(key)) {
      setManuallyVisibleSocials(prev => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
      // Reset is handled by value="" in render
    }
  };

  const handleRemoveSocial = (key: SocialKey) => {
    setManuallyVisibleSocials(prev => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [key]: '' }
    });
  };

  const getSocialIcon = (key: SocialKey) => {
    switch(key) {
      case 'linkedin': return <Linkedin size={16} />;
      case 'github': return <Github size={16} />;
      case 'twitter': return <Twitter size={16} />;
      case 'website': return <Globe size={16} />;
    }
  };

  const getSocialLabel = (key: SocialKey) => {
    switch(key) {
      case 'linkedin': return 'LinkedIn';
      case 'github': return 'GitHub';
      case 'twitter': return 'Twitter / X';
      case 'website': return 'Website';
    }
  };

  const getSocialPlaceholder = (key: SocialKey) => {
      switch(key) {
      case 'linkedin': return 'linkedin.com/in/username';
      case 'github': return 'github.com/username';
      case 'twitter': return 'twitter.com/username';
      case 'website': return 'yourwebsite.com';
    }
  };

  // --- Drag and Drop Logic ---
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSectionIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Required for Firefox
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedSectionIndex === null) return;
    
    if (draggedSectionIndex === targetIndex) {
      setDraggedSectionIndex(null);
      return;
    }

    const newOrder = [...(data.sectionOrder || [])];
    const draggedItem = newOrder[draggedSectionIndex];
    newOrder.splice(draggedSectionIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);
    
    onChange({ ...data, sectionOrder: newOrder });
    setDraggedSectionIndex(null);
  };

  // --- Summary AI ---
  const handleGenerateSummary = async () => {
    setIsGenerating('summary');
    try {
      const experienceContext = data.experience.map(e => `${e.position} at ${e.company}`).join(', ');
      const summary = await geminiService.generateResumeSummary(
         data.experience[0]?.position || "Professional", 
         experienceContext
      );
      onChange({ ...data, summary });
    } catch (error) {
      alert("Failed to generate summary. Check console.");
    } finally {
      setIsGenerating(null);
    }
  };

  // --- Experience Logic ---
  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    onChange({ ...data, experience: [newExp, ...data.experience] });
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    const newExperience = data.experience.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    );
    onChange({ ...data, experience: newExperience });
  };

  const removeExperience = (id: string) => {
    onChange({ ...data, experience: data.experience.filter(exp => exp.id !== id) });
  };

  const handleEnhanceDescription = async (id: string, type: 'experience' | 'project') => {
    let item: Experience | Project | undefined;
    if (type === 'experience') {
       item = data.experience.find(e => e.id === id);
    } else {
       item = data.projects.find(p => p.id === id);
    }

    if (!item || !item.description) return;

    setIsGenerating(`${type}-${id}`);
    try {
      const title = type === 'experience' ? (item as Experience).position : (item as Project).name;
      const enhanced = await geminiService.enhanceJobDescription(item.description, title);
      
      if (type === 'experience') {
         updateExperience(id, 'description', enhanced);
      } else {
         updateProject(id, 'description', enhanced);
      }
    } catch (error) {
      alert("Failed to enhance description.");
    } finally {
      setIsGenerating(null);
    }
  };

  // --- Projects Logic ---
  const addProject = () => {
    const newProj: Project = {
      id: Date.now().toString(),
      name: '',
      technologies: '',
      link: '',
      description: ''
    };
    const currentProjects = data.projects || [];
    onChange({ ...data, projects: [newProj, ...currentProjects] });
  };

  const updateProject = (id: string, field: keyof Project, value: any) => {
    const currentProjects = data.projects || [];
    const newProjects = currentProjects.map(proj => 
      proj.id === id ? { ...proj, [field]: value } : proj
    );
    onChange({ ...data, projects: newProjects });
  };

  const removeProject = (id: string) => {
    const currentProjects = data.projects || [];
    onChange({ ...data, projects: currentProjects.filter(proj => proj.id !== id) });
  };

  // --- Skills AI ---
  const handleSuggestSkills = async () => {
    setIsGenerating('skills');
    try {
      const context = data.experience.map(e => `${e.position}: ${e.description}`).join('\n');
      const suggested = await geminiService.suggestSkills(
        data.experience[0]?.position || "Professional", 
        context
      );
      // Merge unique skills
      const currentSkills = new Set(data.skills);
      suggested.forEach(s => currentSkills.add(s));
      onChange({ ...data, skills: Array.from(currentSkills) });
    } catch (error) {
      alert("Failed to suggest skills.");
    } finally {
      setIsGenerating(null);
    }
  };

  // --- Education Logic ---
  const addEducation = () => {
     const newEdu: Education = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    onChange({ ...data, education: [newEdu, ...data.education] });
  };

  const updateEducation = (id: string, field: keyof Education, value: any) => {
    const newEducation = data.education.map(edu => 
      edu.id === id ? { ...edu, [field]: value } : edu
    );
    onChange({ ...data, education: newEducation });
  };
  
  const removeEducation = (id: string) => {
    onChange({ ...data, education: data.education.filter(edu => edu.id !== id) });
  };

  // --- Language Logic ---
  const addLanguage = () => {
    const newLang: Language = {
      id: Date.now().toString(),
      name: '',
      proficiency: ''
    };
    const currentLangs = data.languages || [];
    onChange({ ...data, languages: [...currentLangs, newLang] });
  };

  const updateLanguage = (id: string, field: keyof Language, value: string) => {
    const currentLangs = data.languages || [];
    const newLanguages = currentLangs.map(lang => 
      lang.id === id ? { ...lang, [field]: value } : lang
    );
    onChange({ ...data, languages: newLanguages });
  };

  const removeLanguage = (id: string) => {
    const currentLangs = data.languages || [];
    onChange({ ...data, languages: currentLangs.filter(lang => lang.id !== id) });
  };

  // --- Skills Logic ---
  const handleSkillChange = (idx: number, val: string) => {
    const newSkills = [...data.skills];
    newSkills[idx] = val;
    onChange({ ...data, skills: newSkills });
  };

  const removeSkill = (idx: number) => {
    const newSkills = data.skills.filter((_, i) => i !== idx);
    onChange({ ...data, skills: newSkills });
  };

  const addSkill = () => {
    onChange({ ...data, skills: [...data.skills, ''] });
  };

  const inputClass = "p-2 border rounded focus:ring-2 focus:ring-purple-500 outline-none w-full text-gray-900 bg-white";

  const renderSectionContent = (type: SectionType) => {
    switch (type) {
      case 'experience':
        return (
           <div className="p-4 space-y-6">
              {data.experience.map((exp) => (
                <div key={exp.id} className="relative border border-gray-100 p-4 rounded-lg bg-gray-50/50 group">
                  <button 
                    onClick={() => removeExperience(exp.id)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input 
                      className={inputClass}
                      placeholder="Job Title"
                      value={exp.position}
                      onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                    />
                    <input 
                      className={inputClass}
                      placeholder="Company Name"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                    />
                    <input 
                      type="text"
                      className={inputClass}
                      placeholder="Start Date (e.g. 2021-03)"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                       <input 
                        type="text"
                        className={`${inputClass} flex-1`}
                        placeholder="End Date"
                        value={exp.endDate}
                        disabled={exp.current}
                        onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                      />
                      <label className="flex items-center gap-1 text-xs whitespace-nowrap text-gray-700">
                        <input 
                          type="checkbox" 
                          checked={exp.current} 
                          onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
                        />
                        Current
                      </label>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                      <button 
                          onClick={() => handleEnhanceDescription(exp.id, 'experience')}
                          disabled={isGenerating === `experience-${exp.id}`}
                          className="flex items-center gap-1.5 text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 px-2 py-1 rounded border border-purple-200 transition-colors disabled:opacity-50 font-medium"
                          title="Rewrite description using AI"
                      >
                        <Wand2 className="w-3 h-3" />
                        {isGenerating === `experience-${exp.id}` ? 'Improving...' : 'Improve with AI'}
                      </button>
                    </div>
                    <textarea 
                      className={`${inputClass} h-32`}
                      placeholder="• Achieved X..."
                      value={exp.description}
                      onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                    />
                  </div>
                </div>
              ))}
              <button 
                onClick={addExperience}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus size={16} /> Add Position
              </button>
            </div>
        );
      case 'projects':
        return (
            <div className="p-4 space-y-6">
              {(data.projects || []).map((proj) => (
                <div key={proj.id} className="relative border border-gray-100 p-4 rounded-lg bg-gray-50/50 group">
                  <button 
                    onClick={() => removeProject(proj.id)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input 
                      className={inputClass}
                      placeholder="Project Name"
                      value={proj.name}
                      onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                    />
                    <input 
                      className={inputClass}
                      placeholder="Link (e.g. github.com/user/project)"
                      value={proj.link}
                      onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                    />
                     <div className="md:col-span-2">
                       <input 
                        className={inputClass}
                        placeholder="Technologies used (e.g. React, Node.js)"
                        value={proj.technologies}
                        onChange={(e) => updateProject(proj.id, 'technologies', e.target.value)}
                      />
                     </div>
                  </div>
                  <div className="relative">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                      <button 
                          onClick={() => handleEnhanceDescription(proj.id, 'project')}
                          disabled={isGenerating === `project-${proj.id}`}
                          className="flex items-center gap-1.5 text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 px-2 py-1 rounded border border-purple-200 transition-colors disabled:opacity-50 font-medium"
                          title="Rewrite description using AI"
                      >
                        <Wand2 className="w-3 h-3" />
                        {isGenerating === `project-${proj.id}` ? 'Improving...' : 'Improve with AI'}
                      </button>
                    </div>
                    <textarea 
                      className={`${inputClass} h-24`}
                      placeholder="Brief description of the project..."
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                    />
                  </div>
                </div>
              ))}
              <button 
                onClick={addProject}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus size={16} /> Add Project
              </button>
            </div>
        );
      case 'education':
        return (
            <div className="p-4 space-y-6">
              {data.education.map((edu) => (
                 <div key={edu.id} className="relative border border-gray-100 p-4 rounded-lg bg-gray-50/50">
                  <button 
                    onClick={() => removeEducation(edu.id)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input 
                      className={inputClass}
                      placeholder="School / University"
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                    />
                    <input 
                      className={inputClass}
                      placeholder="Degree / Major"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                    />
                    <input 
                      type="text"
                      className={inputClass}
                      placeholder="Start Date"
                      value={edu.startDate}
                      onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                       <input 
                        type="text"
                        className={`${inputClass} flex-1`}
                        placeholder="End Date"
                        value={edu.endDate}
                        disabled={edu.current}
                        onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                      />
                      <label className="flex items-center gap-1 text-xs whitespace-nowrap text-gray-700">
                        <input 
                          type="checkbox" 
                          checked={edu.current} 
                          onChange={(e) => updateEducation(edu.id, 'current', e.target.checked)}
                        />
                        Current
                      </label>
                    </div>
                  </div>
                  <textarea 
                    className={`${inputClass} h-16`}
                    placeholder="Additional details (Honors, GPA, etc.)"
                    value={edu.description}
                    onChange={(e) => updateEducation(edu.id, 'description', e.target.value)}
                  />
                </div>
              ))}
               <button 
                onClick={addEducation}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus size={16} /> Add Education
              </button>
            </div>
        );
      case 'skills':
        return (
            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                 <p className="text-xs text-gray-500">Add relevant technical and soft skills.</p>
                 <button 
                    onClick={handleSuggestSkills}
                    disabled={isGenerating === 'skills'}
                    className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800 font-medium disabled:opacity-50"
                 >
                   <Wand2 className="w-3 h-3" />
                   {isGenerating === 'skills' ? 'Analyzing...' : 'Suggest Skills'}
                 </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {data.skills.map((skill, idx) => (
                  <div key={idx} className="flex gap-1">
                    <input 
                      className={inputClass}
                      value={skill}
                      onChange={(e) => handleSkillChange(idx, e.target.value)}
                    />
                    <button 
                      onClick={() => removeSkill(idx)}
                      className="text-gray-400 hover:text-red-500 px-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button 
                onClick={addSkill}
                className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus size={16} /> Add Skill
              </button>
            </div>
        );
      case 'languages':
        return (
            <div className="p-4 space-y-3">
              {(data.languages || []).map((lang) => (
                <div key={lang.id} className="flex gap-2 items-center">
                   <input 
                      className={`${inputClass} flex-1`}
                      placeholder="Language (e.g. English)"
                      value={lang.name}
                      onChange={(e) => updateLanguage(lang.id, 'name', e.target.value)}
                    />
                    <select
                      className={`${inputClass} flex-1`}
                      value={lang.proficiency}
                      onChange={(e) => updateLanguage(lang.id, 'proficiency', e.target.value)}
                    >
                      <option value="" disabled>Select Proficiency</option>
                      <option value="Native or Bilingual">Native or Bilingual</option>
                      <option value="Full Professional">Full Professional</option>
                      <option value="Professional Working">Professional Working</option>
                      <option value="Limited Working">Limited Working</option>
                      <option value="Elementary">Elementary</option>
                      <option value="Beginner">Beginner</option>
                    </select>
                     <button 
                      onClick={() => removeLanguage(lang.id)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                </div>
              ))}
              <button 
                onClick={addLanguage}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus size={16} /> Add Language
              </button>
            </div>
        );
      default:
        return null;
    }
  };

  const getSectionTitle = (type: SectionType) => {
    switch(type) {
      case 'experience': return 'Work Experience';
      case 'projects': return 'Projects';
      case 'education': return 'Education';
      case 'skills': return 'Skills';
      case 'languages': return 'Languages';
      default: return type;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white sticky top-0 z-10">
        <h2 className="font-bold text-xl text-gray-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AstraCV
        </h2>
        <div className="flex items-center gap-2">
           <button 
             onClick={() => setIsInterviewModalOpen(true)}
             className="flex items-center gap-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 px-3 py-2 rounded-lg transition-colors mr-2 text-sm font-medium border border-transparent hover:border-purple-100 hidden sm:flex"
             title="Get interview prep questions"
           >
             <MessageSquare className="w-4 h-4" />
             <span className="hidden lg:inline">Interview Prep</span>
           </button>

           <button 
             onClick={() => setIsTailorModalOpen(true)}
             className="flex items-center gap-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 px-3 py-2 rounded-lg transition-colors mr-2 text-sm font-medium border border-transparent hover:border-purple-100"
             title="Tailor resume for a specific job"
           >
             <Target className="w-4 h-4" />
             <span className="hidden sm:inline">Target Job</span>
           </button>

          <div className="flex items-center gap-2 mr-2 border-r border-gray-200 pr-4">
             <label htmlFor="theme-color" className="text-sm font-medium text-gray-600 flex items-center gap-1 cursor-pointer">
               <Palette className="w-4 h-4" />
               <span className="hidden sm:inline">Theme</span>
             </label>
             <input 
               id="theme-color"
               type="color" 
               value={data.themeColor || '#000000'} 
               onChange={handleThemeColorChange}
               className="w-8 h-8 rounded cursor-pointer border-0 p-0 overflow-hidden"
             />
          </div>
          <button 
            onClick={onPrint}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Save as PDF</span>
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        
        {/* Personal Info Section (Fixed) */}
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <button 
            className="w-full px-4 py-3 bg-gray-50 flex justify-between items-center text-left font-semibold text-gray-700"
            onClick={() => toggleSection('personal')}
          >
            Personal Information
            {activeSection === 'personal' ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
          </button>
          
          {activeSection === 'personal' && (
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" name="fullName" placeholder="Full Name" 
                  value={data.personalInfo.fullName} onChange={handlePersonalInfoChange}
                  className={inputClass}
                />
                <input 
                  type="text" name="email" placeholder="Email" 
                  value={data.personalInfo.email} onChange={handlePersonalInfoChange}
                  className={inputClass}
                />
                <input 
                  type="text" name="phone" placeholder="Phone" 
                  value={data.personalInfo.phone} onChange={handlePersonalInfoChange}
                  className={inputClass}
                />
                <input 
                  type="text" name="location" placeholder="City, Country" 
                  value={data.personalInfo.location} onChange={handlePersonalInfoChange}
                  className={inputClass}
                />
              </div>

              {/* Dynamic Social Links */}
              <div className="space-y-3 pt-2 border-t border-gray-100 mt-2">
                 <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Social Profiles</h3>
                 {socialKeys.map(key => {
                    if (!isSocialVisible(key)) return null;
                    return (
                       <div key={key} className="flex gap-2 items-center group">
                          <div className="w-8 h-8 flex items-center justify-center text-gray-500 bg-gray-50 rounded border border-gray-200">
                             {getSocialIcon(key)}
                          </div>
                          <input 
                             type="text" 
                             name={key} 
                             placeholder={getSocialPlaceholder(key)}
                             value={data.personalInfo[key]} 
                             onChange={handlePersonalInfoChange}
                             className={inputClass}
                          />
                          <button 
                             onClick={() => handleRemoveSocial(key)}
                             className="text-gray-400 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                             title="Remove link"
                          >
                             <Trash2 size={16} />
                          </button>
                       </div>
                    );
                 })}

                 {/* Dropdown to add new */}
                 {socialKeys.some(key => !isSocialVisible(key)) && (
                    <div className="flex items-center gap-2 mt-2">
                       <Plus size={16} className="text-gray-400" />
                       <select 
                          className="bg-transparent text-sm text-gray-600 hover:text-purple-600 font-medium focus:outline-none cursor-pointer"
                          onChange={handleAddSocial}
                          value=""
                       >
                          <option value="" disabled>Add Social Link...</option>
                          {socialKeys.map(key => (
                             !isSocialVisible(key) && (
                                <option key={key} value={key}>{getSocialLabel(key)}</option>
                             )
                          ))}
                       </select>
                    </div>
                 )}
              </div>
            </div>
          )}
        </div>

        {/* Summary Section (Fixed) */}
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <button 
            className="w-full px-4 py-3 bg-gray-50 flex justify-between items-center text-left font-semibold text-gray-700"
            onClick={() => toggleSection('summary')}
          >
            Professional Summary
            {activeSection === 'summary' ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
          </button>
          {activeSection === 'summary' && (
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-center mb-1">
                 <label className="text-xs font-semibold text-gray-500 uppercase">Profile Summary</label>
                 <button 
                    onClick={handleGenerateSummary}
                    disabled={isGenerating === 'summary'}
                    className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800 font-medium disabled:opacity-50"
                 >
                   <Wand2 className="w-3 h-3" />
                   {isGenerating === 'summary' ? 'Generating...' : 'Generate with AI'}
                 </button>
              </div>
              <textarea 
                className={`${inputClass} h-32 resize-none`}
                placeholder="Briefly describe your professional background..."
                value={data.summary}
                onChange={(e) => onChange({...data, summary: e.target.value})}
              />
            </div>
          )}
        </div>

        {/* Draggable Sections */}
        <div className="space-y-4">
          {(data.sectionOrder || []).map((sectionType, index) => (
            <div 
              key={sectionType}
              className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm transition-shadow duration-200"
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
            >
              <div className="flex items-center bg-gray-50 border-b border-gray-100">
                <div 
                  className="p-3 cursor-grab hover:text-purple-600 text-gray-400 border-r border-gray-100 flex items-center justify-center active:cursor-grabbing"
                  title="Drag to reorder"
                >
                  <GripVertical size={16} />
                </div>
                <button 
                  className="flex-1 px-4 py-3 flex justify-between items-center text-left font-semibold text-gray-700"
                  onClick={() => toggleSection(sectionType)}
                >
                  {getSectionTitle(sectionType)}
                  {activeSection === sectionType ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </button>
              </div>
              
              {activeSection === sectionType && renderSectionContent(sectionType)}
            </div>
          ))}
        </div>

        {/* Cover Letter Section (New Position) */}
        <div className="mt-6 border border-purple-100 rounded-lg overflow-hidden bg-purple-50/50 shadow-sm">
           <button
             onClick={() => setIsCoverLetterModalOpen(true)}
             className="w-full py-4 bg-white border border-purple-100 rounded-lg flex items-center justify-between px-4 hover:bg-purple-50 hover:border-purple-300 transition-all group"
           >
             <div className="flex items-center gap-3">
               <div className="bg-purple-100 p-2.5 rounded-lg text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all shadow-sm">
                  <PenTool size={20} />
               </div>
               <div className="text-left">
                  <h3 className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">Cover Letter Generator</h3>
                  <p className="text-xs text-gray-500 group-hover:text-purple-600 transition-colors mt-0.5">Write a tailored letter for your application</p>
               </div>
             </div>
             <ChevronRight className="text-gray-300 group-hover:text-purple-500 transition-colors" />
           </button>
        </div>

      </div>
      
      {/* Modal Integration */}
      <TailorModal 
        isOpen={isTailorModalOpen} 
        onClose={() => setIsTailorModalOpen(false)} 
        data={data}
        onApply={onChange}
      />
      <InterviewPrepModal
        isOpen={isInterviewModalOpen}
        onClose={() => setIsInterviewModalOpen(false)}
        data={data}
      />
      
      {/* Conditionally render CoverLetterModal to reset state on close/open */}
      {isCoverLetterModalOpen && (
        <CoverLetterModal
          isOpen={isCoverLetterModalOpen}
          onClose={() => setIsCoverLetterModalOpen(false)}
          data={data}
        />
      )}
    </div>
  );
};

export default ResumeForm;