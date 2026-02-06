
import React from 'react';
import { BrandInfo, MarketingPost } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface DashboardProps {
  brand: BrandInfo;
  posts: MarketingPost[];
}

const Dashboard: React.FC<DashboardProps> = ({ brand, posts }) => {
  const stats = [
    { label: 'Total Reach', value: '12.4K', trend: '+12%', icon: 'fas fa-users', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Avg Engagement', value: '4.8%', trend: '+0.5%', icon: 'fas fa-heart', color: 'text-pink-600', bg: 'bg-pink-50' },
    { label: 'Content Efficiency', value: '88%', trend: '+5%', icon: 'fas fa-bolt', color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Posts Scheduled', value: posts.length.toString(), trend: 'Active', icon: 'fas fa-calendar-check', color: 'text-green-600', bg: 'bg-green-50' },
  ];

  const dummyChartData = [
    { name: 'Mon', reach: 400, engage: 240 },
    { name: 'Tue', reach: 300, engage: 139 },
    { name: 'Wed', reach: 200, engage: 980 },
    { name: 'Thu', reach: 278, engage: 390 },
    { name: 'Fri', reach: 189, engage: 480 },
    { name: 'Sat', reach: 239, engage: 380 },
    { name: 'Sun', reach: 349, engage: 430 },
  ];

  return (
    <div className="space-y-8">
      {/* Brand Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl flex-shrink-0 overflow-hidden">
            {brand.logoData ? (
              <img src={brand.logoData} alt="Logo" className="w-full h-full object-contain p-2" />
            ) : (
              <i className="fas fa-shield-halved"></i>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{brand.name}</h2>
            {brand.websiteUrl && (
              <a href={brand.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline flex items-center gap-1 mt-1">
                <i className="fas fa-external-link-alt text-xs"></i> {new URL(brand.websiteUrl).hostname}
              </a>
            )}
            <p className="text-slate-500 text-sm mt-2 line-clamp-2 italic">"{brand.logoDescription}"</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Brand Palette</span>
          <div className="flex gap-2">
            {brand.colors.map(color => (
              <div key={color} className="w-8 h-8 rounded-full border border-white shadow-sm" style={{ backgroundColor: color }} title={color}></div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center text-lg`}>
                <i className={stat.icon}></i>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                {stat.trend}
              </span>
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800">Engagement Overview</h3>
            <select className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded px-2 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dummyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="reach" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800">Growth Projection</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Current
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="w-2 h-2 rounded-full bg-slate-300"></span> Predicted
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dummyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="engage" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl">
        <h3 className="font-bold text-indigo-900 flex items-center gap-2 mb-2">
          <i className="fas fa-lightbulb"></i> AI Genius Insights
        </h3>
        <p className="text-indigo-800 text-sm leading-relaxed">
          Your brand's tone is resonating strongly with a youthful audience on <b>Instagram</b>. 
          Posting at <b>6:00 PM EST</b> on Thursdays has shown a 24% increase in click-through rates. 
          We recommend generating more "How-to" style video content to boost your LinkedIn engagement.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
