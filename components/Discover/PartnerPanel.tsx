import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface PartnerPanelProps {
    onUserClick: (id: string) => void;
}

const PartnerPanel: React.FC<PartnerPanelProps> = ({ onUserClick }) => {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Simulate independent fetch
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center pt-20">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
       <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
          {['全部', '考研', '公考', '编程', '语言', '自律'].map((tag, i) => (
             <button key={i} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition-all ${i === 0 ? 'bg-primary text-white shadow-md shadow-indigo-200' : 'bg-white text-gray-600 border border-gray-200'}`}>
                {tag}
             </button>
          ))}
       </div>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden cursor-pointer"
              onClick={() => onUserClick(i.toString())}
            >
               <img src={`https://picsum.photos/40/40?random=${i}`} alt="avatar" className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 
                className="font-bold text-sm text-gray-800 cursor-pointer hover:text-primary transition-colors"
                onClick={() => onUserClick(i.toString())}
              >
                学习伙伴 {i}号
              </h4>
              <p className="text-xs text-gray-400">前端开发 • 考研</p>
            </div>
            <button className="ml-auto bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-bold hover:bg-indigo-100 transition-colors">
              打招呼
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            正在寻找一起学习 React 和 TypeScript 的伙伴，每天晚上8点到10点在线，互相监督打卡！
          </p>
          <div className="flex gap-2">
             <span className="px-2 py-0.5 bg-gray-50 text-gray-400 rounded text-[10px]">#自律</span>
             <span className="px-2 py-0.5 bg-gray-50 text-gray-400 rounded text-[10px]">#编程</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PartnerPanel;