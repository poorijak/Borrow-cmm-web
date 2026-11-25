import React, { useState } from "react";
import {
  PDFViewer,
  ToolbarItem,
  usePDFViewer,
  type Viewer,
} from "@embedpdf/viewer-react";

const PdfPreviewer = ({ file }: { file: File }) => {
  const [viewer, setViewer] = useState<Viewer | null>(null);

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
      onReady={setViewer}
      style={{ height: "100%", width: "100%" }}
    />
  );
};

export default PdfPreviewer;
