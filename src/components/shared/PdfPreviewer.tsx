"use client";

import dynamic from "next/dynamic";

const PDFViewer = dynamic(
  () => import("@embedpdf/viewer-react").then((module) => module.PDFViewer),
  {
    ssr: false,
    loading: () => <p role="status">กำลังโหลดตัวอ่าน PDF...</p>,
  },
);

const PdfPreviewer = ({ file }: { file: File }) => {
  return (
    <PDFViewer
      src={file}
      theme={{
        preference: "light",
        accent: "#2563eb",
        light: {
          surface: "#ffffff",
          canvas: "#f5f5f5",
          border: "#e5e7eb",
          text: "#171717",
          hover: "#f3f4f6",
        },
      }}
      style={{ height: "100%", width: "100%" }}
    />
  );
};

export default PdfPreviewer;
