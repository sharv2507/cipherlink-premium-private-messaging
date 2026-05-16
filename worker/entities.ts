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
  async markViewed(logId: string): Promise<boolean> {
    let wasUpdated = false;
    await this.mutate(s => {
      const logIndex = s.logs.findIndex(l => l.id === logId);
      if (logIndex === -1) return s;
      const log = s.logs[logIndex];
      // Only increment if it's a success and hasn't been counted as a view yet
      if (log.status === 'success' && !log.viewed) {
        const nextViewCount = s.viewCount + 1;
        let isActive = s.isActive;
        // Atomic expiration check
        if (s.oneTimeView && nextViewCount >= 1) isActive = false;
        if (s.accessLimit > 0 && nextViewCount >= s.accessLimit) isActive = false;
        const updatedLogs = [...s.logs];
        updatedLogs[logIndex] = { ...log, viewed: true };
        wasUpdated = true;
        return {
          ...s,
          viewCount: nextViewCount,
          isActive,
          logs: updatedLogs
        };
      }
      return s;
    });
    return wasUpdated;
  }
  async approveAttempt(logId: string): Promise<void> {
    await this.mutate(s => ({
      ...s,
      logs: s.logs.map(l => l.id === logId ? { ...l, status: 'success' } : l)
    }));
  }
}