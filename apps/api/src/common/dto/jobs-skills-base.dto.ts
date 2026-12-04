import { ApiProperty, PickType } from "@nestjs/swagger";

class JobSkillsJobDTO {
    @ApiProperty()
    id: number;

    @ApiProperty()
    title: string;
}

class JobSkillsSkillGroupDTO {
    @ApiProperty()
    id: number;

    @ApiProperty()
    name: string;
}

class JobSkillsSkillDTO {
    @ApiProperty()
    id: number;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    name: string;

    @ApiProperty()
    rating: number;

    @ApiProperty({ type: () => JobSkillsSkillGroupDTO, nullable: true })
    skillsGroup?: JobSkillsSkillGroupDTO | null;
}

export class JobSkillsBaseDTO {
    @ApiProperty()
    jobId: number;

    @ApiProperty()
    relevance: number;

    @ApiProperty()
    skillId: number;

    @ApiProperty({ type: () => JobSkillsSkillDTO })
    skill: JobSkillsSkillDTO;

    @ApiProperty({ type: () => JobSkillsJobDTO, nullable: true })
    job: JobSkillsJobDTO | null
}


export class JobSkillsDTO extends PickType(JobSkillsBaseDTO, ["jobId", "relevance", "skillId", "skill"]) { }