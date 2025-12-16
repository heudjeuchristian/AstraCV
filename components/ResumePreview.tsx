import React from 'react';
import { ResumeData, SectionType } from '../types';
import { Mail, Phone, MapPin, Globe, Linkedin, Github, Twitter, Link } from 'lucide-react';

interface ResumePreviewProps {
  data: ResumeData;
  scale?: number;
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ data, scale = 1 }) => {
  // A4 Ratio is roughly 1 : 1.414
  // Standard A4 width in pixels at 96 DPI is ~794px.

  const getHref = (url: string) => {
    if (!url) return '#';
    return url.startsWith('http') ? url : `https://${url}`;
  };

  const themeColor = data.themeColor || '#1f2937'; // Default to gray-800 if not set

  const renderSection = (type: SectionType) => {
    switch (type) {
      case 'experience':
        if (data.experience.length === 0) return null;
        return (
          <section key={type} className="mb-6">
            <h2 
               className="text-xs font-bold uppercase tracking-wider mb-4 border-b pb-1"
               style={{ color: themeColor, borderColor: '#e5e7eb' }}
            >
              Experience
            </h2>
            <div className="space-y-5">
              {data.experience.map((exp) => (
                <div key={exp.id} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-gray-900 text-lg">
                      {exp.position}
                    </h3>
                    <span className="text-gray-500 text-xs font-medium whitespace-nowrap">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <div className="text-gray-700 font-medium mb-2 text-sm">
                    {exp.company}
                  </div>
                  <div className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed pl-1">
                    {exp.description}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'projects':
        if (!data.projects || data.projects.length === 0) return null;
        return (
          <section key={type} className="mb-6">
             <h2 
               className="text-xs font-bold uppercase tracking-wider mb-4 border-b pb-1"
               style={{ color: themeColor, borderColor: '#e5e7eb' }}
            >
              Projects
            </h2>
            <div className="space-y-4">
              {data.projects.map((proj) => (
                <div key={proj.id} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                     <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 text-base">
                          {proj.name}
                        </h3>
                        {proj.link && (
                          <a href={getHref(proj.link)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600">
                            <Link className="w-3 h-3" />
                          </a>
                        )}
                     </div>
                  </div>
                  {proj.technologies && (
                    <div className="text-sm font-medium text-gray-600 mb-1">
                      {proj.technologies}
                    </div>
                  )}
                  <div className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed pl-1">
                    {proj.description}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'education':
        if (data.education.length === 0) return null;
        return (
          <section key={type} className="mb-6">
            <h2 
               className="text-xs font-bold uppercase tracking-wider mb-4 border-b pb-1"
               style={{ color: themeColor, borderColor: '#e5e7eb' }}
            >
              Education
            </h2>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-gray-900">
                      {edu.institution}
                    </h3>
                    <span className="text-gray-500 text-xs font-medium whitespace-nowrap">
                      {edu.startDate} – {edu.current ? 'Present' : edu.endDate}
                    </span>
                  </div>
                  <div className="text-gray-700 italic mb-1 text-sm">
                    {edu.degree}
                  </div>
                  {edu.description && (
                     <p className="text-gray-600 text-xs">
                       {edu.description}
                     </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      case 'skills':
        if (data.skills.length === 0) return null;
        return (
          <section key={type} className="mb-6 break-inside-avoid">
            <h2 
               className="text-xs font-bold uppercase tracking-wider mb-3 border-b pb-1"
               style={{ color: themeColor, borderColor: '#e5e7eb' }}
            >
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, index) => (
                <span 
                  key={index} 
                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium border border-gray-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        );
      case 'languages':
        if (!data.languages || data.languages.length === 0) return null;
        return (
          <section key={type} className="break-inside-avoid">
             <h2 
               className="text-xs font-bold uppercase tracking-wider mb-3 border-b pb-1"
               style={{ color: themeColor, borderColor: '#e5e7eb' }}
            >
              Languages
            </h2>
            <div className="grid grid-cols-2 gap-y-2 gap-x-8">
              {data.languages.map((lang) => (
                <div key={lang.id} className="flex justify-between text-sm">
                  <span className="font-medium text-gray-800">{lang.name}</span>
                  <span className="text-gray-500">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        );
      default:
        return null;
    }
  };
  
  return (
    <div 
      className="bg-white shadow-lg mx-auto print:shadow-none print:w-full print:h-auto text-sm leading-normal text-gray-800"
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '15mm', // approx 56px
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
      }}
    >
      {/* Header */}
      <header className="border-b-2 pb-6 mb-6" style={{ borderColor: themeColor }}>
        <h1 
          className="text-4xl font-bold tracking-tight uppercase mb-2"
          style={{ color: themeColor }}
        >
          {data.personalInfo.fullName || "Your Name"}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-gray-600 text-sm mt-3">
          {data.personalInfo.email && (
            <div className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" style={{ color: themeColor }} />
              <span>{data.personalInfo.email}</span>
            </div>
          )}
          {data.personalInfo.phone && (
            <div className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" style={{ color: themeColor }} />
              <span>{data.personalInfo.phone}</span>
            </div>
          )}
          {data.personalInfo.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" style={{ color: themeColor }} />
              <span>{data.personalInfo.location}</span>
            </div>
          )}
          
          {/* Social Icons Section - Icon Only Links */}
          {(data.personalInfo.website || data.personalInfo.linkedin || data.personalInfo.github || data.personalInfo.twitter) && (
             <div className="flex items-center gap-3 ml-1 pl-2 border-l border-gray-300">
                {data.personalInfo.website && (
                  <a href={getHref(data.personalInfo.website)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-80 transition-colors">
                    <Globe className="w-4 h-4" style={{ color: themeColor }} />
                  </a>
                )}
                {data.personalInfo.linkedin && (
                  <a href={getHref(data.personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-80 transition-colors">
                    <Linkedin className="w-4 h-4" style={{ color: themeColor }} />
                  </a>
                )}
                {data.personalInfo.github && (
                  <a href={getHref(data.personalInfo.github)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-80 transition-colors">
                    <Github className="w-4 h-4" style={{ color: themeColor }} />
                  </a>
                )}
                {data.personalInfo.twitter && (
                  <a href={getHref(data.personalInfo.twitter)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:opacity-80 transition-colors">
                    <Twitter className="w-4 h-4" style={{ color: themeColor }} />
                  </a>
                )}
             </div>
          )}
        </div>
      </header>

      {/* Summary */}
      {data.summary && (
        <section className="mb-6">
          <h2 
            className="text-xs font-bold uppercase tracking-wider mb-3 border-b pb-1"
            style={{ color: themeColor, borderColor: '#e5e7eb' }}
          >
            Professional Summary
          </h2>
          <p className="text-gray-700 text-justify leading-relaxed">
            {data.summary}
          </p>
        </section>
      )}

      {/* Reorderable Sections */}
      {data.sectionOrder ? data.sectionOrder.map(sectionType => renderSection(sectionType)) : (
        // Fallback if sectionOrder is missing (legacy support)
        <>
          {renderSection('experience')}
          {renderSection('projects')}
          {renderSection('education')}
          {renderSection('skills')}
          {renderSection('languages')}
        </>
      )}

    </div>
  );
};

export default ResumePreview;