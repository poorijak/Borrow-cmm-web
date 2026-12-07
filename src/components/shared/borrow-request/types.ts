import type { ApproveRequest } from "@/common/types";
export interface RequestApprovalAction {
  type: "equipment" | "laboratory";
  status: ApproveRequest;
  remark?: string;
}
export type HandleUpdateStatusDetail = (
  action: RequestApprovalAction,
) => Promise<void>;

export interface RequestUsageUStatus {
  id: string;
  type: "equipment" | "laboratory";
  action: "start" | "complete";
}
