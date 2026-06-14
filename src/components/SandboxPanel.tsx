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
  TrendingUp
} from "lucide-react";

interface SandboxPanelProps {
  data: SandboxData;
  onReset: () => void;
  isResetting: boolean;
}

export default function SandboxPanel({ data, onReset, isResetting }: SandboxPanelProps) {
  const [activeTab, setActiveTab] = useState<"leaves" | "reimburse" | "it" | "crm">("leaves");

  return (
    <div className="flex flex-col h-full bg-white text-[#1A1A1A] select-none" id="sandbox-panel-root">
      
      {/* Header section */}
      <div className="flex items-center justify-between p-4 border-b border-black bg-white">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-black" />
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#1A1A1A] font-sans">
            企业数字化管理沙箱 (Sandbox)
          </h2>
        </div>
        <button
          onClick={onReset}
          disabled={isResetting}
          id="btn-reset-sandbox"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-black bg-[#F5F5F0] border border-black hover:bg-black hover:text-white transition-all active:scale-95 cursor-pointer disabled:opacity-40"
          title="还原默认假数据"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? "animate-spin" : ""}`} />
          <span>重置系统</span>
        </button>
      </div>

      {/* Tabs list - minimalist row */}
      <div className="flex border-b border-black bg-[#F5F5F0] p-1 gap-1">
        <button
          onClick={() => setActiveTab("leaves")}
          id="tab-leaves"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "leaves"
              ? "bg-white border border-black text-black font-semibold"
              : "text-zinc-650 opacity-60 hover:opacity-100"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>考勤</span>
        </button>
        <button
          onClick={() => setActiveTab("reimburse")}
          id="tab-reimburse"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "reimburse"
              ? "bg-white border border-black text-black font-semibold"
              : "text-zinc-650 opacity-60 hover:opacity-100"
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>财务</span>
        </button>
        <button
          onClick={() => setActiveTab("it")}
          id="tab-it"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "it"
              ? "bg-white border border-black text-black font-semibold"
              : "text-zinc-650 opacity-60 hover:opacity-100"
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>IT工单</span>
        </button>
        <button
          onClick={() => setActiveTab("crm")}
          id="tab-crm"
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "crm"
              ? "bg-white border border-black text-black font-semibold"
              : "text-zinc-650 opacity-60 hover:opacity-100"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>CRM</span>
        </button>
      </div>

      {/* Main Database Table Content Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-white" style={{ scrollbarWidth: "thin" }}>
        
        {/* LEAVES TAB */}
        {activeTab === "leaves" && (
          <div className="space-y-5 animate-fade-in" id="leaves-sandbox-content">
            {/* Table 1: Leave balance */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-black tracking-widest uppercase font-mono">👥 annual_leaves (员工假期余量表)</span>
                <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-2 py-0.5 font-semibold">READ_ONLY</span>
              </div>
              <div className="overflow-hidden border border-black">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F0] text-black border-b border-black font-extrabold select-none uppercase tracking-wide">
                      <th className="p-2 border-r border-black/10">姓名</th>
                      <th className="p-2 text-center border-r border-black/10">全部</th>
                      <th className="p-2 text-center border-r border-black/10 text-red-700">已休</th>
                      <th className="p-2 text-right">剩余可用</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.leaves.map((lv) => (
                      <tr key={lv.id} className="border-b border-black/10 last:border-0 hover:bg-[#F5F5F0]/30 font-mono text-zinc-900">
                        <td className="p-2 font-sans font-extrabold text-zinc-800 flex items-center gap-1">
                          <span className={lv.employeeName === "张强" ? "w-1.5 h-1.5 bg-black rounded-full inline-block animate-pulse" : ""}></span>
                          {lv.employeeName}
                        </td>
                        <td className="p-2 text-center text-zinc-500">{lv.totalDays}天</td>
                        <td className="p-2 text-center text-red-600 font-bold">{lv.usedDays}天</td>
                        <td className="p-2 text-right text-black font-extrabold">{lv.availableDays}天</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Leave logs */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold text-black tracking-widest uppercase font-mono">📝 leave_registry (休假流转凭证)</span>
                <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-2 py-0.5 font-semibold">WRITE_HOOK</span>
              </div>
              <div className="space-y-3 max-h-[220px] overflow-y-auto">
                {data.leaveRequests.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 font-serif italic text-xs border border-dashed border-black/40 bg-[#F5F5F0]/20">
                    暂无请假报备单据。让HR小晴帮您请个年假试试！
                  </div>
                ) : (
                  data.leaveRequests.map((req) => (
                    <div key={req.id} className="p-3.5 bg-white border border-black hover:bg-[#F5F5F0]/20 transition-all font-mono">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-sans font-extrabold text-black text-xs">{req.employeeName} 的请假审批条</span>
                        <span className="flex items-center gap-1 text-[9px] bg-black text-white px-2 py-0.5 font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {req.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-zinc-700 text-xs font-sans">
                        <p><span className="opacity-60">请假跨度:</span> <strong className="text-black">{req.days} 天</strong> (自 {req.startDate} 起)</p>
                        <p><span className="opacity-60">请假事由:</span> <span className="font-serif italic text-black font-semibold">{req.reason}</span></p>
                        <p className="text-[9px] text-zinc-400 text-right font-mono mt-1 pt-1 border-t border-black/5 italic">{req.submittedAt} 自动入账</p>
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
          <div className="space-y-5 animate-fade-in" id="reimburse-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-black tracking-widest uppercase font-mono">💵 expense_ledger (财务发票核发账簿)</span>
              <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-2 py-0.5 font-semibold">WRITE_HOOK</span>
            </div>
            
            <div className="space-y-3">
              {data.reimbursements.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 font-serif italic text-xs border border-dashed border-black/40 bg-[#F5F5F0]/20">
                  暂无财务报销账目流水。请呼唤财务专员 @阿账 予以提交。
                </div>
              ) : (
                data.reimbursements.map((rem) => (
                  <div key={rem.id} className="p-3.5 bg-white border border-black hover:bg-[#F5F5F0]/20 transition-all font-mono">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-sans font-extrabold text-black">{rem.employeeName}</span>
                        <span className="text-[9px] bg-black text-[#F5F5F0] px-1.5 py-0.5 font-bold uppercase tracking-wider">{rem.category}</span>
                      </div>
                      <span className="text-sm font-extrabold text-black">￥{rem.amount}</span>
                    </div>
                    
                    <div className="space-y-1 text-zinc-700 text-xs font-sans">
                      <p><span className="opacity-60">报销事由:</span> <span className="font-serif italic text-black font-semibold">{rem.reason}</span></p>
                      <div className="flex justify-between items-end mt-3 pt-1 border-t border-black/5">
                        <span className="text-[9px] text-zinc-400 font-mono italic">{rem.submittedAt}</span>
                        <span className="flex items-center gap-1 text-[9px] bg-black text-[#F5F5F0] px-1.5 py-0.5 font-semibold uppercase tracking-wider">
                          <Clock className="w-2.5 h-2.5" />
                          已核即批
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
          <div className="space-y-5 animate-fade-in" id="it-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-black tracking-widest uppercase font-mono">🔧 it_ticketing_db (IT保障与故障排查库)</span>
              <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-2 py-0.5 font-semibold">WRITE_HOOK</span>
            </div>

            <div className="space-y-3">
              {data.tickets.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 font-serif italic text-xs border border-dashed border-black/40 bg-[#F5F5F0]/20">
                  当前尚无技术工单需求。电脑故障请呼唤网管 @小极 提单！
                </div>
              ) : (
                data.tickets.map((t) => (
                  <div key={t.id} className="p-3.5 bg-white border border-black hover:bg-[#F5F5F0]/20 transition-all font-mono">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-xs text-zinc-400"># {t.id}</span>
                      <span className={`text-[9px] px-2 py-0.5 font-bold uppercase tracking-wider text-white ${
                        t.priority === "紧急" || t.priority === "高"
                          ? "bg-red-700"
                          : "bg-black"
                      }`}>
                        优先: {t.priority}
                      </span>
                    </div>

                    <div className="space-y-2 text-zinc-700 text-xs font-sans">
                      <p className="font-serif italic text-black font-semibold text-[13px]">{t.title}</p>
                      <div className="flex justify-between items-center mt-3 pt-1 border-t border-black/10">
                        <span className="text-zinc-400 font-mono text-[9px]">{t.employeeName} · {t.submittedAt}</span>
                        <span className="text-[9px] bg-black text-[#F5F5F0] px-2 py-0.5 font-bold uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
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
          <div className="space-y-5 animate-fade-in" id="crm-sandbox-content">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold text-black tracking-widest uppercase font-mono">📊 crm_clients (客资档案与意向登记表)</span>
              <span className="text-[9px] bg-black text-[#F5F5F0] font-mono px-2 py-0.5 font-semibold">READ_ONLY</span>
            </div>

            <div className="space-y-3">
              {data.clients.map((cli) => (
                <div key={cli.id} className="p-3.5 bg-white border border-black hover:bg-[#F5F5F0]/20 transition-all font-mono">
                  <div className="flex justify-between items-center mb-2 border-b border-black/10 pb-1.5">
                    <span className="font-sans font-extrabold text-black text-xs">{cli.companyName}</span>
                    <span className="text-black font-extrabold text-xs">
                      ￥{cli.dealAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="text-zinc-700 text-xs font-sans space-y-1">
                    <p><span className="opacity-60">对接代表:</span> {cli.contactPerson} (<span className="font-mono text-[11px]">{cli.phone}</span>)</p>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-[9px] text-zinc-400 font-mono">SYS_CRM: #{cli.id}</span>
                      <span className="text-[9px] bg-black text-[#F5F5F0] px-2 py-0.5 font-bold uppercase tracking-wider">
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
      <div className="p-3.5 border-t border-black bg-[#F5F5F0] flex items-center justify-between font-mono text-[9px] text-zinc-800 uppercase tracking-wider">
        <span className="flex items-center gap-1.5 font-bold">
          <span className="w-2 h-2 bg-black rounded-full"></span>
          <span>Simulated Hook: active</span>
        </span>
        <span className="font-bold">STATUS: STABLE</span>
      </div>
    </div>
  );
}
