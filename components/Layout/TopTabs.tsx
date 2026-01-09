import React from 'react';

interface TopTabsProps {
  tabs: string[];
  activeTab: number;
  onTabChange: (index: number) => void;
}

const TopTabs: React.FC<TopTabsProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="flex items-center justify-center px-4 h-12 gap-8 relative w-full">
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => onTabChange(index)}
            className={`relative h-full flex items-center justify-center text-sm transition-all duration-300 ${
              activeTab === index 
                ? 'text-lg font-bold text-slate-900' 
                : 'text-base font-normal text-slate-400 scale-95'
            }`}
          >
            {tab}
            {activeTab === index && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-primary rounded-t-full transition-all duration-300"></span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TopTabs;