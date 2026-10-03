import React, { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { getPublicUrl } from "@/lib/utils";
import CustomImage from "../custom/image";

interface PreviewImageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  previewImageUrl?: Blob | string | null;
}

const PreviewImageModal = ({
  open,
  onOpenChange,
  previewImageUrl,
}: PreviewImageModalProps) => {
  const resolveSrc = useMemo(() => {
    if (!previewImageUrl) return null;
    if (typeof previewImageUrl === "string") {
      if (
        previewImageUrl.startsWith("http://") ||
        previewImageUrl.startsWith("https://") ||
        previewImageUrl.startsWith("blob:") ||
        previewImageUrl.startsWith("data:") ||
        previewImageUrl.startsWith("/")
      ) {
        return previewImageUrl;
      }
      return getPublicUrl(previewImageUrl);
    }

    return previewImageUrl;
  }, [previewImageUrl]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="bg-muted relative aspect-square w-full overflow-hidden rounded-md">
          {resolveSrc && (
            <CustomImage
              src={resolveSrc}
              fill
              className="object-contain"
              alt="imagePreview"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewImageModal;
