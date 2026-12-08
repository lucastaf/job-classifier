import { DatabaseModule } from "@/infra/db/database.module.js";
import { RabbitMQModule } from "@/infra/messaging/rabbitmq.module.js";
import { Module } from "@nestjs/common";
import { KanbanModule } from "../kanban/kanban.module.js";
import { JobsController } from "./jobs.controller.js";
import { JobsService } from "./jobs.service.js";

@Module({
    imports: [KanbanModule, DatabaseModule, RabbitMQModule],
    providers: [JobsService],
    controllers: [JobsController],
})
export class JobsModule { }