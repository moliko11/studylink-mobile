import React from 'react';
import { BookOpen, Compass, Wrench, User } from 'lucide-react';
import { MainTab } from '../../types';

interface BottomNavProps {
  currentTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange }) => {
  const navItems = [
    { id: MainTab.STUDY, label: '学习', icon: BookOpen },
    { id: MainTab.DISCOVER, label: '发现', icon: Compass },
    { id: MainTab.TOOL, label: '工具', icon: Wrench },
    { id: MainTab.MY, label: '我的', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 px-6 pb-safe pt-2 h-[60px] flex justify-between items-center z-50 shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center space-y-1 w-16 transition-colors duration-200 ${
              isActive ? 'text-primary' : 'text-gray-400'
            }`}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default BottomNav;