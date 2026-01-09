import React, { useEffect } from 'react';
import { Target } from 'lucide-react';
import { api } from '../../services/api';

const TargetPanel: React.FC = () => {
  useEffect(() => {
    console.log("Fetching Target Data...");
    // api.get('/user/targets')
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 animate-fade-in">
       <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
         <Target size={32} className="text-gray-300" />
       </div>
       <p className="font-medium text-gray-500">还没有设定目标</p>
       <p className="text-xs text-gray-300 mt-2 text-center max-w-xs">
         设定一个小目标，比如“本周背诵100个单词”或“完成3个算法题”
       </p>
       <button className="mt-6 px-6 py-2 bg-white border border-gray-200 text-gray-700 text-sm rounded-full font-bold shadow-sm hover:border-primary hover:text-primary transition-all">
          添加目标
       </button>
    </div>
  );
};

export default TargetPanel;