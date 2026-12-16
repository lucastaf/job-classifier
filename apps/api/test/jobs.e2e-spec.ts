import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { RabbitMQService } from '../src/infra/messaging/rabbitmq.service.js';

type JobBody = {
  title?: string;
  description?: string;
  jobLink?: string;
  applicationDate?: string;
  rating?: number;
  companyName?: string;
};

describe('Jobs API (e2e)', () => {
  let app: INestApplication<App>;
  let sequence = 0;

  const uniqueName = (prefix: string) => `${prefix}-${Date.now()}-${++sequence}`;

  const validJob = (overrides: JobBody = {}): JobBody => ({
    title: uniqueName('Backend Developer'),
    description: 'Desenvolvimento e manutenção de APIs.',
    jobLink: 'https://example.com/jobs/backend-developer',
    applicationDate: '2026-12-16T12:00:00.000Z',
    rating: 4,
    companyName: 'Acme',
    ...overrides,
  });

  async function createColumn(columnName = uniqueName('Coluna')) {
    const response = await request(app.getHttpServer())
      .post('/kanban/')
      .send({ columnName, position: 1 })
      .expect(201);

    return response.body as { id: number; columnName: string };
  }

  async function createJob(overrides: JobBody = {}) {
    const response = await request(app.getHttpServer())
      .post('/jobs/')
      .send(validJob(overrides))
      .expect(201);

    return response.body as { id: number; title: string };
  }

  beforeAll(async () => {
    const testDatabaseUrl =
      process.env.TEST_DATABASE_URL ??
      'postgresql://admin:admin123@localhost:4100/job_classifier_test';

    // DatabaseService lê DATABASE_URL ao inicializar. Atribuímos a URL antes
    // de importar e compilar o AppModule para evitar usar o banco de dev.
    process.env.DATABASE_URL = testDatabaseUrl;

    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(RabbitMQService)
      .useValue({ publish: vi.fn() })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('POST /jobs/', () => {
    it('cria uma vaga com os campos válidos', async () => {
      await createColumn();
      const body = validJob();

      const response = await request(app.getHttpServer())
        .post('/jobs/')
        .send(body)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          title: body.title,
          description: body.description,
          jobLink: body.jobLink,
        }),
      );
    });

    it.each([
      ['link', { jobLink: undefined }],
      ['descrição', { description: undefined }],
      ['título', { title: undefined }],
    ])('rejeita a criação sem %s', async (_field, missingField) => {
      await createColumn();

      await request(app.getHttpServer())
        .post('/jobs/')
        .send(validJob(missingField))
        .expect(400);
    });
  });

  describe('GET /jobs/', () => {
    it('inclui na listagem uma vaga criada', async () => {
      await createColumn();
      const job = await createJob();

      const response = await request(app.getHttpServer())
        .get('/jobs/')
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: job.id, title: job.title }),
        ]),
      );
    });
  });

  describe('PATCH /jobs/:job_id', () => {
    it('atualiza o status da vaga e registra o histórico', async () => {
      await createColumn('Status inicial');
      const targetColumn = await createColumn(uniqueName('Em entrevista'));
      const job = await createJob();

      await request(app.getHttpServer())
        .patch(`/jobs/${job.id}`)
        .send({ kanbanStatusId: targetColumn.id })
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/jobs/${job.id}`)
        .expect(200);

      expect(response.body.kanbanStatus).toEqual(
        expect.objectContaining({ id: targetColumn.id }),
      );
      expect(response.body.jobsHistories).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'kanbanStatusId',
            newValue: targetColumn.columnName,
          }),
        ]),
      );
    });
  });

  describe('PATCH /jobs/:job_id/attach-skill', () => {
    async function createSkill() {
      const groupResponse = await request(app.getHttpServer())
        .post('/skills-group/')
        .send({ name: uniqueName('Grupo de skills') })
        .expect(201);

      const skillResponse = await request(app.getHttpServer())
        .post('/skills/')
        .send({
          name: uniqueName('TypeScript'),
          groupId: groupResponse.body.id,
          rating: 4,
          annotations: 'Skill criada para o teste E2E.',
        })
        .expect(201);

      return skillResponse.body as { id: number; name: string };
    }

    it('anexa uma skill existente à vaga', async () => {
      await createColumn();
      const job = await createJob();
      const skill = await createSkill();

      await request(app.getHttpServer())
        .patch(`/jobs/${job.id}/attach-skill`)
        .send({ skillId: skill.id, relevance: 3 })
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/jobs/${job.id}`)
        .expect(200);

      expect(response.body.jobSkills).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            skillId: skill.id,
            relevance: 3,
            skill: expect.objectContaining({ name: skill.name }),
          }),
        ]),
      );
    });

    it('atualiza a relevância da skill já anexada sem duplicar a associação', async () => {
      await createColumn();
      const job = await createJob();
      const skill = await createSkill();

      await request(app.getHttpServer())
        .patch(`/jobs/${job.id}/attach-skill`)
        .send({ skillId: skill.id, relevance: 2 })
        .expect(200);

      await request(app.getHttpServer())
        .patch(`/jobs/${job.id}/attach-skill`)
        .send({ skillId: skill.id, relevance: 5 })
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/jobs/${job.id}`)
        .expect(200);
      const matchingSkills = response.body.jobSkills.filter(
        (item: { skillId: number }) => item.skillId === skill.id,
      );

      expect(matchingSkills).toHaveLength(1);
      expect(matchingSkills[0].relevance).toBe(5);
    });
  });

  describe('DELETE /jobs/:job_id', () => {
    it('exclui a vaga e ela deixa de aparecer na listagem', async () => {
      await createColumn();
      const job = await createJob();

      await request(app.getHttpServer())
        .delete(`/jobs/${job.id}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get('/jobs/')
        .expect(200);

      expect(response.body).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ id: job.id })]),
      );
    });
  });
});
