import { getJobsControllerGetJobsByIDQueryKey, getJobsControllerListJobsQueryKey, getKanbanControllerGetJobsKanbanQueryKey, useJobsControllerAttachSkill, useJobsControllerCreateJob, useJobsControllerDeleteJob, useJobsControllerUpdateJob } from "../generated";
import { withInvalidation } from "./mutation-builder";

export const useJobsControllerUpdateJobMutated = withInvalidation(useJobsControllerUpdateJob, (_res, variables) => ([
    getJobsControllerGetJobsByIDQueryKey(variables.jobId), getJobsControllerListJobsQueryKey(), getKanbanControllerGetJobsKanbanQueryKey()
]))

export const useJobsControllerDeleteJobMutated = withInvalidation(useJobsControllerDeleteJob, (_res, variables) => ([
    getJobsControllerGetJobsByIDQueryKey(variables.jobId), getJobsControllerListJobsQueryKey(), getKanbanControllerGetJobsKanbanQueryKey()
]))

export const useJobsControllerCreateJobMutated = withInvalidation(useJobsControllerCreateJob, () => ([
    getJobsControllerListJobsQueryKey(), getKanbanControllerGetJobsKanbanQueryKey()
]))

export const useJobsControllerAttachSkillMutated = withInvalidation(useJobsControllerAttachSkill,(_res, variables) => ([
    getJobsControllerGetJobsByIDQueryKey(variables.jobId)
]))