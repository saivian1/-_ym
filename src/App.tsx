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
  const [skillsList, setSkillsList] = useState<any[]>([]);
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

      const skillsRes = await fetch("/api/skills");
      const skillsData = await skillsRes.json();
      setSkillsList(skillsData.all || []);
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
    <div className="flex flex-col h-screen w-screen bg-slate-50/50 font-sans text-slate-800 overflow-hidden p-3.5" id="applet-viewport-frame">
      
      {/* GLOBAL BRAND TOP NAVIGATION BAR / EDITORIAL HEAD */}
      <header className="h-16 bg-white text-slate-800 flex items-center justify-between px-6 shrink-0 border border-slate-200/80 rounded-xl shadow-xs mb-3">
        <div className="flex items-center gap-4">
          <div className="text-2xl font-sans font-black tracking-tight text-indigo-600 bg-indigo-50/70 px-3 py-1 rounded-lg">CoWork<span className="text-slate-800 font-medium">.01</span></div>
          <div className="h-6 w-[1px] bg-slate-200"></div>
          <div>
            <h1 className="text-xs uppercase tracking-wider font-black flex items-center gap-2 text-slate-700">
              <span>Enterprise Digital Workspace</span> 
              <span className="text-[10px] bg-indigo-600 text-white font-mono px-2 py-0.5 rounded-sm tracking-wider font-medium">ACTIVE SHELL</span>
            </h1>
            <p className="text-[10px] text-slate-500 mt-0.5">数字员工协同平台 — 专属知识脑库对齐与全自动化后台接口调用</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowSandbox(!showSandbox)}
            id="toggle-sandbox-visibility"
            className={`flex items-center gap-1.5 px-4 py-1.5 text-[10px] uppercase tracking-wider font-extrabold border rounded-lg cursor-pointer transition-all ${
              showSandbox
                ? "bg-slate-900 text-white border-slate-900 hover:bg-slate-800 shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{showSandbox ? "收起沙箱" : "展开沙箱"}</span>
          </button>
          
          <div className="h-6 w-px bg-slate-200 opacity-80"></div>

          <button
            onClick={() => setShowLoginPortal(true)}
            id="btn-trigger-login-portal"
            className="flex items-center gap-1.5 border border-slate-200 rounded-lg p-1.5 bg-slate-50/50 hover:bg-slate-100/80 transition-all cursor-pointer font-sans"
          >
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest pl-1.5 shrink-0">🔑 当前登录:</span>
            <div className="bg-white text-xs font-black border border-slate-200 rounded-md py-1 px-3.5 flex items-center gap-1.5 shadow-xs text-slate-800 hover:text-indigo-600 transition-colors">
              <span>{currentEmployee?.avatar}</span>
              <span>{currentEmployee?.name}</span>
              <span className="text-[9px] bg-indigo-50 border border-indigo-100/50 text-indigo-600 px-1.5 py-0.5 rounded-sm tracking-wide font-semibold">{currentEmployee?.role}</span>
            </div>
          </button>
        </div>
      </header>

      {/* CORE SPLIT WORKSPACE INTERFACE */}
      <div className="flex-1 flex overflow-hidden w-full relative gap-3.5">
        
        {/* Pane 1: Employee Directory Hub (Left sidebar) */}
        <div className="w-[320px] lg:w-[380px] shrink-0 h-full overflow-hidden border border-slate-200 bg-white rounded-xl shadow-xs">
          <EmployeeHub
            employees={employees}
            selectedEmployee={selectedEmployee}
            onSelectEmployee={setSelectedEmployee}
            onAddEmployee={handleAddEmployee}
            isAdding={isSending}
            currentEmployeeId={currentEmployeeId}
            onUpdateEmployee={handleUpdateEmployee}
            skillsList={skillsList}
            onSkillsUpdated={fetchData}
          />
        </div>

        {/* Pane 2: Group Chat Channel Workspace (Center hub) */}
        <div className="flex-1 h-full overflow-hidden border border-slate-200 bg-white rounded-xl shadow-xs">
          <ChatChannel
            messages={messages}
            employees={employees}
            skillsList={skillsList}
            onSendMessage={handleSendMessage}
            isSending={isSending}
          />
        </div>

        {/* Pane 3: Enterprise Database Sandbox Panel (Right admin bar) */}
        {showSandbox && (
          <div className="w-[340px] xl:w-[420px] shrink-0 h-full overflow-hidden animate-slide-in border border-slate-200 bg-white rounded-xl shadow-xs">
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
