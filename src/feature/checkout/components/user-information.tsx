import InputForm from "@/components/shared/form-input";
import SelectedInput from "@/components/shared/selected-input";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn, getPublicUrl } from "@/lib/utils";
import { BorrowFormValues } from "@/schemas";
import { Upload, X } from "lucide-react";
import Image from "@/components/custom/image";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { useGetUserProfile } from "../hooks/useCheckout";
import PreviewImageModal from "@/components/shared/preview-image-modal";

const UserInformation = () => {
  const [preview, setPreview] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [isOpenPreview, setIsOpenPreview] = useState(false);
  const {
    control,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useFormContext<BorrowFormValues>();

  const { data } = useGetUserProfile();

  const toggle = watch("step1.usedUserProfile");
  const idCardFile = watch("step1.idCardImageFile");
  const idCardImageKey = watch("step1.idCardImageKey");

  const isInitializedRef = useRef(false);

  // Auto-fill on initial load when data is available
  useEffect(() => {
    if (data && !isInitializedRef.current) {
      const currentFullName = getValues("step1.fullName");
      if (!currentFullName) {
        setValue("step1.fullName", data.fullName ?? "");
        setValue("step1.studentId", data.studentId ?? "");
        setValue("step1.phone", data.phone ?? "");
        setValue("step1.email", data.email ?? "");
        setValue("step1.educationLevel", data.educationLevel ?? "");
        setValue("step1.idCardImageKey", data.idCardImage ?? "");
      }
      isInitializedRef.current = true;
    }
  }, [data, setValue, getValues]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (idCardFile instanceof File) {
      const url = URL.createObjectURL(idCardFile);
      setPreview({ url: url, fileName: idCardFile.name });

      return () => URL.revokeObjectURL(url);
    } else if (idCardImageKey) {
      const fileName = idCardImageKey.split("image/")[1] || "id-card-image";

      setPreview({
        url: getPublicUrl(idCardImageKey),
        fileName: fileName,
      });
    } else {
      setPreview(null);
    }
  }, [idCardFile, idCardImageKey]);

  const triggerInputRef = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handelImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setValue("step1.idCardImageFile", file, { shouldDirty: true });

    const url = URL.createObjectURL(file);
    setPreview({ fileName: file.name, url });
  };

  const handleRemoveImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (preview) {
      URL.revokeObjectURL(preview.url);
      setPreview(null);
      setValue("step1.idCardImageFile", undefined as any, {
        shouldDirty: true,
      });
      setValue("step1.idCardImageKey", "", { shouldDirty: true });
      return;
    }
  };

  const educationLevels = [
    {
      id: 101,
      label: "ปริญญาตรี ชั้นปีที่ 1",
    },
    {
      id: 102,
      label: "ปริญญาตรี ชั้นปีที่ 2",
    },
    {
      id: 103,
      label: "ปริญญาตรี ชั้นปีที่ 3",
    },
    {
      id: 104,
      label: "ปริญญาตรี ชั้นปีที่ 4",
    },
    {
      id: 105,
      label: "ปริญญาตรี (ปีอื่นๆ)",
    },
    {
      id: 202,
      label: "ปริญญาเอก",
    },
  ];

  return (
    <div className="spac-y-4">
      <h1 className="text-2xl font-bold">กรอกข้อมูลผู้ยืม</h1>

      <Separator className="my-5" />
      <div className="grid grid-cols-2 gap-5">
        <InputForm
          control={control}
          name="step1.fullName"
          label="ชื่อ-นามสกุล"
          required
          className="col-span-2 md:col-span-1"
          placeholder="สมชาย ใจดี"
        />
        <InputForm
          control={control}
          name="step1.studentId"
          label="รหัสนักศึกษา"
          required
          className="col-span-2 md:col-span-1"
          placeholder="66080xxx"
        />
        <InputForm
          control={control}
          name="step1.phone"
          label="เบอร์โทรศัพท์"
          required
          className="col-span-2 md:col-span-1"
          placeholder="081-xxx-xxxx"
        />
        <InputForm
          control={control}
          name="step1.email"
          label="อีเมลล์"
          required
          className="col-span-2 md:col-span-1"
          placeholder="example@mail.kmutt.ac.th"
        />

        <Controller
          control={control}
          name="step1.educationLevel"
          render={({ field, fieldState }) => {
            const currentValue = educationLevels.find(
              (item) => item.label === field.value,
            );

            return (
              <div className="col-span-2">
                <SelectedInput
                  require
                  data={educationLevels}
                  placeholder="เลือกชั้นปี"
                  renderLabel={(item) => item.label}
                  getUniqueKey={(item) => item.label}
                  label="ชั้นปี"
                  error={fieldState.error}
                  selected={currentValue}
                  onSelected={(item) => field.onChange(item.label)}
                />
                {fieldState.error && (
                  <span className="ml-1 text-[11px] font-medium text-red-500">
                    *{fieldState.error.message}
                  </span>
                )}
              </div>
            );
          }}
        />

        <div className="col-span-2 flex flex-col gap-3">
          <h3 className="text-sm">
            แนบรูปบัตรนักศึกษา <span className="text-red-500">*</span>
          </h3>
          <span className="text-muted-foreground text-xs">
            ชื่อ-นามสกุล ผู้ขอใช้ห้อง ต้องตรงกับบนบัตรนักศึกษา
          </span>
          {preview && preview.url.length > 0 ? (
            <div className="border-border group flex h-9 w-fit items-center gap-3 rounded-md border px-3">
              <div
                onClick={() => setIsOpenPreview(true)}
                className="relative aspect-square size-5 overflow-hidden rounded-md hover:cursor-pointer"
              >
                <Image
                  src={preview.url}
                  fill
                  className="rounded-md object-cover"
                  alt="preview-url"
                />
              </div>
              <p
                onClick={() => setIsOpenPreview(true)}
                className="text-primary w-fit max-w-40 truncate text-sm hover:cursor-pointer"
              >
                {preview.fileName}
              </p>
              <X
                onClick={handleRemoveImage}
                className="text-muted-foreground hover:text-primary size-4 transition-colors duration-75 hover:cursor-pointer"
              />
            </div>
          ) : (
            <div>
              <Input
                ref={fileInputRef}
                onChange={handelImageChange}
                type="file"
                accept="image/*"
                hidden
              />
              <div
                onClick={triggerInputRef}
                className={cn(
                  "text-primary border-border flex h-9 w-24 items-center justify-center gap-2 rounded-md border text-sm hover:cursor-pointer",
                  errors.step1?.idCardImageFile?.message &&
                    "border-destructive text-destructive",
                )}
              >
                <Upload size={14} />
                <span>เพิ่มไฟล์</span>
              </div>
            </div>
          )}

          {errors.step1?.idCardImageFile && (
            <p className="text-destructive text-[11px] font-medium">
              *{String(errors.step1.idCardImageFile.message)}
            </p>
          )}
        </div>

        <div className="col-span-2 flex items-center gap-2 pt-2">
          <Checkbox
            id="userProfile"
            checked={Boolean(toggle)}
            onCheckedChange={(val) =>
              setValue("step1.usedUserProfile", Boolean(val))
            }
          />
          <label
            htmlFor="userProfile"
            className="text-muted-foreground cursor-pointer text-sm select-none"
          >
            บันทึกข้อมูลนี้ไว้ในโปรไฟล์สำหรับการยืมครั้งถัดไป
          </label>
        </div>
      </div>
      <PreviewImageModal
        open={isOpenPreview}
        onOpenChange={setIsOpenPreview}
        previewImageUrl={idCardFile || preview?.url}
      />
    </div>
  );
};

export default UserInformation;
