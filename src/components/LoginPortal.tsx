import React, { useState } from "react";
import { Employee, Skill } from "../types";
import { 
  X, 
  Users, 
  UserPlus, 
  UserCheck, 
  ShieldCheck, 
  PlusCircle, 
  HelpCircle,
  Sparkles
} from "lucide-react";

interface LoginPortalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  currentEmployeeId: string;
  onSelectEmployeeId: (empId: string) => void;
  onAddEmployee: (empData: Partial<Employee>) => Promise<boolean>;
  isAdding: boolean;
}

const AVAILABLE_SKILLS: Skill[] = [
  { id: "query_leave_balance", name: "考勤 - 查询休假余额", description: "核算员工可支配的假期额度以及历史使用记录", category: "人事" },
  { id: "apply_leave", name: "考勤 - 申请请假条", description: "在请假台账上生成审批通过的文件假单", category: "人事" },
  { id: "query_reimbursement_limits", name: "财务 - 报销核算上限", description: "查询餐饮、交通、住宿各项明细的标准限额", category: "财务" },
  { id: "submit_reimbursement", name: "财务 - 提交发报销流程", description: "财务凭证报账结算流水新建入库", category: "财务" },
  { id: "create_it_ticket", name: "技术 - 提技术保障工单", description: "对各种技术软件/硬件异常创建排障维修请求", category: "IT" },
  { id: "get_ticket_status", name: "技术 - 排查IT故障进度", description: "获取并列出当前名下所有申告单的处理流程", category: "IT" },
  { id: "query_client_info", name: "销售 - CRM核心客户定位", description: "模糊检索CRM大盘合同，并得到核心商机金额", category: "通用" },
  { id: "search_knowledge_base", name: "语义 - 对齐专属知识库", description: "加载检索该数字员工的专属内部条款或条例说明", category: "通用" }
];

const EMOJI_AVATARS = ["👩‍💼", "👨‍💻", "🕵️", "🤖", "👨‍🎨", "👩‍⚕️", "👨‍🎓", "👩‍⚖️", "🚀", "💼", "⚖️", "🧑‍💻"];

export default function LoginPortal({
  isOpen,
  onClose,
  employees,
  currentEmployeeId,
  onSelectEmployeeId,
  onAddEmployee,
  isAdding
}: LoginPortalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [regName, setRegName] = useState("");
  const [regRole, setRegRole] = useState("");
  const [regDepartment, setRegDepartment] = useState("技术部");
  const [regAvatar, setRegAvatar] = useState("🤖");
  const [regBio, setRegBio] = useState("");
  const [regSkills, setRegSkills] = useState<string[]>(["search_knowledge_base"]);
  const [regKnowledge, setRegKnowledge] = useState("");
  const [regError, setRegError] = useState("");

  if (!isOpen) return null;

  const handleToggleSkill = (skillId: string) => {
    if (regSkills.includes(skillId)) {
      setRegSkills(regSkills.filter(id => id !== skillId));
    } else {
      setRegSkills([...regSkills, skillId]);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (!regName.trim()) {
      setRegError("注册人姓名不能为空！");
      return;
    }
    if (!regRole.trim()) {
      setRegError("入职工作岗位角色不能为空！");
      return;
    }

    const draftEmployeeData: Partial<Employee> = {
      name: regName.trim(),
      role: regRole.trim(),
      department: regDepartment,
      avatar: regAvatar,
      bio: regBio.trim() || `我是入职于${regDepartment}的 ${regName}，随时为您提供专业支撑协作！`,
      skills: regSkills,
      knowledge: regKnowledge.trim()
    };

    const success = await onAddEmployee(draftEmployeeData);

    if (success) {
      // Find the ID of the newly added employee (or select by name matching since they are added recently)
      // Since handleAddEmployee updates employees list asynchronously via refetch, we can fetch all again 
      // or we can wait a bit. In our handler, it calls setEmployees on App level.
      // Let's rely on selecting the newly registered user in App.tsx side.
      // To ensure we switch Login immediately to them, we pass a callback or let App handle it. 
      // In App.tsx handleAddEmployee, we will make sure to set the newly added worker's ID as the current logged-in user!
      
      // Reset form fields
      setRegName("");
      setRegRole("");
      setRegDepartment("技术部");
      setRegAvatar("🤖");
      setRegBio("");
      setRegSkills(["search_knowledge_base"]);
      setRegKnowledge("");
      onClose();
    } else {
      setRegError("自主注册账号失败，由于大模型连接延迟或数据库占用，请稍后刷新重试！");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="login-portal-backdrop">
      <div className="bg-white border-2 border-black max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh] rounded-none shadow-2xl">
        
        {/* Portal Header */}
        <div className="flex items-center justify-between p-4 border-b border-black bg-black text-white shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F5F5F0]" />
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-serif italic text-[#F5F5F0]">CoWork.01 用户主登录与自助入职中心</h3>
              <p className="text-[10px] text-[#F5F5F0]/80 tracking-widest font-mono font-medium">SECURE LOGIN & SELF-SERVICE ENTRY HARDWARE</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            id="btn-close-login-portal"
            className="text-white hover:bg-white/15 border border-transparent hover:border-white/20 rounded-none p-1.5 cursor-pointer transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-black bg-[#F5F5F0] text-sm font-semibold shrink-0">
          <button
            type="button"
            onClick={() => { setActiveTab("login"); setRegError(""); }}
            className={`flex-1 py-3 text-center border-r border-[#666666] uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "login" 
                ? "bg-white text-black font-black" 
                : "text-zinc-550 text-slate-500 hover:text-black hover:bg-zinc-100"
            }`}
          >
            <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
            <span>1. 切换登录已有员工/科员</span>
          </button>
          
          <button
            type="button"
            onClick={() => { setActiveTab("register"); setRegError(""); }}
            className={`flex-1 py-3 text-center uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "register" 
                ? "bg-white text-black font-black" 
                : "text-zinc-550 text-slate-500 hover:text-black hover:bg-zinc-100"
            }`}
          >
            <UserPlus className="w-4.5 h-4.5 text-emerald-600" />
            <span className="text-[#15803d]">2. 新人自助注册账号入职</span>
          </button>
        </div>

        {/* Modal Form/Directory Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white" style={{ scrollbarWidth: "thin" }}>
          
          {/* TAB 1: EXISTING EMPLOYEES GRID FOR LOGIN */}
          {activeTab === "login" && (
            <div className="space-y-4">
              <div className="p-3.5 bg-[#F5F5F0] border border-black/40 text-xs leading-relaxed text-zinc-700 font-serif italic">
                🔑 在此切换您模拟操作、发言的员工账号。登录对应的账户后，您可以在左侧资产面板维护修改“我自己的”系统链接技能、专家画像说明以及对齐脑库。在主群聊里发表的消息，也将代表所登录的角色身份。
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {employees.map((emp) => {
                  const isCurrent = emp.id === currentEmployeeId;
                  const isChosen = activeTab === "login" && isCurrent;
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        onSelectEmployeeId(emp.id);
                        onClose();
                      }}
                      className={`text-left p-4 border transition-all flex items-start gap-3.5 cursor-pointer hover:border-black hover:shadow-xs rounded-none ${
                        isCurrent 
                          ? "bg-[#F5F5F0] border-2 border-black ring-1 ring-black/5 font-bold" 
                          : "bg-white border-black/35"
                      }`}
                    >
                      <div className="w-11 h-11 shrink-0 border border-black bg-white flex items-center justify-center text-2xl select-none">
                        {emp.avatar}
                      </div>

                      <div className="flex-1 min-w-0 font-sans text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-extrabold text-[#1a1a1a] text-sm truncate uppercase flex items-center gap-1">
                            <span>{emp.name}</span>
                            {isCurrent && <span className="text-[9px] bg-emerald-800 text-white rounded-xs px-1.5 font-mono">ME</span>}
                          </span>
                          <span className="text-[10px] bg-black text-[#F5F5F0] px-1.5 py-0.5 font-bold truncate uppercase tracking-wider">
                            {emp.department}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 font-serif italic mb-1.5 truncate">{emp.role}</p>
                        <p className="text-xs text-zinc-500 line-clamp-1">{emp.bio}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: SELF-SERVICE REGISTRATION FORM */}
          {activeTab === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="p-3 bg-[#F5F5F0] border border-black/40 text-[11px] leading-relaxed text-zinc-700 font-serif italic">
                ✍️ 自助账号注册：输入您的姓名与工种角色。完成后，系统将自动分配您专属的数字底座。您可以自行连接相关的企业数据技能、写入业务对齐制度，并在入职后即时自动登录！
              </div>

              {regError && (
                <div className="p-3 bg-red-50 border border-red-700 text-red-700 text-xs font-semibold">
                  ⚠️ {regError}
                </div>
              )}

              {/* Grid 1: Name and Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">员工姓名 / Your Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：王伟, 严合规..."
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    id="input-register-emp-name"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                  />
                  <p className="text-[9px] text-zinc-400 mt-1">此名用于群聊中进行 @ 名字 呼唤您对应的数字专员</p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1 font-sans">我的入职岗位 / Job Role <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：高级财务出纳员, 销售顾问..."
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    id="input-register-emp-role"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                  />
                </div>
              </div>

              {/* Grid 1b: Department and Avatar selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">拟定所属分部部门 / Dept</label>
                  <select
                    value={regDepartment}
                    onChange={(e) => setRegDepartment(e.target.value)}
                    id="select-register-emp-dept"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-sans cursor-pointer"
                  >
                    <option value="总经办">总经办部</option>
                    <option value="技术部">技术支持部</option>
                    <option value="财务部">财务预算部</option>
                    <option value="人事部">人事考勤部</option>
                    <option value="销售部">销售及CRM部</option>
                    <option value="法务部">法务合规部</option>
                    <option value="运营部">社群总运部</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">形象头像 (Emoji Avatar)</label>
                  <div className="flex gap-1 overflow-x-auto py-1">
                    {EMOJI_AVATARS.map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => setRegAvatar(emo)}
                        className={`text-lg p-1.5 hover:bg-zinc-100 border border-transparent transition-all select-none cursor-pointer ${
                          regAvatar === emo ? "bg-[#F5F5F0] border-black scale-110" : ""
                        }`}
                      >
                        {emo}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Textarea: Bio */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">自画像格言 (Bio Profile)</label>
                <textarea
                  rows={2}
                  placeholder="说一些您的岗位特长，以便其他用户呼唤您的数字员工助理时更加智能..."
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  id="textarea-register-emp-bio"
                  className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                />
              </div>

              {/* Checkboxes: Skills connector */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-505 mb-1.5 flex items-center justify-between">
                  <span>🔌 自主勾接拥有的底层企业数据接口 [可选]</span>
                  <span className="text-[10px] text-zinc-400 font-normal">多选（后续系统会为您打通API）</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 border border-black p-2.5 max-h-[140px] overflow-y-auto bg-[#F5F5F0]/40">
                  {AVAILABLE_SKILLS.map((sk) => {
                    const checked = regSkills.includes(sk.id);
                    return (
                      <button
                        type="button"
                        key={sk.id}
                        onClick={() => handleToggleSkill(sk.id)}
                        className={`p-2 border text-left transition-all cursor-pointer ${
                          checked
                            ? "bg-white border-2 border-black"
                            : "bg-white border-black/30 hover:border-black"
                        }`}
                      >
                        <div className="flex items-start gap-1.5 text-xs">
                          <input
                            type="checkbox"
                            checked={checked}
                            readOnly
                            className="mt-0.5 pointer-events-none accent-black"
                          />
                          <div>
                            <p className="font-extrabold text-[#1A1A1A] text-[11px]">{sk.name}</p>
                            <p className="text-[9px] text-zinc-500 line-clamp-1">{sk.description}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Textarea: Raw Knowledge Base */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-505 mb-1 flex items-center justify-between">
                  <span>📖 注入您本岗的专属企业制度指南 [可选]</span>
                  <span className="text-[10px] text-zinc-400 font-normal">用于大模型语义检索深度配合</span>
                </label>
                <textarea
                  rows={3}
                  placeholder={`在此处预存您的业务指南或知识，大模型底盘会自动对齐这些规范开展协作推理。`}
                  value={regKnowledge}
                  onChange={(e) => setRegKnowledge(e.target.value)}
                  id="textarea-register-emp-knowledge"
                  className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 font-mono text-black"
                />
              </div>

              {/* Footer actions for TAB 2 */}
              <div className="pt-2 border-t border-black bg-white flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-black bg-white border border-black hover:bg-neutral-100 transition-all cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  id="btn-submit-self-register"
                  className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-[#1a1a1a] bg-yellow-400 hover:bg-yellow-500 border border-black transition-all cursor-pointer disabled:opacity-40"
                >
                  {isAdding ? "正在注册入司..." : "保存我的属性资产，立即自助入职并发言 🚀"}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
}
