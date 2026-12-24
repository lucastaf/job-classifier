import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { JobsService } from "./jobs.service.js";
import { JobCreateInputDTO, JobItemByIdDTO, JobItemOutputDTO, JobListFilterDTO, JobsListItemDTO, JobUpdateInputDTO } from "./dto/jobs-item.dto.js";
import { ApiOkResponse } from "@nestjs/swagger";
import { AttachSkillDTO } from "./dto/attach-skill.dto.js";

@Controller("/jobs")
export class JobsController {
    public constructor(private service: JobsService) { }

    @Get("/")
    @ApiOkResponse({
        type: JobsListItemDTO,
        isArray: true
    })
    public ListJobs(@Query() filters : JobListFilterDTO): Promise<JobsListItemDTO[]> {
        return this.service.ListJobs(filters);
    }

    @Get("/:job_id")
    @ApiOkResponse({
        type: JobItemByIdDTO,
    })
    public GetJobsByID(@Param("job_id") id: number): Promise<JobItemByIdDTO> {
        return this.service.GetJobByID(id);
    }

    @Post("/")
    @ApiOkResponse({
        type: JobItemOutputDTO,
    })
    public CreateJob(@Body() body: JobCreateInputDTO): Promise<JobItemOutputDTO> {
        return this.service.CreateJob(body);
    }

    @Post("/:job_id/re-run-ai")
    public ReRunAiClassification(@Param("job_id") id: number) {
        return this.service.ReRunAIClassification(id);
    }

    @Patch("/:job_id")
    @ApiOkResponse({
        type: JobItemOutputDTO,
        nullable: true
    })
    public UpdateJob(@Param("job_id") id: number, @Body() body: JobUpdateInputDTO): Promise<JobItemOutputDTO | null> {
        return this.service.UpdateJob(id, body);
    }

    @Patch("/:job_id/attach-skill")
    public AttachSkill(@Param("job_id") id: number, @Body() body: AttachSkillDTO) {
        return this.service.AttachSkill(id, body.skillId, body.relevance);
    }

    @Delete("/:job_id")
    @ApiOkResponse({
        type: JobItemOutputDTO,
        nullable: true
    })
    public DeleteJob(@Param("job_id") id: number): Promise<JobItemOutputDTO | null> {
        return this.service.DeleteJob(id);
    }
}