import React, { useState } from 'react';
import { ResumeData } from '../types';
import { X, PenTool, ArrowRight, Loader2, Copy, Check, Trash2 } from 'lucide-react';
import * as geminiService from '../services/geminiService';

interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
}

const CoverLetterModal: React.FC<CoverLetterModalProps> = ({ isOpen, onClose, data }) => {
  const [step, setStep] = useState<'input' | 'result'>('input');
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [hiringManager, setHiringManager] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!jobDescription.trim() || !companyName.trim()) {
      alert("Please fill in the Company Name and Job Description.");
      return;
    }

    setIsLoading(true);
    try {
      const letter = await geminiService.generateCoverLetter(data, jobDescription, companyName, hiringManager);
      setGeneratedLetter(letter);
      setStep('result');
    } catch (error) {
      console.error(error);
      alert("Failed to generate cover letter. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setStep('input');
    setGeneratedLetter('');
    setCopied(false);
  };

  const clearInputs = () => {
    setJobDescription('');
    setCompanyName('');
    setHiringManager('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2 text-purple-700">
            <PenTool className="w-5 h-5" />
            <h2 className="font-bold text-lg">AI Cover Letter Generator</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'input' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                  <input
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900 bg-white"
                    placeholder="e.g. Google, Acme Inc."
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hiring Manager (Optional)</label>
                  <input
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900 bg-white"
                    placeholder="e.g. Jane Doe"
                    value={hiringManager}
                    onChange={(e) => setHiringManager(e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">Job Description</label>
                  {(jobDescription || companyName) && (
                    <button 
                      onClick={clearInputs}
                      className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Clear Form
                    </button>
                  )}
                </div>
                <textarea
                  className="w-full h-48 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm leading-relaxed text-gray-900 bg-white placeholder-gray-400"
                  placeholder="Paste the Job Description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 h-full flex flex-col">
               <div className="flex justify-between items-center">
                  <h3 className="font-bold text-gray-900">Your Cover Letter</h3>
                  <button 
                    onClick={reset}
                    className="text-sm text-purple-600 font-medium hover:underline"
                  >
                    Edit Details
                  </button>
               </div>
               <textarea
                 className="flex-1 w-full p-4 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none text-sm leading-relaxed resize-none font-serif text-gray-900"
                 value={generatedLetter}
                 onChange={(e) => setGeneratedLetter(e.target.value)}
               />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          {step === 'input' ? (
             <button
              onClick={handleGenerate}
              disabled={isLoading || !companyName}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Writing...
                </>
              ) : (
                <>
                  Generate Letter
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <>
               <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-white transition-colors text-gray-700"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy Text'}
              </button>
              <button
                onClick={onClose}
                className="bg-gray-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterModal;