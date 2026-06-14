import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, Employee } from "../types";
import { 
  Send, 
  Terminal, 
  BrainCircuit, 
  Info,
  Layers,
  ChevronDown,
  ChevronUp,
  Users
} from "lucide-react";

interface ChatChannelProps {
  messages: ChatMessage[];
  employees: Employee[];
  skillsList: any[];
  onSendMessage: (text: string) => void;
  isSending: boolean;
}

const TEMPLATE_PROMPTS = [
  { label: "🏖️ 查请假余额", text: "@小晴 帮我查一下我个人的年假余额还有多少天？" },
  { label: "📝 申请请假2天", text: "@小晴 帮我请假2天，自明天开始，理由是家里水管爆了需要等师傅上门维修。" },
  { label: "☕ 问财务聚餐规定", text: "@阿账 请问公司对于内部团队聚餐，财务报销的上限限额是多少？" },
  { label: "💰 提交报销120元", text: "@阿账 帮我提一笔报销！科目是餐饮发票，共120元，事由是跟意向客户吃中饭讨论合同。" },
  { label: "📶 电脑断网报修", text: "@小极 wifi网络太卡了总是断开，帮我派个工单找工程师来看一下电脑。" },
  { label: "📞 查找CRM领航科技", text: "查找跟 领航 匹配的相关优质客户联系电话。" }
];

export default function ChatChannel({
  messages,
  employees,
  skillsList,
  onSendMessage,
  isSending
}: ChatChannelProps) {
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Collapsible panel for Group Members ("群成员可以展开")
  const [isMembersExpanded, setIsMembersExpanded] = useState(false);

  // States for mention autocomplete list
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionSearchQuery, setMentionSearchQuery] = useState("");
  const [mentionIndex, setMentionIndex] = useState(-1);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(0);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    onSendMessage(inputText);
    setInputText("");
    setShowMentionDropdown(false);
  };

  const handleAppendMention = (name: string) => {
    setInputText((prev) => {
      const trimmed = prev.trim();
      return prev.includes(`@${name}`) ? prev : `${trimmed} @${name} `.trimStart();
    });
  };

  const handleApplyTemplate = (text: string) => {
    setInputText(text);
  };

  const getSkillName = (skillId: string) => {
    const s = skillsList.find((x) => x.id === skillId);
    return s ? s.name : skillId;
  };

  // Safe input onChange handler to support autocomplete
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputText(value);

    // Track cursor location (selectionStart)
    const cursor = e.target.selectionStart || 0;
    const textBeforeCursor = value.substring(0, cursor);
    
    // Find the last index of '@' before the cursor
    const lastAtIdx = textBeforeCursor.lastIndexOf("@");
    if (lastAtIdx !== -1) {
      const afterAt = textBeforeCursor.substring(lastAtIdx + 1);
      // Ensure there are no spaces between '@' and the cursor (the user is typing a active handle)
      if (!afterAt.includes(" ")) {
        setMentionSearchQuery(afterAt);
        setShowMentionDropdown(true);
        setMentionIndex(lastAtIdx);
        setActiveSuggestionIdx(0);
        return;
      }
    }
    setShowMentionDropdown(false);
  };

  // Keyboard navigation inside input box for suggestion popover
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showMentionDropdown && filteredCandidates.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveSuggestionIdx((prev) => (prev + 1) % filteredCandidates.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveSuggestionIdx((prev) => (prev - 1 + filteredCandidates.length) % filteredCandidates.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filteredCandidates[activeSuggestionIdx];
        handleSelectMention(selected.name);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setShowMentionDropdown(false);
      }
    }
  };

  // Append/Replace selected employee mention cleanly
  const handleSelectMention = (empName: string) => {
    if (mentionIndex !== -1) {
      const value = inputText;
      const beforeAt = value.substring(0, mentionIndex);
      const afterAt = value.substring(mentionIndex);
      const firstSpaceInRemainder = afterAt.indexOf(" ");
      const remainder = firstSpaceInRemainder !== -1 ? afterAt.substring(firstSpaceInRemainder) : "";
      
      const newVal = beforeAt + `@${empName} ` + remainder.trimStart();
      setInputText(newVal);
    } else {
      setInputText((prev) => {
        const trimmed = prev.trim();
        return prev.includes(`@${empName}`) ? prev : `${trimmed} @${empName} `.trimStart();
      });
    }
    setShowMentionDropdown(false);
  };

  // Define candidate list for mention dropdown searching
  const mentionCandidates = [
    { id: "boss-helper", name: "CoWorkAI助手", avatar: "🤖", department: "系统总管", role: "智能总管", skills: [] },
    ...employees
  ];

  const filteredCandidates = mentionCandidates.filter(c => 
    c.name.toLowerCase().includes(mentionSearchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(mentionSearchQuery.toLowerCase()) ||
    c.department.toLowerCase().includes(mentionSearchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50/20 select-none text-slate-805" id="chat-channel-root">
      
      {/* Thread Title Bar */}
      <div className="p-4.5 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3.5">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-600"></span>
          </span>
          <div>
            <h1 className="text-base font-black tracking-tight text-slate-900 flex items-center gap-2 font-sans">
              <span># 全员智能业务协同频道</span>
              <span className="text-[10px] bg-slate-100 text-slate-500 font-mono px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-semibold">cowork_general</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              在消息中提到 @数字员工 即可智能召唤专属代理、流转并写入底座
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsMembersExpanded(!isMembersExpanded)}
          id="btn-toggle-members-panel"
          className={`flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-250 rounded-lg px-3 py-1.5 text-xs font-black text-slate-700 shadow-2xs cursor-pointer transition-all active:scale-95`}
        >
          <Users className="w-4 h-4 text-indigo-600" />
          <span>群成员: {employees.length + 1} 人</span>
          {isMembersExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible expanded Group Members panel */}
      {isMembersExpanded && (
        <div className="bg-slate-50 border-b border-indigo-100/55 p-4.5 animate-slide-in relative shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <span>👥 数智协作组成员列表 ({employees.length + 1} 位代理)</span>
            </h2>
            <button 
              onClick={() => setIsMembersExpanded(false)}
              className="text-slate-400 hover:text-indigo-600 text-[10px] font-black uppercase tracking-wider bg-transparent border-none cursor-pointer"
            >
              关闭面板
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[160px] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {/* System general bot */}
            <div 
              onClick={() => handleSelectMention("CoWorkAI助手")} 
              className="bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-xs rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg">🤖</div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">CoWorkAI助手</div>
                  <div className="text-[9px] text-indigo-600 uppercase font-black tracking-wider">系统总管</div>
                </div>
              </div>
              <div className="mt-2 pt-1 border-t border-slate-100">
                <p className="text-[9px] text-slate-500 leading-tight">调度引导、全局系统业务复位及状态诊断。</p>
              </div>
            </div>

            {/* Other active digital workers */}
            {employees.map((emp) => (
              <div 
                key={emp.id}
                onClick={() => handleSelectMention(emp.name)}
                className="bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-xs rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-150 flex items-center justify-center text-lg">{emp.avatar}</div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate group-hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                      <span>{emp.name}</span>
                      {emp.isCustom && (
                        <span className="text-[8px] bg-indigo-50 text-indigo-600 px-1 rounded-sm scale-90">CUSTOM</span>
                      )}
                    </div>
                    <div className="text-[9px] text-slate-500 font-extrabold truncate uppercase tracking-tight">{emp.department} · {emp.role}</div>
                  </div>
                </div>
                
                <div className="mt-2 pt-1.5 border-t border-slate-100 space-y-1">
                  <p className="text-[9px] text-slate-500 leading-normal line-clamp-1 group-hover:line-clamp-none transition-all">{emp.bio}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {emp.skills.length === 0 ? (
                      <span className="text-[8px] bg-amber-50 text-amber-600 px-1 rounded-sm">暂无技能绑接</span>
                    ) : (
                      emp.skills.map((sId) => {
                        const sName = getSkillName(sId);
                        const shortName = sName.includes(" - ") ? sName.split(" - ")[1] : sName;
                        return (
                          <span key={sId} className="text-[8px] font-sans bg-slate-50 text-slate-600 px-1 py-0.5 rounded-sm font-semibold truncate max-w-full" title={sName}>
                            ⚡ {shortName}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messages Scroll Feed Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-5.5 space-y-6 bg-slate-50/30"
        style={{ scrollbarWidth: "thin" }}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10 max-w-sm mx-auto space-y-5">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-150 flex items-center justify-center font-bold text-indigo-600 text-xl shadow-xs">
              AI
            </div>
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-800">CoWorkAI 数字化协同空间</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                “开始向团队派发工作指令吧。使用预设好的测试范例，或是自由发起对话。后台专家助理将自动流转、查找或写入管理台账。”
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div 
                key={msg.id} 
                className={`flex gap-4 max-w-4xl animate-fade-in ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Sender Avatar - Box styled */}
                <div className={`w-10.5 h-10.5 rounded-xl border flex items-center justify-center text-2xl shrink-0 select-none shadow-xs ${
                  isUser ? "bg-slate-900 text-white border-slate-800" : "bg-white border-slate-200"
                }`}>
                  {msg.senderAvatar || "👤"}
                </div>

                {/* Message Body Content */}
                <div className="space-y-1.5 max-w-[85%]">
                  {/* Sender Specs info */}
                  <div className={`flex items-center gap-2.5 text-xs ${isUser ? "justify-end" : ""}`}>
                    <span className="font-extrabold text-slate-800 block">{msg.senderName}</span>
                    {msg.senderRole && (
                      <span className={`px-2 py-0.5 text-[10px] rounded-sm font-black tracking-wide ${
                        isUser 
                          ? "bg-slate-100 text-slate-700" 
                          : msg.senderRole === "系统广播" || msg.senderRole === "全员通报"
                          ? "text-indigo-600 font-extrabold bg-indigo-50 border border-indigo-100/50"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold"
                      }`}>
                        {msg.senderRole}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-450 font-mono text-slate-400">{msg.timestamp}</span>
                  </div>

                  {/* Chat bubble itself */}
                  <div 
                    className={`p-4 rounded-2xl border text-sm leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-slate-900 border-slate-800 text-white rounded-tr-xs"
                        : "bg-white border-slate-200 text-slate-800 rounded-tl-xs whitespace-pre-wrap font-sans"
                    }`}
                  >
                    {isUser ? (
                      <p className="font-semibold">{msg.text}</p>
                    ) : (
                      // Highlight names specified in model replies or use prose
                      <div className="rich-text-chat text-slate-800 leading-relaxed text-sm">
                        {msg.text.split("\n").map((line, lIdx) => (
                          <p key={lIdx} className={line.trim() ? "mb-2 last:mb-0" : "h-2"}>
                            {line}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tool execution logs inside chat bubble */}
                  {!isUser && msg.toolLogs && msg.toolLogs.length > 0 && (
                    <div className="mt-3.5 space-y-2.5 border-l-2 border-indigo-150 pl-4">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#5e6ad2] font-black">
                        <BrainCircuit className="w-4 h-4" />
                        <span>🧬 链路执行日志 / Logic tracing Logs</span>
                      </div>
                      
                      <div className="space-y-2 max-h-[220px] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
                        {msg.toolLogs.map((log, lIdx) => {
                          const isSuccess = log.status === "success";
                          return (
                            <div key={lIdx} className="bg-slate-900 border border-slate-800 text-slate-200 p-3 rounded-xl shadow-sm font-mono text-xs space-y-2">
                              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                                <div className="flex items-center gap-2 text-indigo-400 font-black text-xs">
                                  <Terminal className="w-3.5 h-3.5" />
                                  <span>调用接口「{log.toolName}」</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded-sm text-[9px] font-black tracking-wider ${
                                  isSuccess ? "bg-emerald-950 text-emerald-400 border border-emerald-900/40" : "bg-red-950/80 text-red-400 border border-red-900/45"
                                }`}>
                                  {isSuccess ? "SUCCESS" : "ERROR"}
                                </span>
                              </div>

                              <div className="text-slate-400 text-xs leading-relaxed space-y-1.5 bg-black/40 p-2 rounded-lg">
                                <div className="text-zinc-500 text-[10px] uppercase tracking-wider font-extrabold border-b border-zinc-800/50 pb-1">传入参数 / Config</div>
                                <div className="text-amber-200 font-medium">{JSON.stringify(log.args)}</div>
                              </div>

                              <div className="space-y-1.5 bg-black/40 p-2 rounded-lg">
                                <div className="text-zinc-500 text-[10px] uppercase tracking-wider font-extrabold border-b border-zinc-800/50 pb-1">返回流水 / Out</div>
                                <div className="text-slate-200 select-text break-all leading-normal">
                                  {log.result?.formattedText || JSON.stringify(log.result)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}

        {/* Streaming Thinking State Bubble */}
        {isSending && (
          <div className="flex gap-4 max-w-md mr-auto animate-pulse">
            <div className="w-10.5 h-10.5 rounded-xl border border-slate-200 flex items-center justify-center bg-white text-2xl shrink-0 select-none">
              🤖
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-550 font-black">
                <SpinnerIcon className="w-4 h-4 animate-spin text-indigo-600" />
                <span>协同中枢正在流转...</span>
              </div>
              <div className="p-4 border border-slate-200 bg-white rounded-xl text-slate-700 text-sm flex items-center gap-2.5 shadow-xs">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
                <span className="text-xs font-sans text-slate-550 text-slate-500 font-semibold">大模型已自动匹配并加载数字员工，执行工具层数据存取记录中...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick suggest prompts */}
      <div className="px-5.5 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap gap-2.5 items-center shrink-0">
        <span className="text-xs font-black text-slate-700 uppercase tracking-wider mr-1 pb-1 flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-600" />
          <span>业务快速演练范例 / Run Templates:</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {TEMPLATE_PROMPTS.map((tp, idx) => (
            <button
               key={idx}
               onClick={() => handleApplyTemplate(tp.text)}
               id={`btn-template-prompt-${idx}`}
               className="text-xs font-extrabold bg-white text-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900 border border-slate-200 shadow-2xs rounded-lg px-3 py-1.5 transition-all active:scale-95 cursor-pointer"
            >
              {tp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Message Entering Area */}
      <div className="p-4.5 border-t border-slate-100 bg-white relative shrink-0">
        {/* Mention Suggestions Popover */}
        {showMentionDropdown && filteredCandidates.length > 0 && (
          <div className="absolute left-4.5 bottom-[calc(100%-8px)] z-50 w-76 bg-white border border-indigo-100 rounded-2xl shadow-xl p-2 animate-fade-in divide-y divide-slate-100 max-h-56 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            <div className="px-3 py-1.5 text-[10px] font-black uppercase text-slate-400 tracking-wider flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="flex items-center gap-1.5">💡 按首字母或职位快速过滤</span>
              <span className="font-mono bg-slate-100 px-1.5 py-0.5 text-slate-500 rounded text-[9px]">↑↓ 选择 [Enter] 确定</span>
            </div>
            
            <div className="pt-2 space-y-0.5">
              {filteredCandidates.map((cand, candIdx) => {
                const isActive = candIdx === activeSuggestionIdx;
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => handleSelectMention(cand.name)}
                    onMouseEnter={() => setActiveSuggestionIdx(candIdx)}
                    className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ${
                      isActive 
                        ? "bg-slate-900 text-white shadow-xs" 
                        : "bg-transparent text-slate-700 hover:bg-slate-100/90"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-sm shrink-0">{cand.avatar}</span>
                      <div className="truncate min-w-0">
                        <div className={`truncate font-black text-xs ${isActive ? "text-white" : "text-slate-800"}`}>
                          @{cand.name}
                        </div>
                        <div className={`text-[10px] font-semibold truncate ${isActive ? "text-slate-400" : "text-slate-450"}`}>
                          {cand.department} · {cand.role}
                        </div>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="text-[9px] bg-indigo-600 text-white font-mono px-1.5 rounded-sm py-0.2 tracking-wide uppercase scale-90">GO</span>
                    ) : (
                      cand.skills && cand.skills.length > 0 ? (
                        <span className="text-[9px] text-slate-400 font-mono bg-slate-50 px-1.5 py-0.5 rounded-sm">
                          {cand.skills.length} 技能
                        </span>
                      ) : (
                        <span className="text-[9px] text-slate-400 font-mono">系统</span>
                      )
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Dropdown mentioning button above box */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">快速召唤代理 / Click to Mention:</span>
            <div className="flex flex-wrap gap-1.5">
              {employees.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => handleAppendMention(emp.name)}
                  id={`btn-quick-mention-${emp.name}`}
                  className="text-xs bg-slate-50 hover:bg-indigo-600 hover:border-indigo-600 hover:text-white border border-slate-150 rounded-lg text-slate-750 px-3 py-1 font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <span className="text-sm">{emp.avatar}</span>
                  <span>@{emp.name}</span>
                </button>
              ))}
            </div>
          </div>
          {/* Tip */}
          <span className="hidden md:inline text-[10px] font-black text-indigo-600 uppercase tracking-wider bg-indigo-50 border border-indigo-100/50 px-2.5 py-1 rounded-lg">
            💡 支持直接在输入框中输入 @ 触发智能联想
          </span>
        </div>
 
         {/* Form elements */}
         <form onSubmit={handleSend} className="flex gap-2 w-full">
           <input
             type="text"
             value={inputText}
             onChange={handleInputChange}
             onKeyDown={handleInputKeyDown}
             disabled={isSending}
             placeholder='输入句首 @ 字召唤专家配合，如 "@阿账 帮我提报销 120 元" 或 "@小晴 帮我请假"'
             id="input-chat-message"
             className="flex-1 text-sm py-3.5 px-4.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-850 bg-white placeholder:text-slate-400 font-medium"
             autoComplete="off"
           />
           <button
             type="submit"
             disabled={!inputText.trim() || isSending}
             id="btn-submit-message"
             className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-40 select-none uppercase tracking-wide text-sm font-black shrink-0 border border-indigo-600 rounded-xl shadow-xs hover:shadow-sm"
           >
             <Send className="w-4 h-4" />
             <span>发送消息</span>
           </button>
         </form>
      </div>
    </div>
  );
}

// Simple Spinner component
function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}
