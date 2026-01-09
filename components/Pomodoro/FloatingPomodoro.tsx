import React, { useState, useEffect, useRef } from 'react';
import { Timer, X, Play, Pause, RotateCcw, Plus, History, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const FloatingPomodoro: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const { showToast } = useToast();
  
  // Task Management State
  const [step, setStep] = useState<'select' | 'timer'>('select');
  const [taskName, setTaskName] = useState('');
  const [recentTasks, setRecentTasks] = useState<string[]>([]);
  const [currentTask, setCurrentTask] = useState('');

  // Dragging State
  const [position, setPosition] = useState<{x: number, y: number} | null>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });

  // Initialize position and load tasks
  useEffect(() => {
    // Position
    const buttonSize = 56;
    const initialX = window.innerWidth - 16 - buttonSize;
    const initialY = window.innerHeight - 60 - buttonSize;
    setPosition({ x: initialX, y: initialY });

    // Load tasks from API or Storage
    const loadTasks = async () => {
       try {
        const tasks = await api.get('/pomodoro/recent');
         setRecentTasks(tasks);
         localStorage.setItem('pomodoro_tasks', JSON.stringify(tasks));
       } catch (e: any) {
         const saved = localStorage.getItem('pomodoro_tasks');
         if (saved) {
           setRecentTasks(JSON.parse(saved));
         }
       }
    };
    loadTasks();
  }, []);

  // Timer Logic
  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Auto-log completion
      if (mode === 'work' && currentTask) {
        logCompletion(currentTask, 25 * 60);
      }
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const logCompletion = async (task: string, duration: number) => {
    try {
      await api.post('/pomodoro/log', { taskName: task, duration });
      showToast('专注时长已记录', 'success');
    } catch (e) {
      // Fail silently for background logs or store locally to sync later
      console.log('Failed to log time');
    }
  };

  // Drag Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault(); 
    isDragging.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
    
    if (position) {
      startPos.current = { ...position };
    }

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - dragStart.current.x;
      const dy = moveEvent.clientY - dragStart.current.y;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        isDragging.current = true;
      }

      if (isDragging.current && startPos.current) {
        let newX = startPos.current.x + dx;
        let newY = startPos.current.y + dy;

        const buttonSize = 56;
        const maxX = window.innerWidth - buttonSize;
        const maxY = window.innerHeight - buttonSize;

        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));

        setPosition({ x: newX, y: newY });
      }
    };

    const handlePointerUp = () => {
      if (!isDragging.current) {
        handleOpen();
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleStartTask = (name: string) => {
    if (!name.trim()) return;
    
    const newTask = name.trim();
    setCurrentTask(newTask);
    
    const newRecent = [newTask, ...recentTasks.filter(t => t !== newTask)].slice(0, 5);
    setRecentTasks(newRecent);
    
    // Save to local
    localStorage.setItem('pomodoro_tasks', JSON.stringify(newRecent));
    setStep('timer');
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode: 'work' | 'break') => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(newMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const closeTimer = () => {
    setIsOpen(false);
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (!currentTask) {
        setStep('select');
    } else {
        setStep('timer');
    }
  };

  return (
    <>
      {/* Floating Button - Draggable */}
      <button 
        onPointerDown={handlePointerDown}
        className={`fixed z-[60] w-14 h-14 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-full shadow-[0_4px_12px_rgba(79,70,229,0.4)] border-2 border-white flex items-center justify-center text-white transition-transform active:scale-95 touch-none ${!position ? 'bottom-[40px] right-4' : ''}`}
        style={position ? { left: position.x, top: position.y } : {}}
      >
        <div className="relative pointer-events-none">
          <Timer size={26} />
          {isActive && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          )}
        </div>
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeTimer}></div>
          
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative animate-fade-in transform transition-all overflow-hidden">
            <button 
              onClick={closeTimer}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full z-10"
            >
              <X size={20} />
            </button>

            {/* Step 1: Task Selection */}
            {step === 'select' && (
              <div className="animate-in slide-in-from-right duration-300">
                <h3 className="text-xl font-bold text-gray-800 mb-1">开始专注</h3>
                <p className="text-sm text-gray-500 mb-6">为你的专注时段定一个目标</p>
                
                <div className="mb-6">
                  <div className="relative">
                    <input 
                      type="text" 
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                      placeholder="例如：背诵 50 个单词"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary block p-4 pr-12 outline-none transition-all"
                      onKeyDown={(e) => e.key === 'Enter' && handleStartTask(taskName)}
                    />
                    <button 
                      onClick={() => handleStartTask(taskName)}
                      disabled={!taskName.trim()}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors ${
                         taskName.trim() ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                {recentTasks.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-3 uppercase tracking-wider">
                      <History size={12} />
                      最近任务
                    </div>
                    <div className="space-y-2">
                      {recentTasks.map((task, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleStartTask(task)}
                          className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-xl text-sm text-gray-700 transition-all flex items-center justify-between group"
                        >
                          <span className="truncate">{task}</span>
                          <Play size={14} className="opacity-0 group-hover:opacity-100 text-primary transition-opacity" fill="currentColor" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Timer Interface */}
            {step === 'timer' && (
              <div className="animate-in slide-in-from-right duration-300 text-center">
                 <div className="mb-6">
                    <button 
                      onClick={() => setStep('select')}
                      className="text-sm text-gray-500 hover:text-primary flex items-center justify-center gap-1 mx-auto mb-1"
                    >
                       {currentTask} <div className="w-1 h-1 rounded-full bg-gray-300"></div> 编辑
                    </button>
                 </div>

                 <div className="flex p-1 bg-gray-100 rounded-xl mb-8 w-fit mx-auto">
                  <button 
                    onClick={() => switchMode('work')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                      mode === 'work' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    学习
                  </button>
                  <button 
                    onClick={() => switchMode('break')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                      mode === 'break' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    休息
                  </button>
                </div>

                <div className="relative mb-8 flex justify-center">
                   {/* Decorative Ring */}
                   <div className="absolute inset-0 rounded-full border-4 border-gray-100 opacity-50"></div>
                   <div className="text-7xl font-mono font-bold text-gray-900 tracking-tighter relative z-10">
                     {formatTime(timeLeft)}
                   </div>
                </div>

                <div className="flex items-center justify-center gap-6 mb-4">
                   <button 
                     onClick={resetTimer}
                     className="p-4 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                   >
                     <RotateCcw size={24} />
                   </button>

                   <button 
                     onClick={toggleTimer}
                     className={`p-6 rounded-full text-white shadow-lg transform active:scale-95 transition-all ${
                       isActive ? 'bg-orange-500 hover:bg-orange-600' : 'bg-primary hover:bg-indigo-700'
                     }`}
                   >
                     {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                   </button>
                </div>
                
                <p className="text-xs text-gray-400 mt-6">
                  {isActive ? '保持专注，加油！' : '准备好了吗？开始计时吧'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingPomodoro;
