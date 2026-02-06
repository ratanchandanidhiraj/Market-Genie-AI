
import React from 'react';
import { MarketingPost } from '../types';
import { PlatformBadge } from './ContentGenerator';

interface SchedulerProps {
  posts: MarketingPost[];
  onUpdate: (post: MarketingPost) => void;
  onDelete: (id: string) => void;
  onGenerate: () => void;
}

const Scheduler: React.FC<SchedulerProps> = ({ posts, onUpdate, onDelete, onGenerate }) => {
  const sortedPosts = [...posts].sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime());
  
  const handleStatusChange = (post: MarketingPost) => {
    const nextStatus = post.status === 'Draft' ? 'Scheduled' : post.status === 'Scheduled' ? 'Published' : 'Draft';
    onUpdate({ ...post, status: nextStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Content Calendar</h2>
          <p className="text-slate-500">Manage and automate your social media presence.</p>
        </div>
        <button 
          onClick={onGenerate}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <i className="fas fa-plus"></i>
          Plan More
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 border-dashed p-20 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-2xl text-slate-400 mb-4">
            <i className="fas fa-calendar-day"></i>
          </div>
          <h3 className="text-lg font-bold text-slate-800">Your queue is empty</h3>
          <p className="text-slate-500 max-w-xs mt-2 mb-6">Start generating content to fill your social media calendar automatically.</p>
          <button 
            onClick={onGenerate}
            className="text-indigo-600 font-bold hover:underline"
          >
            Create your first post &rarr;
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Post Info</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Platform</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedPosts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded bg-slate-100 overflow-hidden flex-shrink-0">
                        {post.imageUrl ? (
                          <img src={post.imageUrl} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><i className="fas fa-image text-slate-300"></i></div>
                        )}
                      </div>
                      <div className="max-w-xs truncate text-sm font-medium text-slate-700">
                        {post.caption}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <PlatformBadge platform={post.platform} />
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-600">
                      {new Date(post.scheduledTime).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      {new Date(post.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      post.status === 'Published' ? 'bg-green-100 text-green-700' :
                      post.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      onClick={() => handleStatusChange(post)}
                      className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                      title="Update Status"
                    >
                      <i className="fas fa-sync-alt"></i>
                    </button>
                    <button 
                      onClick={() => onDelete(post.id)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Scheduler;
