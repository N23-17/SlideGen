/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileJson, 
  Presentation, 
  Download, 
  Sparkles, 
  Layout, 
  Trash2, 
  Plus, 
  AlertCircle,
  FileText,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { structureJsonToSlides, PresentationData, SlideData } from './services/geminiService';
import { generatePptx } from './services/pptxService';

const SAMPLE_JSON = JSON.stringify({
  company: "InnovateCorp",
  q3_performance: {
    revenue: "$4.5M",
    growth: "22%",
    key_wins: ["Global Tech Partnership", "Enterprise SaaS Beta Launch"]
  },
  goals: [
    { target: "Double user base", priority: "High" },
    { target: "Expand to Europe", priority: "Medium" }
  ],
  team: ["Alice (Engineering)", "Bob (Design)", "Charlie (Product)"]
}, null, 2);

export default function App() {
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [presentation, setPresentation] = useState<PresentationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const handleStructure = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      JSON.parse(jsonInput);
      const data = await structureJsonToSlides(jsonInput);
      setPresentation(data);
      setActiveSlideIndex(0);
    } catch (err) {
      setError(err instanceof SyntaxError ? "Invalid JSON format" : "Failed to generate structure. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [jsonInput]);

  const handleDownload = useCallback(async () => {
    if (!presentation) return;
    try {
      await generatePptx(presentation);
    } catch (err) {
      setError("Failed to download PPTX.");
      console.error(err);
    }
  }, [presentation]);

  const clearAll = () => {
    setPresentation(null);
    setJsonInput('');
    setError(null);
  };

  return (
    <div className="h-screen flex flex-col font-sans text-zinc-900 grid-bg overflow-hidden">
      {/* Navigation */}
      <nav className="h-16 bg-white border-b border-zinc-200 px-8 flex items-center justify-between shrink-0 shadow-sm z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-900 rounded-sm flex items-center justify-center">
            <div className="w-3 h-3 border-2 border-white rotate-45" />
          </div>
          <span className="font-bold tracking-tight text-lg">
            JSON2DECK <span className="font-light text-zinc-400">v1.2</span>
          </span>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex gap-6 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            <button onClick={clearAll} className="hover:text-zinc-900 transition-colors">Reset</button>
            <span className="text-zinc-900 border-b-2 border-zinc-900 py-1 cursor-default">Editor</span>
            <button className="hover:text-zinc-900 transition-colors opacity-50 cursor-not-allowed">Templates</button>
          </div>
          <button 
            onClick={handleDownload}
            disabled={!presentation}
            className={cn(
              "px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all",
              presentation 
                ? "bg-zinc-900 text-white hover:bg-zinc-800 active:scale-95" 
                : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
            )}
          >
            Download PPTX
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        {/* Left: Input Selection */}
        <section className="w-5/12 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Source JSON</h2>
            <div className="flex gap-2">
               <button 
                onClick={() => setJsonInput(SAMPLE_JSON)}
                className="text-[10px] uppercase tracking-widest font-bold text-zinc-600 hover:text-black transition-all"
              >
                Sample
              </button>
              <span className="text-[9px] bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-600 uppercase font-mono font-bold">Input</span>
            </div>
          </div>

          <div className="flex-1 bg-zinc-900 rounded-xl overflow-hidden shadow-2xl flex flex-col border border-zinc-800">
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder="Paste your JSON here..."
              className="flex-1 p-6 font-mono text-[13px] leading-relaxed resize-none focus:outline-none bg-transparent text-zinc-300 scrollbar-hide"
            />
            <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Chars: {jsonInput.length}</span>
              <button
                onClick={handleStructure}
                disabled={isLoading || !jsonInput.trim()}
                className={cn(
                  "px-6 py-2.5 rounded-lg font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3",
                  isLoading 
                    ? "bg-zinc-800 text-zinc-600 cursor-wait" 
                    : "bg-white text-zinc-900 hover:bg-zinc-200"
                )}
              >
                {isLoading ? (
                  <div className="w-3 h-3 border-2 border-zinc-600 border-t-zinc-400 rounded-full animate-spin" />
                ) : <Sparkles className="w-3 h-3" />}
                Generate Deck
              </button>
            </div>
          </div>
          
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center gap-2 p-3 bg-red-100/50 border border-red-200 rounded-lg text-red-700 text-[11px] font-bold uppercase tracking-tight"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right: Preview Selection */}
        <section className="w-7/12 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Live Preview</h2>
            {presentation && (
              <div className="flex gap-1.5">
                {[0, ...presentation.slides.map((_, i) => i + 1)].map((idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={cn(
                      "w-6 h-6 text-[10px] font-bold rounded flex items-center justify-center transition-all",
                      activeSlideIndex === idx 
                        ? "bg-zinc-900 text-white" 
                        : "bg-white border border-zinc-200 text-zinc-400 hover:border-zinc-400"
                    )}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-6 items-center justify-center bg-zinc-200/40 rounded-xl border-2 border-dashed border-zinc-300 overflow-hidden p-8 relative">
            {!presentation ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-white rounded-lg shadow-sm border border-zinc-100 flex items-center justify-center mx-auto">
                  <Layout className="text-zinc-200 w-8 h-8" />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Awaiting Generation...</p>
              </div>
            ) : (
              <div className="w-full flex-1 flex flex-col items-center justify-center gap-8">
                {/* Main Slide Card */}
                <motion.div 
                  key={activeSlideIndex}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="slide-card w-full max-w-3xl p-12 flex flex-col relative group"
                >
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 p-8 flex gap-1 bg-white">
                    <div className="w-2 h-2 rounded-full bg-zinc-900" />
                    <div className="w-2 h-2 rounded-full bg-zinc-200" />
                    <div className="w-2 h-2 rounded-full bg-zinc-200" />
                  </div>

                  <div className="mt-auto">
                     <span className="text-[10px] font-black text-zinc-400 tracking-[0.3em] uppercase mb-1.5 block">
                        {activeSlideIndex === 0 ? "Presentation Introduction" : presentation.slides[activeSlideIndex-1].title}
                      </span>
                      <h1 className={cn(
                        "font-black text-zinc-900 uppercase tracking-tighter leading-none mb-8",
                        activeSlideIndex === 0 ? "text-6xl" : "text-4xl"
                      )}>
                        {activeSlideIndex === 0 ? presentation.presentationTitle : presentation.slides[activeSlideIndex-1].title.replace(" ", "\n")}
                      </h1>

                      {activeSlideIndex > 0 && (
                        <div className={cn(
                          "grid gap-12",
                          presentation.slides[activeSlideIndex-1].type === 'two-column' ? "grid-cols-2" : "grid-cols-1"
                        )}>
                          <div className="flex flex-col gap-4">
                            {Array.isArray(presentation.slides[activeSlideIndex-1].content) ? (
                              (presentation.slides[activeSlideIndex-1].content as string[]).slice(0, 3).map((item, i) => (
                                <div key={i} className="flex flex-col">
                                  <span className="text-[9px] text-zinc-400 uppercase font-black mb-1">Point {i+1}</span>
                                  <span className="text-lg font-mono text-zinc-900 font-bold border-l-3 border-zinc-900 pl-3">{item}</span>
                                </div>
                              ))
                            ) : (
                                <div className="flex flex-col">
                                  <span className="text-[9px] text-zinc-400 uppercase font-black mb-1">Information</span>
                                  <span className="text-2xl font-mono text-zinc-900 font-bold tracking-tight">{presentation.slides[activeSlideIndex-1].content}</span>
                                </div>
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </motion.div>

                {/* Scroller Thumbnails */}
                <div className="grid grid-cols-4 gap-4 w-full px-4 overflow-hidden">
                   {[0, 1, 2, 3].map((off) => {
                     const idx = ((activeSlideIndex + off) % (presentation.slides.length + 1));
                     return (
                       <button 
                        key={idx}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={cn(
                          "slide-card bg-white transition-all overflow-hidden p-2",
                          off === 0 ? "ring-2 ring-zinc-900 scale-100" : "opacity-30 scale-90"
                        )}
                       >
                         <div className="h-full w-full bg-zinc-50 rounded flex items-center justify-center">
                            <span className="text-[8px] font-black text-zinc-300">S {idx + 1}</span>
                         </div>
                       </button>
                     );
                   })}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer bar */}
      <footer className="h-12 bg-white border-t border-zinc-200 px-8 flex items-center justify-between text-[10px] text-zinc-400 uppercase font-bold tracking-widest shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
            <span>Engine: RenderCore v1.2</span>
          </div>
          <span className="text-zinc-200">|</span>
          <span>Status: {presentation ? "Deck Synchronized" : "Idle"}</span>
        </div>
        <div className="flex gap-4">
          <span>Project: {presentation ? presentation.presentationTitle.toLowerCase().replace(/ /g, '_') : "untitled"}.json</span>
          <span className="text-zinc-200">|</span>
          <span className="text-zinc-900">v1.2.0-stable</span>
        </div>
      </footer>
    </div>
  );
}

