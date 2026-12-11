import { createOllama } from 'ollama-ai-provider-v2';


const ollama = createOllama(
    {
        baseURL: process.env.LLM_BASE_URL ?? "http://localhost:11434/api"
    }
)

const model = ollama(process.env.LLM_MODEL ?? "gemma4:12b")

export { model };