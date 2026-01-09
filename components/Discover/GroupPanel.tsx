import React, { useState, useEffect } from 'react';
import { Users, Search, Filter, Plus, Loader2 } from 'lucide-react';
import { Group } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const GroupPanel: React.FC = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', desc: '', tags: '', maxMembers: 10 });
  const { showToast } = useToast();

  const loadGroups = async () => {
    setIsLoading(true);
    try {
      // Fetch all groups available to the user
      const data = await api.get('/groups');
      setGroups(data);
      localStorage.setItem('study_groups', JSON.stringify(data));
    } catch (e: any) {
      const saved = localStorage.getItem('study_groups');
      if (saved) setGroups(JSON.parse(saved));
      else showToast('加载小组失败', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    const newGroup: Group = {
      id: Date.now().toString(),
      name: form.name,
      desc: form.desc,
      tags: form.tags.split(' '),
      members: 1,
      maxMembers: form.maxMembers,
      role: 'owner',
      creatorId: 'me',
      avatar: "https://picsum.photos/100/100"
    };

    setGroups([newGroup, ...groups]); // Optimistic
    localStorage.setItem('study_groups', JSON.stringify([newGroup, ...groups]));
    setIsModalOpen(false);

    try {
      await api.post('/groups', newGroup);
      showToast('小组创建成功', 'success');
    } catch (e) {
      showToast('同步失败', 'error');
    }
  };

  if (isLoading && groups.length === 0) return <div className="flex justify-center pt-20"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="animate-fade-in space-y-4 pb-20">
       <div className="flex gap-3">
           <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="搜索感兴趣的小组..." 
                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:border-primary outline-none"
              />
           </div>
           <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-500">
              <Filter size={18} />
           </button>
       </div>

       <div className="space-y-3">
           {groups.map((group) => {
              const isFull = group.members >= group.maxMembers;
              return (
              <div key={group.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
                 <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-100">
                    {group.avatar ? (
                       <img src={group.avatar} alt={group.name} className="w-full h-full object-cover" />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center text-gray-400"><Users size={24} /></div>
                    )}
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                       <h3 className="font-bold text-gray-900 truncate pr-2">{group.name}</h3>
                       <span className={`text-xs flex items-center gap-1 font-bold ${isFull ? 'text-red-500' : 'text-primary'}`}>
                          <Users size={12} /> {group.members}/{group.maxMembers}
                       </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{group.desc}</p>
                    <div className="flex items-center justify-between mt-3">
                       <div className="flex gap-1">
                          {group.tags.map((tag, idx) => (
                             <span key={idx} className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded">{tag}</span>
                          ))}
                       </div>
                       <button disabled={isFull} className={`px-3 py-1 text-white text-xs font-bold rounded-lg transition-colors ${isFull ? 'bg-gray-300' : 'bg-gray-900'}`}>
                          {isFull ? '已满' : '加入'}
                       </button>
                    </div>
                 </div>
              </div>
           )})}
           
           <div 
             onClick={() => setIsModalOpen(true)}
             className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition-colors cursor-pointer bg-gray-50/50"
           >
              <Plus size={24} className="mb-1" />
              <span className="text-sm font-medium">创建我的小组</span>
           </div>
       </div>

       {/* Create Modal (Internal to Panel) */}
       {isModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm relative z-10 animate-in zoom-in-95 duration-200">
               <h3 className="text-lg font-bold text-gray-900 mb-4">创建新小组</h3>
               <div className="space-y-3">
                 <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none" placeholder="小组名称" />
                 <input type="number" value={form.maxMembers} onChange={e => setForm({...form, maxMembers: parseInt(e.target.value)})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none" />
                 <textarea value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none h-20 resize-none" placeholder="简介" />
                 <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none" placeholder="标签" />
               </div>
               <div className="flex gap-3 mt-6">
                 <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 bg-gray-100 rounded-xl text-sm font-bold text-gray-600">取消</button>
                 <button onClick={handleCreate} className="flex-1 py-2 bg-primary text-white rounded-xl text-sm font-bold">创建</button>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default GroupPanel;
