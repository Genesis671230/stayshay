/** Agency types, safe for the browser (no server imports). */
export type AgencyStatus = "pending" | "live" | "paused";
export interface Agency {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email?: string;
  areas?: string;
  homes?: number;
  /** Their XML file. Read every 15 minutes once the agency is live. */
  feedUrl?: string;
  status: AgencyStatus;
  /** What we agreed they pay us, in words ("30% of the fee"). Admin only. */
  deal?: string;
  createdAt: string;
  lastSyncAt?: string;
  lastResult?: string;
  lastOk?: boolean;
}
