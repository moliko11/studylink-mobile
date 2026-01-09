import React, { useState, useEffect, useRef } from 'react';
import { Notebook, Plus, ChevronLeft, Trash2, Loader2, Folder, Lock, Globe, Eye, Edit3, Sparkles, Check, X } from 'lucide-react';
import { Note } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { marked } from 'marked';
import * as diff from 'diff';
import { GoogleGenAI } from "@google/genai";

const DEFAULT_CATEGORIES = ['默认', '课堂', '考试', '灵感'];

const NotePanel: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit & View States
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState('默认');
  const [editIsPublic, setEditIsPublic] = useState(false);

  const [isMarkdownPreview, setIsMarkdownPreview] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [suggestedContent, setSuggestedContent] = useState<string | null>(null);

  const { showToast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchNotes = async () => {
      setIsLoading(true);
      try {
        const data = await api.get('/notes');
        setNotes(data.sort((a: any, b: any) => b.updatedAt - a.updatedAt));
      } catch (error) {
        const saved = localStorage.getItem('study_notes');
        if (saved) setNotes(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchNotes();
  }, []);

  const handleEditNote = (note: Note) => {
    setCurrentNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditCategory(note.category || '默认');
    setEditIsPublic(note.isPublic || false);
    setIsMarkdownPreview(false);
    setSuggestedContent(null);
    setIsEditing(true);
  };

  const handleSaveNote = async (contentToSave: string = editContent) => {
    if (!currentNote) return;
    if (!editTitle.trim() && !contentToSave.trim()) { setIsEditing(false); return; }

    const updatedNote: Note = {
      ...currentNote,
      title: editTitle.trim() || '无标题',
      content: contentToSave,
      category: editCategory.trim() || '默认',
      isPublic: editIsPublic,
      updatedAt: Date.now()
    };

    const isNew = !notes.find(n => n.id === updatedNote.id);
    const newNotes = isNew ? [updatedNote, ...notes] : notes.map(n => n.id === updatedNote.id ? updatedNote : n);

    setNotes(newNotes);
    localStorage.setItem('study_notes', JSON.stringify(newNotes));
    setIsEditing(false);
    setCurrentNote(null);

    try {
      if (isNew) await api.post('/notes', updatedNote);
      else await api.patch(`/notes/${updatedNote.id}`, updatedNote);
      showToast('已保存', 'success');
    } catch (e) { showToast('同步失败，已保存至本地', 'info'); }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('确定要删除这篇笔记吗？')) return;
    setNotes(prev => prev.filter(n => n.id !== id));
    try { await api.post(`/notes/${id}:delete`, {}); } catch (e) { }
  };

  // AI Formatting Logic using Gemini Flash Lite (Free Model)
  const handleAIFormat = async () => {
    if (!editContent.trim()) return;
    setIsFormatting(true);
    try {
      const apiKey = (import.meta as any).env.VITE_API_KEY;
      if (!apiKey) {
        throw new Error('Missing VITE_API_KEY for Gemini.');
      }
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `你是一位专业的笔记整理助手。请将以下笔记内容进行排版优化、纠正错别字并转化为结构清晰的 Markdown 格式。
      
要求：
1. 保持原意不变。
2. 使用清晰的层级标题 (h1, h2, h3)。
3. 使用列表、引用或代码块使内容更易读。
4. 如果内容杂乱，请重新组织逻辑。
5. 只返回修改后的 Markdown 内容，不要包含任何额外的解释或说明。

笔记标题：${editTitle || '无标题'}
笔记内容：
${editContent}`;

      const response = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
      });

      const formattedText = response.text;

      if (formattedText) {
        setSuggestedContent(formattedText.trim());
        showToast('AI 已完成整理，请对比查看', 'success');
      } else {
        throw new Error('AI 返回内容为空');
      }
    } catch (error: any) {
      console.error("AI Formatting error:", error);
      showToast('AI 整理失败: ' + (error.message || '服务不可用'), 'error');
    } finally {
      setIsFormatting(false);
    }
  };

  const acceptAIChanges = () => {
    if (suggestedContent) {
      setEditContent(suggestedContent);
      setSuggestedContent(null);
      setIsMarkdownPreview(true);
    }
  };

  // Diff Rendering
  const renderDiff = () => {
    if (!suggestedContent) return null;
    const differences = diff.diffChars(editContent, suggestedContent);

    return (
      <div className="bg-gray-50 rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap border border-gray-100 mb-20 font-mono overflow-x-auto">
        {differences.map((part, index) => (
          <span
            key={index}
            className={part.added ? 'diff-add' : part.removed ? 'diff-remove' : ''}
          >
            {part.value}
          </span>
        ))}
      </div>
    );
  };

  const availableCategories = Array.from(new Set([...DEFAULT_CATEGORIES, ...notes.map(n => n.category || '默认')]));

  if (isLoading) return <div className="flex justify-center pt-20"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="h-full bg-gray-50 flex flex-col relative overflow-hidden">
      {!isEditing ? (
        <>
          {/* List UI */}
          <div className="bg-white px-4 py-3 border-b border-gray-100 flex gap-2 overflow-x-auto no-scrollbar sticky top-0 z-10">
            {['全部', ...availableCategories].map(cat => (
              <button key={cat} className="px-3 py-1 text-xs font-bold rounded-full bg-gray-100 text-gray-500 whitespace-nowrap active:bg-primary active:text-white transition-colors">
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-24">
            {notes.map(note => (
              <div key={note.id} onClick={() => handleEditNote(note)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden active:scale-[0.98] transition-transform">
                <div className={`absolute top-0 left-0 w-1 h-full ${note.isPublic ? 'bg-indigo-400' : 'bg-gray-200'}`}></div>
                <div className="flex justify-between items-start mb-1 pl-2">
                  <h3 className="font-bold text-gray-800 line-clamp-1">{note.title || '无标题'}</h3>
                  <button onClick={(e) => handleDelete(note.id, e)} className="text-gray-300 hover:text-red-500"><Trash2 size={16} /></button>
                </div>
                <p className="text-gray-500 text-xs line-clamp-2 pl-2">{note.content || '暂无内容'}</p>
                <div className="mt-3 flex items-center justify-between pl-2">
                  <span className="text-[10px] bg-indigo-50 text-indigo-500 px-1.5 py-0.5 rounded font-bold">{note.category}</span>
                  <span className="text-[10px] text-gray-300">{new Date(note.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => handleEditNote({ id: Date.now().toString(), title: '', content: '', category: '默认', isPublic: false, createdAt: Date.now(), updatedAt: Date.now() })} className="absolute bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center transition-transform active:scale-95">
            <Plus size={28} />
          </button>
        </>
      ) : (
        <div className="absolute inset-0 bg-white z-20 flex flex-col animate-in slide-in-from-right duration-200">
          {/* Editor Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <button onClick={() => setIsEditing(false)} className="p-2 -ml-2 text-gray-500"><ChevronLeft size={24} /></button>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => { setIsMarkdownPreview(false); setSuggestedContent(null); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${!isMarkdownPreview && !suggestedContent ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
              >
                <Edit3 size={14} className="inline mr-1" /> 编辑
              </button>
              <button
                onClick={() => { setIsMarkdownPreview(true); setSuggestedContent(null); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${isMarkdownPreview && !suggestedContent ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
              >
                <Eye size={14} className="inline mr-1" /> 预览
              </button>
            </div>

            <button onClick={() => handleSaveNote()} className="text-sm font-bold text-primary px-3 py-1">保存</button>
          </div>

          {/* Settings Bar */}
          <div className="px-4 py-2 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1 uppercase tracking-wider"><Folder size={12} /> {editCategory}</span>
              <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1 uppercase tracking-wider">{editIsPublic ? <Globe size={12} /> : <Lock size={12} />} {editIsPublic ? '公开' : '私密'}</span>
            </div>

            {/* AI Button - Now uses Free Gemini Lite */}
            {!suggestedContent && (
              <button
                onClick={handleAIFormat}
                disabled={isFormatting || !editContent.trim()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-xs font-bold shadow-md shadow-indigo-100 active:scale-95 transition-all disabled:opacity-50"
              >
                {isFormatting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {isFormatting ? 'AI 整理中...' : 'AI 一键整理'}
              </button>
            )}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-5 pb-32">
            {suggestedContent ? (
              /* Diff View / Change Tracking */
              <div className="animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4 bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                  <div className="text-[10px] text-indigo-700 font-medium">AI 已基于 <b>Gemini Lite</b> 为您重构内容，请核对修改</div>
                  <div className="flex gap-2">
                    <button onClick={() => setSuggestedContent(null)} className="p-1.5 bg-white text-gray-400 rounded-lg hover:text-red-500 shadow-sm"><X size={16} /></button>
                    <button onClick={acceptAIChanges} className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-sm"><Check size={16} /></button>
                  </div>
                </div>
                {renderDiff()}
              </div>
            ) : isMarkdownPreview ? (
              /* Markdown Preview Mode */
              <div
                className="markdown-body animate-in fade-in duration-200"
                dangerouslySetInnerHTML={{ __html: marked.parse(editContent || '*无内容*') }}
              />
            ) : (
              /* Standard Edit Mode */
              <div className="flex flex-col h-full">
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  placeholder="文章标题"
                  className="text-2xl font-extrabold text-gray-900 border-none outline-none mb-4 w-full placeholder-gray-200"
                />
                <textarea
                  ref={textareaRef}
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  placeholder="输入笔记内容，支持 Markdown 格式..."
                  className="flex-1 w-full border-none outline-none text-gray-700 leading-relaxed resize-none text-base bg-transparent placeholder-gray-200"
                />
              </div>
            )}
          </div>

          {/* Change Tracking Actions Overlay */}
          {suggestedContent && (
            <div className="absolute bottom-0 left-0 w-full p-4 bg-white/80 backdrop-blur-md border-t border-gray-100 flex gap-3 z-30">
              <button onClick={() => setSuggestedContent(null)} className="flex-1 py-3 bg-gray-100 rounded-xl text-sm font-bold text-gray-500">放弃建议</button>
              <button onClick={acceptAIChanges} className="flex-1 py-3 bg-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200">采纳所有修改</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotePanel;
