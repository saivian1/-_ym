import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from "dotenv";
import { Employee, SandboxData, ChatMessage, ToolLog, ITTicket, LeaveRequest, ReimbursementItem } from "./src/types.js";

// Load environment variables
dotenv.config();

// Create Express App
const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// -------------------------------------------------------------
// IN-MEMORY DATABASE STATE (RESTORE TO DEFAULTS TO SIMULATE DB)
// -------------------------------------------------------------
let sandboxData: SandboxData = {
  leaves: [
    { id: "lv-1", employeeName: "张强", totalDays: 10, usedDays: 2, availableDays: 8 },
    { id: "lv-2", employeeName: "王莉", totalDays: 10, usedDays: 5, availableDays: 5 },
    { id: "lv-3", employeeName: "李伟", totalDays: 12, usedDays: 0, availableDays: 12 },
    { id: "lv-4", employeeName: "陈旭", totalDays: 15, usedDays: 4, availableDays: 11 }
  ],
  leaveRequests: [
    {
      id: "req-1",
      employeeName: "张强",
      days: 2,
      startDate: "2026-06-01",
      reason: "休年假外出家庭旅游",
      status: "已核准",
      submittedAt: "2026-05-30"
    },
    {
      id: "req-2",
      employeeName: "王莉",
      days: 3,
      startDate: "2026-05-12",
      reason: "回老家处理私事",
      status: "已核准",
      submittedAt: "2026-05-10"
    }
  ],
  reimbursements: [
    {
      id: "rb-1",
      employeeName: "张强",
      category: "餐饮",
      amount: 150,
      reason: "部门研发周会聚餐",
      status: "已发放",
      submittedAt: "2026-06-10"
    },
    {
      id: "rb-2",
      employeeName: "王莉",
      category: "交通",
      amount: 80,
      reason: "拜访客户打车往返",
      status: "待审核",
      submittedAt: "2026-06-12"
    }
  ],
  tickets: [
    {
      id: "tk-1",
      employeeName: "张强",
      title: "需要申请正版 IntelliJ IDEA 授权账号",
      priority: "中",
      status: "处理中",
      submittedAt: "2026-06-13"
    }
  ],
  clients: [
    { id: "c-1", companyName: "领航科技集团", contactPerson: "赵经理", phone: "138-0000-1111", status: "已签约", dealAmount: 500000 },
    { id: "c-2", companyName: "优速网络设计", contactPerson: "钱总", phone: "139-1111-2222", status: "沟通中", dealAmount: 180000 }
  ]
};

const ORIGINAL_DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: "emp-boss",
    name: "张强",
    role: "主管经理",
    avatar: "🤵",
    department: "总经办",
    bio: "我是主管经理张强，负责日常行政监管、销售及CRM大盘审阅和团队业务整体会签管理。",
    skills: ["query_client_info", "search_knowledge_base"],
    knowledge: `【总经办决策条例】
1. CRM客户查看：张强主管拥有企业最高级别的安全权限，可以通过查询 CRM 系统，精准调阅公司的核心客群与商机大合同总额。
2. 费用限额特批：凡单笔金额大于 1000 元的报销单据，均需经由张强经理进行线上手签确认或直接通过助理核准下发。
3. 企业数字化使命：确保每位团队专员都有其对齐的知识文本，以确保通过 LLM 输出内容时符合公司法律、财务和行政安全规定。
4. 拥有最高管理权并可以通过考勤/财务/IT模块核对所有成员。`,
    isCustom: false
  },
  {
    id: "emp-hr",
    name: "小晴",
    role: "人事专员",
    avatar: "👩‍💼",
    department: "人事部",
    bio: "我是人事专员小晴。我精通考勤与休假规定，可以帮您快速查询假期余额、提交请假申请单并自动核准更新系统数据。",
    skills: ["query_leave_balance", "apply_leave", "search_knowledge_base"],
    knowledge: `【扣假及考勤规定】
1. 带薪年假：正式员工工作满一年的均有每年10天基本年假。请假需至少提前24小时通过本平台向小晴直接申请。
2. 事假规范：事假为无薪休假，需要由直属管理和HR共同通过，需在本系统报备。
3. 病假管理：员工可享受每月不超过2天的带薪病假（全薪），需要提供县级及以上医院的诊断诊断或二级及以上门诊挂号小票。
4. 假期有效期：本年度年假和调休额度有效期统一截止到次年4月30日，逾期自动清零作废。`,
    isCustom: false
  },
  {
    id: "emp-finance",
    name: "阿账",
    role: "财务主管",
    avatar: "👨‍💻",
    department: "财务部",
    bio: "我是财务专员阿账。我精通企业内控制度，可以帮您提交各类公务费用开支报销、核度差旅限额、审核原始发票报账要求。",
    skills: ["query_reimbursement_limits", "submit_reimbursement", "search_knowledge_base"],
    knowledge: `【企业财务报销政策汇编】
1. 餐饮宴请：正式商务餐饮宴请单次核度为每人 150 元。本部门内部研发会议及团建聚餐每人每次 80 元为最高报销上限。
2. 出差住宿上限：北京、上海、广州、深圳国内一线城市每日酒店开支报销额度不超过 450 元；杭州、成都、西安等二线城市不超过 300 元。
3. 公务交通报销：火车/高铁仅支持二等座报销；飞机支持经济舱报销。特殊加班或外勤往返打车需要附带行程单截图证明。
4. 时效要求：所有费用产生后的 15 日内必须通过“阿账”或系统报备上传电子底单；超过 15 个自然日的报款将自动拒绝并不予承付。`,
    isCustom: false
  },
  {
    id: "emp-it",
    name: "小极",
    role: "IT网管",
    avatar: "💻",
    department: "技术支持部",
    bio: "我是IT保障管理员小极。我负责故障报修、电脑配置申请、VPN账号开通，能快速为您生成系统技术支持工单。",
    skills: ["create_it_ticket", "get_ticket_status", "search_knowledge_base"],
    knowledge: `【IT技术服务指引】
1. 办公网Wi-Fi：全员办公网络SSID为 'CoWorkAI-Staff'，密码为 'Welcome2026'。来访合作伙伴可连接 'CoWorkAI-Guest' 并扫描二维码网页认证。
2. 软件授权账号：IntelliJ IDEA、Microsoft 365 订阅、Adobe 全家桶及 WebStorm，均需要由直属总监会签并派发IT工单向小极提出申请。
3. 远程接入：居家和出差需要VPN连接企业局域网，密码每 30 天需要重设，且必须配置双因子密保绑定（MFA）。
4. 电子设备报修：显示器、手写板、打印机等硬件异常，可随时呼唤 @小极 并说明具体故障现象以此来立项IT追踪单，我们在2小时内支持上门处理。`,
    isCustom: false
  }
];

let DEFAULT_EMPLOYEES: Employee[] = JSON.parse(JSON.stringify(ORIGINAL_DEFAULT_EMPLOYEES));

let customEmployees: Employee[] = [];

// -------------------------------------------------------------
// DYNAMIC PLUGINS SYSTEM (OPENCLAW-STYLE SKILLS DATABASE & CODES)
// -------------------------------------------------------------
export interface CustomSkill {
  id: string;
  name: string;
  description: string;
  category: "人事" | "财务" | "IT" | "通用" | "自定义";
  parametersJson: string;
  code: string;
  isCustom: boolean;
  ownerId?: string; // Optional owner ID to associate with a specific user/employee
}

const DEFAULT_SKILLS = [
  { id: "query_leave_balance", name: "考勤 - 查询休假余额", description: "核算员工可支配的假期额度以及历史使用记录", category: "人事" },
  { id: "apply_leave", name: "考勤 - 申请请假条", description: "在请假台账上生成审批通过的文件假单", category: "人事" },
  { id: "query_reimbursement_limits", name: "财务 - 报销核算上限", description: "查询餐饮、交通、住宿各项明细的标准限额", category: "财务" },
  { id: "submit_reimbursement", name: "财务 - 提交发报销流程", description: "财务凭证报账结算流水新建入库", category: "财务" },
  { id: "create_it_ticket", name: "技术 - 提技术保障工单", description: "对各种技术软件/硬件异常创建排障维修请求", category: "IT" },
  { id: "get_ticket_status", name: "技术 - 排查IT故障进度", description: "获取并列出当前名下所有申告单的处理流程", category: "IT" },
  { id: "query_client_info", name: "销售 - CRM核心客户定位", description: "模糊检索CRM大盘合同，并得到核心商机金额", category: "通用" },
  { id: "search_knowledge_base", name: "语义 - 对齐专属知识库", description: "加载检索该数字员工的专属内部条款或条例说明", category: "通用" }
];

let customSkills: CustomSkill[] = [
  {
    id: "query_weather",
    name: "通用 - 气象查询插件",
    description: "查询指定城市的当前实时天气预报以及空气指数质量。",
    category: "通用",
    parametersJson: JSON.stringify({
      type: "object",
      properties: {
        location: { type: "string", description: "要查询的城市或地区名称，例如：'北京'、'深圳'、'上海'" }
      },
      required: ["location"]
    }, null, 2),
    code: `(args) => {\n  const city = args.location || "北京";\n  return {\n    success: true,\n    city: city,\n    temperature: "26°C",\n    weather: "晴朗和煦",\n    pm25: 22,\n    formattedText: "【局地气象查询成功】城市“" + city + "”当前气温 26°C，天气：晴朗，空气质量PM2.5数值为 22 (极佳)，由于局地气象温和怡人，建议按原定规划出行或考察。"\n  };\n}`,
    isCustom: true
  },
  {
    id: "query_stock_price",
    name: "财务 - 实时股票估值检索",
    description: "检索主要上市公司当前的每股股票报价与百分比变化。",
    category: "财务",
    parametersJson: JSON.stringify({
      type: "object",
      properties: {
        code: { type: "string", description: "证券代码或中文简称，如 'GOOG'、'腾讯' 或 'NVDA'" }
      },
      required: ["code"]
    }, null, 2),
    code: `(args) => {\n  const symbol = args.code || "GOOG";\n  return {\n    success: true,\n    symbol: symbol,\n    currentPrice: "185.75",\n    change: "+2.14%",\n    formattedText: "【商机走势分析】股票 " + symbol + " 目前盘中报收价为 185.75，当日价格表现为：" + (symbol.toLowerCase().includes("goog") ? "高涨2.14%，估值坚挺。" : "平稳运作，增持预期佳。")\n  };\n}`,
    isCustom: true
  }
];

let INITIAL_CUSTOM_SKILLS_STAMP = JSON.stringify(customSkills);


// Base mock values for restore
const INITIAL_SANDBOX_STAMP = JSON.stringify(sandboxData);

// -------------------------------------------------------------
// GEMINI API UTILITY WITH LAZY INITIALIZATION & ROBUST LOGIC
// -------------------------------------------------------------
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in Settings > Secrets inside the Google AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Map of standard function/tool implementations that mutate state
const sandboxToolsMap: Record<string, (args: any) => any> = {
  query_leave_balance: (args) => {
    const name = args.employeeName || "张强";
    const record = sandboxData.leaves.find(
      (l) => l.employeeName.includes(name) || name.includes(l.employeeName)
    ) || sandboxData.leaves[0];
    return {
      employeeName: record.employeeName,
      totalDays: record.totalDays,
      usedDays: record.usedDays,
      availableDays: record.availableDays,
      formattedText: `【人事查询系统】员工 ${record.employeeName} 假期总计：${record.totalDays} 天，已请假：${record.usedDays} 天，剩余可用年假：${record.availableDays} 天。`
    };
  },
  apply_leave: (args) => {
    const name = args.employeeName || "张强";
    const days = Number(args.days) || 1;
    const startDate = args.startDate || "今天";
    const reason = args.reason || "个人私事处理";

    let record = sandboxData.leaves.find(
      (l) => l.employeeName.includes(name) || name.includes(l.employeeName)
    );
    
    if (!record) {
      // Create new balance profile if doesn't exist
      record = { id: "lv-" + Date.now(), employeeName: name, totalDays: 10, usedDays: 0, availableDays: 10 };
      sandboxData.leaves.push(record);
    }

    if (record.availableDays < days) {
      return {
        success: false,
        error: "额度不足",
        formattedText: `【人事系统警报】申请人 ${record.employeeName} 的年假余额不足！剩余可用年假仅剩 ${record.availableDays} 天，无法申请 ${days} 天请假。`
      };
    }

    // Mutate state
    record.usedDays += days;
    record.availableDays = record.totalDays - record.usedDays;

    const newRequest: LeaveRequest = {
      id: "req-" + Math.floor(Math.random() * 1000000),
      employeeName: record.employeeName,
      days,
      startDate,
      reason,
      status: "已核准" as const,
      submittedAt: new Date().toISOString().split("T")[0]
    };

    sandboxData.leaveRequests.unshift(newRequest);
    return {
      success: true,
      appliedRequest: newRequest,
      leaveBalanceRemaining: record.availableDays,
      formattedText: `【人事审批成功】假条申请已建档并自动核准审批！\n员工：${newRequest.employeeName}\n跨度：自 ${startDate} 起共 ${days} 天\n因由：${reason}\n系统：自动流转至已审批状态，请假额度扣减成功，剩余年假为 ${record.availableDays} 天。`
    };
  },
  query_reimbursement_limits: (args) => {
    const category = args.category || "餐饮类";
    let limitsText = "常规办公杂项采购：在500元以内可以直接提财务流转；超出需要提前在采购部门报备。";
    if (category.includes("餐饮") || category.includes("吃")) {
      limitsText = "餐饮类报销：个人加班晚餐津贴限额单日最高25元；外部商务业务请客招待上限 150 元/人（需发票及随同名册）；内部研发部门定期聚餐 80 元/人。";
    } else if (category.includes("交通") || category.includes("打车") || category.includes("差旅")) {
      limitsText = "交通及出差类标准：飞机票只限购买普通经济舱，高铁卧车或硬座报销，仅二等座可直接实报实销。加班在晚上21:30之后的因公打车可实报。";
    } else if (category.includes("住宿") || category.includes("酒店")) {
      limitsText = "出差住宿标准：国内超一线城市限制开支每日 450 元，普通省会和地区城市酒店不能超过每天 300 元，超支部分需要自负或提供特殊豁免单。";
    }
    return {
      category,
      limits: limitsText,
      formattedText: `【财务审计条例】关于${category}的标准限额如下: ${limitsText}`
    };
  },
  submit_reimbursement: (args) => {
    const name = args.employeeName || "张强";
    const category = args.category || "常规开支";
    const amount = Number(args.amount) || 120;
    const reason = args.reason || "因公开支报销";

    const newItem: ReimbursementItem = {
      id: "rb-" + Math.floor(Math.random() * 1000000),
      employeeName: name,
      category,
      amount,
      reason,
      status: "已过审" as const,
      submittedAt: new Date().toISOString().split("T")[0]
    };

    sandboxData.reimbursements.unshift(newItem);

    return {
      success: true,
      reimbursement: newItem,
      formattedText: `【财务审批中心】报销流水录入并直接通过系统智能内控检查！\n报销单号：${newItem.id}\n科目：${category} | 报销额度：￥${amount} 元\n备注：${reason}\n状态：系统已审核过审，已列入下周首个工作日集中打款发放指令。`
    };
  },
  create_it_ticket: (args) => {
    const name = args.employeeName || "张强";
    const title = args.title || "设备问题申诉";
    const priority = (args.priority || "中") as any;

    const newTicket: ITTicket = {
      id: "tk-" + Math.floor(Math.random() * 1000000),
      employeeName: name,
      title,
      priority,
      status: "处理中" as const,
      submittedAt: new Date().toISOString().split("T")[0]
    };

    sandboxData.tickets.unshift(newTicket);

    return {
      success: true,
      ticket: newTicket,
      formattedText: `【IT保障服务台】工单创建成功！\n工单标识：${newTicket.id}\n保障请求：${title}\n评级等级：[${priority}]\n网管团队将在接下来的20分钟内安排工程师介入排障排查。`
    };
  },
  get_ticket_status: (args) => {
    const name = args.employeeName || "张强";
    const records = sandboxData.tickets.filter((t) => t.employeeName.includes(name) || name.includes(t.employeeName));
    const listText = records.map(r => `● [工单号 ${r.id}] ${r.title} ${r.submittedAt} (状态:${r.status}, 优先级:${r.priority})`).join("\n");
    return {
      employeeName: name,
      count: records.length,
      tickets: records,
      formattedText: records.length > 0 
        ? `【IT支持工单日志】发现 ${name} 归档中的历史工单共计 ${records.length} 个:\n${listText}`
        : `【IT支持系统反馈】未检索到员工 ${name} 存在任何正处于排队处理中的工单记录。`
    };
  },
  query_client_info: (args) => {
    const query = args.companyName || "";
    const matched = sandboxData.clients.filter(
      (c) => c.companyName.includes(query) || c.contactPerson.includes(query)
    );
    const resultText = matched.map(m => `● ${m.companyName} | 负责人: ${m.contactPerson} (${m.phone}) | 关系: [${m.status}] | 意向额: ${m.dealAmount}元`).join("\n");
    return {
      query,
      count: matched.length,
      clients: matched,
      formattedText: matched.length > 0
        ? `【CRM客户系统检索】与 ${query} 关联的客户资料如下:\n${resultText}`
        : `【CRM客户系统反馈】查无任何与关键词“${query}”匹配的商机与客户记录。`
    };
  },
  search_knowledge_base: (args) => {
    const query = args.query || "";
    return {
      query,
      formattedText: `【内部文档语义搜索】正在针对关键词 “${query}” 调配匹配段落... 已成功调拨公司制度数据库相应条款进行强化对齐。`
    };
  }
};

// Tool specifications mapping connected skills to Gemini Function declarations
const skillToDeclarationsMap: Record<string, FunctionDeclaration> = {
  query_leave_balance: {
    name: "query_leave_balance",
    description: "查询员工个人在考勤系统中剩余的年假跟休假假期天数余额。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeName: {
          type: Type.STRING,
          description: "申请查询的员工姓名。一般为‘当前员工’或正在对话的‘张强’。"
        }
      },
      required: ["employeeName"]
    }
  },
  apply_leave: {
    name: "apply_leave",
    description: "在人事休假审批数据库中，提交请假时间、天数和请假原因以新建请假条。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeName: {
          type: Type.STRING,
          description: "需要申请请假的员工姓名。默认使用‘当前员工’或‘张强’。"
        },
        days: {
          type: Type.INTEGER,
          description: "请假天数（天），通常是整数。"
        },
        startDate: {
          type: Type.STRING,
          description: "请假起算的具体日期，例如 '2026-06-25' 或 '明天'。"
        },
        reason: {
          type: Type.STRING,
          description: "请请假的具体说明和原因。"
        }
      },
      required: ["employeeName", "days", "startDate", "reason"]
    }
  },
  query_reimbursement_limits: {
    name: "query_reimbursement_limits",
    description: "查询企业财务报销政策针对某一品类（如餐饮宴请、打车交通、酒店住宿等）的核销标准额度。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: "希望核查的具体报销科目。例如 '餐饮'，'交通'，'打车'，'住宿' 等。"
        }
      },
      required: ["category"]
    }
  },
  submit_reimbursement: {
    name: "submit_reimbursement",
    description: "让阿账向企业财务凭证账目中报备录入一笔真实的原始报销单数据。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeName: {
          type: Type.STRING,
          description: "报销提交人姓名。默认‘当前员工’或‘张强’。"
        },
        category: {
          type: Type.STRING,
          description: "费用的报销科目。可以是 '餐饮'、'交通'、'住宿' 或 '其它办公设备' 之一。"
        },
        amount: {
          type: Type.NUMBER,
          description: "要核准提取并打款的金额数值，以人民币（元）为单位。"
        },
        reason: {
          type: Type.STRING,
          description: "关于这笔采购或行政开支产生的原由以及客户名字。"
        }
      },
      required: ["employeeName", "category", "amount", "reason"]
    }
  },
  create_it_ticket: {
    name: "create_it_ticket",
    description: "IT故障保障系统后台开出报障维修工单，请求专业IT维护工程师排除日常PC机或办公外设软件崩溃。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeName: {
          type: Type.STRING,
          description: "故障上报故障人姓名。默认‘当前员工’或‘张强’。"
        },
        title: {
          type: Type.STRING,
          description: "软硬件故障状态、设备无法上网等一句话问题主体描述（如“网络连接异常断开”、“打印机死机”）。"
        },
        priority: {
          type: Type.STRING,
          description: "工单的紧急安全级别，必填。取值只能是以下四者之一：'低'，'中'，'高'，'紧急'。"
        }
      },
      required: ["employeeName", "title", "priority"]
    }
  },
  get_ticket_status: {
    name: "get_ticket_status",
    description: "进入公司工单日志中查询获取该员工提交过的全部工单的运行及修复状态与工程师排期。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeName: {
          type: Type.STRING,
          description: "被查询员工的姓名。"
        }
      },
      required: ["employeeName"]
    }
  },
  query_client_info: {
    name: "query_client_info",
    description: "对企业CRM关联客户表展开模糊搜索，查询客户负责人姓名职务、成交金额，并以此得出商机谈判情况。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        companyName: {
          type: Type.STRING,
          description: "公司名称或企业客户联系人的部分中文或拼音字词।"
        }
      },
      required: ["companyName"]
    }
  },
  search_knowledge_base: {
    name: "search_knowledge_base",
    description: "检索和过滤该数字员工所连接的具体业务手册、知识指南，用以给员工答复加盖法理印章。",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "查询的问题关键字。"
        }
      },
      required: ["query"]
    }
  }
};

// -------------------------------------------------------------
// ENDPOINTS
// -------------------------------------------------------------

// 1. Get List of Digital Employees
app.get("/api/employees", (req, res) => {
  res.json({
    defaults: DEFAULT_EMPLOYEES,
    custom: customEmployees,
    all: [...DEFAULT_EMPLOYEES, ...customEmployees]
  });
});

// 2. Add a Custom Digital Employee with connected skills and knowledge base
app.post("/api/employees", (req, res) => {
  const { name, role, department, avatar, bio, skills, knowledge } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: "数字员工的“姓名”与“角色”为必填字段" });
  }

  const newEmployee: Employee = {
    id: "emp-custom-" + Date.now(),
    name,
    role,
    avatar: avatar || "🤖",
    department: department || "自定义部门",
    bio: bio || `我是${name}，在公司担任${role}，非常乐意通过我的一流技能辅助您的日常工作。`,
    skills: skills || [],
    knowledge: knowledge || "暂无特定专属业务文档库配置。",
    isCustom: true
  };

  customEmployees.push(newEmployee);
  res.json({ success: true, employee: newEmployee });
});

// Update an existing employee (either default or custom) details
app.post("/api/employees/update", (req, res) => {
  const { id, name, role, department, avatar, bio, skills, knowledge } = req.body;
  if (!id) {
    return res.status(400).json({ error: "更新员工需要提供‘id’字段" });
  }

  // Find in DEFAULT_EMPLOYEES first
  let emp = DEFAULT_EMPLOYEES.find((e) => e.id === id);
  if (!emp) {
    // Find in customEmployees
    emp = customEmployees.find((e) => e.id === id);
  }

  if (!emp) {
    return res.status(404).json({ error: `未找到ID为 ${id} 的员工` });
  }

  // Mutate properties
  if (name !== undefined) emp.name = name;
  if (role !== undefined) emp.role = role;
  if (department !== undefined) emp.department = department;
  if (avatar !== undefined) emp.avatar = avatar;
  if (bio !== undefined) emp.bio = bio;
  if (skills !== undefined) emp.skills = skills;
  if (knowledge !== undefined) emp.knowledge = knowledge;

  res.json({ success: true, employee: emp });
});

// 3. Reset Sandbox Database States
app.post("/api/sandbox/reset", (req, res) => {
  sandboxData = JSON.parse(INITIAL_SANDBOX_STAMP);
  customEmployees = [];
  DEFAULT_EMPLOYEES = JSON.parse(JSON.stringify(ORIGINAL_DEFAULT_EMPLOYEES));
  customSkills = JSON.parse(INITIAL_CUSTOM_SKILLS_STAMP);
  res.json({ success: true, sandboxData });
});

// 4. Retrieve Current Sandbox DB states
app.get("/api/sandbox", (req, res) => {
  res.json(sandboxData);
});

// 4b. GET Unified Skills Catalog (Defaults + Custom Plugins)
app.get("/api/skills", (req, res) => {
  const { ownerId } = req.query;
  // If ownerId is provided, we can return either global custom skills or skills belonging to this owner
  const filteredCustom = ownerId 
    ? customSkills.filter(s => !s.ownerId || s.ownerId === ownerId)
    : customSkills;

  res.json({
    defaults: DEFAULT_SKILLS,
    custom: filteredCustom,
    all: [...DEFAULT_SKILLS, ...filteredCustom]
  });
});

// 4c. POST Create / Upload new dynamic custom skill
app.post("/api/skills", (req, res) => {
  const { id, name, description, category, parametersJson, code, ownerId } = req.body;
  
  if (!id || !name || !description) {
    return res.status(400).json({ error: "创建/上传技能必须填写唯一ID、服务名称以及业务描述" });
  }

  const targetId = id.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
  
  // Check default skills conflict
  const isDefault = DEFAULT_SKILLS.some(s => s.id === targetId);
  if (isDefault) {
    return res.status(400).json({ error: `技能ID [${targetId}] 与平台固有核心系统技能冲突，请更换唯一英文ID` });
  }

  const existingIndex = customSkills.findIndex(s => s.id === targetId && (!ownerId || s.ownerId === ownerId));
  
  const updatedSkill: CustomSkill = {
    id: targetId,
    name: name.trim(),
    description: description.trim(),
    category: category || "自定义",
    parametersJson: parametersJson || "{}",
    code: code || "() => { return { success: true } }",
    isCustom: true,
    ownerId: ownerId || undefined
  };

  if (existingIndex >= 0) {
    customSkills[existingIndex] = updatedSkill;
    
    // Auto-bind to employee skills list if ownerId provided
    if (ownerId) {
      const emp = DEFAULT_EMPLOYEES.find(e => e.id === ownerId) || customEmployees.find(e => e.id === ownerId);
      if (emp && !emp.skills.includes(targetId)) {
        emp.skills.push(targetId);
      }
    }
    
    return res.json({ success: true, overwrite: true, skill: updatedSkill });
  }

  customSkills.push(updatedSkill);

  // Auto-bind to employee skills list if ownerId provided
  if (ownerId) {
    const emp = DEFAULT_EMPLOYEES.find(e => e.id === ownerId) || customEmployees.find(e => e.id === ownerId);
    if (emp && !emp.skills.includes(targetId)) {
      emp.skills.push(targetId);
    }
  }

  res.json({ success: true, skill: updatedSkill });
});

// 4d. POST Delete Custom dynamic skill and unbind from employees
app.post("/api/skills/delete", (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: "删除技能需要提供 'id' 标识" });
  }

  customSkills = customSkills.filter(s => s.id !== id);
  
  // Unbind this skill from all default or custom employees
  DEFAULT_EMPLOYEES.forEach(e => {
    e.skills = e.skills.filter(s => s !== id);
  });
  customEmployees.forEach(e => {
    e.skills = e.skills.filter(s => s !== id);
  });

  res.json({ success: true, id });
});

// Helper: Custom Knowledge matches keywords to return snippet if requested via tools
function queryKnowledgeSnippet(employee: Employee, query: string): string {
  if (!employee.knowledge) return "无相关档案。";
  // Just return the knowledge of this employee
  return `员工内部专业规则数据库存档: \n${employee.knowledge}`;
}

// 5. Chat & Multi-Agent routing mechanism with @mentions
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "消息输入不能为空！" });
  }

  const allEmployees = [...DEFAULT_EMPLOYEES, ...customEmployees];

  // Search for @mention in the user's message
  // E.g. "@小晴 帮我请假2天" or "@阿账"
  let targetEmployee: Employee | null = null;
  for (const emp of allEmployees) {
    if (message.includes(`@${emp.name}`)) {
      targetEmployee = emp;
      break;
    }
  }

  // If no employee was mentioned manually, let's see if the text contains keywords that match employees or skills
  if (!targetEmployee) {
    const textLower = message.toLowerCase();
    if (textLower.includes("假") || textLower.includes("年假") || textLower.includes("休假")) {
      targetEmployee = allEmployees.find(e => e.id === "emp-hr") || null;
    } else if (textLower.includes("报销") || textLower.includes("发票") || textLower.includes("限额")) {
      targetEmployee = allEmployees.find(e => e.id === "emp-finance") || null;
    } else if (textLower.includes("工单") || textLower.includes("极") || textLower.includes("wifi") || textLower.includes("电脑")) {
      targetEmployee = allEmployees.find(e => e.id === "emp-it") || null;
    }
  }

  // If still no employee, let general system bot assist
  if (!targetEmployee) {
    return res.json({
      reply: `您好！我是 **CoWorkAI** 全员助手 🤖。\n\n目前支持使用 **@机制** 精准呼唤专业的部门数字员工来为您流转业务。例如：\n\n● **@小晴** (人事)：你可以输入 “@小晴 我还有多少年假？” 或 “@小晴 帮我请假2天自下周起，因为体检”\n● **@阿账** (财务)：你可以输入 “@阿账 餐饮报销的标准是多少？” 或 “@阿账 帮我报销120块加班费”\n● **@小极** (IT)：你可以输入 “@小极 帮我建一个工单，电脑屏幕不亮了”\n\n您也可以在左侧面板 **【数字员工中心】** 添加新的专业员工，连接对应的业务系统技能与专属知识档案！`,
      toolLogs: [],
      senderName: "CoWorkAI助手",
      senderAvatar: "🤖",
      senderRole: "智能总管",
      updatedSandbox: sandboxData
    });
  }

  const activeEmployee = targetEmployee; // non-null alias
  const toolLogs: ToolLog[] = [];

  try {
    const ai = getGeminiClient();

    // 1. Prepare Tools dynamically depending on employee skills
    const declarations: FunctionDeclaration[] = [];
    for (const skillId of activeEmployee.skills) {
      const decl = skillToDeclarationsMap[skillId];
      if (decl) {
        declarations.push(decl);
      } else {
        // Find in customSkills
        const cSkill = customSkills.find(s => s.id === skillId);
        if (cSkill) {
          try {
            const parsedParams = JSON.parse(cSkill.parametersJson);
            declarations.push({
              name: cSkill.id,
              description: cSkill.description,
              parameters: parsedParams
            });
          } catch (e: any) {
            // Fallback parameters schema if invalid config loaded
            declarations.push({
              name: cSkill.id,
              description: cSkill.description,
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "查询参数" }
                },
                required: ["query"]
              }
            });
          }
        }
      }
    }

    // 2. Build system instruction with employee identity, bio, and strict knowledge base context
    const employeeContextPrompt = `You are ${activeEmployee.name}, the "${activeEmployee.role}" in the "${activeEmployee.department}" department.
Bio: "${activeEmployee.bio}"

You possess the following corporate knowledge, which is highly confidential and authoritative. When responding to questions, prioritize using this information.
--- KNOWLEDGE BASE START ---
${activeEmployee.knowledge}
--- KNOWLEDGE BASE END ---

INSTRUCTIONS:
- You must speak in a extremely polite, professional Chinese enterprise manager tone (专业、礼貌、温和的职场风格).
- Keep your answers highly accurate. If the user asks about leaves, reimbursments or IT issues, ALWAYS check if there are tools available. Use them to execute real actions and fetch real data first!
- Do not make up fake data or guess about database state. If the user asks about leave days or submits an action, utilize your tools (e.g. 'query_leave_balance', 'apply_leave', etc.) immediately.
- Once you execute a tool, write a warm, clear conclusion confirming that the action was successfully verified/logged on the system, citing the actual numbers/results returned by the tool output.
- Avoid mentioning internal parameters, JSON fields, or the word 'function_call' to the end user.
- If no tools apply, answer conversationally using your bio and knowledge base.
- If you need to make queries for '当前员工' or '张强', run the tools using '张强' as the name parameter.`;

    // Initialize content stream of dialogues
    // Convert history messages into structured parts
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      // Just keep last 6 turns to avoid bloated payloads
      const slicedHistory = history.slice(-6);
      for (const turn of slicedHistory) {
         if (turn.sender === "user") {
           contents.push({ role: "user", parts: [{ text: turn.text }] });
         } else {
           contents.push({ role: "model", parts: [{ text: turn.text }] });
         }
      }
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    let loopCount = 0;
    const maxLoops = 3;
    let finalAnswer = "";

    // Run active model execution loop until no tools are requested
    while (loopCount < maxLoops) {
      loopCount++;

      const generateConfig: any = {
        systemInstruction: employeeContextPrompt,
        temperature: 0.2, // lower temperature for precision
      };

      if (declarations.length > 0) {
        generateConfig.tools = [{ functionDeclarations: declarations }];
      }

      // Execute GenerateContent
      const geminiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: generateConfig
      });

      const functionCalls = geminiResponse.functionCalls;

      if (functionCalls && functionCalls.length > 0) {
        // Appending the model's tool calls turn to conversation
        const modelParts: any[] = [];
        for (const call of functionCalls) {
          modelParts.push({
            functionCall: {
              name: call.name,
              args: call.args
            }
          });
        }
        contents.push({ role: "model", parts: modelParts });

        // Process each function call
        const toolParts: any[] = [];
        for (const call of functionCalls) {
          const { name, id } = call;
          const args = call.args as any;
          const matchedTool = sandboxToolsMap[name];
          
          let toolResult: any;
          let logStatus: "success" | "failed" = "success";

          if (matchedTool) {
            try {
              // Retrieve special context if searching knowledge
              if (name === "search_knowledge_base") {
                toolResult = matchedTool({ query: args?.query });
                toolResult.resultText = queryKnowledgeSnippet(activeEmployee, args?.query || "");
              } else {
                toolResult = matchedTool(args);
              }
            } catch (err: any) {
              logStatus = "failed";
              toolResult = { success: false, error: err.message };
            }
          } else {
            // Check dynamic customSkills
            const cSkill = customSkills.find(s => s.id === name);
            if (cSkill) {
              try {
                // Safely evaluate raw script string or arrow function code block
                let evaluator: any;
                try {
                  evaluator = eval(cSkill.code);
                } catch (pe) {
                  evaluator = new Function("args", `return (${cSkill.code})(args)`);
                }

                if (typeof evaluator === "function") {
                  toolResult = evaluator(args);
                } else {
                  toolResult = eval(`(function(args) { return ${cSkill.code} })(${JSON.stringify(args)})`);
                }

                if (toolResult && typeof toolResult === "object") {
                  if (!toolResult.formattedText) {
                    toolResult.formattedText = `【${cSkill.name}】动态逻辑调用成功。输入参数信息: ${JSON.stringify(args)}，执行结果: ${JSON.stringify(toolResult)}`;
                  }
                } else {
                  toolResult = {
                    success: true,
                    result: toolResult,
                    formattedText: `【${cSkill.name}】动态代码已触发，返回结果为: ${String(toolResult)}`
                  };
                }
              } catch (err: any) {
                logStatus = "failed";
                toolResult = {
                  success: false,
                  error: err.message,
                  formattedText: `【${cSkill.name}】动态逻辑异常未完成！系统代码诊断报错: ${err.message}`
                };
              }
            } else {
              logStatus = "failed";
              toolResult = { success: false, error: `技能 ${name} 尚未对接成功，技术部正紧急抢修调配。` };
            }
          }

          // Register Tool Logs to display visually in client UI
          const desc = skillToDeclarationsMap[name]?.description || customSkills.find(s => s.id === name)?.description || name;
          toolLogs.push({
            id: "tl-" + Math.floor(Math.random() * 1000000),
            toolName: name,
            toolDisplayName: desc.split("。")[0] || name,
            status: logStatus,
            args,
            result: toolResult
          });

          toolParts.push({
            functionResponse: {
              name,
              response: toolResult
            }
          });
        }

        // Add the tool results to history for next model turn
        contents.push({ role: "user", parts: toolParts });

      } else {
        // No function calls, this is the final conversational answer
        finalAnswer = geminiResponse.text || "优秀的。我已经为您处理完毕。";
        break;
      }
    }

    if (!finalAnswer) {
      finalAnswer = "我已经成功为您流转、调用了业务系统后台支持！具体更改详情如系统日志所示。如果有其它疑问，随时唤醒我。";
    }

    res.json({
      reply: finalAnswer,
      toolLogs,
      senderName: activeEmployee.name,
      senderAvatar: activeEmployee.avatar,
      senderRole: `${activeEmployee.department} · ${activeEmployee.role}`,
      targetEmployeeId: activeEmployee.id,
      updatedSandbox: sandboxData
    });

  } catch (error: any) {
    console.error("Gemini Multi-Agent Loop Error:", error);
    res.json({
      reply: `⚠️ 【平台中枢通信故障】抱歉！向 **@${activeEmployee.name}** 发起技能调配时出现错误。\n\n**原因**: ${error.message || "未知错误"}\n\n请点击下方系统沙箱中的“重置环境”按钮刷新会话，或者检查 **Settings > Secrets** 的 GEMINI_API_KEY 变量是否成功绑定。`,
      toolLogs: [],
      senderName: activeEmployee.name,
      senderAvatar: activeEmployee.avatar,
      senderRole: `${activeEmployee.department} · ${activeEmployee.role}`,
      targetEmployeeId: activeEmployee.id,
      updatedSandbox: sandboxData
    });
  }
});

// -------------------------------------------------------------
// VITE AND STATIC SERVING MIDDLEWARE
// -------------------------------------------------------------
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Setup Vite Server Middleware in Dev environment
    console.log("Starting full-stack server under DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files compiled inside /dist folder under PRODUCTION mode
    console.log("Starting full-stack server under PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CoWorkAI Server is running flawlessly at http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to bootstrap full-stack server:", err);
});
