import DocumentsTable from "@/feature/admin/documents/components/documents-table";
import DocumentsHeader from "@/feature/admin/documents/components/documents-header";
import type { DocumentType } from "@/feature/admin/documents/types";
import { getUser } from "@/feature/users/server/user";
import { ROLES } from "@/feature/users/types";

interface DocumentsPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    equipmentId?: string;
    documentType?: string;
  }>;
}

export default async function DocumentsPage({
  searchParams,
}: DocumentsPageProps) {
  const query = await searchParams;
  const canManage = (await getUser())?.role === ROLES.ADMIN;
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  return (
    <div className="space-y-5">
      <DocumentsHeader canManage={canManage} />
      <DocumentsTable
        canManage={canManage}
        filters={{
          page: Number.isSafeInteger(page) && page > 0 ? page : 1,
          limit:
            Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 10,
          equipmentId: query.equipmentId || undefined,
          documentType: (query.documentType || undefined) as
            DocumentType | undefined,
        }}
      />
    </div>
  );
}
