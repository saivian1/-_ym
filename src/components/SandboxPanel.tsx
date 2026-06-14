import React, { useState } from "react";
import { SandboxData } from "../types";
import { 
  Calendar, 
  DollarSign, 
  Wrench, 
  Users, 
  Database, 
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertOctagon,
  TrendingUp,
  Server
} from "lucide-react";

interface SandboxPanelProps {
  data: SandboxData;
  onReset: () => void;
  isResetting: boolean;
}

export default function SandboxPanel({ data, onReset, isResetting }: SandboxPanelProps) {
  const [activeTab, setActiveTab] = useState<"leaves" | "reimburse" | "it" | "crm">("leaves");

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 select-none font-sans" id="sandbox-panel-root">
      
      {/* Header section */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 font-sans">
              企业业务数据沙箱 (Postgres Console)
            </h2>
            <p className="text-[9px] text-slate-400 font-mono mt-0.5">LOCAL_DB_INSTANCE: ACTIVE</p>
          </div>
        </div>
        <button
          onClick={onReset}
          disabled={isResetting}
          id="btn-reset-sandbox"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all active:scale-95 cursor-pointer disabled:opacity-40"
          title="重置模拟数据库"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? "animate-spin" : ""}`} />
          <span>重编重置</span>
        </button>
      </div>

      {/* Tabs list - modern pill row */}
      <div className="flex border-b border-slate-100 bg-slate-50/50 p-1.5 gap-1">
        <button
          onClick={() => setActiveTab("leaves")}
          id="tab-leaves"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all rounded-lg cursor-pointer ${
            activeTab === "leaves"
              ? "bg-white border border-slate-200/80 text-indigo-600 shadow-sm"
              : "text-slate-500 opacity-80 hover:opacity-100 hover:bg-slate-100/50"
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>考勤底盘</span>
        </button>
        <button
          onClick={() => setActiveTab("reimburse")}
          id="tab-reimburse"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all rounded-lg cursor-pointer ${
            activeTab === "reimburse"
              ? "bg-white border border-slate-200/80 text-indigo-600 shadow-sm"
              : "text-slate-500 opacity-80 hover:opacity-100 hover:bg-slate-100/50"
          }`}
        >
          <DollarSign className="w-3.5 h-3.5 shrink-0" />
          <span>财务账册</span>
        </button>
        <button
          onClick={() => setActiveTab("it")}
          id="tab-it"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all rounded-lg cursor-pointer ${
            activeTab === "it"
              ? "bg-white border border-slate-200/80 text-indigo-600 shadow-sm"
              : "text-slate-500 opacity-80 hover:opacity-100 hover:bg-slate-100/50"
          }`}
        >
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          <span>IT 派单</span>
        </button>
        <button
          onClick={() => setActiveTab("crm")}
          id="tab-crm"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all rounded-lg cursor-pointer ${
            activeTab === "crm"
              ? "bg-white border border-slate-200/80 text-indigo-600 shadow-sm"
              : "text-slate-500 opacity-80 hover:opacity-100 hover:bg-slate-100/50"
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span>CRM客源</span>
        </button>
      </div>

      {/* Main Database Table Content Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-white" style={{ scrollbarWidth: "thin" }}>
        
        {/* LEAVES TAB */}
        {activeTab === "leaves" && (
          <div className="space-y-4 animate-fade-in" id="leaves-sandbox-content">
            {/* Table 1: Leave balance */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase font-mono">📊 active_leave_balances (员工假余表)</span>
                <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-500 font-mono px-2 py-0.5 rounded-md font-semibold">READ_ONLY</span>
              </div>
              <div className="overflow-hidden border border-slate-100 rounded-xl shadow-2xs">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/60 text-slate-650 border-b border-slate-100 font-black select-none uppercase tracking-wider text-[10px]">
                      <th className="p-2.5 pl-3 border-r border-slate-100/50">员工姓名</th>
                      <th className="p-2.5 text-center border-r border-slate-100/50">核定假总额</th>
                      <th className="p-2.5 text-center border-r border-slate-100/50 text-rose-600">已休额</th>
                      <th className="p-2.5 text-right pr-3 text-indigo-600">剩余假期</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.leaves.map((lv) => (
                      <tr key={lv.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 font-mono text-slate-700">
                        <td className="p-2.5 pl-3 font-sans font-extrabold text-slate-800 flex items-center gap-1.5">
                          <span className={lv.employeeName === "张强" ? "w-1.5 h-1.5 bg-indigo-500 rounded-full inline-block animate-pulse" : "w-1.5 h-1.5 bg-slate-305 rounded-full inline-block"}></span>
                          {lv.employeeName}
                        </td>
                        <td className="p-2.5 text-center text-slate-500">{lv.totalDays} 天</td>
                        <td className="p-2.5 text-center text-rose-500 font-semibold">{lv.usedDays} 天</td>
                        <td className="p-2.5 text-right pr-3 text-slate-900 font-black">{lv.availableDays} 天</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Leave logs */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase font-mono">📝 hr_leave_registry_log (休假流转凭证)</span>
                <span className="text-[9px] bg-slate-900 text-slate-100 font-mono px-2 py-0.5 rounded-md font-semibold">DATABASE_TRIGGER</span>
              </div>
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
                {data.leaveRequests.length === 0 ? (
                  <div className="text-center py-7 text-slate-400 font-medium text-xs border border-dashed border-slate-205 rounded-xl bg-slate-50/30">
                    暂无休假记录单据。请 @小晴 帮您请假核准！
                  </div>
                ) : (
                  data.leaveRequests.map((req) => (
                    <div key={req.id} className="p-3 bg-white border border-slate-150 rounded-xl hover:bg-slate-50/20 transition-all shadow-3xs">
                      <div className="flex justify-between items-center mb-1.5 pb-1 border-b border-slate-50">
                        <span className="font-extrabold text-slate-800 text-xs">{req.employeeName} 的请假审批单</span>
                        <span className="flex items-center gap-1 text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-semibold tracking-wider">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {req.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-slate-600 text-xs">
                        <p><span className="opacity-60 text-[11px]">请假天数:</span> <strong className="text-slate-850 font-black">{req.days} 天</strong> (自 {req.startDate} 起)</p>
                        <p><span className="opacity-60 text-[11px]">申报理由:</span> <span className="text-slate-800 font-medium">{req.reason}</span></p>
                        <p className="text-[9px] text-slate-400 text-right font-mono mt-1 pt-1 italic">{req.submittedAt} · 数据自动写入</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* REIMBURSEMENTS TAB */}
        {activeTab === "reimburse" && (
          <div className="space-y-4 animate-fade-in" id="reimburse-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase font-mono">💵 financial_expense_ledger (财务核准账目)</span>
              <span className="text-[9px] bg-slate-905 bg-slate-900 border border-slate-800 text-slate-100 font-mono px-2 py-0.5 rounded-md font-semibold">TRIGGER_HOOK</span>
            </div>
            
            <div className="space-y-2.5">
              {data.reimbursements.length === 0 ? (
                <div className="text-center py-7 text-slate-400 font-medium text-xs border border-dashed border-slate-205 rounded-xl bg-slate-50/30">
                  暂无财务报销账目流水。请呼唤财务专员 @阿账 予以提交。
                </div>
              ) : (
                data.reimbursements.map((rem) => (
                  <div key={rem.id} className="p-3 bg-white border border-slate-150 rounded-xl hover:bg-slate-50/20 transition-all shadow-3xs">
                    <div className="flex justify-between items-center mb-1.5 border-b border-slate-50 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-slate-800">{rem.employeeName}</span>
                        <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded-md font-extrabold tracking-wide">{rem.category}</span>
                      </div>
                      <span className="text-xs font-black text-slate-900 bg-emerald-50 px-2 py-0.5 rounded text-emerald-700">￥{rem.amount}</span>
                    </div>
                    
                    <div className="space-y-1 text-slate-600 text-xs">
                      <p><span className="opacity-60 text-[11px]">报销事由:</span> <span className="text-slate-805 text-slate-800 font-medium">{rem.reason}</span></p>
                      <div className="flex justify-between items-end mt-2 pt-1 border-t border-slate-50">
                        <span className="text-[9px] text-slate-400 font-mono italic">{rem.submittedAt}</span>
                        <span className="flex items-center gap-1 text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-extrabold tracking-wider">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          自动核准入账
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* IT SUPPORT TAB */}
        {activeTab === "it" && (
          <div className="space-y-4 animate-fade-in" id="it-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase font-mono">🔧 tech_ticketing_db (技术排障保障账册)</span>
              <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-100 font-mono px-2 py-0.5 rounded-md font-semibold">WRITE_HOOK</span>
            </div>

            <div className="space-y-2.5">
              {data.tickets.length === 0 ? (
                <div className="text-center py-7 text-slate-400 font-medium text-xs border border-dashed border-slate-205 rounded-xl bg-slate-50/30">
                  当前尚无技术排障单需求。设备网络故障可 @小极 处理！
                </div>
              ) : (
                data.tickets.map((t) => (
                  <div key={t.id} className="p-3 bg-white border border-slate-150 rounded-xl hover:bg-slate-50/20 transition-all shadow-3xs">
                    <div className="flex justify-between items-center mb-1.5 pb-1 border-b border-slate-50">
                      <span className="font-bold text-[10px] text-slate-405 font-mono text-slate-400"># IT_TICKET_{t.id}</span>
                      <span className={`text-[9px] px-2 py-0.5 font-bold rounded-md tracking-wider text-white ${
                        t.priority === "紧急" || t.priority === "高"
                          ? "bg-rose-500"
                          : "bg-slate-600"
                      }`}>
                        {t.priority}
                      </span>
                    </div>

                    <div className="space-y-2 text-slate-600 text-xs">
                      <p className="font-bold text-slate-800 text-xs">{t.title}</p>
                      <div className="flex justify-between items-center mt-2.5 pt-1 border-t border-slate-100">
                        <span className="text-slate-400 font-mono text-[9px]">{t.employeeName} · {t.submittedAt}</span>
                        <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-700 px-2 py-0.5 font-extrabold rounded-md flex items-center gap-1.5 shadow-3xs">
                          <Clock className="w-2.5 h-2.5 text-slate-400" />
                          {t.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* CRM TAB */}
        {activeTab === "crm" && (
          <div className="space-y-4 animate-fade-in" id="crm-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase font-mono">👥 sales_crm_clients (客资核心档案表)</span>
              <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-500 font-mono px-2 py-0.5 rounded-md font-semibold">READ_ONLY</span>
            </div>

            <div className="space-y-2.5">
              {data.clients.map((cli) => (
                <div key={cli.id} className="p-3 bg-white border border-slate-150 rounded-xl hover:bg-slate-50/20 transition-all shadow-3xs font-mono">
                  <div className="flex justify-between items-center mb-1.5 border-b border-slate-50 pb-1.5">
                    <span className="font-sans font-extrabold text-slate-800 text-xs">{cli.companyName}</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs font-black">
                      ￥{cli.dealAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="text-slate-600 text-xs font-sans space-y-1">
                    <p><span className="opacity-60 text-[11px]">客方采购代表:</span> <span className="font-semibold text-slate-850">{cli.contactPerson}</span> (<span className="font-mono text-slate-600 text-[11px]">{cli.phone}</span>)</p>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-[9px] text-slate-400 font-mono">SYS_CRM: #{cli.id}</span>
                      <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 font-extrabold rounded-md shadow-3xs font-sans">
                        {cli.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
      
      {/* Sandbox Stats Bar */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between font-mono text-[9px] text-slate-500 uppercase tracking-wider shrink-0">
        <span className="flex items-center gap-1.5 font-bold">
          <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse"></span>
          <span>SYSTEM_DB_CONNECT: INSTANT_TRIGGER_OK</span>
        </span>
        <span className="font-extrabold text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded-sm">STATUS: STABLE</span>
      </div>
    </div>
  );
}
