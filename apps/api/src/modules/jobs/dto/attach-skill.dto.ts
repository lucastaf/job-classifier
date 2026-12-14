import { ApiProperty } from "@nestjs/swagger";

export class AttachSkillDTO {
    @ApiProperty()
    skillId: number
    @ApiProperty()
    relevance: number
}