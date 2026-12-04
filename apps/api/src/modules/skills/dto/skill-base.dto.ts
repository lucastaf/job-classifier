import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsString, Max, Min } from "class-validator";
import { SkillGroupBaseDTO } from "../skills-group/dto/skill-group-base.dto.js";
import { JobSkillsBaseDTO } from "@/common/dto/jobs-skills-base.dto.js";

export class SkillBaseDTO {
    //Editable Fields
    @ApiProperty({ example: "Cool language" })
    @IsString({ message: "annotations must be an string" })
    @IsNotEmpty()
    annotations: string;

    @ApiProperty()
    @IsNumber({}, { message: "groupId must be an integer" })
    groupId: number;

    @ApiProperty({ example: new Date("2026-11-11T16:56:12.810Z") })
    @IsDateString()
    @IsNotEmpty()
    createdAt: Date;

    @ApiProperty({ example: "Javascript" })
    @IsString({ message: "Name must be an string" })
    @IsNotEmpty()
    name: string;

    @IsInt({ message: "Rating must be an int between 0 and 5" })
    @Min(0)
    @Max(5)
    @ApiProperty({ example: 5 })
    @ApiProperty()
    rating: number;

    //Output only Fields
    @ApiProperty()
    id: number;
    @ApiProperty({
        example: {
            id: 1,
            name: "Programming language"
        },
        type: () => SkillsSkillGroup,
        nullable: true
    })
    skillsGroup?: SkillsSkillGroup | null;
    @ApiProperty({
        isArray: true,
        type: () => SkillJobs
    })
    jobSkills : SkillJobs[];

    @ApiProperty({
        isArray: true,
        type: () => SkillsHistory
    })
    skillsHistories: SkillsHistory[]

}

class SkillsSkillGroup extends PickType(SkillGroupBaseDTO, ["id", "name"]) { }
class SkillsHistory {
    @ApiProperty()
    field: string;
    @ApiProperty()
    newValue: string;
    @ApiProperty()
    oldValue: string
    @ApiProperty()
    id: number;
    @ApiProperty()
    createdAt: Date;
}

class SkillJobs extends PickType(JobSkillsBaseDTO, ["jobId", "relevance", "skillId", "job"]) { }