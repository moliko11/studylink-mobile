import React, { useState } from 'react';
import TopTabs from '../components/Layout/TopTabs';
import { ToolTab } from '../types';
import ChatInterface from '../components/Chat/ChatInterface';
import NotePanel from '../components/Tool/NotePanel';

const ToolView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTab>(ToolTab.AI);
  const tabs = ['AI', '笔记'];

  return (
    <div className="flex flex-col h-full bg-white">
      <TopTabs 
        tabs={tabs} 
        activeTab={activeTab} 
        onTabChange={(index) => setActiveTab(index)} 
      />

      <div className="flex-1 overflow-hidden relative">
        {activeTab === ToolTab.AI && (
          <div className="h-full w-full animate-fade-in">
             <ChatInterface />
          </div>
        )}

        {activeTab === ToolTab.NOTE && <NotePanel />}
      </div>
    </div>
  );
};

export default ToolView;