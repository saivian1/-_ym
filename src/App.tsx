import React, { useState, useEffect } from "react";
import { Employee, SandboxData, ChatMessage } from "./types";
import EmployeeHub from "./components/EmployeeHub";
import ChatChannel from "./components/ChatChannel";
import SandboxPanel from "./components/SandboxPanel";
import LoginPortal from "./components/LoginPortal";
import { 
  Briefcase, 
  Sparkles, 
  Database, 
  GitMerge, 
  HelpCircle,
  LayoutGrid,
  Laptop
} from "lucide-react";

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [currentEmployeeId, setCurrentEmployeeId] = useState<string>("emp-boss");
  const [showLoginPortal, setShowLoginPortal] = useState<boolean>(false);
  const [sandboxData, setSandboxData] = useState<SandboxData>({
    leaves: [],
    leaveRequests: [],
    reimbursements: [],
    tickets: [],
    clients: []
  });
  
  const currentEmployee = employees.find(e => e.id === currentEmployeeId) || employees[0] || null;

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "sys-welcome",
      sender: "system",
      senderName: "CoWorkAI总调度台",
      senderAvatar: "💼",
      senderRole: "系统广播",
      text: "【系统集成状态：服务就绪】您好，当前已通过企业级内网网口载入‘人事考勤系统’、‘财务发票报账台’、‘IT支撑工单日志’及‘CRM客户主表’。\n\n🎉 欢迎登录！在右上方可以“切换登录账号/Switch User”登入任意成员。登入后，您可以在左侧修改自己账号的资产（对接技能、专家画像、培训脑库等），在沟通中您也将代表该角色发言。同时，每个人都可以 @ 提及其他用户的数字员工助理以开展智能调度！",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [isSending, setIsSending] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showSandbox, setShowSandbox] = useState(true);

  // Fetch initial data
  const fetchData = async () => {
    try {
      const empRes = await fetch("/api/employees");
      const empData = await empRes.json();
      setEmployees(empData.all || []);
      
      if (empData.all && empData.all.length > 0) {
        setSelectedEmployee((prev) => prev ? (empData.all.find((e: any) => e.id === prev.id) || empData.all[0]) : empData.all[0]);
      }

      const sandRes = await fetch("/api/sandbox");
      const sandData = await sandRes.json();
      setSandboxData(sandData);
    } catch (err) {
      console.error("初始化数据失败:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Send a Chat Message to backend Multi-Agent router
  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Append user message local first
    const userMsg: ChatMessage = {
      id: "msg-user-" + Date.now(),
      sender: "user",
      senderName: currentEmployee ? `${currentEmployee.name} (${currentEmployee.role})` : "当前用户",
      senderAvatar: currentEmployee ? currentEmployee.avatar : "👤",
      senderRole: "当前用户",
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: newMessages.map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      const data = await res.json();
      
      // Append digital reply
      const assistantMsg: ChatMessage = {
        id: "msg-ai-" + Date.now(),
        sender: "assistant",
        senderName: data.senderName || "AI助手",
        senderAvatar: data.senderAvatar || "🤖",
        senderRole: data.senderRole || "专家员工",
        text: data.reply || "我接收到了您的指令，并予以落实。",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolLogs: data.toolLogs || [],
        targetEmployeeId: data.targetEmployeeId
      };

      setMessages(prev => [...prev, assistantMsg]);

      // Update Sandbox Tables state immediately
      if (data.updatedSandbox) {
        setSandboxData(data.updatedSandbox);
      }
    } catch (err: any) {
      console.error("服务端大模型协同失败:", err);
      // Append warning message
      setMessages(prev => [...prev, {
        id: "msg-err-" + Date.now(),
        sender: "system",
        senderName: "系统异常监测",
        senderAvatar: "⚠️",
        senderRole: "内警中心",
        text: `通信调用失败，服务端错误: ${err.message || "请求异常回复"}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsSending(false);
    }
  };

  // Create a Custom Digital Employee
  const handleAddEmployee = async (empData: Partial<Employee>): Promise<boolean> => {
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(empData)
      });
      const data = await res.json();
      if (data.success) {
        // Refetch employees directory
        const updatedRes = await fetch("/api/employees");
        const updatedData = await updatedRes.json();
        setEmployees(updatedData.all || []);
        
        // Select newly added worker so user inspects them Instantly
        if (data.employee) {
          setSelectedEmployee(data.employee);
          // Auto-login to this newly registered employee
          setCurrentEmployeeId(data.employee.id);
          
          // Introduce newly hired employee in chat room
          setMessages(prev => [...prev, {
            id: "hire-alert-" + Date.now(),
            sender: "system",
            senderName: "人事录入中心",
            senderAvatar: "📢",
            senderRole: "全员通报",
            text: `🎉 全体成员注意：新数字员工 **【${data.employee.name}】**（入职岗位：${data.employee.department} · ${data.employee.role}）现已成功入职激活并绑定系统账号，且当前已自动完成登录！\n\n该用户具备以下系统接口技能：${data.employee.skills.map((s: string) => `[${s}]`).join(", ")}，并已将业务知识指南对齐存储在后端大模型。您可以使用该角色身份发言，并在左边随时编辑本人的业务及技能配置。也欢迎其他人在下方群聊里 @${data.employee.name} 调度协作！`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("数字员工入编归档失败:", err);
      return false;
    }
  };

  // Update employee profile/assets on the server
  const handleUpdateEmployee = async (empId: string, updatedFields: Partial<Employee>): Promise<boolean> => {
    try {
      const res = await fetch("/api/employees/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: empId, ...updatedFields })
      });
      const data = await res.json();
      if (data.success) {
        // Refetch employees directory
        const updatedRes = await fetch("/api/employees");
        const updatedData = await updatedRes.json();
        const allEmployees = updatedData.all || [];
        setEmployees(allEmployees);
        
        // Update selected as well if it's the updated employee
        if (selectedEmployee && selectedEmployee.id === empId) {
          const freshEmp = allEmployees.find((e: any) => e.id === empId);
          setSelectedEmployee(freshEmp || null);
        }

        // Add a system notification in Chat
        setMessages(prev => [...prev, {
          id: "update-alert-" + Date.now(),
          sender: "system",
          senderName: "用户中心",
          senderAvatar: "🔒",
          senderRole: "账号资产同步",
          text: `🔒 【账户资产更新】用户 **【${data.employee.name}】** 已更新了自己的账号资产配置（包含：连接内部系统技能 ${data.employee.skills.length} 项、专家画像以及企业业务脑库！）。当前推理链已即时完成同步！`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);

        return true;
      }
      return false;
    } catch (err) {
      console.error("更新员工资产失败:", err);
      return false;
    }
  };

  // Reset database states and restore defaults
  const handleResetSandbox = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/sandbox/reset", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSandboxData(data.sandboxData);
        
        // Refetch workers list
        const empRes = await fetch("/api/employees");
        const empData = await empRes.json();
        setEmployees(empData.all || []);
        setSelectedEmployee(empData.all[0] || null);
        setCurrentEmployeeId("emp-boss"); // Reset back to Boss login

        // Reset chat hist
        setMessages([
          {
            id: "sys-reset",
            sender: "system",
            senderName: "系统状态复位",
            senderAvatar: "🔄",
            senderRole: "环境复原",
            text: "🚨 企业模拟数据库、自定义数字员工、以及用户资料更新均已成功‘整体复位、重置为零’。\n\n当前的休暇额度、财务账套与IT保障工单全部恢复为原厂设定的预设，且已还原登录状态为主管经理张强。",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error("复原环境失败:", err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F5F5F0] font-sans text-[#1A1A1A] overflow-hidden p-3" id="applet-viewport-frame">
      
      {/* GLOBAL BRAND TOP NAVIGATION BAR / EDITORIAL HEAD */}
      <header className="h-16 bg-white text-[#1A1A1A] flex items-center justify-between px-6 shrink-0 border border-black mb-3">
        <div className="flex items-center gap-4">
          <div className="text-2xl font-serif italic font-semibold tracking-tighter">COWORK.01</div>
          <div className="h-6 w-[1px] bg-black"></div>
          <div>
            <h1 className="text-xs uppercase tracking-widest font-extrabold flex items-center gap-2">
              <span>Enterprise Digital Workspace</span> 
              <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-1.5 py-0.2 rounded-sm tracking-wider">SECURE CONTEXT</span>
            </h1>
            <p className="text-[10px] opacity-60 mt-0.5">数字员工协同平台 — 对齐流程与本地专属数据库管控</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowSandbox(!showSandbox)}
            id="toggle-sandbox-visibility"
            className={`flex items-center gap-1.5 px-4 py-1.5 text-[10px] uppercase tracking-wider font-extrabold border cursor-pointer transition-all ${
              showSandbox
                ? "bg-black text-white border-black hover:bg-[#2A2A2A]"
                : "bg-white text-[#1A1A1A] border-black hover:bg-neutral-100"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{showSandbox ? "收起沙箱" : "展开沙箱"}</span>
          </button>
          
          <div className="h-6 w-px bg-black opacity-25"></div>

          <button
            onClick={() => setShowLoginPortal(true)}
            id="btn-trigger-login-portal"
            className="flex items-center gap-1.5 border border-black p-1 bg-[#F5F5F0] hover:bg-neutral-100 transition-all cursor-pointer font-sans"
          >
            <span className="text-[9px] font-extrabold text-zinc-550 uppercase tracking-wider pl-1.5 shrink-0">🔑 身份切换 & 注册:</span>
            <div className="bg-white text-[11px] font-extrabold border border-black py-0.5 px-2 flex items-center gap-1.5 shadow-sm text-black">
              <span>{currentEmployee?.avatar}</span>
              <span>{currentEmployee?.name}</span>
              <span className="text-[8px] bg-black text-white px-1 ml-1 rounded-sm tracking-wide font-normal">{currentEmployee?.role}</span>
            </div>
          </button>
        </div>
      </header>

      {/* CORE SPLIT WORKSPACE INTERFACE */}
      <div className="flex-1 flex overflow-hidden w-full relative gap-3">
        
        {/* Pane 1: Employee Directory Hub (Left sidebar) */}
        <div className="w-[320px] lg:w-[380px] shrink-0 h-full overflow-hidden border border-black bg-white">
          <EmployeeHub
            employees={employees}
            selectedEmployee={selectedEmployee}
            onSelectEmployee={setSelectedEmployee}
            onAddEmployee={handleAddEmployee}
            isAdding={isSending}
            currentEmployeeId={currentEmployeeId}
            onUpdateEmployee={handleUpdateEmployee}
          />
        </div>

        {/* Pane 2: Group Chat Channel Workspace (Center hub) */}
        <div className="flex-1 h-full overflow-hidden border border-black bg-white">
          <ChatChannel
            messages={messages}
            employees={employees}
            onSendMessage={handleSendMessage}
            isSending={isSending}
          />
        </div>

        {/* Pane 3: Enterprise Database Sandbox Panel (Right admin bar) */}
        {showSandbox && (
          <div className="w-[340px] xl:w-[420px] shrink-0 h-full overflow-hidden animate-slide-in border border-black bg-white">
            <SandboxPanel
              data={sandboxData}
              onReset={handleResetSandbox}
              isResetting={isResetting}
            />
          </div>
        )}

      </div>

      {/* SECURE USER LOGIN & ASSISTANCE ENTRY HUB */}
      <LoginPortal
        isOpen={showLoginPortal}
        onClose={() => setShowLoginPortal(false)}
        employees={employees}
        currentEmployeeId={currentEmployeeId}
        onSelectEmployeeId={(empId) => {
          setCurrentEmployeeId(empId);
          const empObj = employees.find(e => e.id === empId);
          if (empObj) {
            setSelectedEmployee(empObj);
          }
        }}
        onAddEmployee={handleAddEmployee}
        isAdding={isSending}
      />
    </div>
  );
}
