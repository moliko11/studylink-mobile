import React, { useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { api } from '../../services/api';

const PlanPanel: React.FC = () => {
  useEffect(() => {
    console.log("Fetching Plan Data...");
    // api.get('/user/plans')
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 animate-fade-in">
       <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
         <Calendar size={32} className="text-gray-300" />
       </div>
       <p className="font-medium text-gray-500">暂无学习计划</p>
       <button className="mt-4 px-6 py-2 bg-primary text-white text-sm rounded-full font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all">
          制定新计划
       </button>
    </div>
  );
};

export default PlanPanel;