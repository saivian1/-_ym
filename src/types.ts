export interface Employee {
  id: string;
  name: string;
  role: string;
  avatar: string;
  department: string;
  bio: string;
  skills: string[]; // Connected skill IDs
  knowledge: string; // Plaintext knowledge base
  isCustom: boolean;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  category: "人事" | "财务" | "IT" | "通用";
}

export interface ToolLog {
  id: string;
  toolName: string;
  toolDisplayName: string;
  status: "running" | "success" | "failed";
  args: Record<string, any>;
  result?: any;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  senderName: string;
  senderAvatar?: string;
  senderRole?: string;
  text: string;
  timestamp: string;
  toolLogs?: ToolLog[];
  targetEmployeeId?: string;
}

export interface LeaveBalance {
  id: string;
  employeeName: string;
  totalDays: number;
  usedDays: number;
  availableDays: number;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  days: number;
  startDate: string;
  reason: string;
  status: "待审批" | "已核准" | "已拒绝";
  submittedAt: string;
}

export interface ReimbursementItem {
  id: string;
  employeeName: string;
  category: string;
  amount: number;
  reason: string;
  status: "待审核" | "已过审" | "已发放";
  submittedAt: string;
}

export interface ITTicket {
  id: string;
  employeeName: string;
  title: string;
  priority: "低" | "中" | "高" | "紧急";
  status: "待处理" | "处理中" | "已解决";
  submittedAt: string;
}

export interface ClientInfo {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  status: "潜在客户" | "沟通中" | "已签约" | "流失";
  dealAmount: number;
}

export interface SandboxData {
  leaves: LeaveBalance[];
  leaveRequests: LeaveRequest[];
  reimbursements: ReimbursementItem[];
  tickets: ITTicket[];
  clients: ClientInfo[];
}
