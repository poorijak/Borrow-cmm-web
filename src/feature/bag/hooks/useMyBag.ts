import api from "@/lib/axios";
import { BorrowBag } from "../types";
import { LaboratorySortType } from "@/common/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type UpdateBageCount = {
  itemId?: string;
  action?: "inc" | "dec";
  userId?: string;
  type?: "lab" | "equipment" | "equipmentSet";
};

type SelectedBagItems = {
  itemId?: string;
  bagId?: string;
  type: "lab" | "equipment" | "equipmentSet";
  userId?: string;
};

const recalcTotal = (
  equipmentItems: BorrowBag["equipmentItems"],
  labItems: BorrowBag["labItems"],
  equipmentSetItems: BorrowBag["equipmentSetItems"] = [],
) => {
  const equipmentSum = equipmentItems.reduce(
    (sum, item) => sum + item.itemCount,
    0,
  );
  const setSum = equipmentSetItems?.length || 0;

  return {
    totalQty: equipmentSum + labItems.length + setSum,
    itemCount: equipmentItems.length + labItems.length + setSum,
  };
};

export const useGetMyBag = (_userId?: string) => {
  return useQuery({
    queryKey: ["bag"],
    queryFn: async () => {
      const { data } = await api.get<BorrowBag>("/bag/me");
      return data;
    },
  });
};

export const useAddToBag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      userId?: string;
      equipmentId?: string;
      equipmentSetId?: string;
      labId?: string;
      startDate?: string;
      endDate?: string;
      slot?: LaboratorySortType;
    }) => {
      const { data } = await api.post<BorrowBag>("/bag/addToBag", payload);
      return data;
    },
    onSuccess: (_, v) => {
      toast.success(
        v.equipmentId
          ? "เพิ่มอุปกรณ์ลงในกระเป๋า!"
          : v.equipmentSetId
            ? "เพิ่มเซ็ตอุปกรณ์ลงในกระเป๋า"
            : "เพิ่มห้องปฏิบัติการใหม่ลงในกระเป๋า!",
      );
      queryClient.invalidateQueries({ queryKey: ["bag"] });
    },
    onError: (err) => {
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
  });
};

export const useUpdateItemCount = () => {
  const queryClient = useQueryClient();

  return useMutation<
    any,
    Error,
    UpdateBageCount,
    {
      prevBagItem?: BorrowBag;
    }
  >({
    mutationFn: async (params) => {
      const { itemId, action } = params;
      const { data } =
        action === "inc"
          ? await api.patch(`/bag/${itemId}/increment`)
          : await api.patch(`/bag/${itemId}/decrement`);

      return data;
    },
    onMutate: async (variable) => {
      await queryClient.cancelQueries({ queryKey: ["bag"] });

      const prevBagItem = queryClient.getQueryData<BorrowBag>(["bag"]);

      queryClient.setQueryData<BorrowBag>(
        ["bag"],
        (oldData: BorrowBag | undefined) => {
          if (!oldData) return oldData;

          const equipmentItems = oldData.equipmentItems.map((item) => {
            if (item.id !== variable.itemId) return item;

            const newCount =
              variable.action === "inc"
                ? item.itemCount + 1
                : Math.max(1, item.itemCount - 1);

            return { ...item, itemCount: newCount };
          });

          const totals = recalcTotal(
            equipmentItems,
            oldData.labItems,
            oldData.equipmentSetItems,
          );

          return {
            ...oldData,
            equipmentItems,
            ...totals,
          };
        },
      );
      return { prevBagItem };
    },
    onError: (err, _variables, context) => {
      if (context?.prevBagItem) {
        queryClient.setQueryData(["bag"], context.prevBagItem);
      }
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["bag"] });
    },
  });
};

export const useDeleteBagItem = () => {
  const queryClient = useQueryClient();

  return useMutation<
    any,
    Error,
    UpdateBageCount,
    {
      prevBagItem?: BorrowBag;
    }
  >({
    mutationFn: async (param) => {
      const { type, itemId } = param;

      const endpoint =
        type === "lab"
          ? `/bag/lab/${itemId}`
          : type === "equipmentSet"
            ? `/bag/set/${itemId}`
            : `/bag/equipment/${itemId}`;

      const { data } = await api.delete(endpoint);

      return data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["bag"] });

      const prevBagItem = queryClient.getQueryData<BorrowBag>(["bag"]);

      queryClient.setQueryData<BorrowBag>(
        ["bag"],
        (oldData: BorrowBag | undefined) => {
          if (!oldData) return oldData;

          if (variables.type === "equipment") {
            const equipmentItems = oldData.equipmentItems.filter((item) => {
              return item.id !== variables.itemId;
            });

            const totals = recalcTotal(
              equipmentItems,
              oldData.labItems,
              oldData.equipmentSetItems,
            );

            return {
              ...oldData,
              equipmentItems,
              ...totals,
            };
          } else if (variables.type === "equipmentSet") {
            const equipmentSetItems = (oldData.equipmentSetItems ?? []).filter(
              (item) => {
                return item.id !== variables.itemId;
              },
            );

            const totals = recalcTotal(
              oldData.equipmentItems,
              oldData.labItems,
              equipmentSetItems,
            );

            return {
              ...oldData,
              equipmentSetItems,
              ...totals,
            };
          } else {
            const labItems = oldData.labItems.filter((item) => {
              return item.id !== variables.itemId;
            });

            const totals = recalcTotal(
              oldData.equipmentItems,
              labItems,
              oldData.equipmentSetItems,
            );

            return {
              ...oldData,
              labItems,
              ...totals,
            };
          }
        },
      );

      return { prevBagItem };
    },
    onError: (err, _variables, context) => {
      if (context?.prevBagItem) {
        queryClient.setQueryData(["bag"], context.prevBagItem);
      }
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["bag"] });
    },
  });
};

export const useSelectItem = () => {
  const queryClient = useQueryClient();

  return useMutation<any, Error, SelectedBagItems, { prevBagItem?: BorrowBag }>(
    {
      mutationFn: async (params) => {
        const { itemId, type } = params;

        const { data } = await api.patch(`/bag/${type}/${itemId}/select`);
        return data;
      },
      onMutate: async (variables) => {
        await queryClient.cancelQueries({
          queryKey: ["bag"],
        });

        const prevBagItem = queryClient.getQueryData<BorrowBag>(["bag"]);

        queryClient.setQueryData<BorrowBag>(
          ["bag"],
          (oldData: BorrowBag | undefined) => {
            if (!oldData) return oldData;

            if (variables.type === "equipment") {
              return {
                ...oldData,
                equipmentItems: oldData.equipmentItems.map((item) =>
                  item.id === variables.itemId
                    ? { ...item, isSelected: !item.isSelected }
                    : item,
                ),
              };
            }

            if (variables.type === "equipmentSet") {
              return {
                ...oldData,
                equipmentSetItems: (oldData.equipmentSetItems ?? []).map((item) =>
                  item.id === variables.itemId
                    ? { ...item, isSelected: !item.isSelected }
                    : item,
                ),
              };
            }

            if (variables.type === "lab") {
              return {
                ...oldData,
                labItems: oldData.labItems.map((item) =>
                  item.id === variables.itemId
                    ? { ...item, isSelected: !item.isSelected }
                    : item,
                ),
              };
            }

            return oldData;
          },
        );

        return { prevBagItem };
      },
      onError: (err, _variables, context) => {
        if (context?.prevBagItem) {
          queryClient.setQueryData(["bag"], context.prevBagItem);
        }
        toast.error(err.message || "เกิดข้อผิดพลาด");
      },

      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: ["bag"] });
      },
    },
  );
};

export const useSelectAllItem = () => {
  const queryClient = useQueryClient();

  return useMutation<any, Error, SelectedBagItems, { prevBagItem?: BorrowBag }>(
    {
      mutationFn: async (params) => {
        const { bagId, type } = params;

        const { data } = await api.patch(`/bag/${type}/${bagId}/select-all`);
        return data;
      },
      onMutate: async (variables) => {
        await queryClient.cancelQueries({
          queryKey: ["bag"],
        });

        const prevBagItem = queryClient.getQueryData<BorrowBag>(["bag"]);

        queryClient.setQueryData<BorrowBag>(
          ["bag"],
          (oldData: BorrowBag | undefined) => {
            if (!oldData) return oldData;

            if (variables.type === "equipment") {
              const allSelected = oldData.equipmentItems.every(
                (item) => item.isSelected,
              );

              return {
                ...oldData,
                equipmentItems: oldData.equipmentItems.map((item) => ({
                  ...item,
                  isSelected: !allSelected,
                })),
              };
            }

            if (variables.type === "equipmentSet") {
              const allSelected = (oldData.equipmentSetItems ?? []).every(
                (item) => item.isSelected,
              );

              return {
                ...oldData,
                equipmentSetItems: (oldData.equipmentSetItems ?? []).map(
                  (item) => ({
                    ...item,
                    isSelected: !allSelected,
                  }),
                ),
              };
            }

            if (variables.type === "lab") {
              const allSelected = oldData.labItems.every(
                (item) => item.isSelected,
              );

              return {
                ...oldData,
                labItems: oldData.labItems.map((item) => ({
                  ...item,
                  isSelected: !allSelected,
                })),
              };
            }

            return oldData;
          },
        );

        return { prevBagItem };
      },
      onError: (err, _variables, context) => {
        if (context?.prevBagItem) {
          queryClient.setQueryData(["bag"], context.prevBagItem);
        }
        toast.error(err.message || "เกิดข้อผิดพลาด");
      },

      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: ["bag"] });
      },
    },
  );
};
