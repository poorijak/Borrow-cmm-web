"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AxiosError } from "axios";

interface RejectRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReject: (remark: string) => Promise<void>;
  isPending?: boolean;
  type: "equipment" | "laboratory";
}

const RejectRequestModal = ({
  open,
  onOpenChange,
  onReject,
  isPending = false,
  type,
}: RejectRequestModalProps) => {
  const requestLabel =
    type === "equipment" ? "คำขอยืมอุปกรณ์" : "คำขอจองห้องปฏิบัติการ";
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");

  const handleReject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const remark = rejectReason.trim();
    if (!remark) {
      setRejectError("กรุณาระบุเหตุผลที่ไม่อนุมัติ");
      return;
    }
    setRejectError("");
    try {
      await onReject(remark);
      onOpenChange(false);
      setRejectReason("");
    } catch (error) {
      const message =
        error instanceof AxiosError ? error.response?.data?.message : undefined;
      setRejectError(
        typeof message === "string"
          ? message
          : "ไม่สามารถอัปเดตสถานะได้ กรุณาลองใหม่",
      );
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    if (!nextOpen) {
      setRejectReason("");
      setRejectError("");
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form
          onSubmit={handleReject}
          className="space-y-5"
          aria-busy={isPending}
        >
          <DialogHeader>
            <DialogTitle>ไม่อนุมัติ{requestLabel}</DialogTitle>
            <DialogDescription>
              กรุณาระบุเหตุผลก่อนยืนยันการไม่อนุมัติคำขอนี้
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor={`${type}-reject-reason`}>เหตุผลที่ไม่อนุมัติ</Label>
            <Textarea
              id={`${type}-reject-reason`}
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              placeholder="ระบุเหตุผลที่ไม่อนุมัติ"
              className="min-h-28"
              disabled={isPending}
              aria-required="true"
              aria-invalid={!!rejectError}
              aria-describedby={
                rejectError ? `${type}-reject-error` : undefined
              }
            />
            {rejectError && (
              <p
                id={`${type}-reject-error`}
                role="alert"
                className="text-destructive text-sm"
              >
                {rejectError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              ยกเลิก
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : "ยืนยันไม่อนุมัติ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RejectRequestModal;
