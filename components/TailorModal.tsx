import React, { useState } from 'react';
import { ResumeData } from '../types';
import { X, Sparkles, Target, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import * as geminiService from '../services/geminiService';

interface TailorModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  onApply: (data: ResumeData) => void;
}

const TailorModal: React.FC<TailorModalProps> = ({ isOpen, onClose, data, onApply }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return;
    
    setIsLoading(true);
    try {
      const result = await geminiService.tailorResume(data, jobDescription);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      setAnalysis("Failed to analyze. Please ensure your API Key is configured and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    setIsApplying(true);
    try {
      const tailoredData = await geminiService.generateTailoredResumeData(data, jobDescription);
      onApply(tailoredData);
      onClose();
    } catch (error) {
      console.error("Failed to apply changes", error);
      alert("Failed to apply AI changes. Please try again.");
    } finally {
      setIsApplying(false);
    }
  };

  const reset = () => {
    setAnalysis(null);
    setJobDescription('');
  };

  // Helper to render markdown-ish text simply
  const renderAnalysis = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') || line.startsWith('##')) {
        return <h3 key={i} className="font-bold text-gray-800 mt-4 mb-2 text-lg">{line.replace(/\*\*/g, '').replace(/##/g, '')}</h3>;
      }
      if (line.startsWith('*') || line.startsWith('-')) {
        return <li key={i} className="ml-4 mb-1 text-gray-700">{line.replace(/^\* |^- /, '')}</li>;
      }
      return <p key={i} className="mb-2 text-gray-700 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2 text-purple-700">
            <Target className="w-5 h-5" />
            <h2 className="font-bold text-lg">Tailor for Job</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!analysis ? (
            <div className="space-y-4">
               <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 text-purple-800 text-sm mb-4 flex gap-3">
                 <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
                 <p>
                   Paste the job description below. Our AI will analyze your current resume and suggest 
                   specific keywords to add, skills to highlight, and ways to phrase your experience to 
                   pass ATS filters and impress recruiters.
                 </p>
               </div>
              <textarea
                className="w-full h-64 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm leading-relaxed text-gray-900 bg-white"
                placeholder="Paste the Job Description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-4">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-xl text-gray-900">AI Analysis</h3>
                  <button 
                    onClick={reset}
                    className="text-sm text-purple-600 font-medium hover:underline"
                  >
                    Analyze another job
                  </button>
               </div>
               <div className="prose prose-sm max-w-none prose-purple bg-gray-50 p-6 rounded-lg border border-gray-200">
                 {renderAnalysis(analysis)}
               </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          {!analysis ? (
             <button
              onClick={handleAnalyze}
              disabled={isLoading || !jobDescription.trim()}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <>
              <button
                onClick={onClose}
                className="text-gray-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleApply}
                disabled={isApplying}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-70 flex items-center gap-2"
              >
                {isApplying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating Resume...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Apply to Resume
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TailorModal;