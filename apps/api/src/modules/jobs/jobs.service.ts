import { DatabaseService } from "@/infra/db/database.service.js";
import { Injectable } from "@nestjs/common";
import { JobCreateInputDTO, JobItemByIdDTO, JobItemOutputDTO, JobListFilterDTO, JobsListItemDTO, JobUpdateInputDTO } from "./dto/jobs-item.dto.js";
import { KanbanService } from "../kanban/kanban.service.js";
import { Temporal } from "temporal-polyfill";
import { RabbitMQService } from "@/infra/messaging/rabbitmq.service.js";

@Injectable()
export class JobsService {
    public constructor(private db: DatabaseService, private kanbanService: KanbanService, private messaging: RabbitMQService) { }

    private async _dispatchAIClassification(id: number) {
        this.messaging.publish("job.created", { id: id })
    }

    public async ListJobs(filters: JobListFilterDTO): Promise<JobsListItemDTO[]> {
        const result = await this.db.client.Jobs
            .select("title", "companyName", "applicationDate", "id", "rating")
            .where({
                ...filters
            })
            .include("kanbanStatus", status => status.select("id", "columnName"))
            .all()

        return Array.from(result) as JobsListItemDTO[];
    }

    public async GetJobByID(id: number): Promise<JobItemByIdDTO> {
        const result = await this.db.client.Jobs
            .where({ id: id })
            .include("jobSkills", jSkills => jSkills.include("skill").orderBy(jSkill => jSkill.relevance.desc()))
            .include("jobsHistories", (history) => history.orderBy(history => history.createdAt.desc()))
            .include("kanbanStatus")
            .firstOrThrow();

        return result;

    }

    public async CreateJob(data: JobCreateInputDTO): Promise<JobItemOutputDTO> {
        const firstColumn = await this.kanbanService.GetFirstColumn();


        const createdJob = await this.db.client.Jobs
            .create({
                ...data,
                annotations: "",
                kanbanStatusId: firstColumn.id,
                applicationDate: Temporal.Instant.from(
                    data.applicationDate.toISOString()
                ),
                metadata: {
                    suggestedSkills: []
                }
            });

        this._dispatchAIClassification(createdJob.id);

        return createdJob

    }


    public async UpdateJob(id: number, data: JobUpdateInputDTO): Promise<JobItemOutputDTO | null> {
        const fields = Object.keys(data) as Array<keyof JobUpdateInputDTO>;
        const currentData = await this.db.client.Jobs
            .where({ id: id })
            .firstOrThrow();

        const buildSkillHistoryEntries = await Promise.all(fields.map(async (field) => {
            if (field == "kanbanStatusId") {
                const [newStatus, oldStatus] = await Promise.all([
                    this.db.client.KanbanStatus.where({ id: data[field] }).firstOrThrow(),
                    this.db.client.KanbanStatus.where({ id: currentData[field] }).firstOrThrow()
                ])

                return {
                    field: field,
                    newValue: newStatus.columnName,
                    oldValue: oldStatus.columnName,
                    jobId: id
                }
            }
            return {
                field: field,
                newValue: String(data[field]),
                oldValue: String(currentData[field]),
                jobId: id
            }
        }));

        await this.db.client.JobsHistory.createAll(buildSkillHistoryEntries);

        return this.db.client.Jobs
            .where({ id: id })
            .update({
                ...data,
                applicationDate: data.applicationDate ? Temporal.Instant.from(
                    data.applicationDate.toISOString()
                ) : undefined
            });
    }

    public async DeleteJob(id: number): Promise<JobItemOutputDTO | null> {
        return this.db.client.Jobs
            .where({ id: id })
            .delete()
    }

    public async AttachSkill(jobId: number, skillId: number, relevance: number) {
        const jobMetadataQuery = await this.db.client.Jobs
            .where({ id: jobId })
            .select("metadata")
            .firstOrThrow()
        const skillQuery = await this.db.client.Skills
            .where({ id: skillId })
            .select("name")
            .firstOrThrow()

        if (jobMetadataQuery.metadata?.suggestedSkills.some(skill => skill.name == skillQuery.name)) {
            const filteredSkills = jobMetadataQuery.metadata.suggestedSkills.filter(skill => skill.name != skillQuery.name)
            await this.db.client.Jobs
                .where({ id: jobId })
                .update({
                    metadata: {
                        ...jobMetadataQuery.metadata,
                        suggestedSkills: filteredSkills
                    }
                })
        }


        const updatedJobSkill = await this.db.client.JobSkills
            .where({ jobId: jobId, skillId: skillId })
            .update({ relevance: relevance })

        if (updatedJobSkill) {
            return updatedJobSkill;
        }

        const newJobSkill = await this.db.client.JobSkills.create({
            jobId: jobId,
            relevance: relevance,
            skillId: skillId
        })
        return newJobSkill;
    }


    public ReRunAIClassification(id: number) {
        this._dispatchAIClassification(id);
    }
}