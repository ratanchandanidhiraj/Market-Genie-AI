
import React, { useState } from 'react';
import { generateMarketingPosts } from '../services/geminiService';
import { BrandInfo, MarketingPost } from '../types';

interface ContentGeneratorProps {
  brand: BrandInfo;
  onPostsGenerated: (posts: MarketingPost[]) => void;
}

const ContentGenerator: React.FC<ContentGeneratorProps> = ({ brand, onPostsGenerated }) => {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentDrafts, setCurrentDrafts] = useState<MarketingPost[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const posts = await generateMarketingPosts(brand, 3);
      setCurrentDrafts(posts);
      setSelectedIndices(new Set(posts.map((_, i) => i))); // Select all by default
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Generation failed. Please check your API key quota.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelect = (index: number) => {
    const next = new Set(selectedIndices);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setSelectedIndices(next);
  };

  const confirmPosts = () => {
    const selected = currentDrafts.filter((_, i) => selectedIndices.has(i));
    onPostsGenerated(selected);
    setCurrentDrafts([]);
    setSelectedIndices(new Set());
    alert(`${selected.length} posts added to your schedule!`);
  };

  return (
    <div className="space-y-8">
      <div className="bg-indigo-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold mb-3">Create Magic for {brand.name}</h2>
            <p className="text-indigo-200 text-lg">
              Our AI will generate tailored captions, high-converting hashtags, and stunning visual creatives based on your brand persona.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className={`px-8 py-4 bg-white text-indigo-900 rounded-xl font-bold text-lg shadow-lg hover:bg-indigo-50 transition-all flex items-center gap-3 whitespace-nowrap ${generating ? 'opacity-70 animate-pulse cursor-wait' : ''}`}
          >
            {generating ? (
              <>
                <i className="fas fa-wand-sparkles animate-spin"></i>
                Generating Content...
              </>
            ) : (
              <>
                <i className="fas fa-plus"></i>
                Generate Campaign
              </>
            )}
          </button>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-800 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-indigo-700 rounded-full blur-3xl opacity-50"></div>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-start gap-4">
          <i className="fas fa-exclamation-circle text-2xl mt-1"></i>
          <div>
            <h3 className="font-bold text-lg">Service Temporarily Unavailable</h3>
            <p className="mt-1">{error}</p>
            {error.includes('quota') && (
              <div className="mt-4 flex gap-4">
                <button 
                  onClick={() => window.aistudio.openSelectKey()}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
                >
                  Use My Own API Key
                </button>
                <button 
                  onClick={handleGenerate}
                  className="px-4 py-2 bg-white border border-red-200 rounded-lg font-bold hover:bg-red-100 transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {currentDrafts.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800">Review Drafts</h3>
            <div className="flex gap-4">
              <button 
                onClick={() => setCurrentDrafts([])}
                className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
              >
                Discard All
              </button>
              <button 
                onClick={confirmPosts}
                disabled={selectedIndices.size === 0}
                className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 disabled:opacity-50"
              >
                Approve {selectedIndices.size} Posts
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {currentDrafts.map((post, idx) => (
              <div 
                key={post.id} 
                onClick={() => toggleSelect(idx)}
                className={`group cursor-pointer relative bg-white rounded-2xl border-2 transition-all overflow-hidden ${selectedIndices.has(idx) ? 'border-indigo-500 shadow-xl' : 'border-slate-200 shadow-sm opacity-70 grayscale-[0.5]'}`}
              >
                <div className="absolute top-4 right-4 z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${selectedIndices.has(idx) ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-white border-slate-300 text-slate-300'}`}>
                    {selectedIndices.has(idx) ? <i className="fas fa-check text-sm"></i> : null}
                  </div>
                </div>

                <div className="aspect-square bg-slate-100 overflow-hidden">
                  {post.imageUrl ? (
                    <img src={post.imageUrl} alt="Generated" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                      <i className="fas fa-image text-4xl mb-2"></i>
                      <p className="text-xs">Generating creative...</p>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <PlatformBadge platform={post.platform} />
                  </div>
                  <p className="text-sm text-slate-700 line-clamp-3 leading-relaxed">
                    {post.caption}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {post.hashtags.map(tag => (
                      <span key={tag} className="text-[10px] font-bold text-indigo-500">#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentDrafts.length === 0 && !generating && !error && (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-60">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-3xl mb-4">
            <i className="fas fa-palette"></i>
          </div>
          <h3 className="text-xl font-semibold text-slate-800">No active drafts</h3>
          <p className="text-slate-500 max-w-sm mt-2">Click generate above to see what MarketGenie can create for your brand today.</p>
        </div>
      )}
    </div>
  );
};

export const PlatformBadge: React.FC<{ platform: string }> = ({ platform }) => {
  const configs: Record<string, { color: string, icon: string }> = {
    Instagram: { color: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600', icon: 'fab fa-instagram' },
    LinkedIn: { color: 'bg-blue-600', icon: 'fab fa-linkedin-in' },
    X: { color: 'bg-black', icon: 'fab fa-x-twitter' },
    Facebook: { color: 'bg-blue-700', icon: 'fab fa-facebook-f' },
  };
  const config = configs[platform] || { color: 'bg-slate-500', icon: 'fas fa-share-alt' };

  return (
    <span className={`px-2 py-1 rounded text-[10px] text-white font-bold flex items-center gap-1.5 ${config.color}`}>
      <i className={config.icon}></i>
      {platform}
    </span>
  );
};

export default ContentGenerator;
