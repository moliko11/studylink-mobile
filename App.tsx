
import React, { useState } from 'react';
import BottomNav from './components/Layout/BottomNav';
import StudyView from './views/StudyView';
import DiscoverView from './views/DiscoverView';
import ToolView from './views/ToolView';
import MyView from './views/MyView';
import AuthView from './views/AuthView';
import FloatingPomodoro from './components/Pomodoro/FloatingPomodoro';
import { MainTab } from './types';
import { useAuth } from './context/AuthContext';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<MainTab>(MainTab.STUDY);
  const { isAuthenticated } = useAuth();

  // If not authenticated, show Auth View (Login/Register)
  if (!isAuthenticated) {
    return <AuthView />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case MainTab.STUDY:
        return <StudyView />;
      case MainTab.DISCOVER:
        return <DiscoverView />;
      case MainTab.TOOL:
        return <ToolView />;
      case MainTab.MY:
        return <MyView />;
      default:
        return <StudyView />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-50 overflow-hidden font-sans relative">
      {/* Main Content Area */}
      {/* pb-[60px] ensures content is not hidden behind the fixed bottom nav */}
      <div className="flex-1 overflow-hidden h-full pb-[60px]">
        {renderContent()}
      </div>

      {/* Floating Pomodoro Timer (Global) */}
      <FloatingPomodoro />

      {/* Bottom Navigation */}
      <BottomNav 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
      />
    </div>
  );
};

export default App;
