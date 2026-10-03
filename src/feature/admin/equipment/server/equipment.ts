import api from "@/lib/axios";
import {
  CreateEquipmentTagValue,
  EquipmentFormValue,
  EquipmentRequest,
} from "@/schemas";
import {
  ActiveStatus,
  EquipmentTagStatus,
  uploadImageResponse,
} from "@/common/types";
import { EquipmentResponse } from "@/feature/equipment/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface UpdateStatusValue {
  id: string;
  newStatus: ActiveStatus;
}

interface UpdateTagStatusValue {
  id: string;
  newStatus: EquipmentTagStatus;
}

export const upsertEquipment = async (equipmentData: EquipmentFormValue) => {
  let imageKey = equipmentData.imageKey;

  if (equipmentData.imageFile) {
    const formData = new FormData();
    formData.append("file", equipmentData.imageFile);

    const { data: uploadRes } = await api.post<uploadImageResponse>(
      "/upload/image",
      formData,
      {
        headers: {
          "Content-type": "multipart/form-data",
        },
      },
    );

    imageKey = uploadRes.key;
  }

  if (!imageKey) {
    throw new Error("Image key is require");
  }

  const payload: EquipmentRequest = {
    title: equipmentData.title,
    description: equipmentData.description,
    subCategoryId: equipmentData.subCategoryId,
    totalStock: equipmentData.totalStock,
    status: equipmentData.status,
    tagName: equipmentData.tagName,
    imageKey,
    mainCategoryId: equipmentData.mainCategoryId,
    equipmentId: equipmentData.equipmentId,
  };

  const { data } = equipmentData.equipmentId
    ? await api.patch(`equipment/${equipmentData.equipmentId}`, payload)
    : await api.post("equipment", payload);

  return data;
};

export const useUpdateStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    Error,
    UpdateStatusValue,
    {
      prevEquipment: [
        queryKey: readonly unknown[],
        data: EquipmentResponse | undefined,
      ][];
    }
  >({
    mutationFn: async ({ id, newStatus }) => {
      const { data } = await api.patch(`/equipment/${id}/status`, {
        status: newStatus,
      });
      return data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["equipment"] });

      const prevEquipment = queryClient.getQueriesData<EquipmentResponse>({
        queryKey: ["equipment"],
      });

      queryClient.setQueriesData<EquipmentResponse>(
        { queryKey: ["equipment"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item) =>
              item.id === variables.id
                ? { ...item, status: variables.newStatus }
                : item,
            ),
          };
        },
      );

      return { prevEquipment };
    },
    onError: (error, variables, context) => {
      if (context?.prevEquipment) {
        context.prevEquipment.forEach(([key, oldData]) => {
          queryClient.setQueryData(key, oldData);
        });
      }
      toast.error(error.message || "เกิดข้อผิดพลาดจาก");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
  });
};

export const useUpdateEqupmentTagStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    Error,
    UpdateTagStatusValue,
    {
      prevEquipment: [
        queryKey: readonly unknown[],
        data: EquipmentResponse | undefined,
      ][];
    }
  >({
    mutationFn: async ({ id, newStatus }) => {
      const { data } = await api.patch(`equipment/equipmentTag/${id}/status`, {
        status: newStatus,
      });

      return data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["equipment"] });

      const prevEquipment = queryClient.getQueriesData<EquipmentResponse>({
        queryKey: ["equipment"],
      });

      queryClient.setQueriesData<EquipmentResponse>(
        {
          queryKey: ["equipment"],
        },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((eq) => ({
              ...eq,
              equipmentTags: eq.equipmentTags?.map((tag) =>
                tag.id === variables.id
                  ? { ...tag, status: variables.newStatus }
                  : tag,
              ),
            })),
          };
        },
      );
      return { prevEquipment };
    },
    onError: (error, variables, context) => {
      if (context?.prevEquipment) {
        context.prevEquipment.forEach(([key, oldData]) => {
          queryClient.setQueryData(key, oldData);
        });
      }
      toast.error(error.message || "เกิดข้อผิดพลาดในการอัปเดตสถานะแท็ก");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
  });
};

export const useCreateEquipmentTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateEquipmentTagValue) => {
      const { data } = await api.post("/equipment/equipmentTag", payload);
      return data;
    },
    onSuccess: () => {
      toast.success("เพิ่มรหัสประจำอุปกรณ์สำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
    onError: (error) => {
      toast.error(error.message || "เกิดข้อผิดพลาดในการสร้างรหัสอุปกรณ์");
    },
  });
};
