export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface User {
  id: string;
  name: string;
}
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export interface AccessLog {
  id: string;
  timestamp: number;
  ip: string;
  userAgent: string;
  providedName: string;
  status: 'success' | 'failed' | 'pending';
  viewed?: boolean; // Track if this success log has already incremented the view count
}
export interface MessageConfig {
  id: string;
  slug: string; // shareable URL part
  creatorId: string;
  recipientFirstName: string;
  recipientLastName: string;
  secretContent: string;
  decoyUrl: string;
  // Controls
  oneTimeView: boolean;
  manualApproval: boolean;
  accessLimit: number; // 0 for unlimited
  // Stats
  viewCount: number;
  attemptCount: number;
  isActive: boolean;
  createdAt: number;
}
export interface PublicAttemptResponse {
  status: 'granted' | 'denied' | 'pending';
  secret?: string;
  redirectUrl?: string;
  message?: string;
  logId?: string;
  id?: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number;
}
export interface MessageState extends MessageConfig {
  logs: AccessLog[];
}