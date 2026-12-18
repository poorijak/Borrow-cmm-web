import type { BorrowRequestTableItem } from "@/feature/admin/requests/types";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";

export default function RequestSubContent({
  request,
}: {
  request: BorrowRequestTableItem;
}) {
  const details = [
    ...(request.equipmentDetail
      ? [
          {
            ...request.equipmentDetail,
            type: "ยืมอุปกรณ์",
            purpose: request.equipmentDetail.purpose,
          },
        ]
      : []),
    ...(request.labDetail
      ? [
          {
            ...request.labDetail,
            type: "จองห้องปฏิบัติการ",
            purpose: request.labDetail.usageDetails,
          },
        ]
      : []),
  ];
  return (
    <Card className="mx-2 my-2.5 gap-0 overflow-hidden py-0 shadow-none">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              {[
                "สถานะ",
                "ประเภทคำขอ",
                "สำหรับวิชา",
                "อาจารย์ที่มอบหมาย",
                "เพื่อใช้ในสำหรับ",
                "สร้างเมื่อ",
                "แก้ไขเมื่อ",
              ].map((label) => (
                <TableHead key={label} className="whitespace-nowrap">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {details.map((detail) => (
              <TableRow key={detail.id}>
                <TableCell>
                  <StatusBadge status={detail.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {detail.type}
                </TableCell>
                <TableCell>{detail.subject?.sujectCode || "-"}</TableCell>
                <TableCell>{detail.teacher?.teacherName || "-"}</TableCell>
                <TableCell className="max-w-96 min-w-48 break-words whitespace-normal">
                  {detail.purpose || "-"}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {detail.createdAt || "-"}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {detail.updatedAt || "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
