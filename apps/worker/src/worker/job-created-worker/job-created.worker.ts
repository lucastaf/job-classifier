import { db } from "@/infra/database.js"
import { model } from "@/infra/llm-model.js";
import { generateText, Output } from "ai";
import { JobClassificationSchema } from "./job-classification-schema.js";

export async function JobCreatedWorker(jobID: number) {
    const jobData = await db.Jobs
        .where({ id: jobID })
        .select("id", "title", "description")
        .first();

    const availableSkills = await db.Skills.all();

    const skillsString = availableSkills.map(skill => `${skill.id}:${skill.name}`).join(",");

    const { output } = await generateText({
        model: model,
        output: Output.object({
            schema: JobClassificationSchema
        }),
        prompt: `
        ##Definição da tarefa:
        Você irá receber abaixo uma lista de skills disponiveis e uma descrição de uma vaga. 
        Sua missão é classificar com uma nota de 0 a 100 o quanto cada skill é relevante para essa vaga de emprego.
        Você também deverá retornar uma lista de sugestões, contendo no máximo 5 sugestões de skills que podem fazer sentido para essa vaga e não está listado.
        
        Para as skills enviadas, você deve retornar o id da skill, o nome e a nota de relevância, para as skills sugeridas, retorne o nome da skill e a nota de relevância.

        ## Skills a serem classificadas:
        ${skillsString}

        ## Descrição da vaga:
        ${jobData?.title}
        ${jobData?.description}
        `
    })

    const alreadyCreatedJobSkillsIds = (await db.JobSkills
        .where({ jobId: jobID })
        .all())
        .map(skill => skill.skillId)
    const notCreatedJobSkills = output.technologies.filter(tech => !alreadyCreatedJobSkillsIds.includes(tech.id))
    const alreadyCreatedOutputSkills = output.technologies.filter(tech => alreadyCreatedJobSkillsIds.includes(tech.id))


    for (const tech of alreadyCreatedOutputSkills) {
        await db.JobSkills
            .where({ jobId: jobID, skillId: tech.id })
            .update({ relevance: tech.confidence })
    }

    await db.JobSkills.createAll(notCreatedJobSkills.map(tech => ({
        jobId: jobID,
        relevance: tech.confidence,
        skillId: tech.id
    })))

    await db.Jobs.where({ id: jobID })
        .update({
            metadata: {
                suggestedSkills: output.extra_technologies.map((tech) => ({
                    name: tech.name,
                    relevante: tech.confidence,
                    created: false
                }))
            }
        })

    console.log(`Job skills updated ${jobID}:${jobData?.title}`)

}