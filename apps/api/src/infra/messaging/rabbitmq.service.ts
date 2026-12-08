import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { RabbitMQEventMap } from '@job-classifier/shared';

@Injectable()
export class RabbitMQService implements OnModuleInit {
    constructor(
        @Inject('RABBITMQ_SERVICE')
        private readonly client: ClientProxy,
    ) { }

    async onModuleInit() {
        await this.client.connect();
    }

    publish<K extends keyof RabbitMQEventMap>(
        event: K,
        payload: RabbitMQEventMap[K],
    ) {
        return this.client.emit(event, payload);
    }
}