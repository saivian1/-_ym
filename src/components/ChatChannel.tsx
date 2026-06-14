import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, Employee } from "../types";
import { 
  Send, 
  Terminal, 
  BrainCircuit, 
  Info,
  Layers
} from "lucide-react";

interface ChatChannelProps {
  messages: ChatMessage[];
  employees: Employee[];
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
  onSendMessage,
  isSending
}: ChatChannelProps) {
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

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
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-700 shadow-2xs">
          <Layers className="w-4 h-4 text-slate-500" />
          <span>群成员: {employees.length + 1} 人</span>
        </div>
      </div>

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
        {/* Dropdown mentioning button above box */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500">召唤岗位代理 / Mentions:</span>
          <div className="flex flex-wrap gap-1.5">
            {employees.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => handleAppendMention(emp.name)}
                id={`btn-quick-mention-${emp.name}`}
                className="text-xs bg-slate-50 hover:bg-indigo-600 hover:border-indigo-600 hover:text-white border border-slate-100 rounded-lg text-slate-750 px-3 py-1 font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs border-slate-200"
              >
                <span className="text-sm">{emp.avatar}</span>
                <span>@{emp.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form elements */}
        <form onSubmit={handleSend} className="flex gap-2 w-full">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isSending}
            placeholder='在此输入派工留言，例如输入 "@阿账 帮我报销 120 元的交通费" 后回车发送'
            id="input-chat-message"
            className="flex-1 text-sm py-3.5 px-4.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-850 bg-white placeholder:text-slate-400"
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
