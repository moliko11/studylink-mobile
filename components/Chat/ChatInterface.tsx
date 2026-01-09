import React, { useState, useRef, useEffect } from 'react';
import { Menu, Plus, Send, X, Bot, User, Loader2, Sparkles, ChevronDown, Trash2, MessageSquare, Zap, BrainCircuit, Cpu, Key, Rocket } from 'lucide-react';
import { ChatMessage, ChatSession, NoteCard } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const MODELS = {
  GENERAL: { id: 'default-model', name: '系统助手', icon: Cpu, desc: '本地后端模型', isLocal: true, requiresKey: false },
  LITE: { id: 'gemini-flash-lite-latest', name: 'Gemini Lite', icon: Rocket, desc: '免费且响应极快', isLocal: false, requiresKey: false },
  FLASH: { id: 'gemini-3-flash-preview', name: 'Gemini Flash', icon: Zap, desc: '性能平衡且快速', isLocal: false, requiresKey: false },
  PRO: { id: 'gemini-3-pro-preview', name: 'Gemini Pro', icon: BrainCircuit, desc: '深度思考与复杂任务', isLocal: false, requiresKey: true }
};

const ChatInterface: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [activeNote, setActiveNote] = useState<{ messageId: string; cardId: string } | null>(null);
  const [noteDraft, setNoteDraft] = useState<NoteCard | null>(null);
  
  const { showToast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];
  const currentModelObj = Object.values(MODELS).find(m => m.id === currentSession?.model) || MODELS.GENERAL;

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const data = await api.get('/chats/sessions');
        const sorted = data.sort((a: ChatSession, b: ChatSession) => b.updatedAt - a.updatedAt);
        setSessions(sorted);
        if (sorted.length > 0) setCurrentSessionId(sorted[0].id);
        else createNewSession(MODELS.GENERAL.id);
      } catch (error: any) {
        const savedSessions = localStorage.getItem('chat_sessions');
        if (savedSessions) {
          const parsed = JSON.parse(savedSessions);
          setSessions(parsed);
          if (parsed.length > 0) setCurrentSessionId(parsed[0].id);
          else createNewSession(MODELS.GENERAL.id);
        } else {
          createNewSession(MODELS.GENERAL.id);
        }
      }
    };
    loadSessions();
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('chat_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  const createNewSession = async (modelId: string = MODELS.GENERAL.id) => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: '新对话',
      model: modelId,
      messages: [{ id: 'init', role: 'model', content: '你好！我是你的 AI 助手。我已经准备好为你服务了！', timestamp: Date.now() }],
      updatedAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setIsHistoryOpen(false);
    try { await api.post('/chats/sessions', newSession); } catch (e) {}
  };

  const deleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm('确定删除？')) return;
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      if (newSessions.length > 0) setCurrentSessionId(newSessions[0].id);
      else createNewSession();
    }
    try { await api.delete(`/chats/sessions/${id}`); } catch (e) {}
  };

  const updateSession = (id: string, updates: Partial<ChatSession>) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s));
  };

  const updateMessage = (msgId: string, updates: Partial<ChatMessage>) => {
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        const msgs = s.messages.map(m => m.id === msgId ? { ...m, ...updates } : m);
        return { ...s, messages: msgs, updatedAt: Date.now() };
      }
      return s;
    }));
  };

  const buildDemoCards = (prompt: string): NoteCard[] => {
    return [
      {
        id: `card-${Date.now()}-a`,
        title: 'Study Plan Draft',
        summary: `Actionable steps for: ${prompt.slice(0, 48)}`,
        content: `Goal\n- ${prompt}\n\nSteps\n1. Break down the request into 3 tasks.\n2. Draft an outline with clear milestones.\n3. Review and refine for clarity.`,
        tags: ['plan', 'draft']
      },
      {
        id: `card-${Date.now()}-b`,
        title: 'Key Notes',
        summary: 'Quick capture of important points and next actions.',
        content: `Highlights\n- Capture the core intent.\n- Identify constraints and scope.\n- Propose a next step to validate.`,
        tags: ['notes', 'summary']
      }
    ];
  };

  const openNoteEditor = (messageId: string, card: NoteCard) => {
    setActiveNote({ messageId, cardId: card.id });
    setNoteDraft({ ...card });
  };

  const closeNoteEditor = () => {
    setActiveNote(null);
    setNoteDraft(null);
  };

  const saveNoteDraft = () => {
    if (!activeNote || !noteDraft) return;
    setSessions(prev => prev.map(s => {
      if (s.id !== currentSessionId) return s;
      const messages = s.messages.map(msg => {
        if (msg.id !== activeNote.messageId || !msg.noteCards) return msg;
        const updatedCards = msg.noteCards.map(card => card.id === activeNote.cardId ? noteDraft : card);
        return { ...msg, noteCards: updatedCards };
      });
      return { ...s, messages, updatedAt: Date.now() };
    }));
    closeNoteEditor();
  };

  const handleApiKeySetup = async () => {
    try {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      showToast('API Key 配置成功', 'success');
      setIsModelMenuOpen(false);
    } catch (e) {
      showToast('已取消配置', 'info');
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || !currentSessionId) return;

    if (currentModelObj.requiresKey) {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        showToast('此模型需要您选择自己的付费 API Key', 'info');
        handleApiKeySetup();
        return;
      }
    }

    const userText = inputValue;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: userText, timestamp: Date.now() };
    const updatedMessages = [...messages, userMsg];
    
    updateSession(currentSessionId, { messages: updatedMessages });
    setInputValue('');
    setIsTyping(true);

    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMsg: ChatMessage = { id: aiMsgId, role: 'model', content: '', timestamp: Date.now() };
    updateSession(currentSessionId, { messages: [...updatedMessages, initialAiMsg] });

    let fullText = '';

    try {
      if (isDemoMode) {
        const demoCards = buildDemoCards(userText);
        await new Promise(resolve => setTimeout(resolve, 700));
        updateMessage(aiMsgId, {
          content: `Here is a quick draft based on: "${userText}".`,
          noteCards: demoCards
        });
        setIsTyping(false);
        return;
      }

      if (!currentModelObj.isLocal) {
        const apiKey = import.meta.env.VITE_API_KEY;
        if (!apiKey) {
          throw new Error('Missing VITE_API_KEY for Gemini.');
        }
        const ai = new GoogleGenAI({ apiKey });
        
        const history = updatedMessages.map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        }));

        const config: any = {};
        if (currentModelObj.id.includes('pro')) {
           config.thinkingConfig = { thinkingBudget: 32768 };
        }

        const responseStream = await ai.models.generateContentStream({
          model: currentModelObj.id,
          contents: history,
          config: Object.keys(config).length > 0 ? config : undefined
        });

        setIsTyping(false);
        for await (const chunk of responseStream) {
          const chunkText = (chunk as GenerateContentResponse).text;
          if (chunkText) {
            fullText += chunkText;
            updateStreamingMessage(aiMsgId, fullText);
          }
        }
      } else {
        const stream = await api.stream(`/api/ai/chat/stream`, {
          sessionId: currentSessionId,
          message: userText,
          model: currentModelObj.id
        });

        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let isFirstChunk = true;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            let content = '';
            if (trimmedLine.startsWith('data: ')) {
              const dataStr = trimmedLine.slice(6).trim();
              if (dataStr === '[DONE]') break;
              try {
                const data = JSON.parse(dataStr);
                content = data.text || data.content || data.response || ''; 
              } catch (e) {
                content = dataStr;
              }
            } else {
              content = trimmedLine;
            }
            if (content) {
              fullText += content;
              if (isFirstChunk) { setIsTyping(false); isFirstChunk = false; }
              updateStreamingMessage(aiMsgId, fullText);
            }
          }
        }
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      if (error.message?.includes("Requested entity was not found") || JSON.stringify(error).includes("NOT_FOUND")) {
        showToast('模型调用失败，建议重新选择 API Key', 'error');
        handleApiKeySetup();
      } else {
        showToast(error.message || '网络异常，请重试', 'error');
      }
      if (!fullText) {
        updateSession(currentSessionId, { messages: messages.filter(m => m.id !== aiMsgId) });
      }
    } finally {
      setIsTyping(false);
    }
  };

  const updateStreamingMessage = (msgId: string, content: string) => {
    updateMessage(msgId, { content });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const ModelIcon = currentModelObj.icon;

  return (
    <div className="flex flex-col h-full bg-gray-50 relative overflow-hidden">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsHistoryOpen(true)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
            <Menu size={20} />
          </button>
          
          <div className="relative">
             <button onClick={() => setIsModelMenuOpen(!isModelMenuOpen)} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">
                <div className="p-1 rounded-full bg-indigo-100 text-indigo-600 shadow-sm">
                   <ModelIcon size={14} />
                </div>
                <span className="text-sm font-bold text-gray-800">{currentModelObj.name}</span>
                <ChevronDown size={14} className="text-gray-400" />
             </button>

             {isModelMenuOpen && (
               <>
                 <div className="fixed inset-0 z-10" onClick={() => setIsModelMenuOpen(false)}></div>
                 <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-20 animate-in fade-in zoom-in-95 duration-200">
                    <div className="text-[10px] font-bold text-gray-400 px-3 py-1 uppercase tracking-wider">选择模型</div>
                    {Object.values(MODELS).map(model => (
                      <button
                        key={model.id}
                        onClick={() => { updateSession(currentSessionId!, { model: model.id }); setIsModelMenuOpen(false); }}
                        className={`w-full flex items-start gap-3 p-3 rounded-lg transition-colors text-left ${currentModelObj.id === model.id ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-gray-50 border border-transparent'}`}
                      >
                         <div className="relative">
                           <model.icon size={16} className={`mt-1 ${currentModelObj.id === model.id ? 'text-indigo-600' : 'text-gray-400'}`} />
                           {model.requiresKey && <Key size={8} className="absolute -bottom-1 -right-1 text-orange-500" />}
                         </div>
                         <div className="flex-1">
                            <div className="flex items-center gap-2">
                               <span className={`font-bold text-sm ${currentModelObj.id === model.id ? 'text-indigo-900' : 'text-gray-700'}`}>{model.name}</span>
                               {!model.requiresKey && !model.isLocal && <span className="bg-green-100 text-green-600 text-[8px] px-1 rounded">FREE</span>}
                            </div>
                            <div className="text-xs text-gray-400">{model.desc}</div>
                         </div>
                      </button>
                    ))}
                    <div className="border-t border-gray-100 my-1 pt-1">
                       <button onClick={handleApiKeySetup} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left text-xs font-medium text-gray-500">
                          <Key size={14} />
                          <span>配置 API Key (仅 Pro)</span>
                       </button>
                    </div>
                    <div className="border-t border-gray-100 pt-2 px-3 pb-2">
                       <div className="flex items-center justify-between">
                         <span className="text-xs font-medium text-gray-500">Demo Simulation Mode</span>
                         <button
                           onClick={() => setIsDemoMode(prev => !prev)}
                           className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${isDemoMode ? 'bg-amber-400' : 'bg-gray-200'}`}
                         >
                           <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDemoMode ? 'translate-x-5' : 'translate-x-1'}`} />
                         </button>
                       </div>
                    </div>
                 </div>
               </>
             )}
          </div>
        </div>
        <button onClick={() => createNewSession(currentModelObj.id)} className="p-2 -mr-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors" title="新对话">
          <Plus size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-2 items-start`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white border border-gray-100 text-primary'}`}>
                {msg.role === 'user' ? <User size={14} /> : <Bot size={16} />}
              </div>
              <div className="flex flex-col gap-3">
                <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                  {msg.content || (isTyping && msg.id === messages[messages.length-1].id ? '...' : '')}
                </div>
                {msg.role === 'model' && msg.noteCards?.length ? (
                  <div className="grid gap-3">
                    {msg.noteCards.map((card) => (
                      <button
                        key={card.id}
                        onClick={() => openNoteEditor(msg.id, card)}
                        className="text-left bg-gradient-to-br from-amber-50 via-white to-rose-50 border border-amber-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[10px] uppercase tracking-widest text-amber-500 font-bold">Note Card</div>
                            <div className="text-sm font-bold text-gray-900 mt-1">{card.title}</div>
                          </div>
                          <div className="text-[10px] px-2 py-1 rounded-full bg-amber-100 text-amber-700 font-semibold">Edit</div>
                        </div>
                        <p className="text-xs text-gray-600 mt-2 line-clamp-2">{card.summary}</p>
                        {card.tags?.length ? (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {card.tags.map((tag) => (
                              <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-white/80 border border-amber-100 rounded-full text-amber-700">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} className="h-4" />
      </main>

      <footer className="bg-white border-t border-gray-100 p-3 pb-safe">
        <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="问点什么..."
            className="flex-1 bg-transparent border-none focus:ring-0 outline-none resize-none py-2 text-sm text-gray-800 min-h-[40px] max-h-32"
            rows={1}
          />
          <button onClick={handleSend} disabled={!inputValue.trim() || isTyping} className={`mb-1 p-2 rounded-full transition-all ${inputValue.trim() && !isTyping ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-gray-400'}`}>
            {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </footer>

      {isHistoryOpen && (
        <>
          <div className="absolute inset-0 bg-black/40 z-40 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsHistoryOpen(false)} />
          <div className="absolute top-0 left-0 bottom-0 w-[85%] max-w-xs bg-white z-50 shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h2 className="font-bold text-lg flex items-center gap-2"><MessageSquare size={20} className="text-primary" />历史对话</h2>
              <button onClick={() => setIsHistoryOpen(false)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
               {sessions.map((s) => (
                 <div key={s.id} onClick={() => { setCurrentSessionId(s.id); setIsHistoryOpen(false); }} className={`p-3 rounded-xl border transition-all group relative pr-10 ${s.id === currentSessionId ? 'bg-indigo-50 border-indigo-100 shadow-sm' : 'bg-white border-transparent hover:bg-gray-50'}`}>
                    <div className={`text-sm font-bold truncate ${s.id === currentSessionId ? 'text-indigo-900' : 'text-gray-700'}`}>{s.title}</div>
                    <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-2">
                      <span>{new Date(s.updatedAt).toLocaleDateString()}</span>
                      <span>{Object.values(MODELS).find(m => m.id === s.model)?.name || 'AI'}</span>
                    </div>
                    <button onClick={(e) => deleteSession(e, s.id)} className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ${s.id === currentSessionId ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                      <Trash2 size={14} />
                    </button>
                 </div>
               ))}
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
               <button onClick={() => createNewSession(MODELS.GENERAL.id)} className="w-full py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all shadow-sm">
                 <Plus size={18} />开启新对话
               </button>
            </div>
          </div>
        </>
      )}
      {activeNote && noteDraft && (
        <div className="absolute inset-0 z-50 bg-gray-50 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
            <button onClick={closeNoteEditor} className="text-sm font-semibold text-gray-600 hover:text-gray-900">Back</button>
            <div className="text-sm font-bold text-gray-900">Edit Note Card</div>
            <button onClick={saveNoteDraft} className="text-sm font-semibold text-white bg-gray-900 px-3 py-1.5 rounded-lg">Save</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Title</label>
              <input
                value={noteDraft.title}
                onChange={(e) => setNoteDraft(prev => prev ? { ...prev, title: e.target.value } : prev)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Summary</label>
              <textarea
                value={noteDraft.summary}
                onChange={(e) => setNoteDraft(prev => prev ? { ...prev, summary: e.target.value } : prev)}
                className="w-full h-20 resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Content</label>
              <textarea
                value={noteDraft.content}
                onChange={(e) => setNoteDraft(prev => prev ? { ...prev, content: e.target.value } : prev)}
                className="w-full h-48 resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Tags (space separated)</label>
              <input
                value={(noteDraft.tags || []).join(' ')}
                onChange={(e) => setNoteDraft(prev => prev ? { ...prev, tags: e.target.value.split(' ').filter(Boolean) } : prev)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-300"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;
