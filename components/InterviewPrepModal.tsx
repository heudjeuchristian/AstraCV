import React, { useState } from 'react';
import { ResumeData } from '../types';
import { X, MessageSquare, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import * as geminiService from '../services/geminiService';

interface InterviewPrepModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
}

const InterviewPrepModal: React.FC<InterviewPrepModalProps> = ({ isOpen, onClose, data }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [prepContent, setPrepContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await geminiService.generateInterviewPrep(data, jobDescription);
      setPrepContent(result);
    } catch (error) {
      console.error(error);
      setPrepContent("Failed to generate prep guide. Please ensure your API Key is configured and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setPrepContent(null);
    setJobDescription('');
  };

  // Helper to render markdown-ish text simply
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') || line.startsWith('##')) {
        return <h3 key={i} className="font-bold text-gray-900 mt-5 mb-3 text-lg">{line.replace(/\*\*/g, '').replace(/##/g, '').replace(/^# /, '')}</h3>;
      }
      if (line.startsWith('*') || line.startsWith('-')) {
        return <li key={i} className="ml-4 mb-2 text-gray-700 leading-relaxed">{line.replace(/^\* |^- /, '')}</li>;
      }
      // Detect numbered lists
      if (/^\d+\./.test(line)) {
         return <div key={i} className="font-semibold text-purple-900 mt-4 mb-1">{line}</div>;
      }
      return <p key={i} className="mb-2 text-gray-700 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2 text-purple-700">
            <MessageSquare className="w-5 h-5" />
            <h2 className="font-bold text-lg">AI Interview Coach</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!prepContent ? (
            <div className="space-y-4">
               <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 text-purple-800 text-sm mb-4 flex gap-3">
                 <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
                 <p>
                   Get ready to ace your interview! Paste the job description (optional) below, and we'll generate custom interview questions, 
                   suggested answers based on your experience, and smart questions to ask the interviewer.
                 </p>
               </div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Job Description (Optional)
              </label>
              <textarea
                className="w-full h-48 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm leading-relaxed text-gray-900 bg-white"
                placeholder="Paste the Job Description here for more tailored questions..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              <p className="text-xs text-gray-500 italic">
                * If left blank, we will generate questions based solely on your resume.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-xl text-gray-900">Your Personal Prep Guide</h3>
                  <button 
                    onClick={reset}
                    className="text-sm text-purple-600 font-medium hover:underline"
                  >
                    Start Over
                  </button>
               </div>
               <div className="prose prose-sm max-w-none prose-purple bg-gray-50 p-6 rounded-lg border border-gray-200">
                 {renderContent(prepContent)}
               </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          {!prepContent ? (
             <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Guide...
                </>
              ) : (
                <>
                  Generate Prep Guide
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <button
              onClick={onClose}
              className="bg-gray-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewPrepModal;