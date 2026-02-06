
import React, { useState, useEffect } from 'react';
import { BrandInfo, MarketingPost } from './types';
import Dashboard from './components/Dashboard';
import BrandSetup from './components/BrandSetup';
import ContentGenerator from './components/ContentGenerator';
import Scheduler from './components/Scheduler';

type View = 'dashboard' | 'setup' | 'generate' | 'schedule';

// Removed redundant window.aistudio declaration to resolve conflict with pre-defined AIStudio type in the environment.
// The environment already provides window.aistudio with the correct modifiers and type.

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('setup');
  const [brand, setBrand] = useState<BrandInfo | null>(null);
  const [posts, setPosts] = useState<MarketingPost[]>([]);
  const [hasCustomKey, setHasCustomKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore - aistudio is injected globally by the environment
      if (window.aistudio) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasCustomKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasCustomKey(true);
      // Proceed assuming success as per guidelines to avoid race condition
    }
  };

  const handleBrandComplete = (newBrand: BrandInfo) => {
    setBrand(newBrand);
    setActiveView('dashboard');
  };

  const addPosts = (newPosts: MarketingPost[]) => {
    setPosts(prev => [...prev, ...newPosts]);
  };

  const updatePost = (updatedPost: MarketingPost) => {
    setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
  };

  const deletePost = (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 text-2xl font-bold flex items-center gap-2">
          <i className="fas fa-magic text-yellow-400"></i>
          MarketGenie
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          <NavItem 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')} 
            icon="fas fa-chart-line" 
            label="Dashboard" 
            disabled={!brand}
          />
          <NavItem 
            active={activeView === 'setup'} 
            onClick={() => setActiveView('setup')} 
            icon="fas fa-building" 
            label="Brand Identity" 
          />
          <NavItem 
            active={activeView === 'generate'} 
            onClick={() => setActiveView('generate')} 
            icon="fas fa-wand-sparkles" 
            label="Create Content" 
            disabled={!brand}
          />
          <NavItem 
            active={activeView === 'schedule'} 
            onClick={() => setActiveView('schedule')} 
            icon="fas fa-calendar-alt" 
            label="Scheduler" 
            disabled={!brand}
          />
        </nav>
        <div className="p-6 space-y-4 border-t border-indigo-800">
          <button 
            onClick={handleSelectKey}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${hasCustomKey ? 'bg-green-600/20 text-green-400 border border-green-600/30' : 'bg-indigo-800 text-indigo-200 hover:bg-indigo-700'}`}
          >
            <i className={`fas ${hasCustomKey ? 'fa-key' : 'fa-cog'}`}></i>
            {hasCustomKey ? 'Custom Key Active' : 'Use My Own API Key'}
          </button>
          <div className="text-[10px] text-indigo-400">
            Powered by Gemini 2.5/3.0
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-semibold text-slate-800 capitalize">
            {activeView.replace('-', ' ')}
          </h1>
          <div className="flex items-center gap-4">
            {brand && (
              <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                {brand.name}
              </div>
            )}
            <button className="p-2 text-slate-500 hover:text-indigo-600 transition-colors">
              <i className="fas fa-bell"></i>
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold">
              U
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {!brand && activeView !== 'setup' ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto">
              <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-4xl mb-6">
                <i className="fas fa-rocket"></i>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Initialize Your Brand</h2>
              <p className="text-slate-500 mb-8">Tell us about your business first so we can generate tailored marketing content for you.</p>
              <button 
                onClick={() => setActiveView('setup')}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-200"
              >
                Get Started
              </button>
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && <Dashboard brand={brand!} posts={posts} />}
              {activeView === 'setup' && <BrandSetup brand={brand} onComplete={handleBrandComplete} />}
              {activeView === 'generate' && <ContentGenerator brand={brand!} onPostsGenerated={addPosts} />}
              {activeView === 'schedule' && (
                <Scheduler 
                  posts={posts} 
                  onUpdate={updatePost} 
                  onDelete={deletePost}
                  onGenerate={() => setActiveView('generate')}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

interface NavItemProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  disabled?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ active, onClick, icon, label, disabled }) => (
  <button
    disabled={disabled}
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-indigo-800 text-white shadow-inner' 
        : 'text-indigo-200 hover:bg-indigo-800/50 hover:text-white'
    } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
  >
    <i className={`${icon} w-5`}></i>
    <span className="font-medium">{label}</span>
  </button>
);

export default App;
