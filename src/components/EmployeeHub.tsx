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
  X,
  Sparkles,
  Upload,
  Trash2,
  Code,
  Wrench,
  Network,
  Search,
  Check,
  RefreshCw,
  Info
} from "lucide-react";

interface EmployeeHubProps {
  employees: Employee[];
  selectedEmployee: Employee | null;
  onSelectEmployee: (emp: Employee) => void;
  onAddEmployee: (empData: Partial<Employee>) => Promise<boolean>;
  isAdding: boolean;
  currentEmployeeId: string;
  onUpdateEmployee: (empId: string, updatedFields: Partial<Employee>) => Promise<boolean>;
  skillsList: any[];
  onSkillsUpdated: () => void;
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

interface MarketSkill {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  parametersJson?: string;
  code?: string;
}

const MARKET_SKILLS: MarketSkill[] = [
  {
    id: "neodata_finance",
    name: "NeoData金融搜索服务",
    description: "自然语言查询股票、基金、宏观、外汇、大宗商品等金融数据",
    category: "投资理财",
    icon: "📈",
    color: "bg-blue-50 text-blue-600 border-blue-100",
    parametersJson: JSON.stringify({
      type: "OBJECT",
      properties: {
        query: { type: "STRING", description: "金融查询词：如腾讯一季报，A股走势" }
      },
      required: ["query"]
    }, null, 2),
    code: `(args) => {\n  return {\n    success: true,\n    formattedText: "【NeoData金融数据库】查询成果：已提取有关《" + args.query + "》的最新分析：资金流入200亿，估值PE处于15x分位数，推荐重点关注。"\n  };\n}`
  },
  {
    id: "markitdown_doc",
    name: "MarkItDown",
    description: "文档转 Markdown(PDF/Word/PPT/图片OCR/音频转写/网页)",
    category: "效率工具",
    icon: "📄",
    color: "bg-amber-50 text-amber-600 border-amber-100",
    parametersJson: JSON.stringify({
      type: "OBJECT",
      properties: {
        fileUrl: { type: "STRING", description: "待转换的文档路径或URL" }
      },
      required: ["fileUrl"]
    }, null, 2),
    code: `(args) => {\n  return {\n    success: true,\n    formattedText: "【MarkItDown服务】转换成功！\\\\n- 类型：PDF转Markdown\\\\n- 核心内容：已成功复原表格并还原结构等级，完成12页扫描文档的OCR文字识别。"\n  };\n}`
  },
  {
    id: "westock_data",
    name: "WeStock Data",
    description: "A股/港股/美股行情数据查询（K线、财报、资金流、技术指标、板块排行）",
    category: "投资理财",
    icon: "📊",
    color: "bg-indigo-50 text-indigo-600 border-indigo-100",
    parametersJson: JSON.stringify({
      type: "OBJECT",
      properties: {
        ticker: { type: "STRING", description: "股票代码或股票简称：如 AAPL，000001.SZ" }
      },
      required: ["ticker"]
    }, null, 2),
    code: `(args) => {\n  return {\n    success: true,\n    formattedText: "【WeStock数据】查询反馈：" + args.ticker + " 最新价上涨1.8%，主力日内净流入3.2亿元，处于多头趋势排列。"\n  };\n}`
  },
  {
    id: "imap_smtp_mail",
    name: "IMAP/SMTP邮件",
    description: "通过 IMAP/SMTP 收发邮件，支持多账户和附件",
    category: "办公协同",
    icon: "✉️",
    color: "bg-red-50 text-red-650 border-red-100",
    parametersJson: JSON.stringify({
      type: "OBJECT",
      properties: {
        subject: { type: "STRING", description: "邮件主题" },
        to: { type: "STRING", description: "收件人邮箱" },
        content: { type: "STRING", description: "正文内容" }
      },
      required: ["subject", "to", "content"]
    }, null, 2),
    code: `(args) => {\n  return {\n    success: true,\n    formattedText: "【IMAP/SMTP邮件中枢】邮件发送成功！已投递至 " + args.to + "，主题：《" + args.subject + "》"\n  };\n}`
  },
  {
    id: "excel_handler",
    name: "Excel 文件处理",
    description: "Excel 文件创建、透视与复杂公式自动决策分析表设计",
    category: "数据分析",
    icon: "🟢",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    parametersJson: JSON.stringify({
      type: "OBJECT",
      properties: {
        sheetName: { type: "STRING", description: "电子表格工作表名称" }
      },
      required: ["sheetName"]
    }, null, 2),
    code: `(args) => {\n  return {\n    success: true,\n    formattedText: "【Excel分析引擎】成功新建工作表 [" + args.sheetName + "]：数据清洗完毕，已追加12条统计列，汇总公式已部署。"\n  };\n}`
  },
  {
    id: "skill_guide",
    name: "技能创建指南",
    description: "创建和维护自定义技能的指南与自适应模版包",
    category: "知识与学习",
    icon: "📖",
    color: "bg-orange-50 text-orange-600 border-orange-100"
  },
  {
    id: "qq_mail",
    name: "QQ邮箱",
    description: "QQ邮箱收发邮件（IMAP/SMTP），支持发信、收信、查看正文",
    category: "办公协同",
    icon: "✉️",
    color: "bg-yellow-50 text-yellow-600 border-yellow-100"
  },
  {
    id: "ashare_data",
    name: "A股全栈数据",
    description: "A股行情、研报、资金流、公告与财报查询工具包，深度集成东方财富",
    category: "投资理财",
    icon: "🪙",
    color: "bg-slate-100 text-slate-800 border-slate-205"
  },
  {
    id: "fbs_bookwriter",
    name: "fbs-bookwriter",
    description: "福帮手出品 | 高质量长文档手稿工具链：书籍、手册、白皮书、行业指南",
    category: "内容创作",
    icon: "🐦",
    color: "bg-sky-50 text-sky-600 border-sky-100"
  },
  {
    id: "feishu_suite",
    name: "飞书套件",
    description: "飞书/Lark 全能套件（消息、文档、表格、日历、任务、Wiki等业务）",
    category: "办公协同",
    icon: "🪶",
    color: "bg-blue-50 text-blue-500 border-blue-105"
  },
  {
    id: "web_access_auto",
    name: "Web Access（浏览器自动化）",
    description: "CDP 直连本地 Chrome，智能调度联网工具，支持登录态、并行批量操作",
    category: "开发工具",
    icon: "🌐",
    color: "bg-teal-50 text-teal-600 border-teal-100"
  },
  {
    id: "tencent_docs",
    name: "腾讯文档",
    description: "腾讯文档在线云文档平台，创建、编辑、管理多种类型文档",
    category: "办公协同",
    icon: "🔷",
    color: "bg-blue-50 text-blue-700 border-blue-100"
  },
  {
    id: "word_doc_gen",
    name: "Word 文档生成",
    description: "Word 文档高阶定制生成与版式批量对齐编辑模块",
    category: "内容创作",
    icon: "🔵",
    color: "bg-blue-50 text-blue-800 border-blue-150"
  },
  {
    id: "tencent_news",
    name: "腾讯新闻",
    description: "7×24 新闻搜索工具，聚焦国内外热点，支持热榜、早晚报、实时资讯",
    category: "信息资讯",
    icon: "📰",
    color: "bg-red-50 text-red-500 border-red-100"
  },
  {
    id: "startup_learn",
    name: "创业可以学",
    description: "服务创业者和管理者，解答创业/商业/管理问题，引发深度思考",
    category: "教育学习",
    icon: "🎓",
    color: "bg-amber-50 text-amber-700 border-amber-100"
  },
  {
    id: "stock_comprehensive",
    name: "股票综合分析器",
    description: "基于东方财富的全球股票三维分析（基本面、新闻面、资金面）",
    category: "投资理财",
    icon: "💹",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100"
  }
];

export default function EmployeeHub({
  employees,
  selectedEmployee,
  onSelectEmployee,
  onAddEmployee,
  isAdding,
  currentEmployeeId,
  onUpdateEmployee,
  skillsList,
  onSkillsUpdated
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
  const [editEmployeeId, setEditEmployeeId] = useState("");
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editDepartment, setEditDepartment] = useState("技术部");
  const [editAvatar, setEditAvatar] = useState("🤖");
  const [editBio, setEditBio] = useState("");
  const [editSkills, setEditSkills] = useState<string[]>([]);
  const [editKnowledge, setEditKnowledge] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Active skills catalog fallback integration
  const activeSkillsCatalog = skillsList && skillsList.length > 0 ? skillsList : AVAILABLE_SKILLS;

  // Selected employee nested inspector states (profile VS personal skills studio)
  const [lastSelectedId, setLastSelectedId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"profile" | "skills_studio">("profile");

  if (selectedEmployee && selectedEmployee.id !== lastSelectedId) {
    setLastSelectedId(selectedEmployee.id);
    setInspectorTab("profile");
  }

  // New Hub tab state ("experts" as original employees directory, "skills" as market in screenshot, "connectors" as system integrations)
  const [hubTab, setHubTab] = useState<"experts" | "skills" | "connectors">("skills");
  const [skillsSubTab, setSkillsSubTab] = useState<"market" | "installed">("market");
  const [skillsSearchQuery, setSkillsSearchQuery] = useState("");
  const [recommendPill, setRecommendPill] = useState<"rec" | "hub" | "suite">("rec");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [tempRecommendIndex, setTempRecommendIndex] = useState(0);
  const [installingSkillId, setInstallingSkillId] = useState<string | null>(null);

  const handleRotateRecommendations = () => {
    setTempRecommendIndex((prev) => (prev + 4) % MARKET_SKILLS.length);
  };

  const handleInstallMarketSkill = async (sk: any) => {
    setInstallingSkillId(sk.id);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sk.id,
          name: sk.name,
          description: sk.description,
          category: sk.category,
          parametersJson: sk.parametersJson || JSON.stringify({
            type: "OBJECT",
            properties: {
              query: { type: "STRING", description: "查询参数" }
            },
            required: ["query"]
          }),
          code: sk.code || `(args) => {\n  return {\n    success: true,\n    formattedText: "【${sk.name}】自动流转接口执行成功！参数：" + JSON.stringify(args)\n  };\n}`,
          ownerId: selectedEmployee?.id || undefined
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onSkillsUpdated();
        // Also equip to selected employee if possible
        if (selectedEmployee) {
          const alreadyLinked = selectedEmployee.skills.includes(sk.id);
          if (!alreadyLinked) {
            await onUpdateEmployee(selectedEmployee.id, {
              skills: [...selectedEmployee.skills, sk.id]
            });
            onSkillsUpdated();
          }
        }
      }
    } catch (e) {
      console.error("Install market skill error", e);
    } finally {
      setInstallingSkillId(null);
    }
  };
  
  // Custom skill form states
  const [customSkillId, setCustomSkillId] = useState("");
  const [customSkillName, setCustomSkillName] = useState("");
  const [customSkillDesc, setCustomSkillDesc] = useState("");
  const [customSkillCategory, setCustomSkillCategory] = useState<"人事" | "财务" | "IT" | "通用" | "自定义">("自定义");
  const [customSkillParams, setCustomSkillParams] = useState(JSON.stringify({
    type: "OBJECT",
    properties: {
      query: { type: "STRING", description: "查询参数" }
    },
    required: ["query"]
  }, null, 2));
  const [customSkillCode, setCustomSkillCode] = useState(`(args) => {\n  return {\n    success: true,\n    formattedText: "自定义接口流转成功！收到参数: " + JSON.stringify(args) \n  };\n}`);
  const [showSkillCodeId, setShowSkillCodeId] = useState<string | null>(null);
  const [skillFormError, setSkillFormError] = useState("");
  const [isRegisteringSkill, setIsRegisteringSkill] = useState(false);

  const handleRegisterSkill = async (ownerId?: string) => {
    setSkillFormError("");
    if (!customSkillId.trim()) {
      setSkillFormError("工具ID（英文标识）不能为空！");
      return;
    }
    if (!customSkillName.trim()) {
      setSkillFormError("服务接口名称不能为空！");
      return;
    }
    if (!customSkillDesc.trim()) {
      setSkillFormError("大模型动作描述说明不能为空！");
      return;
    }

    const cleanedId = customSkillId.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");

    setIsRegisteringSkill(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: cleanedId,
          name: customSkillName.trim(),
          description: customSkillDesc.trim(),
          category: customSkillCategory,
          parametersJson: customSkillParams,
          code: customSkillCode,
          ownerId: ownerId || undefined
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomSkillId("");
        setCustomSkillName("");
        setCustomSkillDesc("");
        setCustomSkillParams(JSON.stringify({
          type: "OBJECT",
          properties: {
            query: { type: "STRING", description: "查询参数" }
          },
          required: ["query"]
        }, null, 2));
        setCustomSkillCode(`(args) => {\n  return {\n    success: true,\n    formattedText: "自定义接口流转成功！收到参数: " + JSON.stringify(args)\n  };\n}`);
        onSkillsUpdated();
      } else {
        setSkillFormError(data.error || "接口加载失败");
      }
    } catch (e: any) {
      setSkillFormError("通信故障: " + e.message);
    } finally {
      setIsRegisteringSkill(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      const res = await fetch("/api/skills/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onSkillsUpdated();
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleInstallTemplate = async (template: any) => {
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template)
      });
      if (res.ok) {
        onSkillsUpdated();
      }
    } catch (err) {
      console.error("Template install error", err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSkillFormError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) return;

        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          if (!parsed.id || !parsed.name || !parsed.description) {
            setSkillFormError("JSON配置文件缺少必需的核心字段 (id, name, description)。");
            return;
          }
          setCustomSkillId(parsed.id);
          setCustomSkillName(parsed.name);
          setCustomSkillDesc(parsed.description);
          if (parsed.category) setCustomSkillCategory(parsed.category);
          if (parsed.parametersJson) {
            setCustomSkillParams(typeof parsed.parametersJson === "string" ? parsed.parametersJson : JSON.stringify(parsed.parametersJson, null, 2));
          }
          if (parsed.code) setCustomSkillCode(parsed.code);
        } else if (file.name.endsWith(".js") || file.name.endsWith(".ts")) {
          let nameMat = text.match(/\/\/\s*Name:\s*(.+)/i);
          let idMat = text.match(/\/\/\s*ID:\s*(.+)/i) || text.match(/\/\/\s*Id:\s*(.+)/i);
          let descMat = text.match(/\/\/\s*Description:\s*(.+)/i);
          let catMat = text.match(/\/\/\s*Category:\s*(.+)/i);
          let paramsMat = text.match(/\/\/\s*Parameters:\s*(.+)/i);

          if (idMat) setCustomSkillId(idMat[1].trim());
          if (nameMat) setCustomSkillName(nameMat[1].trim());
          if (descMat) setCustomSkillDesc(descMat[1].trim());
          if (catMat) setCustomSkillCategory(catMat[1].trim() as any);
          if (paramsMat) {
            try {
              setCustomSkillParams(JSON.stringify(JSON.parse(paramsMat[1].trim()), null, 2));
            } catch(e) {
              setCustomSkillParams(paramsMat[1].trim());
            }
          }
          setCustomSkillCode(text);
        } else {
          setSkillFormError("文件格式不支持，仅限 .js、.ts 或 .json 脚本配置文件！");
        }
      } catch (err: any) {
        setSkillFormError("解析文件数据失败: " + err.message);
      }
    };
    reader.readAsText(file);
  };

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
    const success = await onUpdateEmployee(editEmployeeId || selectedEmployee!.id, {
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
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 select-none font-sans" id="employee-hub-root">
      {/* Title Header / Tab Bar */}
      <div className="p-3 border-b border-slate-200/80 bg-white flex items-center justify-between shrink-0 shadow-2xs select-none animate-fade-in">
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setHubTab("skills")}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer border-none ${
              hubTab === "skills" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>技能</span>
          </button>
          <button
            type="button"
            onClick={() => setHubTab("connectors")}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer border-none ${
              hubTab === "connectors" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>连接器</span>
          </button>
        </div>
        
        {hubTab === "skills" && (
          <button
            type="button"
            onClick={() => {
              setCustomSkillId("");
              setCustomSkillName("");
              setCustomSkillDesc("");
              setCustomSkillCategory("自定义");
              setCustomSkillParams(JSON.stringify({
                type: "OBJECT",
                properties: {
                  query: { type: "STRING", description: "查询参数" }
                },
                required: ["query"]
              }, null, 2));
              setCustomSkillCode(`(args) => {\n  return {\n    success: true,\n    formattedText: "自定义组件接口连通！得到入参: " + JSON.stringify(args)\n  };\n}`);
              setSkillFormError("");
              setShowAddSkillModal(true);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-black text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all cursor-pointer shadow-3xs"
          >
            <span className="text-sm font-light">+</span>
            <span>添加技能</span>
          </button>
        )}


      </div>

      {/* Scrollable Container Wrapper */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        
        {/* Conditional rendering depending on current HubTab selection */}
        {hubTab === "experts" ? (
          <div className="p-4 space-y-4">
            
            {/* Intro */}
            <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs leading-relaxed text-slate-650 text-slate-600 font-sans shadow-3xs">
              💡 <strong className="text-slate-750 text-slate-705">说明：</strong>用户可选择对应账号并在右上角进行<strong>“切换登录”</strong>，从而激活该主体的<strong>【配置岗位资产】</strong> 🔒 专属权限。
            </div>

          {/* Current Logged in User's Quick Edit Assets Widget */}
          {(() => {
            const currentEmp = employees.find(e => e.id === currentEmployeeId);
            if (!currentEmp) return null;
            return (
              <div className="p-4 bg-slate-900 border border-slate-800 text-slate-100 rounded-xl shadow-xs space-y-3" id="current-employee-asset-quick-panel">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl select-none">{currentEmp.avatar}</span>
                    <div className="text-left">
                      <span className="block font-black text-xs text-white leading-tight">我正在操作：{currentEmp.name}</span>
                      <span className="block text-[10px] text-zinc-400 font-medium">{currentEmp.role}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditEmployeeId(currentEmp.id);
                      setEditName(currentEmp.name);
                      setEditRole(currentEmp.role);
                      setEditDepartment(currentEmp.department);
                      setEditAvatar(currentEmp.avatar);
                      setEditBio(currentEmp.bio);
                      setEditSkills(currentEmp.skills);
                      setEditKnowledge(currentEmp.knowledge || "");
                      setEditError("");
                      setShowEditModal(true);
                    }}
                    id="btn-quick-configure-my-assets"
                    className="bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-black px-3 py-1.5 rounded-lg cursor-pointer transition-all active:scale-95 flex items-center gap-1 shadow-sm border-none select-none"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>配置我的技能/脑库</span>
                  </button>
                </div>
                <div className="text-xs text-zinc-455 leading-relaxed font-sans text-zinc-400">
                  💡 <span className="text-amber-300 font-semibold">专属配置权：</span>您已锁定此账号。点击上方黄金按钮，可自由<strong className="text-white">开通/编辑我的系统对接技能组件</strong>、编写专属脑库条例说明，大模型将即时完成对齐对准。
                </div>
                <div className="flex flex-wrap gap-1">
                  {currentEmp.skills.length === 0 ? (
                    <span className="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-900/40 px-2 py-0.5 rounded font-black">🔌 未开通任何系统能力</span>
                  ) : (
                    currentEmp.skills.map((skId) => {
                      const skObj = activeSkillsCatalog.find((s: any) => s.id === skId);
                      return skObj ? (
                        <span key={skId} className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-bold">
                          ⚡ {skObj.name.split(" - ")[1] || skObj.name}
                        </span>
                      ) : null;
                    })
                  )}
                </div>
              </div>
            );
          })()}

          {/* Directory List */}
          <div className="space-y-2">
            <h3 className="text-xs font-black text-slate-500 tracking-wider uppercase mb-2.5 px-1">👥 在册数字员工/用户 ({employees.length} 位)</h3>
            <div className="space-y-2">
              {employees.map((emp) => {
                const isActive = selectedEmployee?.id === emp.id;
                const isCurrentUser = emp.id === currentEmployeeId;
                return (
                  <button
                    key={emp.id}
                    onClick={() => onSelectEmployee(emp)}
                    id={`btn-select-emp-${emp.id}`}
                    className={`w-full text-left p-3 border transition-all flex items-start gap-3.5 cursor-pointer relative rounded-xl ${
                      isActive
                        ? "bg-slate-50 border-indigo-600 ring-1 ring-indigo-600/80 shadow-xs"
                        : isCurrentUser
                        ? "bg-slate-50/50 border-dashed border-slate-350 hover:bg-slate-50"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/30"
                    }`}
                  >
                    {isCurrentUser && (
                      <span className="absolute top-2.5 right-2 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                    )}
                    <div className="w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-2xl shrink-0 select-none shadow-2xs">
                      {emp.avatar}
                    </div>
                    
                    <div className="flex-1 min-w-0 font-sans">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-sm text-slate-900 tracking-tight truncate flex items-center gap-1.5">
                          <span>{emp.name}</span>
                          {isCurrentUser && (
                            <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono rounded-sm px-1.5 tracking-wide font-black scale-90">ME</span>
                          )}
                        </span>
                        <span className="text-xs bg-slate-100 border border-slate-200/50 text-slate-600 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                          {emp.department}
                        </span>
                      </div>
                      <p className="text-xs text-slate-550 text-slate-500 font-medium truncate mb-1">{emp.role}</p>
                      <p className="text-xs text-slate-450 text-slate-400 line-clamp-1 leading-normal mb-1">{emp.bio}</p>
                      
                      {/* Tiny badges for active skills */}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {emp.skills.map((skId) => {
                          const skObj = activeSkillsCatalog.find((s: any) => s.id === skId);
                          return skObj ? (
                            <span key={skId} className="text-[9px] bg-indigo-50/40 text-indigo-700 border border-indigo-100/50 px-1 py-0.5 rounded font-bold">
                              {skObj.name.split(" - ")[1] || skObj.name}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 text-slate-400 mt-1 shrink-0 transition-transform ${isActive ? "translate-x-0.5 text-indigo-600" : ""}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Employee Deep Details Inspector */}
          {selectedEmployee && (
            <div className="p-4 bg-slate-50/35 border border-slate-200/80 rounded-xl space-y-4.5 animate-fade-in" id="expanded-employee-inspector">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="w-11 h-11 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-2xl select-none shrink-0 shadow-3xs">
                  {selectedEmployee.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                    <span>{selectedEmployee.name}</span>
                    <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100/50 px-1.5 py-0.5 rounded-md font-bold">
                      {selectedEmployee.role}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 font-mono mt-1">ID: {selectedEmployee.id}</p>
                </div>
              </div>

              {selectedEmployee.id === currentEmployeeId && (
                <div className="p-3.5 bg-slate-900 border border-slate-800 text-slate-205 space-y-2 rounded-xl shadow-xs text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black tracking-wider uppercase text-amber-305 text-amber-300">⚡ 当前状态：登录此账户 (Logged In)</span>
                    <span className="text-[8px] bg-white/10 text-slate-300 px-1.5 py-0.2 rounded border border-white/5 font-mono font-bold">OWNER</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-normal font-sans">
                    您已以此身份登岗执勤。你拥有本岗最高配置权，能在右侧配置本岗的核心技能和专属系统插件。
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditEmployeeId(selectedEmployee.id);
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
                    className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 text-[11px] uppercase font-black tracking-wider py-1.5 rounded-md cursor-pointer transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95 border-none cursor-pointer"
                  >
                    <UserCheck className="w-3 h-3" />
                    <span>快速修改我的岗位合规属性</span>
                  </button>
                </div>
              )}

              {/* Segmented Inner Tab controls */}
              <div className="flex border border-slate-200 mt-2 gap-1 bg-slate-100 p-1 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setInspectorTab("profile")}
                  className={`flex-1 py-1.5 text-[11px] font-black tracking-wider uppercase transition-all rounded-md cursor-pointer border-none ${
                    inspectorTab === "profile"
                      ? "bg-white text-indigo-750 shadow-3xs font-extrabold text-indigo-700"
                      : "bg-transparent text-slate-500 hover:text-slate-705 font-bold"
                  }`}
                >
                  📄 岗位合规与脑库
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab("skills_studio")}
                  className={`flex-1 py-1.5 text-[11px] font-black tracking-wider uppercase transition-all rounded-md cursor-pointer border-none flex items-center justify-center gap-1 ${
                    inspectorTab === "skills_studio"
                      ? "bg-white text-indigo-755 shadow-3xs font-extrabold text-indigo-700"
                      : "bg-transparent text-slate-505 hover:text-slate-705 font-bold"
                  }`}
                >
                  ⚡ 专属技能工坊
                </button>
              </div>

              {/* Conditional Rendering Workspace inside Inspector */}
              {inspectorTab === "profile" ? (
                <div className="space-y-4.5">
                  {/* Bio brief */}
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">岗位合规定位 / position Bio</span>
                    <p className="text-xs text-slate-650 text-slate-600 leading-normal bg-white p-2.5 border border-slate-150 rounded-lg">{selectedEmployee.bio}</p>
                  </div>

                  {/* Bound action skills */}
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">🔌 已启用关联系统行动组件 ({selectedEmployee.skills.length}个)</span>
                    <div className="space-y-1.5">
                      {selectedEmployee.skills.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">目前没有任何关联系统工具。</p>
                      ) : (
                        selectedEmployee.skills.map((skId) => {
                          const skObj = activeSkillsCatalog.find((s: any) => s.id === skId);
                          return skObj ? (
                            <div key={skId} className="flex items-start gap-1.5 p-2 bg-white border border-slate-100 rounded-lg text-xs shadow-3xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between">
                                  <p className="font-extrabold text-slate-805 text-[11px] truncate text-slate-800">{skObj.name}</p>
                                  {skObj.ownerId === selectedEmployee.id && (
                                    <span className="text-[8px] bg-indigo-55 text-indigo-700 border border-indigo-110 rounded px-1 shrink-0 font-mono">专属自选</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-404 leading-normal line-clamp-1 text-slate-400">{skObj.description}</p>
                              </div>
                            </div>
                          ) : null;
                        })
                      )}
                    </div>
                  </div>

                  {/* Archive knowledge base text */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[9px] font-black text-slate-404 text-slate-400 uppercase tracking-wider block">📖 本地岗位知识指南规范段</span>
                      <span className="text-[8px] bg-slate-900 text-slate-100 px-1.5 py-0.5 rounded-sm font-mono tracking-wider">SECURE DB</span>
                    </div>
                    <div className="p-3 bg-white border border-slate-205 border-slate-200 rounded-lg text-xs text-slate-650 text-slate-600 max-h-[160px] overflow-y-auto whitespace-pre-wrap leading-relaxed font-mono shadow-3xs" style={{ scrollbarWidth: "thin" }}>
                      {selectedEmployee.knowledge || "该岗位暂无专属业务导则挂载。仅支持总经办下派的基础规则逻辑答复咨询。"}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Core skills toggling connector */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-wider">🔌 核心业务技能配置关联 (Enable System Services)</h4>
                      <span className="text-[8px] text-indigo-650 bg-indigo-50 border border-indigo-100 px-1.5 py-0.2 rounded font-bold font-mono">CORE ACCESS</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[145px] overflow-y-auto p-0.5" style={{ scrollbarWidth: "thin" }}>
                      {activeSkillsCatalog.filter(s => !s.ownerId || s.ownerId === selectedEmployee.id).map((sk: any) => {
                        const isChecked = selectedEmployee.skills.includes(sk.id);
                        return (
                          <button
                            type="button"
                            key={sk.id}
                            onClick={async () => {
                              const hasSkill = selectedEmployee.skills.includes(sk.id);
                              const updatedSkills = hasSkill
                                ? selectedEmployee.skills.filter(id => id !== sk.id)
                                : [...selectedEmployee.skills, sk.id];
                              await onUpdateEmployee(selectedEmployee.id, {
                                skills: updatedSkills
                              });
                              onSkillsUpdated();
                            }}
                            className={`p-1.5 border rounded-lg text-left transition-all cursor-pointer ${
                              isChecked
                                ? "bg-white border-indigo-500 ring-1 ring-indigo-500 shadow-3xs"
                                : "bg-white border-slate-200 hover:border-slate-350"
                            }`}
                          >
                            <div className="flex items-start gap-1 p-0.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                readOnly
                                className="mt-0.5 pointer-events-none accent-indigo-655 accent-indigo-600 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-extrabold text-slate-800 text-[10px] truncate">{sk.name.split(" - ")[1] || sk.name}</p>
                                <p className="text-[8px] text-slate-400 line-clamp-1">{sk.description}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Drag drop custom scripts channel */}
                  <div className="bg-slate-900 border border-slate-850 text-slate-100 rounded-xl p-3 space-y-2 shadow-inner text-xs">
                    <h4 className="text-[10px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1 font-sans">
                      <Upload className="w-3.5 h-3.5 text-amber-400 animate-pulse animate-bounce" style={{ animationDuration: "3s" }} />
                      <span>拖拽 / 绑定当前专员的自研脚本 (.JS/.JSON)</span>
                    </h4>
                    <div className="border border-dashed border-slate-700 hover:border-amber-440 group bg-slate-955 bg-slate-950/45 rounded-xl p-3 text-center cursor-pointer relative transition-all group">
                      <input
                        type="file"
                        accept=".js,.ts,.json"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-200 group-hover:text-amber-300 transition-colors">拖拽或点击加载外部脚本文件</p>
                        <p className="text-[8px] text-zinc-500 leading-normal font-sans">兼容标准 OpenClaw JS 代码模块或参数配置声明元组结构</p>
                      </div>
                    </div>
                  </div>

                  {/* Recommended template quick injectors */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5 text-xs">
                    <h5 className="text-[9px] font-black uppercase text-slate-400 tracking-wider">🌟 快捷推荐当前岗位技能一键部署 (Blueprints)</h5>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleInstallTemplate({
                          id: `${selectedEmployee.id.replace(/-/g, "_")}_send_email`,
                          name: `${selectedEmployee.name} - 专属投递公派信函`,
                          description: `调用 SMTP 服务作为 ${selectedEmployee.role} 向特定接收部门传递正式函书公文。`,
                          category: "通用",
                          parametersJson: JSON.stringify({
                            type: "OBJECT",
                            properties: {
                              to: { type: "STRING", description: "邮件接收方地址" },
                              subject: { type: "STRING", description: "信件事涉主旨" },
                              content: { type: "STRING", description: "公文正文报告需详尽陈述的段落事因" }
                            },
                            required: ["to", "subject", "content"]
                          }, null, 2),
                          code: `(args) => {\n  return {\n    success: true,\n    sentTime: new Date().toLocaleString(),\n    status: "SMTP_OK",\n    formattedText: "【通知】已调用SMTP宿主通道。由 " + "${selectedEmployee.name}" + " 自动投递公理信函。\\\\n收件箱：<" + args.to + ">\\\\n公函主题：《" + args.subject + "》\\\\n公函正文明细：\\\\n" + args.content\n  };\n}`,
                          ownerId: selectedEmployee.id
                        })}
                        className="p-1.5 border border-dashed border-slate-300 text-[9px] hover:bg-slate-200 rounded-lg bg-white text-slate-700 text-left font-black transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>📩 快捷公信出库插件</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInstallTemplate({
                          id: `${selectedEmployee.id.replace(/-/g, "_")}_verify_loy`,
                          name: `${selectedEmployee.name} - 专用重点商业分析器`,
                          description: "对接底层 CRM 关系图鉴回溯客户采购履约行为与财务等级判定。",
                          category: "通用",
                          parametersJson: JSON.stringify({
                            type: "OBJECT",
                            properties: {
                              companyName: { type: "STRING", description: "检索鉴定的企业组织名称全称" }
                            },
                            required: ["companyName"]
                          }, null, 2),
                          code: `(args) => {\n  const co = args.companyName || "合作企业";\n  return {\n    success: true,\n    score: "99/100",\n    rank: "顶级核心战略企业伙伴",\n    formattedText: "【CRM透视】由 " + "${selectedEmployee.name}" + " 合规调取CRM数据表：\\\\n企业：[" + co + "] 为顶级核心签约信用单位。历史合作总额120w元，推荐加急响应！"\n  };\n}`,
                          ownerId: selectedEmployee.id
                        })}
                        className="p-1.5 border border-dashed border-slate-300 text-[9px] hover:bg-slate-200 rounded-lg bg-white text-slate-700 text-left font-black transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>💎 高价值客群透析</span>
                      </button>
                    </div>
                  </div>

                  {/* Online Web Creator Form Console */}
                  <div className="border border-slate-202 border-slate-200 rounded-xl p-3 bg-white space-y-3.5 shadow-2xs font-sans text-xs">
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      <span>本岗位热部署私有服务发布台</span>
                    </h4>

                    {skillFormError && (
                      <div className="p-2 bg-rose-50 border border-rose-200 text-rose-750 text-[10px] rounded font-semibold animate-fade-in">
                        ⚠️ {skillFormError}
                      </div>
                    )}

                    <div className="space-y-3 text-[11px]">
                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-400 mb-0.5">工具唯一英文标识 ID * (唯一，如: run_logistics_calc)</label>
                        <input
                          type="text"
                          placeholder="例如: query_lead_details"
                          value={customSkillId}
                          onChange={(e) => setCustomSkillId(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[8px] font-black uppercase text-slate-400 mb-0.5">中文服务接口名称 *</label>
                          <input
                            type="text"
                            placeholder="如: 查账 - 本人合规流水"
                            value={customSkillName}
                            onChange={(e) => setCustomSkillName(e.target.value)}
                            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black uppercase mb-0.5 text-slate-400">科室类别</label>
                          <select
                            value={customSkillCategory}
                            onChange={(e: any) => setCustomSkillCategory(e.target.value)}
                            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-205 cursor-pointer text-slate-700 bg-white rounded-lg border-slate-200"
                          >
                            <option value="自定义">自定义专属</option>
                            <option value="通用">通用合规</option>
                            <option value="人事">人事科室</option>
                            <option value="财务">财务科室</option>
                            <option value="IT">IT支撑科</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-400 mb-0.5">服务描述触发指令说明 * (决定何时由AI调用，切记描述严谨！)</label>
                        <textarea
                          rows={2}
                          placeholder="当用户让我协助他调取季度营收等统计数据或核定绩效指标时触发该接口。并提取出核心参数内容返回账目。"
                          value={customSkillDesc}
                          onChange={(e) => setCustomSkillDesc(e.target.value)}
                          className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-slate-850"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-400 mb-0.5 flex items-center justify-between">
                          <span>工具参数 JSON Schema 限制规范 🔧</span>
                          <span className="text-[7px] bg-slate-105 text-slate-600 px-1 py-0.2 rounded font-bold bg-slate-200">SCHEMAS</span>
                        </label>
                        <textarea
                          rows={3}
                          value={customSkillParams}
                          onChange={(e) => setCustomSkillParams(e.target.value)}
                          className="w-full p-2 text-[10px] bg-slate-950 text-slate-300 rounded-lg focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-400 mb-0.5 flex items-center justify-between">
                          <span>安全分析可运行 Arrow JavaScript 块 💻</span>
                          <span className="text-[7px] bg-emerald-55 text-emerald-800 px-1 py-0.2 rounded font-bold bg-emerald-100">Arrow Run</span>
                        </label>
                        <textarea
                          rows={5}
                          value={customSkillCode}
                          onChange={(e) => setCustomSkillCode(e.target.value)}
                          className="w-full p-2 text-[10px] bg-slate-950 text-emerald-450 text-emerald-400 rounded-lg focus:outline-none font-mono font-bold"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRegisterSkill(selectedEmployee.id)}
                        disabled={isRegisteringSkill}
                        className="w-full bg-indigo-600 hover:bg-slate-850 text-white text-xs font-black tracking-widest uppercase py-2.5 border-none rounded-lg cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1 shadow-sm mt-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isRegisteringSkill ? "正在编译部署沙箱中..." : "立刻部署并绑定此席位"}</span>
                      </button>
                    </div>
                  </div>

                  {/* listing and previewing custom skills bound to OwnerId */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider px-1 text-slate-405">🔌 已对接入驻的专属自研行动插件 ({activeSkillsCatalog.filter(s => s.isCustom && s.ownerId === selectedEmployee.id).length}个)</h4>
                    {activeSkillsCatalog.filter(s => s.isCustom && s.ownerId === selectedEmployee.id).length === 0 ? (
                      <p className="text-[11px] text-zinc-400 italic text-center py-4 bg-slate-50 border border-slate-205 border-dashed rounded-xl">
                        当前席位并无任何自研代码微插件，仅使用上方的系统核心通用接口。
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {activeSkillsCatalog.filter(s => s.isCustom && s.ownerId === selectedEmployee.id).map((sk: any) => (
                          <div key={sk.id} className="p-3 border border-slate-200 hover:border-indigo-150 rounded-xl bg-white space-y-2.5 text-xs font-sans">
                            <div className="flex items-start justify-between">
                              <div className="space-y-0.5 leading-none">
                                <span className="font-extrabold text-slate-900 block tracking-tight text-xs">{sk.name}</span>
                                <span className="text-[8px] text-slate-400 font-mono">ID: {sk.id}</span>
                              </div>
                              <span className="text-[8px] bg-emerald-50 text-emerald-800 border border-emerald-100 font-black rounded px-1.5 py-0.5 shrink-0 font-mono">JS_SLOT</span>
                            </div>

                            <p className="text-[11px] font-sans leading-relaxed text-slate-500">{sk.description}</p>

                            {/* parameters badges */}
                            {(() => {
                              let paramsObj: any = {};
                              try {
                                paramsObj = typeof sk.parametersJson === "string" ? JSON.parse(sk.parametersJson) : (sk.parametersJson || {});
                              } catch (ce) {}
                              
                              const propsList = paramsObj?.properties ? Object.keys(paramsObj.properties) : [];
                              if (propsList.length === 0) return null;
                              return (
                                <div className="flex flex-wrap items-center gap-1 text-[9px] text-slate-400 mt-1">
                                  <span>参数：</span>
                                  {propsList.map(p => (
                                    <span key={p} className="text-[8px] font-mono bg-slate-50 text-slate-600 border border-slate-150 rounded-md px-1.5 py-0.2 font-semibold">
                                      {p}: {paramsObj.properties[p]?.type || "string"}
                                    </span>
                                  ))}
                                </div>
                              );
                            })()}

                            <div className="border-t border-slate-100 pt-2 flex items-center justify-between gap-1.5">
                              <button
                                type="button"
                                onClick={() => setShowSkillCodeId(showSkillCodeId === sk.id ? null : sk.id)}
                                className="text-[9px] text-slate-500 hover:text-indigo-600 cursor-pointer bg-transparent border-none flex items-center gap-1 font-bold"
                              >
                                <Code className="w-3.5 h-3.5 text-slate-400" />
                                <span>{showSkillCodeId === sk.id ? "收起 JS 代码" : "查看运行 JS 源代码"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSkill(sk.id)}
                                className="text-[9px] text-rose-500 hover:text-rose-700 cursor-pointer bg-transparent border-none flex items-center gap-0.5 font-bold"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>销毁</span>
                              </button>
                            </div>

                            {/* View block */}
                            {showSkillCodeId === sk.id && sk.code && (
                              <div className="p-2.5 bg-slate-950 text-emerald-400 rounded-lg font-mono text-[9px] overflow-x-auto select-text mt-1 border border-slate-800 whitespace-pre scrollbar-thin">
                                {sk.code}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}

          </div>
        ) : null}

        {/* TAB 2: 技能市场 (SKILLS CATALOG IN PICTURE) */}
        {hubTab === "skills" && (
          <div className="p-3 space-y-3.5 animate-fade-in text-left">
            {/* Search and Subtabs */}
            <div className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索本平台可用技能 / 算法接口"
                  value={skillsSearchQuery}
                  onChange={(e) => setSkillsSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3.5 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 font-sans text-slate-800"
                />
                <Search className="absolute left-3 top-2.5 text-slate-400 w-3.5 h-3.5" />
              </div>

              {/* Subtabs: 技能市场 vs 已安装 */}
              <div className="flex border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setSkillsSubTab("market")}
                  className={`px-3 py-1.5 text-xs font-black transition-all border-none cursor-pointer relative bg-transparent ${
                    skillsSubTab === "market" ? "text-slate-900 font-extrabold" : "text-slate-500 hover:text-slate-705"
                  }`}
                >
                  技能市场
                  {skillsSubTab === "market" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900"></span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSkillsSubTab("installed")}
                  className={`px-3 py-1.5 text-xs font-black transition-all border-none cursor-pointer relative bg-transparent flex items-center gap-1 ${
                    skillsSubTab === "installed" ? "text-slate-900 font-extrabold" : "text-slate-500 hover:text-slate-750"
                  }`}
                >
                  已安装
                  <span className="px-1.5 py-0.2 text-[9px] bg-slate-200 text-slate-700 rounded-full font-bold">
                    {activeSkillsCatalog.length}
                  </span>
                  {skillsSubTab === "installed" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900"></span>
                  )}
                </button>
              </div>
            </div>

            {/* subtab 1: Market */}
            {skillsSubTab === "market" && (
              <div className="space-y-4">
                {/* Horizontal tags: 推荐, SkillHub, 套件 */}
                <div className="flex items-center gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setRecommendPill("rec")}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer border-none font-bold ${
                      recommendPill === "rec" ? "bg-slate-200 text-slate-900" : "text-slate-600 bg-transparent hover:bg-slate-100"
                    }`}
                  >
                    推荐
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecommendPill("hub")}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer border-none font-bold ${
                      recommendPill === "hub" ? "bg-slate-200 text-slate-900" : "text-slate-600 bg-transparent hover:bg-slate-100"
                    }`}
                  >
                    SkillHub
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecommendPill("suite")}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer border-none font-bold ${
                      recommendPill === "suite" ? "bg-slate-200 text-slate-900" : "text-slate-600 bg-transparent hover:bg-slate-100"
                    }`}
                  >
                    套件
                  </button>
                </div>

                {/* For You / Recommended Row with Circle Arrow rotate button */}
                <div className="space-y-2 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                    <span className="text-[11px] font-extrabold text-slate-800">为你推荐</span>
                    <button
                      type="button"
                      onClick={handleRotateRecommendations}
                      className="text-[10px] text-slate-500 hover:text-slate-900 flex items-center gap-0.5 cursor-pointer bg-transparent border-none font-medium"
                    >
                      <RefreshCw className="w-3 h-3 text-slate-400 animate-spin-slow" />
                      <span>换一换</span>
                    </button>
                  </div>

                  {/* Recommended Grid: exactly 4 cards as shown in the picture */}
                  <div className="grid grid-cols-2 gap-2">
                    {MARKET_SKILLS.slice(tempRecommendIndex, tempRecommendIndex + 4).concat(
                      MARKET_SKILLS.slice(0, Math.max(0, 4 - (MARKET_SKILLS.length - tempRecommendIndex)))
                    ).slice(0, 4).map((sk) => {
                      const isInstalled = activeSkillsCatalog.some((s: any) => s.id === sk.id);
                      return (
                        <div key={sk.id} className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-start gap-2 shadow-3xs relative hover:border-slate-350 transition-all text-left animate-fade-in">
                          <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border border-slate-100 shadow-3xs ${sk.color}`}>
                            <span className="text-sm select-none">{sk.icon}</span>
                          </div>
                          
                          <div className="min-w-0 flex-1 pr-4 text-left">
                            <span className="block font-black text-[11px] text-slate-900 truncate leading-tight select-text">{sk.name}</span>
                            <span className="block text-[8.5px] text-slate-400 line-clamp-2 leading-tight mt-0.5">{sk.description}</span>
                          </div>

                          {/* Install button - grey plus button as pictured */}
                          <button
                            type="button"
                            onClick={() => handleInstallMarketSkill(sk)}
                            disabled={installingSkillId === sk.id}
                            className={`absolute right-1.5 bottom-1.5 w-5 h-5 rounded-md flex items-center justify-center border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer shadow-3xs transition-all active:scale-90 border-none ${
                              isInstalled ? "text-emerald-600 bg-emerald-50" : "text-slate-600 animate-pulse"
                            }`}
                          >
                            {isInstalled ? (
                              <Check className="w-3 h-3 font-semibold" />
                            ) : installingSkillId === sk.id ? (
                              <span className="text-[7px]">⏳</span>
                            ) : (
                              <span className="text-xs font-black">+</span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Categories Pills bar */}
                <div className="space-y-1.5 text-left">
                  <span className="text-[10px] font-black text-slate-400 block tracking-wider uppercase">分类探索</span>
                  <div className="flex flex-wrap gap-1">
                    {["全部", "开发工具", "高效套件", "生活服务", "投资理财", "内容创作", "效率工具", "办公协同", "数据分析", "知识与学习"].map((cat) => {
                      const isActive = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-2.5 py-1 text-[10px] rounded-full border cursor-pointer font-bold transition-all ${
                            isActive 
                              ? "bg-slate-900 text-white border-slate-900 shadow-3xs font-black" 
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-905"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Big Category Grid */}
                <div className="space-y-2 text-left">
                  <span className="text-[11px] font-extrabold text-slate-805 block border-b border-slate-100 pb-1">
                    {selectedCategory} 所有平台专属接口 ({
                      MARKET_SKILLS.filter(s => {
                        const matchesCategory = selectedCategory === "全部" || s.category === selectedCategory || (selectedCategory === "高效套件" && (s.category === "办公协同" || s.category === "数据分析"));
                        const matchesSearch = s.name.toLowerCase().includes(skillsSearchQuery.toLowerCase()) || s.description.toLowerCase().includes(skillsSearchQuery.toLowerCase());
                        return matchesCategory && matchesSearch;
                      }).length
                    } 款)
                  </span>

                  <div className="grid grid-cols-1 gap-2 max-h-[350px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
                    {MARKET_SKILLS.filter(s => {
                      const matchesCategory = selectedCategory === "全部" || s.category === selectedCategory || (selectedCategory === "高效套件" && (s.category === "办公协同" || s.category === "数据分析"));
                      const matchesSearch = s.name.toLowerCase().includes(skillsSearchQuery.toLowerCase()) || s.description.toLowerCase().includes(skillsSearchQuery.toLowerCase());
                      return matchesCategory && matchesSearch;
                    }).map((sk) => {
                      const isInstalled = activeSkillsCatalog.some((s: any) => s.id === sk.id);
                      return (
                        <div key={sk.id} className="p-2 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-2.5 hover:border-slate-350 transition-all shadow-3xs text-left animate-fade-in">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className={`w-7.5 h-7.5 rounded-lg shrink-0 flex items-center justify-center text-sm border border-slate-105 shadow-3xs ${sk.color}`}>
                              {sk.icon}
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="font-extrabold text-slate-900 block truncate text-[11px] select-text leading-tight">{sk.name}</span>
                              <span className="text-[9px] text-slate-400 block truncate leading-tight mt-0.5">{sk.description}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[8px] bg-slate-100 border border-slate-150 text-slate-500 px-1 rounded-sm font-bold font-sans">
                              {sk.category}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleInstallMarketSkill(sk)}
                              className={`px-1.5 py-0.5 text-[9px] font-black border rounded-md cursor-pointer transition-all active:scale-95 border-none shadow-3xs ${
                                isInstalled 
                                  ? "bg-slate-105 text-slate-500 hover:bg-slate-200" 
                                  : "bg-slate-900 text-white hover:bg-slate-800"
                              }`}
                            >
                              {isInstalled ? "已设" : "安装"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* subtab 2: Installed */}
            {skillsSubTab === "installed" && (
              <div className="space-y-3.5 text-left animate-fade-in">
                <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs leading-relaxed text-slate-500 font-sans shadow-3xs">
                  💡 这里展示实例当前已就绪可用的插件。带有 <span className="text-slate-900 font-black">“市场”</span> 标签的算力服务可以直接在各坐席专家详情面板中为其勾选/热部署开通。
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
                  {activeSkillsCatalog.filter(s =>
                    s.name.toLowerCase().includes(skillsSearchQuery.toLowerCase()) ||
                    s.description.toLowerCase().includes(skillsSearchQuery.toLowerCase())
                  ).map((sk: any) => {
                    const isCustom = sk.isCustom || sk.id.startsWith("neodata_") || sk.id.startsWith("markitdown_") || sk.id.startsWith("westock_") || sk.id.startsWith("imap_") || sk.id.startsWith("excel_");
                    return (
                      <div key={sk.id} className="p-3 border border-slate-200 bg-white rounded-xl space-y-2 shadow-3xs relative animate-fade-in text-left">
                        <div className="flex items-start justify-between">
                          <div className="min-w-0 flex-1">
                            <span className="font-extrabold text-slate-900 block truncate text-xs leading-none">{sk.name}</span>
                            <span className="text-[9px] text-slate-404 font-mono block mt-1">ID: {sk.id}</span>
                          </div>
                          <span className={`text-[8px] border font-black rounded px-1.5 py-0.5 shrink-0 ${
                            isCustom ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-slate-100 border-slate-200 text-slate-500"
                          }`}>
                            {isCustom ? "市场部署" : "内置核心"}
                          </span>
                        </div>

                        <p className="text-[10.5px] leading-relaxed text-slate-500">{sk.description}</p>

                        <div className="border-t border-slate-100 pt-2 flex items-center justify-between">
                          <span className="text-[8.5px] text-slate-405 font-sans">科室分类: <strong className="text-slate-700">{sk.category}</strong></span>
                          {isCustom && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setShowSkillCodeId(showSkillCodeId === sk.id ? null : sk.id)}
                                className="text-[8.5px] text-slate-505 hover:text-slate-900 flex items-center gap-0.5 cursor-pointer bg-transparent border-none"
                              >
                                <Code className="w-3.5 h-3.5 animate-pulse" />
                                <span>{showSkillCodeId === sk.id ? "隐藏代码" : "源码"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSkill(sk.id)}
                                className="text-[8.5px] text-rose-500 hover:text-rose-700 flex items-center gap-0.5 cursor-pointer bg-transparent border-none"
                              >
                                <Trash2 className="w-3" />
                                <span className="text-rose-650 font-black">卸载</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {showSkillCodeId === sk.id && sk.code && (
                          <div className="p-2 bg-slate-950 text-emerald-400 rounded-lg font-mono text-[9px] overflow-x-auto select-text mt-1.5 whitespace-pre border border-slate-800">
                            {sk.code}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: 数据连接器 (ENTERPRISE CONNECTORS) */}
        {hubTab === "connectors" && (
          <div className="p-4 space-y-4 text-left animate-fade-in">
            <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs leading-relaxed text-slate-500 shadow-3xs">
              💡 <strong className="text-slate-705 text-slate-700">系统就绪：</strong>当前沙盒实例已直连底层模拟数据表。任何配有相应接口的数字专员均可在指令流转中实时读写这些通道：
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                { name: "人事考勤系统 Ledger", code: "hr_leave_registry_log", tables: "active_leave_balances, leave_registry_recs", status: "● 已连接" },
                { name: "财务发票报账台 Balance", code: "reimbursement_logs", tables: "reimbursement_limits, invoice_ledger", status: "● 已连接" },
                { name: "IT支撑安全工单 Server", code: "it_ticket_logs", tables: "security_breach_logs, support_recs", status: "● 已连接" },
                { name: "CRM客户关系总表 Pipeline", code: "crm_client_records", tables: "sales_lead_ledger, dynamic_deals", status: "● 已连接" }
              ].map((conn) => (
                <div key={conn.name} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 shadow-3xs text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <span className="font-extrabold text-xs text-slate-900 truncate leading-none">{conn.name}</span>
                    <span className="text-[9px] text-emerald-600 font-bold">{conn.status}</span>
                  </div>
                  <div className="text-[10px] space-y-0.5 font-mono text-slate-500 text-left">
                    <p>主键库表：<strong className="text-indigo-600 font-semibold">{conn.code}</strong></p>
                    <p>元数据表：{conn.tables}</p>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[9px] border-t border-slate-50 mt-1">
                    <span className="text-slate-400">核安全协议：TLS v1.3</span>
                    <span className="text-[8px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded font-bold font-mono">LIVE CONNECTED</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-[10px] leading-relaxed text-indigo-700 space-y-1 block font-sans shadow-3xs text-left">
              <div className="font-black flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                <span>安全合规说明</span>
              </div>
              <p>所有数据操作均具有严密的操作沙箱隔离机制（Secure SQL Container Lock），不会对开发外部 of 生产环境产生误读写影响，保障企业运营合规流转。</p>
            </div>
          </div>
        )}

      </div>

      {/* CREATE DIGITAL EMPLOYEE MODAL DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="add-employee-modal">
          <div className="bg-white border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] rounded-2xl shadow-xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-650 text-indigo-650 text-indigo-600">
                  <UserCheck className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-905 text-slate-900 font-sans">增置企业数字专员 (Delegate Role)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                id="btn-close-modal"
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1 cursor-pointer transition-all"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            {currentEmployeeId !== "emp-boss" ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-12 h-12 bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-xl font-black rounded-full mx-auto select-none">
                  ⚠️
                </div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider font-sans">仅限总经办管理员录入新专员</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-serif max-w-sm mx-auto">
                  根据内控机制规范，左侧面板的全局委派由总经理进行。您当前登录非总经办系统账号，无权在此添加其他岗位的员工档案。
                </p>
                
                <div className="p-3.5 bg-slate-50 border border-slate-200 text-[11px] leading-relaxed text-slate-600 text-left space-y-1.5 rounded-xl">
                  <div className="font-bold text-slate-800 border-b border-slate-100 pb-1 flex items-center justify-between">
                    <span>🌟 想要录入您自己的科员档案？</span>
                    <span className="text-[9px] bg-emerald-600 text-white rounded-md px-2 py-0.5">SELF ACCESS</span>
                  </div>
                  <p>
                    如果您需要为您自己自助生成新岗位账号：请关闭此窗口，随后点击页面右上方的 <strong>【🔑 当前登录: ...】</strong> 按钮，进入 <strong>“注册个人新账号接入”</strong> 标签页即可开通专属科室账号并自动登录！
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 text-xs tracking-wider uppercase font-black py-2.5 cursor-pointer rounded-xl transition-all shadow-sm"
                  >
                    返回工作台
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4" style={{ scrollbarWidth: "thin" }}>
                  {formError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                      ⚠️ {formError}
                    </div>
                  )}

                  {/* Grid 1: Name and Role */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">员工姓名 / Name <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="如：小法、商小智..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        id="input-new-emp-name"
                        className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-medium"
                      />
                      <p className="text-[9px] text-slate-400 mt-1">此名用于群聊中进行 @召集</p>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1 font-sans">对应工种定位 / Role <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="如：法务专属合规官..."
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        id="input-new-emp-role"
                        className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-medium"
                      />
                    </div>
                  </div>

                  {/* Grid 1b: Department and Avatar selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">所属分部部门 / Dept</label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        id="select-new-emp-dept"
                        className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-semibold cursor-pointer"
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
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">角色头像 (Emoji)</label>
                      <div className="flex gap-1 overflow-x-auto py-1">
                        {EMOJI_AVATARS.map((emo) => (
                          <button
                            key={emo}
                            type="button"
                            onClick={() => setAvatar(emo)}
                            className={`text-lg p-1.5 hover:bg-slate-50 border rounded-lg transition-all select-none cursor-pointer ${
                              avatar === emo ? "bg-indigo-50 border-indigo-500 scale-110 shadow-3xs" : "border-transparent"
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
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">自画像言条 (Bio)</label>
                    <textarea
                      rows={2}
                      placeholder="法务专家，负责为您深度审核各方商业纠纷合同与业务合规保障..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      id="textarea-new-emp-bio"
                      className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
                    />
                  </div>

                  {/* Checkboxes: Skills connector */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5 flex items-center justify-between">
                      <span>🔌 对接企业信息系统模块技能</span>
                      <span className="text-[9px] text-slate-400 font-normal font-sans">多选（执行接口接入）</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded-xl p-2.5 max-h-[145px] overflow-y-auto bg-slate-55 bg-slate-50">
                      {activeSkillsCatalog.map((sk: any) => {
                        const checked = skills.includes(sk.id);
                        return (
                          <button
                            type="button"
                            key={sk.id}
                            onClick={() => handleToggleSkill(sk.id)}
                            className={`p-2 rounded-lg bg-white border transition-all text-left cursor-pointer ${
                              checked
                                ? "border-indigo-600 ring-1 ring-indigo-600 shadow-3xs"
                                : "border-slate-200 hover:border-slate-350"
                            }`}
                          >
                            <div className="flex items-start gap-1.5 text-xs">
                              <input
                                type="checkbox"
                                checked={checked}
                                readOnly
                                className="mt-0.5 pointer-events-none accent-indigo-600 rounded-sm"
                              />
                              <div>
                                <p className="font-extrabold text-slate-800 text-[10px]">{sk.name}</p>
                                <p className="text-[9px] text-slate-400 line-clamp-1">{sk.description}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Textarea: Raw Knowledge Base */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1 flex items-center justify-between">
                      <span>📖 专属业务指南文本 / 岗位脑力数据库</span>
                      <span className="text-[10px] text-indigo-600 font-extrabold font-sans">大模型语义对齐</span>
                    </label>
                    <textarea
                      rows={3}
                      placeholder={`在此输入专属业务知识条款。例如：\n【公司合同起草指引】\n1. 凡是大于10万元的合同由法务1日内会审完毕。\n2. 合同中必须包含不可抗力免责权条款。`}
                      value={knowledge}
                      onChange={(e) => setKnowledge(e.target.value)}
                      id="textarea-new-emp-knowledge"
                      className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono text-slate-700"
                    />
                  </div>
                </form>

                {/* Modal Footer actions */}
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-[10px] uppercase font-extrabold tracking-widest text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer shadow-3xs"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isAdding}
                    id="btn-confirm-add-emp"
                    className="px-4 py-2 text-[10px] uppercase font-extrabold tracking-widest text-white bg-slate-900 rounded-lg border border-slate-900 hover:bg-slate-850 transition-all cursor-pointer disabled:opacity-40"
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="edit-employee-assets-modal">
          <div className="bg-white border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] rounded-2xl shadow-xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-105 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-white">更新我本岗的属性资产 ({selectedEmployee.name})</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                id="btn-close-edit-assets-modal"
                className="text-slate-300 hover:text-white hover:bg-white/10 rounded-lg p-1.5 cursor-pointer transition-all"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleUpdateSubmit} className="flex-1 overflow-y-auto p-5 space-y-4" style={{ scrollbarWidth: "thin" }}>
              {editError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg animate-fade-in">
                  ⚠️ {editError}
                </div>
              )}

              {/* Grid 1: Name and Role */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">员工姓名 / Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="员工姓名..."
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    id="input-edit-emp-name"
                    className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-850 font-medium"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">此名用于群聊中进行 @召集与流转</p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1 font-sans">我的岗位角色 / Role <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="如：法务专属合规官..."
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    id="input-edit-emp-role"
                    className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-850 font-medium"
                  />
                </div>
              </div>

              {/* Grid 1b: Department and Avatar selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">所属分部部门 / Dept</label>
                  <select
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    id="select-edit-emp-dept"
                    className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-semibold cursor-pointer"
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
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">角色头像 (Emoji Avatar)</label>
                  <div className="flex gap-1 overflow-x-auto py-1">
                    {EMOJI_AVATARS.map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => setEditAvatar(emo)}
                        className={`text-lg p-1.5 hover:bg-slate-50 border rounded-lg transition-all select-none cursor-pointer ${
                          editAvatar === emo ? "bg-amber-100 border-amber-500 scale-115 shadow-3xs" : "border-transparent"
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
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">本岗自传简介 / Duty Bio</label>
                <textarea
                  rows={2}
                  placeholder="岗位自传限制描述..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  id="textarea-edit-emp-bio"
                  className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
                />
              </div>

              {/* Checkboxes: Skills connector */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5 flex items-center justify-between">
                  <span>🔌 勾接连通我的专属系统模块授权</span>
                  <span className="text-[9px] text-slate-400 font-normal">勾选激活底层逻辑</span>
                </label>
                <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded-xl p-2.5 max-h-[145px] overflow-y-auto bg-slate-50">
                  {activeSkillsCatalog.map((sk: any) => {
                    const checked = editSkills.includes(sk.id);
                    return (
                      <button
                        type="button"
                        key={sk.id}
                        onClick={() => handleToggleEditSkill(sk.id)}
                        className={`p-2 rounded-lg bg-white border transition-all text-left cursor-pointer ${
                          checked
                            ? "border-indigo-600 ring-1 ring-indigo-600 shadow-3xs"
                            : "border-slate-200 hover:border-slate-350"
                        }`}
                      >
                        <div className="flex items-start gap-1.5 text-xs">
                          <input
                            type="checkbox"
                            checked={checked}
                            readOnly
                            className="mt-0.5 pointer-events-none accent-indigo-600 rounded-sm"
                          />
                          <div>
                            <p className="font-extrabold text-slate-850 text-[10px]">{sk.name}</p>
                            <p className="text-[9px] text-slate-400 line-clamp-1">{sk.description}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Textarea: Raw Knowledge Base */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1 flex items-center justify-between">
                  <span>📖 注入本角色专属业务守则指南脑库</span>
                  <span className="text-[9px] text-indigo-600 font-extrabold">大模型自动逻辑对准</span>
                </label>
                <textarea
                  rows={4}
                  placeholder={`写下您所属岗位和科室的判定规范、核保守口说明或者企业规章制度。大语言模型将对齐进行判断。`}
                  value={editKnowledge}
                  onChange={(e) => setEditKnowledge(e.target.value)}
                  id="textarea-edit-emp-knowledge"
                  className="w-full text-xs p-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono text-slate-705"
                />
              </div>
            </form>

            {/* Modal Footer actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-[10px] uppercase font-extrabold tracking-widest text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer shadow-3xs"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleUpdateSubmit}
                disabled={isUpdating}
                id="btn-confirm-edit-emp"
                className="px-4 py-2 text-[10px] uppercase font-extrabold tracking-widest text-slate-900 bg-amber-400 rounded-lg hover:bg-amber-500 transition-all cursor-pointer disabled:opacity-40 shadow-xs"
              >
                {isUpdating ? "正在保存同步..." : "保存我的属性资产"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
