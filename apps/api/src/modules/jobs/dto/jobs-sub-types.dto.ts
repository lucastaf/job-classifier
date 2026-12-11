import { JobSkillsBaseDTO } from "@/common/dto/jobs-skills-base.dto.js";
import { KanbanBaseDTO } from "@/modules/kanban/dto/kanban-base.dto.js";
import { ApiProperty, PickType } from "@nestjs/swagger";

export class JobKanbanDTO extends PickType(KanbanBaseDTO, ["id", "columnName"]) { }

export class JobMetadataSuggestedSkillsDTO {
    @ApiProperty()
    name: string
    @ApiProperty()
    relevante: number
    @ApiProperty()
    created: boolean
}
export class JobMetadataDTO {
    @ApiProperty({ isArray: true, type: () => JobMetadataSuggestedSkillsDTO })
    suggestedSkills: readonly JobMetadataSuggestedSkillsDTO[]
}

export class JobHistoryDTO {
    @ApiProperty()
    id: number;
    @ApiProperty({
        type: String,
        format: 'date-time',
    })
    createdAt: string;
    @ApiProperty()
    field: string;
    @ApiProperty()
    jobId: number;
    @ApiProperty()
    newValue: string;
    @ApiProperty()
    oldValue: string;
}
