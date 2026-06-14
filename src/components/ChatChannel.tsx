import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, Employee } from "../types";
import { 
  Send, 
  Terminal, 
  BrainCircuit, 
  Sparkles, 
  CheckCircle, 
  XOctagon, 
  CornerDownRight, 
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
  { label: "🏖️ 查请假额度", text: "@小晴 帮我查一下我个人的年假余额还有多少天？" },
  { label: "📝 申请请假2天", text: "@小晴 帮我请假2天，自明天开始，理由是家里水管爆了需要等师傅上门维修。" },
  { label: "☕ 问财务聚餐规定", text: "@阿账 请问公司对于内部团队聚餐，财务报销的上限限额是多少？" },
  { label: "💰 提交报销120元", text: "@阿账 帮我提一笔报销！科目是餐饮发票，共120元，事由是跟意向客户吃中饭讨论合同。" },
  { label: "📶 电脑断网保修", text: "@小极 wifi网络太卡了总是断开，帮我派个工单找工程师来看一下电脑。" },
  { label: "📞 查找CRM领航科技", text: "查找跟 领航 匹配的相关优质客户联系电话。" }
];

export default function ChatChannel({
  messages,
  employees,
  onSendMessage,
  isSending
}: ChatChannelProps) {
  const [inputText, setInputText] = useState("");
  const [showMentions, setShowMentions] = useState(false);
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
    setShowMentions(false);
  };

  const handleAppendMention = (name: string) => {
    setInputText((prev) => {
      const trimmed = prev.trim();
      return prev.includes(`@${name}`) ? prev : `${trimmed} @${name} `.trimStart();
    });
    setShowMentions(false);
  };

  const handleApplyTemplate = (text: string) => {
    setInputText(text);
  };

  return (
    <div className="flex flex-col h-full bg-white select-none text-[#1A1A1A]" id="chat-channel-root">
      
      {/* Thread Title Bar */}
      <div className="p-5 border-b border-black bg-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-black rounded-full animate-pulse"></div>
          <div>
            <h1 className="text-sm font-bold font-serif italic tracking-tight text-black">
              # 全员智能业务协同频道 (cowork_general)
            </h1>
            <p className="text-[10px] uppercase tracking-wide text-zinc-500 mt-0.5">
              在消息中提到 @数字员工 即可智能流转对接系统软件接口
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-[#F5F5F0] border border-black px-3 py-1 text-[10px] uppercase tracking-wider font-extrabold text-black">
          <Layers className="w-3.5 h-3.5" />
          <span>群成员: {employees.length + 1}人</span>
        </div>
      </div>

      {/* Messages Scroll Feed Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F5F5F0]/30"
        style={{ scrollbarWidth: "thin" }}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10 max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 border border-black flex items-center justify-center bg-white font-serif italic text-lg shadow-sm">
              AI
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest">CoWorkAI 数字化空间</h3>
              <p className="text-xs text-zinc-600 font-serif italic mt-1 leading-relaxed">
                “开始向团队派发工作指令吧。使用预设好的测试范例或是打个招呼，我们将自动调度协同助理并处理业务实据。”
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
                <div className="w-10 h-10 border border-black flex items-center justify-center bg-white text-2xl shrink-0 select-none shadow-xs">
                  {msg.senderAvatar || "👤"}
                </div>

                {/* Message Body Content */}
                <div className="space-y-1 max-w-[85%]">
                  {/* Sender Specs info */}
                  <div className={`flex items-center gap-2 text-[10px] ${isUser ? "justify-end" : ""}`}>
                    <span className="font-extrabold uppercase tracking-wider text-black">{msg.senderName}</span>
                    {msg.senderRole && (
                      <span className="bg-black text-[#F5F5F0] px-1.5 py-0.2 text-[9px] font-semibold uppercase tracking-wider">
                        {msg.senderRole}
                      </span>
                    )}
                    <span className="opacity-40">{msg.timestamp}</span>
                  </div>

                  {/* Chat bubble itself */}
                  <div 
                    className={`p-4 border text-xs leading-relaxed ${
                      isUser
                        ? "bg-black text-white border-black"
                        : "bg-white border-black text-[#1A1A1A] font-serif leading-snug whitespace-pre-wrap"
                    }`}
                  >
                    {isUser ? (
                      <p className="font-medium">{msg.text}</p>
                    ) : (
                      // Highlight names specified in model replies or use prose
                      <div className="rich-text-chat italic text-zinc-950 font-serif leading-relaxed text-[13px]">
                        {msg.text.split("\n").map((line, lIdx) => (
                          <p key={lIdx} className={line.trim() ? "mb-1.5 last:mb-0" : "h-2"}>
                            {line}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tool execution logs inside chat bubble */}
                  {!isUser && msg.toolLogs && msg.toolLogs.length > 0 && (
                    <div className="mt-3 space-y-2 border-l-2 border-black pl-4">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-black font-extrabold">
                        <BrainCircuit className="w-3.5 h-3.5" />
                        <span>自动流转技能 (Suggested Skills Execution)</span>
                      </div>

                      {msg.toolLogs.map((log) => {
                        const isSuccess = log.status === "success";
                        return (
                          <div 
                            key={log.id} 
                            className="bg-white border border-black text-black p-3.5 font-mono text-[11px] leading-snug space-y-2 max-w-lg"
                          >
                            <div className="flex items-center justify-between border-b border-black pb-1.5">
                              <span className="flex items-center gap-1.5 font-bold text-black uppercase tracking-wider">
                                <Terminal className="w-3 h-3 text-zinc-650" />
                                <span>{log.toolName}()</span>
                              </span>
                              <span className={`text-[9px] px-2 py-0.5 font-semibold text-white uppercase tracking-wider ${
                                isSuccess ? "bg-black" : "bg-red-700"
                              }`}>
                                {isSuccess ? "Success" : "Failed"}
                              </span>
                            </div>

                            <p className="text-zinc-600 font-sans text-[10px] italic">
                              流程指向: {log.toolDisplayName}
                            </p>

                            {/* Arguments payload */}
                            <div className="space-y-1">
                              <span className="text-[9px] text-[#1A1A1A] font-extrabold uppercase tracking-widest block">输入参数 / Inputs:</span>
                              <pre className="p-2 bg-[#F5F5F0] border border-black/10 text-zinc-800 overflow-x-auto text-[10px] font-mono leading-tight">
                                {JSON.stringify(log.args, null, 2)}
                              </pre>
                            </div>

                            {/* Response outcome */}
                            <div className="space-y-1 pt-1">
                              <span className="text-[9px] text-[#1A1A1A] font-extrabold uppercase tracking-widest block">系统流转反馈 / Output:</span>
                              <div className="flex gap-1.5 text-zinc-900">
                                <CornerDownRight className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                                <div className="text-xs font-sans text-zinc-800">
                                  {log.result?.formattedText || JSON.stringify(log.result)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}

        {/* Streaming Thinking State Bubble */}
        {isSending && (
          <div className="flex gap-4 max-w-sm mr-auto animate-pulse">
            <div className="w-10 h-10 border border-black flex items-center justify-center bg-[#F5F5F0] text-xl shrink-0 select-none">
              🤖
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase tracking-wider font-extrabold">
                <span>业务中枢</span>
                <span>正在协同流转...</span>
              </div>
              <div className="p-3 border border-black bg-white text-[#1A1A1A] text-xs font-serif italic flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
                <span>大模型正在推理并调配数字专员执行底层数据写入与查找...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick suggest prompts */}
      <div className="px-5 py-3 border-t border-black bg-[#F5F5F0]/60 flex flex-wrap gap-2 items-center">
        <span className="text-[10px] font-extrabold text-black uppercase tracking-widest mr-1 flex items-center gap-1">
          <Info className="w-3.5 h-3.5" />
          <span>业务快捷测试模板 / Prompt templates:</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {TEMPLATE_PROMPTS.map((tp, idx) => (
            <button
              key={idx}
              onClick={() => handleApplyTemplate(tp.text)}
              id={`btn-template-prompt-${idx}`}
              className="text-[11px] bg-white text-[#1A1A1A] hover:bg-black hover:text-white border border-black px-2.5 py-1 transition-all active:scale-95 cursor-pointer"
            >
              {tp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Message Entering Area */}
      <div className="p-5 border-t border-black bg-white relative">
        {/* Dropdown mentioning button above box */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#1A1A1A]">召唤助理 / Delegate:</span>
          <div className="flex flex-wrap gap-1.5">
            {employees.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => handleAppendMention(emp.name)}
                id={`btn-quick-mention-${emp.name}`}
                className="text-[10px] bg-white hover:bg-black hover:text-[#F5F5F0] border border-black text-[#1A1A1A] px-2.5 py-0.5 font-bold transition-all flex items-center gap-1 cursor-pointer"
              >
                <span>{emp.avatar}</span>
                <span>@{emp.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form elements */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isSending}
            placeholder='向数字员工派工，例输入 "@小晴 帮我查一下我个人的年假余额" 之后回车'
            id="input-chat-message"
            className="flex-1 text-sm py-3 px-4 border border-black focus:outline-zinc-950 font-serif italic text-black placeholder:opacity-50 placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            id="btn-submit-message"
            className="px-6 py-3 bg-black hover:bg-[#2A2A2A] text-white cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-40 select-none uppercase tracking-widest text-xs font-bold shrink-0 border border-black"
          >
            <Send className="w-3.5 h-3.5" />
            <span>发送</span>
          </button>
        </form>
      </div>
    </div>
  );
}
