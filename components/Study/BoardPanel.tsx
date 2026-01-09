import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

const BoardPanel: React.FC = () => {
  const [stats, setStats] = useState({ duration: '0h 0m', rate: '0%', rank: '0%' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch for Board Stats
    const fetchStats = async () => {
      try {
        setLoading(true);
        // await api.get('/user/study/stats'); // Real API call
        await new Promise(r => setTimeout(r, 500)); // Mock delay
        setStats({ duration: '4h 23m', rate: '85%', rank: '92%' });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-4 animate-fade-in">
       {/* Dashboard Card */}
       <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
          <h3 className="text-lg font-semibold opacity-90 flex items-center gap-2">
            <Clock size={18} /> 今日学习时长
          </h3>
          {loading ? (
             <div className="mt-2 h-10 w-32 bg-white/20 animate-pulse rounded"></div>
          ) : (
             <div className="text-4xl font-bold mt-2 tracking-tight">{stats.duration}</div>
          )}
          <div className="mt-4 flex gap-4 text-sm opacity-80">
             <span>完成率 {stats.rate}</span>
             <span>•</span>
             <span>超过 {stats.rank} 用户</span>
          </div>
       </div>

       {/* Actions Grid */}
       <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-2 h-32 active:scale-95 transition-transform">
             <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                <LayoutDashboard size={24} />
             </div>
             <span className="font-bold text-gray-700 text-sm">统计报表</span>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-2 h-32 active:scale-95 transition-transform">
             <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500">
                <Calendar size={24} />
             </div>
             <span className="font-bold text-gray-700 text-sm">打卡日历</span>
          </div>
       </div>

       {/* Todo List */}
       <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-primary" />
            待办事项
          </h4>
          {[1, 2, 3].map((i) => (
             <div key={i} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
                <div className="w-5 h-5 rounded-md border-2 border-gray-300 hover:border-primary cursor-pointer transition-colors"></div>
                <div className="flex-1">
                   <p className="text-sm font-medium text-gray-700">复习 React Hooks 核心原理</p>
                   <p className="text-xs text-gray-400 mt-0.5">14:00 - 15:30</p>
                </div>
             </div>
          ))}
       </div>
    </div>
  );
};

export default BoardPanel;