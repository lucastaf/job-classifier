export interface JobCreatedPayload {
    id: number;
}

export const RabbitMQEvents = {
    JOB_CREATED: 'job.created'
} as const;

export interface RabbitMQEventMap {
    [RabbitMQEvents.JOB_CREATED]: JobCreatedPayload;
}