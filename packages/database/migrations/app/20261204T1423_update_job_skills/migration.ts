#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/35133accd10a6669271139c0f7b0855947136b2bb4f0fc9460e45927eea2e6d0/contract';
import startContract from '../../snapshots/35133accd10a6669271139c0f7b0855947136b2bb4f0fc9460e45927eea2e6d0/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/410f8616f013d8c9e033a5021751cdd41c0ff3e2eddfbad8cde7b951034cc396/contract';
import endContract from '../../snapshots/410f8616f013d8c9e033a5021751cdd41c0ff3e2eddfbad8cde7b951034cc396/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'job_skills',
        constraint: 'job_skills_jobId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'job_skills',
        constraint: 'job_skills_skillId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'job_skills',
        constraint: 'job_skills_pkey',
        kind: 'primaryKey',
      }),
      this.dropIndex({
        schema: 'public',
        table: 'job_skills',
        index: 'job_skills_jobId_idx_623c8f77',
      }),
      this.dropColumn({ schema: 'public', table: 'job_skills', column: 'jobId' }),
      this.dropIndex({
        schema: 'public',
        table: 'job_skills',
        index: 'job_skills_skillId_idx_6e19993d',
      }),
      this.dropColumn({ schema: 'public', table: 'job_skills', column: 'skillId' }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'job_skills',
        column: 'job_id',
        type: 'int4',
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'job_skills',
        column: 'skill_id',
        type: 'int4',
      }),
      this.addPrimaryKey({
        schema: 'public',
        table: 'job_skills',
        constraint: 'job_skills_pkey',
        columns: ['job_id', 'skill_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'job_skills',
        index: 'job_skills_job_id_idx_58a5bbdd',
        columns: ['job_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'job_skills',
        index: 'job_skills_skill_id_idx_676c8389',
        columns: ['skill_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'job_skills',
        foreignKey: {
          name: 'job_skills_job_id_fkey',
          columns: ['job_id'],
          references: { schema: 'public', table: 'jobs', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'job_skills',
        foreignKey: {
          name: 'job_skills_skill_id_fkey',
          columns: ['skill_id'],
          references: { schema: 'public', table: 'skills', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
