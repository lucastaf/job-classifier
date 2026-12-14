import { useQueryClient } from "@tanstack/react-query";
import { getKanbanControllerGetJobsKanbanQueryKey, getKanbanControllerListColumnsQueryKey, useKanbanControllerCreateColumn, useKanbanControllerDeleteColumn, useKanbanControllerUpdateColumn } from "../generated";

export function useKanbanControllerCreateColumnMutated() {
    const queryClient = useQueryClient();

    return useKanbanControllerCreateColumn({
        mutation: {
            onSuccess: async (_result, Variables) => {
                await Promise.all([
                    queryClient.invalidateQueries({
                        queryKey: getKanbanControllerListColumnsQueryKey(),
                    }),
                ]);
            },
        },
    });
}

export function useKanbanControllerDeleteColumnMutated() {
    const queryClient = useQueryClient();

    return useKanbanControllerDeleteColumn({
        mutation: {
            onSuccess: async (_result, Variables) => {
                await Promise.all([
                    queryClient.invalidateQueries({
                        queryKey: getKanbanControllerListColumnsQueryKey(),
                    }),
                    queryClient.invalidateQueries({
                        queryKey: getKanbanControllerGetJobsKanbanQueryKey(),
                    }),
                ]);
            },
        },
    });
}

export function useKanbanControllerUpdateColumnMutated() {
    const queryClient = useQueryClient();

    return useKanbanControllerUpdateColumn({
        mutation: {
            onSuccess: async (_result, Variables) => {
                await Promise.all([
                    queryClient.invalidateQueries({
                        queryKey: getKanbanControllerListColumnsQueryKey(),
                    }),
                    queryClient.invalidateQueries({
                        queryKey: getKanbanControllerGetJobsKanbanQueryKey(),
                    }),
                ]);
            },
        },
    });

}
