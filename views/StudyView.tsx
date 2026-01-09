import React, { useState } from 'react';
import TopTabs from '../components/Layout/TopTabs';
import { StudyTab } from '../types';
import BoardPanel from '../components/Study/BoardPanel';
import PlanPanel from '../components/Study/PlanPanel';
import TargetPanel from '../components/Study/TargetPanel';

const StudyView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudyTab>(StudyTab.BOARD);
  const tabs = ['看板', '计划', '目标'];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <TopTabs 
        tabs={tabs} 
        activeTab={activeTab} 
        onTabChange={(index) => setActiveTab(index)} 
      />
      
      <div className="flex-1 overflow-y-auto p-4">
        {/* Conditional Rendering triggers useEffect inside components for lazy loading */}
        {activeTab === StudyTab.BOARD && <BoardPanel />}
        {activeTab === StudyTab.PLAN && <PlanPanel />}
        {activeTab === StudyTab.TARGET && <TargetPanel />}
      </div>
    </div>
  );
};

export default StudyView;