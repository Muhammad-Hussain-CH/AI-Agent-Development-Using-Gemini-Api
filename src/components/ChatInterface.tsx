import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Command, Zap, MessageSquare, Plus, Menu, Mic, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './MessageBubble';
import { Message } from '@/src/types';
import { getGeminiResponse } from '@/src/services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello Alex! I'm Nova, your personal AI companion. How can I help you be more productive or creative today?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMood, setActiveMood] = useState('Assistant');
  const [isLightMode, setIsLightMode] = useState(false);
  const [userApiKey, setUserApiKey] = useState('');
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice recognition is not supported in this browser. Try Chrome!");
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.start();
  };

  useEffect(() => {
    // Check if key is in localStorage on mount
    const savedKey = localStorage.getItem('nova_api_key');
    if (savedKey) setUserApiKey(savedKey);
  }, []);

  const saveApiKey = (key: string) => {
    setUserApiKey(key);
    localStorage.setItem('nova_api_key', key);
  };

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [isLightMode]);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollArea = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollArea) {
        scrollArea.scrollTop = scrollArea.scrollHeight;
      }
    }
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const responseText = await getGeminiResponse(history, input, userApiKey);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: responseText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  return (
    <div className="flex h-screen w-full bg-[var(--background)] overflow-hidden transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-[260px] bg-[var(--sidebar)] border-r border-[var(--border)] hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="nova-orb" />
            <span className="font-bold text-xl tracking-tight text-[var(--foreground)]">Nova</span>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2 border-dashed border-[var(--border)] bg-transparent text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--foreground)]"
            onClick={() => setMessages([messages[0]])}
          >
            <Plus className="h-4 w-4" /> New Session
          </Button>

          <nav className="mt-8 space-y-4">
            <div className="text-[11px] text-[var(--muted)] uppercase tracking-wider font-semibold">Settings</div>
            <div className="px-3 py-3 rounded-lg bg-white/5 border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase">Gemini API Key</span>
                {userApiKey && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />}
              </div>
              <Input 
                type="password"
                placeholder="Paste key here..."
                value={userApiKey}
                onChange={(e) => saveApiKey(e.target.value)}
                className="h-8 text-xs bg-[var(--background)] border-[var(--border)] text-white focus-visible:ring-1 focus-visible:ring-indigo-500"
              />
            </div>

            <div className="text-[11px] text-[var(--muted)] uppercase tracking-wider font-semibold pt-4">Recents</div>
            <div className="space-y-1">
              {['Coffee Shop Naming', 'React Hooks Debugging', 'Morning Routine Tips'].map((item, i) => (
                <div key={i} className={cn(
                  "px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer",
                  i === 0 ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--foreground)]"
                )}>
                  {item}
                </div>
              ))}
            </div>
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-[var(--border)] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--muted)]/40 flex items-center justify-center text-xs font-semibold text-[var(--foreground)]">AR</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[var(--foreground)] truncate">Alex Rivers</div>
            <div className="text-[11px] text-[var(--text-muted)]">Pro Plan</div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative chat-area-gradient overflow-hidden">
        {/* Header */}
        <header className="h-[72px] px-8 flex items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex gap-2">
            {['Assistant', 'Developer', 'Student'].map((mood) => (
              <button
                key={mood}
                onClick={() => setActiveMood(mood)}
                className={cn(
                  "px-3 py-1 text-[11px] uppercase tracking-wider font-bold rounded-full border transition-all",
                  activeMood === mood 
                    ? "border-[var(--accent)] text-[var(--primary)] bg-[var(--primary-muted)]" 
                    : "border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--muted)]"
                )}
              >
                {mood}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-[var(--text-muted)] text-xs flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span className="hidden sm:inline">Systems Operational</span>
            </div>

            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsLightMode(!isLightMode)}
              className="text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors"
            >
              {isLightMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            
            <Button variant="ghost" size="icon" className="md:hidden text-[var(--foreground)]">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1" ref={scrollRef}>
          <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
            <AnimatePresence mode="popLayout">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 mb-6"
                >
                  <div className="h-10 w-10 rounded-full bg-[var(--primary-muted)] border border-[var(--border)] flex items-center justify-center backdrop-blur-sm">
                    <Sparkles className="h-5 w-5 text-[var(--primary)] animate-pulse" />
                  </div>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex gap-1.5 p-3 rounded-2xl rounded-tl-none bg-[var(--card)] border border-[var(--border)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Input Footer */}
        <footer className="p-8 max-w-4xl mx-auto w-full">
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {['Suggest more names', 'Business plan template', 'Modern interior ideas'].map((suggestion, i) => (
              <button 
                key={i}
                onClick={() => setInput(suggestion)}
                className="whitespace-nowrap px-3 py-1.5 rounded-lg text-xs bg-[var(--card)] border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--muted)] hover:text-[var(--foreground)] transition-all"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/10 to-purple-600/10 rounded-2xl blur-lg transition duration-500 group-focus-within:opacity-100 opacity-40" />
            <div className="relative flex items-center bg-[var(--input)] border border-[var(--border)] rounded-xl px-4 py-2 shadow-2xl focus-within:border-[var(--muted)] transition-all">
              <Zap className="h-5 w-5 text-[var(--text-muted)] mr-2" />
              <Input
                placeholder="Message Nova..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="bg-transparent border-0 focus-visible:ring-0 text-[var(--foreground)] placeholder:text-[var(--muted)] px-0 h-10"
              />
              <div className="flex items-center gap-2 ml-2">
                 <Button 
                   variant="ghost" 
                   size="icon" 
                   onClick={startListening}
                   className={cn(
                     "transition-all duration-300",
                     isListening ? "text-red-500 animate-pulse bg-red-500/10" : "text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary-muted)]"
                   )}
                 >
                   <Mic className="h-5 w-5" />
                 </Button>
                 <Button 
                   onClick={handleSendMessage}
                   disabled={!input.trim() || isLoading}
                   variant="ghost" 
                   size="icon" 
                   className="text-[var(--primary)] hover:bg-[var(--primary-muted)]"
                 >
                   <Send className="h-5 w-5" />
                 </Button>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );

};
