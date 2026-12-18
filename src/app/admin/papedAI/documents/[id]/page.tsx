import DocumentInfo from "@/feature/admin/documents/components/document-info";

interface DocumentPageProps {
  params: Promise<{ id: string }>;
}

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { id } = await params;

  return <DocumentInfo id={id} />;
}
