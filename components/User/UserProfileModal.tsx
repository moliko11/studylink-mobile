import React, { useState, useEffect } from 'react';
import { X, MapPin, MoreHorizontal, Users, Shield, MessageSquare, ThumbsUp } from 'lucide-react';
import { UserProfile } from '../../types';

interface UserProfileModalProps {
  userId: string | null;
  onClose: () => void;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ userId, onClose }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'dynamics' | 'groups'>('dynamics');
  const [isAnimating, setIsAnimating] = useState(false);

  // Mock Data Fetching
  useEffect(() => {
    if (userId) {
      setIsAnimating(true);
      // Simulate API call
      const mockProfile: UserProfile = {
        id: userId,
        name: userId === '1' ? 'StudyMaster' : `用户 ${userId}`,
        avatar: `https://picsum.photos/200/200?random=${userId}`,
        bgImage: `https://picsum.photos/600/300?random=${userId}99`,
        bio: '热爱编程，专注前端技术栈。正在备考计算机研究生，寻找志同道合的伙伴一起进步！💪',
        tags: ['前端开发', 'React', '考研', '自律达人', '摄影'],
        stats: {
          following: 42,
          followers: 1205,
          likes: 3400
        },
        isFollowing: false,
        groups: [
          { id: '101', name: '前端架构交流群', role: 'owner', memberCount: 520, desc: '探讨大型应用架构设计' },
          { id: '102', name: '2024考研英语', role: 'member', memberCount: 1200, desc: '每日单词打卡' },
          { id: '103', name: '早起俱乐部', role: 'admin', memberCount: 300, desc: '6点早起打卡' }
        ],
        posts: [
          { id: 'p1', content: '今天把 React Context 源码过了一遍，收获很大。', time: '2小时前', likes: 24 },
          { id: 'p2', content: '新入手的机械键盘手感真不错，码代码更有动力了！', time: '1天前', likes: 56, image: `https://picsum.photos/400/200?random=${userId}88` },
          { id: 'p3', content: '坚持背单词第 45 天，加油！', time: '3天前', likes: 12 }
        ]
      };
      setProfile(mockProfile);
    } else {
      setIsAnimating(false);
      setProfile(null);
    }
  }, [userId]);

  if (!userId || !profile) return null;

  const toggleFollow = () => {
    setProfile(prev => prev ? { ...prev, isFollowing: !prev.isFollowing } : null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white overflow-hidden animate-in slide-in-from-bottom duration-300">
      {/* Header / Cover Image */}
      <div className="relative h-40 bg-gray-200">
        <img src={profile.bgImage} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20"></div>
        
        {/* Navbar */}
        <div className="absolute top-0 left-0 w-full p-4 pt-safe flex justify-between items-center z-10">
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/40 transition-colors"
          >
            <X size={18} />
          </button>
          <button className="w-8 h-8 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/40 transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      {/* Profile Info Container */}
      <div className="flex-1 overflow-y-auto relative bg-gray-50">
        {/* Info Card (Overlapping Cover) */}
        <div className="bg-white px-5 pb-5 -mt-6 rounded-t-3xl relative z-10 border-b border-gray-100">
          <div className="flex justify-between items-end -mt-10 mb-4">
            <div className="w-20 h-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-gray-200">
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            </div>
            <button 
              onClick={toggleFollow}
              className={`px-6 py-1.5 rounded-full text-sm font-bold transition-all shadow-sm transform active:scale-95 ${
                profile.isFollowing 
                  ? 'bg-gray-100 text-gray-600 border border-gray-200' 
                  : 'bg-primary text-white shadow-indigo-200'
              }`}
            >
              {profile.isFollowing ? '已关注' : '关注'}
            </button>
          </div>

          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              {profile.name}
              {/* Optional Gender/Location Icon */}
            </h2>
            <p className="text-xs text-gray-400 mt-1">ID: {profile.id}8821 • 北京 海淀</p>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mb-4">
            <div className="text-center">
              <span className="block font-bold text-gray-900 text-lg leading-tight">{profile.stats.following}</span>
              <span className="text-xs text-gray-400">关注</span>
            </div>
            <div className="text-center">
              <span className="block font-bold text-gray-900 text-lg leading-tight">{profile.stats.followers}</span>
              <span className="text-xs text-gray-400">粉丝</span>
            </div>
            <div className="text-center">
              <span className="block font-bold text-gray-900 text-lg leading-tight">{profile.stats.likes}</span>
              <span className="text-xs text-gray-400">获赞</span>
            </div>
          </div>

          {/* Bio */}
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            {profile.bio}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {profile.tags.map((tag, i) => (
              <span key={i} className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Content Tabs */}
        <div className="bg-white mt-3 sticky top-0 z-20 shadow-sm">
          <div className="flex border-b border-gray-100">
            <button 
              onClick={() => setActiveTab('dynamics')}
              className={`flex-1 py-3 text-sm font-bold relative transition-colors ${
                activeTab === 'dynamics' ? 'text-gray-900' : 'text-gray-400 font-medium'
              }`}
            >
              动态
              {activeTab === 'dynamics' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-primary rounded-t-full"></div>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('groups')}
              className={`flex-1 py-3 text-sm font-bold relative transition-colors ${
                activeTab === 'groups' ? 'text-gray-900' : 'text-gray-400 font-medium'
              }`}
            >
              小组
              <span className="ml-1 text-xs bg-gray-100 px-1.5 rounded-full text-gray-500 font-normal">{profile.groups.length}</span>
              {activeTab === 'groups' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-primary rounded-t-full"></div>
              )}
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="pb-10 min-h-[300px] bg-gray-50">
          {activeTab === 'dynamics' && (
            <div className="space-y-2 p-3">
              {profile.posts.map(post => (
                <div key={post.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                   <div className="flex items-start gap-3">
                     <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-gray-400">{post.time}</span>
                        </div>
                        <p className="text-sm text-gray-800 leading-relaxed mb-2">{post.content}</p>
                        {post.image && (
                          <div className="rounded-lg overflow-hidden mb-2 max-w-xs">
                             <img src={post.image} alt="post" className="w-full h-auto" />
                          </div>
                        )}
                        <div className="flex items-center gap-4 mt-2">
                           <button className="flex items-center gap-1 text-gray-400 text-xs hover:text-primary">
                              <ThumbsUp size={14} /> {post.likes}
                           </button>
                           <button className="flex items-center gap-1 text-gray-400 text-xs hover:text-primary">
                              <MessageSquare size={14} /> 评论
                           </button>
                        </div>
                     </div>
                   </div>
                </div>
              ))}
              {profile.posts.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm">暂无动态</div>
              )}
            </div>
          )}

          {activeTab === 'groups' && (
            <div className="space-y-2 p-3">
               {profile.groups.map(group => (
                 <div key={group.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center text-primary font-bold text-lg border border-indigo-100">
                       {group.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                       <div className="flex justify-between items-center mb-1">
                          <h4 className="font-bold text-gray-900 text-sm truncate">{group.name}</h4>
                          {group.role === 'owner' && (
                            <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] rounded font-medium border border-yellow-200">
                              群主
                            </span>
                          )}
                          {group.role === 'admin' && (
                            <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] rounded font-medium border border-green-200">
                              管理员
                            </span>
                          )}
                       </div>
                       <p className="text-xs text-gray-500 truncate mb-1">{group.desc}</p>
                       <div className="flex items-center text-xs text-gray-400">
                          <Users size={12} className="mr-1" /> {group.memberCount} 成员
                       </div>
                    </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;