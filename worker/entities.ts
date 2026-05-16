import { IndexedEntity, Entity } from "./core-utils";
import type { User, MessageConfig, AccessLog } from "@shared/types";
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
}
export interface MessageState extends MessageConfig {
  logs: AccessLog[];
}
export class MessageEntity extends IndexedEntity<MessageState> {
  static readonly entityName = "message";
  static readonly indexName = "messages";
  static readonly initialState: MessageState = {
    id: "",
    slug: "",
    creatorId: "",
    recipientFirstName: "",
    recipientLastName: "",
    secretContent: "",
    decoyUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    oneTimeView: false,
    manualApproval: false,
    accessLimit: 0,
    viewCount: 0,
    attemptCount: 0,
    isActive: true,
    createdAt: 0,
    logs: []
  };
  async recordAttempt(log: Omit<AccessLog, 'id' | 'timestamp'>): Promise<AccessLog> {
    const newLog: AccessLog = {
      ...log,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    await this.mutate(s => {
      const logs = [newLog, ...s.logs].slice(0, 1000); // Cap logs
      return {
        ...s,
        logs,
        attemptCount: s.attemptCount + 1
      };
    });
    return newLog;
  }
  async incrementView(): Promise<void> {
    await this.mutate(s => ({
      ...s,
      viewCount: s.viewCount + 1,
      isActive: s.oneTimeView ? false : (s.accessLimit > 0 ? (s.viewCount + 1 < s.accessLimit) : true)
    }));
  }
  async approveAttempt(logId: string): Promise<void> {
    await this.mutate(s => ({
      ...s,
      logs: s.logs.map(l => l.id === logId ? { ...l, status: 'success' } : l)
    }));
  }
}