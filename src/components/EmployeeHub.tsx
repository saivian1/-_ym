import React, { useState } from "react";
import { Employee, Skill } from "../types";
import { 
  UserPlus, 
  ChevronRight, 
  Users, 
  BookOpen, 
  CheckCircle2, 
  HelpCircle,
  Hash,
  Activity,
  UserCheck,
  X
} from "lucide-react";

interface EmployeeHubProps {
  employees: Employee[];
  selectedEmployee: Employee | null;
  onSelectEmployee: (emp: Employee) => void;
  onAddEmployee: (empData: Partial<Employee>) => Promise<boolean>;
  isAdding: boolean;
  currentEmployeeId: string;
  onUpdateEmployee: (empId: string, updatedFields: Partial<Employee>) => Promise<boolean>;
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

const EMOJI_AVATARS = ["👩‍💼", "👨‍💻", "💻", "🕵️", "🤖", "👨‍🎨", "👩‍⚕️", "👨‍🎓", "👩‍⚖️", "📈", "⚖️", "🚀"];

export default function EmployeeHub({
  employees,
  selectedEmployee,
  onSelectEmployee,
  onAddEmployee,
  isAdding,
  currentEmployeeId,
  onUpdateEmployee
}: EmployeeHubProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formError, setFormError] = useState("");
  
  // Custom Form states
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("技术部");
  const [avatar, setAvatar] = useState("🤖");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>(["search_knowledge_base"]);
  const [knowledge, setKnowledge] = useState("");

  // Edit My Asset states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editDepartment, setEditDepartment] = useState("技术部");
  const [editAvatar, setEditAvatar] = useState("🤖");
  const [editBio, setEditBio] = useState("");
  const [editSkills, setEditSkills] = useState<string[]>([]);
  const [editKnowledge, setEditKnowledge] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggleEditSkill = (skillId: string) => {
    if (editSkills.includes(skillId)) {
      setEditSkills(editSkills.filter(id => id !== skillId));
    } else {
      setEditSkills([...editSkills, skillId]);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError("");

    if (!editName.trim()) {
      setEditError("数字员工的“姓名”不能为空！");
      return;
    }
    if (!editRole.trim()) {
      setEditError("数字员工的“岗位角色”不能为空！");
      return;
    }

    setIsUpdating(true);
    const success = await onUpdateEmployee(selectedEmployee!.id, {
      name: editName.trim(),
      role: editRole.trim(),
      department: editDepartment,
      avatar: editAvatar,
      bio: editBio.trim(),
      skills: editSkills,
      knowledge: editKnowledge.trim()
    });
    setIsUpdating(false);

    if (success) {
      setShowEditModal(false);
    } else {
      setEditError("添加更新自用资产失败，请确认后重试。");
    }
  };

  const handleToggleSkill = (skillId: string) => {
    if (skills.includes(skillId)) {
      setSkills(skills.filter(id => id !== skillId));
    } else {
      setSkills([...skills, skillId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("数字员工的“姓名”不能为空！");
      return;
    }
    if (!role.trim()) {
      setFormError("数字员工的“工作岗位角色”不能为空！");
      return;
    }

    const success = await onAddEmployee({
      name: name.trim(),
      role: role.trim(),
      department,
      avatar,
      bio: bio.trim(),
      skills,
      knowledge: knowledge.trim()
    });

    if (success) {
      // Clear form & Close
      setName("");
      setRole("");
      setDepartment("技术部");
      setAvatar("🤖");
      setBio("");
      setSkills(["search_knowledge_base"]);
      setKnowledge("");
      setShowAddModal(false);
    } else {
      setFormError("添加数字员工失败，请稍后重试。");
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#1A1A1A] select-none" id="employee-hub-root">
      {/* Title Header */}
      <div className="p-4 border-b border-black bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-black" />
          <h1 className="text-sm font-bold font-serif italic tracking-tight text-black">数字员工中心 (Digital Hub)</h1>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          id="btn-trigger-add-employee"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-widest uppercase font-extrabold text-white bg-black hover:bg-zinc-800 transition-all active:scale-95 border border-black cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>增添员工</span>
        </button>
      </div>

      {/* Directory Content split */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5" style={{ scrollbarWidth: "thin" }}>
        
        {/* Intro */}
        <div className="p-4 bg-[#F5F5F0] border border-black text-[11px] leading-relaxed text-zinc-800 font-serif italic">
          用户可选择对应账号 **“登录”(右上角切换)**，从而拥有编辑自己资产的专属权限 🔒。在此中心更新本人的对接技能及对齐知识库。群成员之间均可以 **@提醒** 相互数字专员。
        </div>

        {/* Directory List */}
        <div>
          <h3 className="text-[10px] font-extrabold text-black tracking-widest uppercase mb-3 px-1">👥 现有全体员工/用户 ({employees.length}位)</h3>
          <div className="space-y-2">
            {employees.map((emp) => {
              const isActive = selectedEmployee?.id === emp.id;
              const isCurrentUser = emp.id === currentEmployeeId;
              return (
                <button
                  key={emp.id}
                  onClick={() => onSelectEmployee(emp)}
                  id={`btn-select-emp-${emp.id}`}
                  className={`w-full text-left p-3.5 border transition-all flex items-start gap-4 cursor-pointer relative ${
                    isActive
                      ? "bg-[#F5F5F0] border-2 border-black"
                      : isCurrentUser
                      ? "bg-stone-50/70 border-dashed border-zinc-800"
                      : "bg-white border-black/35 hover:border-black hover:bg-zinc-50"
                  }`}
                >
                  {isCurrentUser && (
                    <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                  <div className="w-10 h-10 border border-black bg-white flex items-center justify-center text-2xl shrink-0 select-none shadow-xs">
                    {emp.avatar}
                  </div>
                  
                  <div className="flex-1 min-w-0 font-sans">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-extrabold text-xs text-black tracking-wide truncate flex items-center gap-1.5">
                        <span>{emp.name}</span>
                        {isCurrentUser && (
                          <span className="text-[8px] bg-emerald-700 text-white font-mono rounded-xs px-1 uppercase scale-90">ME</span>
                        )}
                      </span>
                      <span className="text-[9px] bg-black text-[#F5F5F0] px-1.5 py-0.2 font-semibold uppercase tracking-wider">
                        {emp.department}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-650 font-serif italic truncate mb-1">{emp.role}</p>
                    <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">{emp.bio}</p>
                    
                    {/* Tiny badges for active skills */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {emp.skills.map((skId) => {
                        const skObj = AVAILABLE_SKILLS.find(s => s.id === skId);
                        return skObj ? (
                          <span key={skId} className="text-[9px] bg-white text-zinc-800 border border-black/30 px-1 py-0.2 font-medium">
                            {skObj.name.split(" - ")[1] || skObj.name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>

                  <ChevronRight className={`w-4 h-4 text-zinc-400 mt-1 shrink-0 ${isActive ? "text-black translate-x-0.5" : ""}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Employee Deep Details Inspector */}
        {selectedEmployee && (
          <div className="p-4 bg-white border border-black space-y-4 animate-fade-in" id="expanded-employee-inspector">
            <div className="flex items-center gap-3 border-b border-black pb-3">
              <div className="w-12 h-12 border border-black bg-[#F5F5F0] flex items-center justify-center text-3xl select-none shrink-0 shadow-xs">
                {selectedEmployee.avatar}
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-black tracking-wide flex items-center gap-1.5">
                  <span>{selectedEmployee.name}</span>
                  <span className="text-[10px] bg-[#F5F5F0] border border-black/30 text-zinc-800 px-1.5 py-0.2 font-normal font-sans">
                    {selectedEmployee.role}
                  </span>
                </h4>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1 font-mono">ID: {selectedEmployee.id}</p>
              </div>
            </div>

            {/* IF SELECTED EMPLOYEE IS CURRENT LOGGED-IN ACCOUNT, SHOW EDIT ASSETS OPTIONS */}
            {selectedEmployee.id === currentEmployeeId && (
              <div className="p-3 bg-zinc-950 border border-black text-[#F5F5F0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black tracking-widest uppercase text-yellow-400">⚡ 当前状态：登录此账户 (Logged In)</span>
                  <span className="text-[8px] bg-white text-black px-1.5 py-0.3 font-mono">OWNER</span>
                </div>
                <p className="text-[10px] font-serif italic text-zinc-350 leading-relaxed">
                  您目前已登录此账号。您具有专属权限可以重配更新您的个人系统对接资产、微型自传描述、或是注入本人的企业脑库文档。
                </p>
                <button
                  onClick={() => {
                    setEditName(selectedEmployee.name);
                    setEditRole(selectedEmployee.role);
                    setEditDepartment(selectedEmployee.department);
                    setEditAvatar(selectedEmployee.avatar);
                    setEditBio(selectedEmployee.bio);
                    setEditSkills(selectedEmployee.skills);
                    setEditKnowledge(selectedEmployee.knowledge || "");
                    setEditError("");
                    setShowEditModal(true);
                  }}
                  id="btn-trigger-edit-employee-assets"
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-black text-[10px] uppercase font-extrabold tracking-widest py-2 rounded-none cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Configure My Assets / 配置岗位资产</span>
                </button>
              </div>
            )}

            {/* Profile Bio */}
            <div>
              <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-widest block mb-1">岗位职责简介 / Position Bio</span>
              <p className="text-xs text-zinc-805 leading-relaxed font-serif italic">{selectedEmployee.bio}</p>
            </div>

            {/* Connected functional tools/skills */}
            <div>
              <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-widest block mb-1.5">🔌 对接系统组件或系统技能 ({selectedEmployee.skills.length})</span>
              <div className="space-y-1.5">
                {selectedEmployee.skills.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic">目前未开通任何系统技能卡片。</p>
                ) : (
                  selectedEmployee.skills.map((skId) => {
                    const skObj = AVAILABLE_SKILLS.find(s => s.id === skId);
                    return skObj ? (
                      <div key={skId} className="flex items-start gap-1.5 p-2 bg-[#F5F5F0]/50 border border-black/35 rounded-none text-xs">
                        <CheckCircle2 className="w-4 h-4 text-black shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-zinc-900 text-[11px]">{skObj.name}</p>
                          <p className="text-[10px] text-zinc-500 leading-normal">{skObj.description}</p>
                        </div>
                      </div>
                    ) : null;
                  })
                )}
              </div>
            </div>

            {/* Injected knowledge bank */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-widest block">📖 本地脑库知识条规 / Knowledge Base</span>
                <span className="text-[9px] bg-black text-[#F5F5F0] px-1.5 py-0.1 font-mono font-medium tracking-wider">SECURE DB</span>
              </div>
              <div className="p-3 bg-[#F5F5F0] border border-black/40 text-xs text-zinc-700 max-h-[140px] overflow-y-auto whitespace-pre-wrap leading-relaxed font-mono">
                {selectedEmployee.knowledge || "没有任何专属脑库归档。其仅使用系统通用指令规则答复。"}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* CREATE DIGITAL EMPLOYEE MODAL DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="add-employee-modal">
          <div className="bg-white border-2 border-black max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] rounded-none shadow-lg">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-black bg-[#F5F5F0]">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-black" />
                <h3 className="text-sm font-extrabold uppercase tracking-wide">增置企业数字专员 (Agent)</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                id="btn-close-modal"
                className="text-black hover:bg-black/10 rounded-none p-1 cursor-pointer transition-all"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            {currentEmployeeId !== "emp-boss" ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-12 h-12 bg-red-555 border border-red-400 text-red-600 flex items-center justify-center text-2xl font-black mx-auto select-none">
                  ⚠️
                </div>
                <h4 className="text-xs font-extrabold text-black uppercase tracking-widest font-sans">企业内控：仅限总经办管理员录入新专员</h4>
                <p className="text-xs text-zinc-650 leading-relaxed font-serif italic max-w-sm mx-auto">
                  根据本协定，左侧面板的配置用于由管理员进行岗位委派。您当前登录非总经办系统账号，无权在此添加其他岗位的员工档案。
                </p>
                
                <div className="p-4 bg-[#F5F5F0] border border-black/25 text-[11px] leading-relaxed text-zinc-700 text-left space-y-1.5 font-sans">
                  <div className="font-bold text-black border-b border-black/10 pb-1 flex items-center justify-between">
                    <span>🌟 想要录入您自己的科员档案？</span>
                    <span className="text-[9px] bg-emerald-800 text-white rounded-xs px-1">SELF REGISTRATION</span>
                  </div>
                  <p>
                    如果您需要为您自己自助生成新岗位账号：请关闭此窗口，随后点击页面右上方的 <strong>【🔑 身份切换 & 注册】</strong> 按钮，进入 <strong>“新人自助注册账号入职”</strong> 标签页即可开通个人专属账户并自动完成登录！
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="w-full bg-black text-white hover:bg-neutral-800 text-[10px] tracking-widest uppercase font-extrabold py-2.5 cursor-pointer rounded-none border border-black transition-all active:scale-95"
                  >
                    掌握公司规定 / 返回工作台
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4" style={{ scrollbarWidth: "thin" }}>
                  {formError && (
                    <div className="p-3 bg-red-50 border border-red-700 text-red-700 text-xs font-semibold">
                      ⚠️ {formError}
                    </div>
                  )}

                  {/* Grid 1: Name and Role */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">员工姓名 / Name <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="如：小法、商小智..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        id="input-new-emp-name"
                        className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                      />
                      <p className="text-[9px] text-zinc-400 mt-1">此名用于群聊中进行 @召集</p>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1 font-sans">对应工种定位 / Role <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="如：法务专属合规官、销售咨询"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        id="input-new-emp-role"
                        className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                      />
                    </div>
                  </div>

                  {/* Grid 1b: Department and Avatar selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">所属分部部门 / Dept</label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        id="select-new-emp-dept"
                        className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-sans cursor-pointer"
                      >
                        <option value="技术部">技术支持部</option>
                        <option value="财务部">财务预算部</option>
                        <option value="人事部">人事考勤部</option>
                        <option value="销售部">销售及CRM部</option>
                        <option value="法务部">法务合规部</option>
                        <option value="运营部">社群总运部</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">形象头像 (Emoji)</label>
                      <div className="flex gap-1.5 overflow-x-auto py-1">
                        {EMOJI_AVATARS.map((emo) => (
                          <button
                            key={emo}
                            type="button"
                            onClick={() => setAvatar(emo)}
                            className={`text-lg p-1.5 hover:bg-zinc-100 border border-transparent transition-all select-none cursor-pointer ${
                              avatar === emo ? "bg-[#F5F5F0] border-black scale-110" : ""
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
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">自画像言条 (Bio)</label>
                    <textarea
                      rows={2}
                      placeholder="我叫法专家小严，我将为您深度审核各方商业纠纷合同并保障行政漏洞。"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      id="textarea-new-emp-bio"
                      className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                    />
                  </div>

                  {/* Checkboxes: Skills connector */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-505 mb-1.5 flex items-center justify-between">
                      <span>🔌 对接企业信息系统模块技能</span>
                      <span className="text-[10px] text-zinc-400 font-normal">多选（后台将连接到相应的数据接口）</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2 border border-black p-2.5 max-h-[140px] overflow-y-auto bg-[#F5F5F0]/40">
                      {AVAILABLE_SKILLS.map((sk) => {
                        const checked = skills.includes(sk.id);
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
                      <span>📖 专属业务指南文本 / 培训脑力数据库</span>
                      <span className="text-[10px] text-black italic font-serif">注入大模型对齐</span>
                    </label>
                    <textarea
                      rows={4}
                      placeholder={`在此输入您的业务知识或说明文档。例如：\n【公司合同起起草指引】\n1. 凡是大于10万元的合同，法务顾问必须在1个工作日内会审完毕。\n2. 合同中必须包含明确的不可抗力解除权条款。`}
                      value={knowledge}
                      onChange={(e) => setKnowledge(e.target.value)}
                      id="textarea-new-emp-knowledge"
                      className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 font-mono text-black"
                    />
                  </div>
                </form>

                {/* Modal Footer actions */}
                <div className="p-4 border-t border-black bg-[#F5F5F0] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-black bg-white border border-black hover:bg-neutral-100 transition-all cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isAdding}
                    id="btn-confirm-add-emp"
                    className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-white bg-black border border-black hover:bg-zinc-800 transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isAdding ? "正在创建..." : "立即增派到岗"}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* EDIT MY ASSETS MODAL DIALOG */}
      {showEditModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="edit-employee-assets-modal">
          <div className="bg-white border-2 border-black max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] rounded-none shadow-lg">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-black bg-zinc-950 text-white">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-yellow-400" />
                <h3 className="text-sm font-extrabold uppercase tracking-wide">更新我本人账号的属性资产 ({selectedEmployee.name})</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                id="btn-close-edit-assets-modal"
                className="text-white hover:bg-white/10 rounded-none p-1 cursor-pointer transition-all"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleUpdateSubmit} className="flex-1 overflow-y-auto p-5 space-y-4" style={{ scrollbarWidth: "thin" }}>
              {editError && (
                <div className="p-3 bg-red-50 border border-red-700 text-red-700 text-xs font-semibold">
                  ⚠️ {editError}
                </div>
              )}

              {/* Grid 1: Name and Role */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">员工姓名 / Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="员工姓名..."
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    id="input-edit-emp-name"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                  />
                  <p className="text-[9px] text-zinc-400 mt-1">此名用于群聊中进行 @召集</p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1 font-sans">我的岗位角色 / Role <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="如：法务专属合规官、销售咨询"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    id="input-edit-emp-role"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                  />
                </div>
              </div>

              {/* Grid 1b: Department and Avatar selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">所属分部部门 / Dept</label>
                  <select
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    id="select-edit-emp-dept"
                    className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-sans cursor-pointer"
                  >
                    <option value="总经办">总经办部</option>
                    <option value="技术部">技术支持部</option>
                    <option value="财务部">财务预算部</option>
                    <option value="人事部">人事考勤部</option>
                    <option value="销售部">销售及CRM部</option>
                    <option value="法务部">法务合规部</option>
                    <option value="运营部 font-sans">社群总运部</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">形象头像 (Emoji)</label>
                  <div className="flex gap-1.5 overflow-x-auto py-1">
                    {EMOJI_AVATARS.map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => setEditAvatar(emo)}
                        className={`text-lg p-1.5 hover:bg-zinc-100 border border-transparent transition-all select-none cursor-pointer ${
                          editAvatar === emo ? "bg-[#F5F5F0] border-black scale-110" : ""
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
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-500 mb-1">本岗自传/职责说明 (Bio)</label>
                <textarea
                  rows={2}
                  placeholder="岗位自传限制描述..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  id="textarea-edit-emp-bio"
                  className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 text-black font-serif italic"
                />
              </div>

              {/* Checkboxes: Skills connector */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-zinc-505 mb-1.5 flex items-center justify-between">
                  <span>🔌 重新勾接我的外部功能模块/系统技能</span>
                  <span className="text-[10px] text-zinc-400 font-normal">多选（后台将连接到相应的数据接口）</span>
                </label>
                <div className="grid grid-cols-2 gap-2 border border-black p-2.5 max-h-[140px] overflow-y-auto bg-[#F5F5F0]/40">
                  {AVAILABLE_SKILLS.map((sk) => {
                    const checked = editSkills.includes(sk.id);
                    return (
                      <button
                        type="button"
                        key={sk.id}
                        onClick={() => handleToggleEditSkill(sk.id)}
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
                  <span>📖 注入本账号专属法条业务指南 / 培训脑力数据库</span>
                  <span className="text-[10px] text-black font-serif italic">大模型自动语义对齐</span>
                </label>
                <textarea
                  rows={4}
                  placeholder={`在这里撰写您的本岗专属指令和制度文档。例如您自己做财务、人事或销售相关的特殊企业守则。`}
                  value={editKnowledge}
                  onChange={(e) => setEditKnowledge(e.target.value)}
                  id="textarea-edit-emp-knowledge"
                  className="w-full text-xs p-2.5 bg-white border border-black focus:outline-zinc-950 font-mono text-black"
                />
              </div>
            </form>

            {/* Modal Footer actions */}
            <div className="p-4 border-t border-black bg-[#F5F5F0] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-black bg-white border border-black hover:bg-neutral-100 transition-all cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleUpdateSubmit}
                disabled={isUpdating}
                id="btn-confirm-edit-emp"
                className="px-4 py-2 text-[10px] uppercase font-semibold tracking-widest text-black bg-yellow-400 border border-black hover:bg-yellow-500 transition-all cursor-pointer disabled:opacity-40"
              >
                {isUpdating ? "正在同步更新..." : "保存我的属性资产"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
