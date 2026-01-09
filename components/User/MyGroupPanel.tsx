import React, { useState, useEffect } from 'react';
import { ChevronLeft, Users, Edit2, Trash2, Loader2 } from 'lucide-react';
import { Group } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface MyGroupPanelProps {
  onBack: () => void;
}

const MyGroupPanel: React.FC<MyGroupPanelProps> = ({ onBack }) => {
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();
  
  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [groupForm, setGroupForm] = useState({ name: '', desc: '', tags: '', maxMembers: 10 });

  const loadMyGroups = async () => {
    setIsLoading(true);
    try {
      // Call /user/groups/my to fetch only groups owned by current user
      const ownedGroups: Group[] = await api.get('/groups?scope=mine');
      setMyGroups(ownedGroups);
    } catch (e: any) {
      // Fallback
      const savedGroups = localStorage.getItem('study_groups');
      if (savedGroups) {
        const allGroups: Group[] = JSON.parse(savedGroups);
        const owned = allGroups.filter(g => g.role === 'owner');
        setMyGroups(owned);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMyGroups();
    // Listen for storage changes (e.g. created a group in Discover tab)
    window.addEventListener('storage', loadMyGroups);
    return () => window.removeEventListener('storage', loadMyGroups);
  }, []);

  // CRUD Operations for My Groups
  const handleDeleteGroup = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('确定要解散这个小组吗？此操作无法撤销。')) {
      // Optimistic
      const newMyGroups = myGroups.filter(g => g.id !== id);
      setMyGroups(newMyGroups);
      
      // Update global store logic (filtering)
      const savedGroups = localStorage.getItem('study_groups');
      if (savedGroups) {
        const all = JSON.parse(savedGroups) as Group[];
        localStorage.setItem('study_groups', JSON.stringify(all.filter(g => g.id !== id)));
      }

      // API
      try {
        await api.post(`/groups/${id}:delete`, {});
        showToast('小组已解散', 'success');
      } catch (e: any) {
        showToast(`解散失败: ${e.message}`, 'error');
      }
    }
  };

  const openEditGroup = (group: Group) => {
    setEditingGroup(group);
    setGroupForm({ 
        name: group.name, 
        desc: group.desc, 
        tags: group.tags.join(' '), 
        maxMembers: group.maxMembers 
    });
    setIsEditModalOpen(true);
  };

  const handleSaveGroup = async () => {
    if (!editingGroup || !groupForm.name.trim()) return;

    const tagsArray = groupForm.tags.split(' ').filter(t => t.trim() !== '');
    
    const updatedGroup = {
         ...editingGroup,
         name: groupForm.name,
         desc: groupForm.desc,
         tags: tagsArray,
         maxMembers: groupForm.maxMembers
    };

    // Optimistic
    const newMyGroups = myGroups.map(g => g.id === editingGroup.id ? updatedGroup : g);
    setMyGroups(newMyGroups);

    const savedGroups = localStorage.getItem('study_groups');
    if (savedGroups) {
      const all = JSON.parse(savedGroups) as Group[];
      localStorage.setItem('study_groups', JSON.stringify(all.map(g => g.id === editingGroup.id ? updatedGroup : g)));
    }
    
    setIsEditModalOpen(false);
    setEditingGroup(null);

    // API
    try {
      await api.patch(`/groups/${updatedGroup.id}`, updatedGroup);
      showToast('小组信息已更新', 'success');
    } catch (e: any) {
      showToast(`更新失败: ${e.message}`, 'error');
    }
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col animate-in slide-in-from-right duration-200">
       {/* Sub-page Header */}
       <div className="bg-white px-4 py-3 border-b border-gray-200 flex items-center gap-2 sticky top-0 z-10">
          <button 
            onClick={onBack}
            className="p-1 -ml-2 rounded-full hover:bg-gray-100 text-gray-600"
          >
             <ChevronLeft size={24} />
          </button>
          <h2 className="font-bold text-lg text-gray-900">我的小组</h2>
       </div>
       
       {/* List */}
       <div className="p-4 space-y-3 overflow-y-auto flex-1 pb-24">
          {isLoading && myGroups.length === 0 ? (
             <div className="flex justify-center pt-10"><Loader2 className="animate-spin text-primary" /></div>
          ) : myGroups.length === 0 ? (
             <div className="text-center text-gray-400 py-10 flex flex-col items-center">
                <Users size={48} className="text-gray-300 mb-4" />
                <p>你还没有创建任何小组</p>
                <p className="text-xs mt-2">去“发现”页面创建一个吧</p>
             </div>
          ) : (
             myGroups.map(group => (
                <div key={group.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative">
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                         <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-100">
                            {group.avatar ? (
                              <img src={group.avatar} alt={group.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300"><Users size={20}/></div>
                            )}
                         </div>
                         <div>
                            <h3 className="font-bold text-gray-900">{group.name}</h3>
                            <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                               <span className="flex items-center gap-1 text-primary"><Users size={12}/> {group.members}/{group.maxMembers}</span>
                               <span>•</span>
                               <span>创建者</span>
                            </div>
                         </div>
                      </div>
                   </div>
                   
                   <p className="text-sm text-gray-600 mb-3 line-clamp-1">{group.desc}</p>
                   
                   <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-3">
                      <div className="flex gap-1">
                        {group.tags.slice(0, 2).map((t, i) => <span key={i} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{t}</span>)}
                      </div>
                      <div className="flex gap-3">
                         <button 
                           onClick={() => openEditGroup(group)}
                           className="flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-primary px-2 py-1 bg-gray-50 hover:bg-indigo-50 rounded transition-colors"
                         >
                            <Edit2 size={12} /> 管理
                         </button>
                         <button 
                           onClick={(e) => handleDeleteGroup(group.id, e)}
                           className="flex items-center gap-1 text-xs font-bold text-red-400 hover:text-red-600 px-2 py-1 bg-gray-50 hover:bg-red-50 rounded transition-colors"
                         >
                            <Trash2 size={12} /> 解散
                         </button>
                      </div>
                   </div>
                </div>
             ))
          )}
       </div>

       {/* Edit Modal */}
       {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
             <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)}></div>
             <div className="bg-white rounded-2xl p-6 w-full max-w-sm relative z-10 animate-in zoom-in-95 duration-200 shadow-2xl">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  管理小组
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">小组名称</label>
                    <input 
                      value={groupForm.name}
                      onChange={e => setGroupForm({...groupForm, name: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">最大人数限制</label>
                    <input 
                      type="number"
                      min={editingGroup?.members || 1}
                      max="500"
                      value={groupForm.maxMembers}
                      onChange={e => setGroupForm({...groupForm, maxMembers: parseInt(e.target.value) || 10})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">不能小于当前人数 ({editingGroup?.members})</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">简介</label>
                    <textarea 
                      value={groupForm.desc}
                      onChange={e => setGroupForm({...groupForm, desc: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none h-20 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">标签 (空格分隔)</label>
                    <input 
                      value={groupForm.tags}
                      onChange={e => setGroupForm({...groupForm, tags: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200"
                  >
                    取消
                  </button>
                  <button 
                    onClick={handleSaveGroup}
                    className="flex-1 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                  >
                    保存修改
                  </button>
                </div>
             </div>
          </div>
       )}
    </div>
  );
};

export default MyGroupPanel;
