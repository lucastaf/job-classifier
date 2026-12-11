import { type RabbitMQEventMap } from '@job-classifier/shared';

export type ApiMessage = {
    [K in keyof RabbitMQEventMap]: {
        pattern: K;
        data: RabbitMQEventMap[K];
    }
}[keyof RabbitMQEventMap];