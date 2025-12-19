
import React, { useState, useRef, useEffect } from 'react';
import { AgentRole, Message } from '../types';
import { geminiService, ImageSize } from '../services/geminiService';
import { backendService } from '../services/backendService';
import { AGENTS } from '../constants';

interface ChatInterfaceProps {
  activeRole: AgentRole;
  isCollaborationMode: boolean;
  selectedRoles: AgentRole[];
  activeProjectId: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  activeRole, 
  isCollaborationMode,
  selectedRoles,
  activeProjectId 
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; type: string; data: string } | null>(null);
  const [collaboratingAgent, setCollaboratingAgent] = useState<string | null>(null);
  
  // Image Generation Settings
  const [imageGenerationMode, setImageGenerationMode] = useState<'text' | 'image' | 'edit'>('text');
  const [useProImage, setUseProImage] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize>("1K");
  const [useMaps, setUseMaps] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const currentAgent = AGENTS.find(a => a.role === activeRole);

  useEffect(() => {
    const p = backendService.getProject(activeProjectId);
    if (p) {
      setMessages(p.messages);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, collaboratingAgent]);

  const saveMessages = (msgs: Message[]) => {
    backendService.updateProject(activeProjectId, { messages: msgs });
    setMessages(msgs);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setSelectedFile({ name: file.name, type: file.type, data: base64String });
        if (file.type.startsWith('image/')) {
          setImageGenerationMode('edit');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const checkProApiKey = async () => {
    if (useProImage) {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!input.trim() && !selectedFile) || isLoading) return;

    await checkProApiKey();

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input || (imageGenerationMode === 'edit' ? "Edit requested" : "Analyzed attachment"),
      timestamp: Date.now(),
      agentRole: activeRole,
      isCollaborative: isCollaborationMode,
      fileData: selectedFile ? { mimeType: selectedFile.type, data: selectedFile.data } : undefined
    };

    const newMessages = [...messages, userMessage];
    saveMessages(newMessages);
    const attachment = selectedFile ? { mimeType: selectedFile.type, data: selectedFile.data } : undefined;
    
    setInput('');
    setSelectedFile(null);
    setIsLoading(true);

    try {
      if (imageGenerationMode === 'image') {
        const { imageUrl, text } = await geminiService.generateImage(userMessage.content, useProImage, imageSize);
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: text || "Nexus generated the following visualization:",
          timestamp: Date.now(),
          imageUrl,
          agentRole: activeRole,
          agentName: currentAgent?.name
        };
        saveMessages([...newMessages, assistantMessage]);
      } else if (imageGenerationMode === 'edit' && attachment) {
        const { imageUrl, text } = await geminiService.editImage(userMessage.content, attachment.data, attachment.mimeType);
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: text || "Nexus processed your image edit request:",
          timestamp: Date.now(),
          imageUrl,
          agentRole: activeRole,
          agentName: currentAgent?.name
        };
        saveMessages([...newMessages, assistantMessage]);
      } else if (isCollaborationMode && selectedRoles.length > 0) {
        const workflow = geminiService.generateCollaborativeResponse(userMessage.content, selectedRoles, newMessages);
        let currentMessages = [...newMessages];
        for await (const step of workflow) {
          setCollaboratingAgent(step.agentName);
          const collaborativeMsg: Message = {
            id: Math.random().toString(36).substr(2, 9),
            role: 'assistant',
            content: step.text,
            timestamp: Date.now(),
            groundingUrls: step.urls,
            agentRole: step.agentRole,
            agentName: step.agentName,
            isCollaborative: true
          };
          currentMessages = [...currentMessages, collaborativeMsg];
          saveMessages(currentMessages);
        }
      } else {
        const { text, urls } = await geminiService.generateResponse(userMessage.content, activeRole, newMessages, undefined, attachment, useMaps);
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: text,
          timestamp: Date.now(),
          groundingUrls: urls,
          agentRole: activeRole,
          agentName: currentAgent?.name
        };
        saveMessages([...newMessages, assistantMessage]);
      }
    } catch (error) {
      console.error(error);
      saveMessages([...newMessages, { id: Date.now().toString(), role: 'system', content: "Backend link failed. Check configuration or API key selection.", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
      setCollaboratingAgent(null);
      setImageGenerationMode('text');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-800 border border-white/10 flex items-center justify-center text-xl shadow-inner">
            {isCollaborationMode ? '🤝' : currentAgent?.icon}
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-tight">{isCollaborationMode ? 'Nexus Orchestration' : currentAgent?.name}</h2>
            <div className="flex gap-2 items-center">
              <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase">ID: {activeProjectId.slice(-6)}</p>
              <button 
                onClick={() => setUseMaps(!useMaps)}
                className={`text-[8px] font-bold px-1.5 py-0.5 rounded border transition-colors ${useMaps ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-500'}`}
              >
                MAPS GROUNDING: {useMaps ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={() => setImageGenerationMode(imageGenerationMode === 'image' ? 'text' : 'image')}
            className={`p-2.5 rounded-xl transition-all border ${imageGenerationMode === 'image' ? 'bg-indigo-600 border-indigo-500 text-white' : 'text-gray-500 hover:text-indigo-400 border-transparent hover:border-gray-800'}`}
            title="Image Generation Mode"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
          </button>
          <button onClick={() => saveMessages([])} className="p-2.5 text-gray-500 hover:text-red-400 rounded-xl transition-all" title="Clear History">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-20">
            <div className="w-20 h-20 rounded-[2rem] bg-indigo-600/10 flex items-center justify-center text-4xl mb-6 border border-indigo-500/20 shadow-2xl">
              {isCollaborationMode ? '🤝' : currentAgent?.icon}
            </div>
            <h3 className="text-2xl font-bold mb-3 text-white">Initialize Link</h3>
            <p className="text-sm text-gray-400">Deploy analytical tasks, request deep research, or generate visual data frontiers.</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[90%] md:max-w-[80%] rounded-3xl p-4 md:p-6 shadow-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : msg.role === 'system' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'glass text-gray-200 rounded-tl-none border-indigo-500/10'}`}>
              {msg.agentName && msg.role !== 'user' && <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">{msg.agentName}</p>}
              {msg.fileData && <img src={`data:${msg.fileData.mimeType};base64,${msg.fileData.data}`} className="mb-4 rounded-xl max-h-96 object-contain" alt="Attachment" />}
              {msg.imageUrl && <img src={msg.imageUrl} className="mb-4 rounded-xl max-h-96 w-full object-cover shadow-lg border border-white/10" alt="Generated Visual" />}
              <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2">
                  {msg.groundingUrls.map((url, i) => (
                    <a key={i} href={url.uri} target="_blank" rel="noreferrer" className="text-[9px] bg-white/5 px-2 py-1 rounded-lg text-indigo-300 border border-white/5 truncate max-w-[200px] flex items-center gap-1">
                      {url.uri.includes('google.com/maps') ? '📍 ' : '🔗 '}{url.title || url.uri}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="glass border border-indigo-500/20 rounded-3xl p-4 flex items-center gap-4">
              <div className="flex gap-1.5"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div></div>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{collaboratingAgent ? `${collaboratingAgent}: Processing...` : "Neural Processing..."}</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-8 bg-gray-950/80 backdrop-blur-2xl border-t border-gray-900 sticky bottom-0 z-20">
        <div className="max-w-5xl mx-auto space-y-4">
          {imageGenerationMode === 'image' && (
            <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 animate-in slide-in-from-bottom-2">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Image Config</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setUseProImage(!useProImage)} className={`px-3 py-1 rounded-lg text-[9px] font-bold border transition-all ${useProImage ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-500'}`}>PRO IMAGE (3.0)</button>
                {useProImage && (
                  <div className="flex items-center gap-1">
                    {(['1K', '2K', '4K'] as ImageSize[]).map(size => (
                      <button key={size} onClick={() => setImageSize(size)} className={`px-2 py-1 rounded-md text-[9px] font-bold border transition-all ${imageSize === size ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>{size}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          
          {selectedFile && imageGenerationMode === 'edit' && (
            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-emerald-500/20">
                  <img src={`data:${selectedFile.type};base64,${selectedFile.data}`} className="w-full h-full object-cover" alt="To Edit" />
                </div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Ready to Edit Image</span>
              </div>
              <button onClick={() => { setSelectedFile(null); setImageGenerationMode('text'); }} className="text-gray-500 hover:text-red-400 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="flex gap-4 items-end">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,application/pdf" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-gray-900 hover:bg-gray-800 text-gray-400 rounded-2xl border border-gray-800 transition-all shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
            </button>
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder={imageGenerationMode === 'image' ? "Describe the image to generate..." : imageGenerationMode === 'edit' ? "Describe edits (e.g., 'Add a retro filter')..." : "Synchronize objective..."} 
                className="w-full h-12 md:h-14 bg-gray-900 border border-gray-800 rounded-2xl px-5 pr-14 text-sm md:text-base text-white focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all" 
              />
              <button type="submit" disabled={isLoading} className="absolute right-2 top-2 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg disabled:opacity-30">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
