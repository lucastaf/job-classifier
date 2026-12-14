import { getSkillsControllerGetSkillByIdQueryKey, getSkillsControllerListSkillsQueryKey, getSkillsGroupControllerListGroupsQueryKey, useSkillsControllerCreateSkill, useSkillsControllerDeleteSkill, useSkillsControllerUpdateSkill, useSkillsGroupControllerCreateGroup, useSkillsGroupControllerDeleteGroup, useSkillsGroupControllerUpdateGroup } from "../generated";
import { withInvalidation } from "./mutation-builder";

export const useSkillsControllerCreateSkillMutated = withInvalidation(useSkillsControllerCreateSkill, () => [
    getSkillsControllerListSkillsQueryKey()
]);

export const useSkillsControllerDeleteSkillMutated = withInvalidation(useSkillsControllerDeleteSkill, () => [
    getSkillsControllerListSkillsQueryKey()
]);

export const useSkillsControllerUpdateSkillMutated = withInvalidation(useSkillsControllerUpdateSkill, (_res, variables) => [
    getSkillsControllerListSkillsQueryKey(), getSkillsControllerGetSkillByIdQueryKey(variables.skillId)
]);

export const useSkillsGroupControllerCreateGroupMutated = withInvalidation(useSkillsGroupControllerCreateGroup, () => [
    getSkillsGroupControllerListGroupsQueryKey()
]);

export const useSkillsGroupControllerUpdateGroupMutated = withInvalidation(useSkillsGroupControllerUpdateGroup, () => [
    getSkillsGroupControllerListGroupsQueryKey()
]);

export const useSkillsGroupControllerDeleteGroupMutated = withInvalidation(useSkillsGroupControllerDeleteGroup, () => [
    getSkillsGroupControllerListGroupsQueryKey()
]);