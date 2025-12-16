import React, { useState, useRef, useEffect } from 'react';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import { ResumeData, INITIAL_RESUME_DATA } from './types';
import { RotateCcw } from 'lucide-react';

const STORAGE_KEY = 'astracv_resume_data';

function App() {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    // Lazy initial state to load from localStorage
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (e) {
      console.error("Failed to load resume data from storage", e);
    }
    return INITIAL_RESUME_DATA;
  });

  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (confirm("Are you sure? This will delete your current resume and reset to the default template.")) {
      setResumeData(INITIAL_RESUME_DATA);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Auto-save effect
  useEffect(() => {
    const handler = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
    }, 1000); // Debounce save by 1 second

    return () => clearTimeout(handler);
  }, [resumeData]);

  // Auto-scale preview to fit screen height on desktop
  useEffect(() => {
    const handleResize = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.offsetWidth;
        // 210mm is approx 794px at 96 DPI
        const A4_WIDTH_PX = 794; 
        const padding = 40;
        
        const scale = Math.min(1, (containerWidth - padding) / A4_WIDTH_PX);
        setPreviewScale(Math.max(scale, 0.5)); // Don't shrink too small
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden print:h-auto print:overflow-visible print:block">
      {/* Mobile Tab View */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 z-50 flex no-print">
        <button 
          className={`flex-1 font-semibold ${activeTab === 'edit' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'}`}
          onClick={() => setActiveTab('edit')}
        >
          Edit
        </button>
        <button 
           className={`flex-1 font-semibold ${activeTab === 'preview' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'}`}
           onClick={() => setActiveTab('preview')}
        >
          Preview
        </button>
      </div>

      {/* Editor Pane (Left) */}
      <div className={`w-full md:w-1/2 lg:w-5/12 h-full bg-white shadow-xl z-20 overflow-hidden transition-transform duration-300 ease-in-out md:translate-x-0 no-print
        ${activeTab === 'edit' ? 'absolute inset-0 md:relative' : 'absolute -translate-x-full md:relative md:translate-x-0'}
      `}>
        <div className="relative h-full">
          <ResumeForm 
            data={resumeData} 
            onChange={setResumeData} 
            onPrint={handlePrint}
          />
          {/* Reset button hidden in bottom corner of form area */}
          <button 
            onClick={handleReset}
            className="absolute bottom-4 left-4 text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 z-30"
            title="Reset to default data"
          >
            <RotateCcw size={12} /> Reset Data
          </button>
        </div>
      </div>

      {/* Preview Pane (Right) */}
      <div 
        ref={previewContainerRef}
        className={`w-full md:w-1/2 lg:w-7/12 h-full bg-slate-100 flex items-start justify-center overflow-auto py-8 no-print
          ${activeTab === 'preview' ? 'absolute inset-0 z-30 md:relative md:z-auto' : 'hidden md:flex'}
        `}
      >
        <ResumePreview data={resumeData} scale={previewScale} />
      </div>

      {/* Print Only View */}
      <div className="print-only hidden">
         <ResumePreview data={resumeData} />
      </div>
    </div>
  );
}

export default App;