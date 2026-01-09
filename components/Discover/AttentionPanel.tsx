import React from 'react';
import { Heart } from 'lucide-react';

const AttentionPanel: React.FC = () => {
  return (
     <div className="flex flex-col items-center justify-center h-64 text-gray-400 animate-fade-in mt-20">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Heart size={32} className="text-gray-300" />
        </div>
        <p className="font-medium text-gray-500">还没有关注任何人</p>
        <button className="mt-4 px-6 py-2 bg-primary text-white text-sm rounded-full font-bold shadow-lg shadow-primary/30">
           去发现优秀伙伴
        </button>
     </div>
  );
};

export default AttentionPanel;