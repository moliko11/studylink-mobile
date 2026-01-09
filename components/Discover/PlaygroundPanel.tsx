import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, ThumbsUp, Share2, MoreHorizontal, Plus, Trash2, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Post } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface PlaygroundPanelProps {
    onUserClick: (id: string) => void;
}

const PlaygroundPanel: React.FC<PlaygroundPanelProps> = ({ onUserClick }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string|null>(null);
  const [form, setForm] = useState<{content: string; image: string | null}>({ content: '', image: null });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/posts');
      setPosts(data);
      localStorage.setItem('study_posts', JSON.stringify(data));
    } catch (e: any) {
      const saved = localStorage.getItem('study_posts');
      if (saved) setPosts(JSON.parse(saved));
      else showToast('加载动态失败', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreate = async () => {
    if (!form.content.trim() && !form.image) return;
    const newPost: Post = {
      id: Date.now().toString(),
      userId: 'me',
      user: '我',
      avatar: 'https://picsum.photos/40/40?random=999',
      time: '刚刚',
      timestamp: Date.now(),
      content: form.content,
      image: form.image || undefined,
      likes: 0,
      comments: 0
    };
    
    setPosts([newPost, ...posts]);
    localStorage.setItem('study_posts', JSON.stringify([newPost, ...posts]));
    setIsModalOpen(false);
    setForm({ content: '', image: null });

    try {
      await api.post('/posts', newPost);
      showToast('发布成功', 'success');
    } catch(e) {
      showToast('同步失败', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if(!window.confirm('删除此动态?')) return;
    setPosts(prev => prev.filter(p => p.id !== id));
    localStorage.setItem('study_posts', JSON.stringify(posts.filter(p => p.id !== id)));
    try { await api.post(`/posts/${id}:delete`, {}); } catch(e) {}
    setActiveMenuId(null);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm(prev => ({ ...prev, image: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  if (isLoading && posts.length === 0) return <div className="flex justify-center pt-20"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="animate-fade-in relative pb-24" onClick={() => setActiveMenuId(null)}>
       <div className="space-y-4">
          {posts.map((post) => (
             <div key={post.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative">
                <div className="flex justify-between items-start mb-3">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden cursor-pointer" onClick={() => onUserClick(post.userId)}>
                         <img src={post.avatar} alt={post.user} className="w-full h-full" />
                      </div>
                      <div>
                         <h4 className="font-bold text-sm text-gray-900 cursor-pointer" onClick={() => onUserClick(post.userId)}>{post.user}</h4>
                         <span className="text-xs text-gray-400">{post.time}</span>
                      </div>
                   </div>
                   
                   <div className="relative">
                     <button onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === post.id ? null : post.id); }} className="text-gray-400 p-1 hover:bg-gray-100 rounded">
                        <MoreHorizontal size={18} />
                     </button>
                     {activeMenuId === post.id && (
                       <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 shadow-xl rounded-lg py-1 w-24 z-10">
                         <button onClick={(e) => { e.stopPropagation(); handleDelete(post.id); }} className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2">
                           <Trash2 size={12} /> 删除
                         </button>
                       </div>
                     )}
                   </div>
                </div>
                <p className="text-sm text-gray-800 leading-relaxed mb-3 whitespace-pre-wrap">{post.content}</p>
                {post.image && (
                   <div className="rounded-lg overflow-hidden mb-3">
                      <img src={post.image} alt="post content" className="w-full h-auto object-cover max-h-48" />
                   </div>
                )}
                <div className="flex items-center justify-between border-t border-gray-50 pt-3">
                   <button className="flex items-center gap-1.5 text-gray-500 text-xs hover:text-primary"><ThumbsUp size={16} /><span>{post.likes}</span></button>
                   <button className="flex items-center gap-1.5 text-gray-500 text-xs hover:text-primary"><MessageSquare size={16} /><span>{post.comments}</span></button>
                   <button className="flex items-center gap-1.5 text-gray-500 text-xs hover:text-primary"><Share2 size={16} /><span>分享</span></button>
                </div>
             </div>
          ))}
          <div className="text-center text-xs text-gray-400 py-4">没有更多内容了</div>
       </div>

       <button onClick={() => setIsModalOpen(true)} className="fixed bottom-24 right-4 w-12 h-12 bg-gray-900 text-white rounded-full shadow-lg flex items-center justify-center z-30 hover:bg-gray-800 transition-colors">
          <Plus size={24} />
       </button>

       {/* Create Post Modal */}
       {isModalOpen && (
         <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
            <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg relative z-10 animate-in slide-in-from-bottom duration-300 shadow-2xl flex flex-col max-h-[90vh]">
               <div className="flex items-center justify-between p-4 border-b border-gray-100">
                  <button onClick={() => setIsModalOpen(false)}><X size={24} className="text-gray-400" /></button>
                  <h3 className="font-bold text-gray-900">发布动态</h3>
                  <button onClick={handleCreate} disabled={!form.content.trim() && !form.image} className={`text-sm font-bold px-3 py-1 rounded-full ${(!form.content.trim() && !form.image) ? 'bg-gray-100 text-gray-400' : 'bg-primary text-white'}`}>发布</button>
               </div>
               <div className="p-4 flex-1 overflow-y-auto">
                 <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full h-40 resize-none border-none outline-none text-base" placeholder="分享你的学习心得..." autoFocus />
                 {form.image && (
                    <div className="relative inline-block mt-4">
                       <img src={form.image} alt="Preview" className="h-32 w-auto rounded-lg border border-gray-100 shadow-sm object-cover" />
                       <button onClick={() => setForm({...form, image: null})} className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full p-1"><X size={12} /></button>
                    </div>
                 )}
               </div>
               <div className="p-3 border-t border-gray-50 bg-gray-50/50 rounded-b-2xl flex gap-4 text-gray-400">
                  <button onClick={() => fileInputRef.current?.click()} className="hover:text-primary"><ImageIcon size={18} /></button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSelect} />
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default PlaygroundPanel;
