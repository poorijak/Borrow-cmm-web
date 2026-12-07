import api from "@/lib/axios";
import {
  AddEquipmentInSetValue,
  EquipmentSetFormValue,
  EquipmentSetValue,
} from "@/schemas";
import {
  ActiveStatus,
  uploadImageResponse,
} from "@/common/types";
import { EquipmentSetResponse } from "../types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useGetEquipmentSets = (
  page?: number,
  status?: ActiveStatus,
  search?: string,
  limit?: number,
) => {
  return useQuery({
    queryKey: ["equipment-sets", page, status, search, limit],
    queryFn: async () => {
      const params = {
        page,
        status,
        search,
        limit,
      };

      const { data } = await api.get<EquipmentSetResponse>("/equipment-set", {
        params,
      });
      return data;
    },
  });
};

export const useMutateEquipmentSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AddEquipmentInSetValue) => {
      await api.post("/equipment-set/equipmentItem", data);
    },
    onSuccess: (_, ctx) => {
      toast.success("อัพเดตเซ็ตอุปกรณ์สำเร็จ");
      queryClient.invalidateQueries({
        queryKey: ["equipment-sets", ctx.equipmentSetId],
      });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};

export const useUpsertEquipmentSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: EquipmentSetFormValue) => {
      let imageKey = formData.imageKey;

      if (formData.imageFile) {
        const fd = new FormData();
        fd.append("file", formData.imageFile);

        const { data: uploadRes } = await api.post<uploadImageResponse>(
          "/upload/image",
          fd,
          {
            headers: {
              "Content-type": "multipart/form-data",
            },
          },
        );

        imageKey = uploadRes.key;
      }

      if (!imageKey) {
        throw new Error("กรุณาเลือกรูปภาพสำหรับเซ็ตอุปกรณ์");
      }

      const isCreate = !formData.equipmentSetId;

      const payload: EquipmentSetValue = {
        title: formData.title,
        description: formData.description,
        imageKey,
        equipmentSetId: formData.equipmentSetId,
        status: formData.status,
        equipmentSetItem: formData.equipmentSetItem,
      };

      if (isCreate) {
        const { data } = await api.post("/equipment-set", payload);
        return data;
      } else {
        const { data } = await api.patch("/equipment-set/details", payload);
        return data;
      }
    },
    onSuccess: (_data, variables) => {
      const isCreate = !variables.equipmentSetId;
      toast.success(
        isCreate ? "สร้างเซ็ตอุปกรณ์สำเร็จ" : "แก้ไขเซ็ตอุปกรณ์สำเร็จ",
      );
      queryClient.invalidateQueries({ queryKey: ["equipment-sets"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};

interface UpdateEquipmentSetStatusValue {
  id: string;
  newStatus: ActiveStatus;
}

export const useUpdateEquipmentSetStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    Error,
    UpdateEquipmentSetStatusValue,
    {
      prevEquipmentSets: [
        queryKey: readonly unknown[],
        data: EquipmentSetResponse | undefined,
      ][];
    }
  >({
    mutationFn: async ({ id, newStatus }) => {
      const { data } = await api.patch(`/equipment-set/${id}/status`, {
        status: newStatus,
      });
      return data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["equipment-sets"] });

      const prevEquipmentSets = queryClient.getQueriesData<EquipmentSetResponse>({
        queryKey: ["equipment-sets"],
      });

      queryClient.setQueriesData<EquipmentSetResponse>(
        { queryKey: ["equipment-sets"] },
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

      return { prevEquipmentSets };
    },
    onError: (error, variables, context) => {
      if (context?.prevEquipmentSets) {
        context.prevEquipmentSets.forEach(([key, oldData]) => {
          queryClient.setQueryData(key, oldData);
        });
      }
      toast.error(error.message || "เกิดข้อผิดพลาดในการอัปเดตสถานะ");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment-sets"] });
    },
  });
};

export const useUpdateStatus = useUpdateEquipmentSetStatus;

export const useDeleteEquipmentSet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | undefined) => {
      if (!id) throw new Error("ไม่พบรหัสเซ็ตอุปกรณ์");
      const { data } = await api.delete(`/equipment-set/${id}`);
      return data;
    },
    onSuccess: () => {
      toast.success("ลบเซ็ตอุปกรณ์สำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["equipment-sets"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาดในการลบเซ็ตอุปกรณ์");
    },
  });
};
