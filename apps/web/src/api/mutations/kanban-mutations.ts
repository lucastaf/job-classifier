import { getKanbanControllerGetJobsKanbanQueryKey, getKanbanControllerListColumnsQueryKey, useKanbanControllerCreateColumn, useKanbanControllerDeleteColumn, useKanbanControllerUpdateColumn } from "../generated";
import { withInvalidation } from "./mutation-builder";

export const useKanbanControllerCreateColumnMutated = withInvalidation(useKanbanControllerCreateColumn, () => ([
    getKanbanControllerListColumnsQueryKey()
]))

export const useKanbanControllerDeleteColumnMutated = withInvalidation(useKanbanControllerDeleteColumn, () => ([
    getKanbanControllerListColumnsQueryKey(), getKanbanControllerGetJobsKanbanQueryKey()
]))

export const useKanbanControllerUpdateColumnMutated = withInvalidation(useKanbanControllerUpdateColumn, () => ([
    getKanbanControllerListColumnsQueryKey(), getKanbanControllerGetJobsKanbanQueryKey()
]))

