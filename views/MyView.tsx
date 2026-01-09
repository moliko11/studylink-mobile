import React, { useState } from 'react';
import { Settings, ChevronRight, BarChart2, Award, Clock, Users, LogOut } from 'lucide-react';
import MyGroupPanel from '../components/User/MyGroupPanel';
import { useAuth } from '../context/AuthContext';

const MyView: React.FC = () => {
  const [viewState, setViewState] = useState<'profile' | 'my-groups'>('profile');
  const { logout } = useAuth();

  // ---------------- Render Logic ----------------

  if (viewState === 'my-groups') {
    return <MyGroupPanel onBack={() => setViewState('profile')} />;
  }

  // Default Profile View
  return (
    <div className="h-full bg-gray-50 overflow-y-auto">
      {/* Header Profile */}
      <div className="bg-white p-6 pb-8">
         <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 rounded-full bg-gray-200 border-2 border-white shadow-md overflow-hidden">
                  <img src="https://picsum.photos/100/100" alt="Profile" className="w-full h-full object-cover" />
               </div>
               <div>
                  <h2 className="text-xl font-bold text-gray-900">StudyUser</h2>
                  <p className="text-sm text-gray-500 mt-1">ID: 8839201</p>
               </div>
            </div>
            <button className="text-gray-400 hover:text-gray-600">
               <Settings size={24} />
            </button>
         </div>
         
         {/* Stats Row */}
         <div className="flex justify-between px-4">
            <div className="text-center">
               <div className="text-lg font-bold text-gray-900">12</div>
               <div className="text-xs text-gray-500">连续打卡</div>
            </div>
            <div className="text-center">
               <div className="text-lg font-bold text-gray-900">48h</div>
               <div className="text-xs text-gray-500">累计时长</div>
            </div>
            <div className="text-center">
               <div className="text-lg font-bold text-gray-900">5</div>
               <div className="text-xs text-gray-500">获得勋章</div>
            </div>
         </div>
      </div>

      {/* Menu List */}
      <div className="mt-3 px-3 space-y-3 pb-10">
         {/* Group Management Module */}
         <div className="bg-white rounded-xl overflow-hidden shadow-sm">
             <div onClick={() => setViewState('my-groups')}>
                <MenuItem icon={Users} label="我的小组" color="text-indigo-500" />
             </div>
         </div>

         {/* Group 1: Stats & Awards */}
         <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            <MenuItem icon={BarChart2} label="学习数据周报" color="text-blue-500" />
            <MenuItem icon={Award} label="我的成就勋章" color="text-orange-500" />
         </div>

         {/* Group 2: Settings & VIP */}
         <div className="bg-white rounded-xl overflow-hidden shadow-sm">
             <MenuItem icon={Clock} label="专注设置" color="text-purple-500" />
             <div className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <span className="font-bold text-[10px]">VIP</span>
                   </div>
                   <span className="font-medium text-gray-700 text-sm">会员中心</span>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
             </div>
             
             {/* Logout Button */}
             <div 
               onClick={logout}
               className="flex items-center justify-between p-4 hover:bg-red-50 active:bg-red-100 cursor-pointer transition-colors group"
             >
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                      <LogOut size={16} />
                   </div>
                   <span className="font-medium text-red-600 text-sm">退出登录</span>
                </div>
                <ChevronRight size={16} className="text-red-200 group-hover:text-red-400" />
             </div>
         </div>
      </div>
    </div>
  );
};

interface MenuItemProps {
   icon: React.ElementType;
   label: string;
   color: string;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon: Icon, label, color }) => (
   <div className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-colors">
      <div className="flex items-center gap-3">
         <Icon size={20} className={color} />
         <span className="font-medium text-gray-700 text-sm">{label}</span>
      </div>
      <ChevronRight size={16} className="text-gray-300" />
   </div>
);

export default MyView;