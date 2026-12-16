import { execFileSync, execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const composeFile = resolve(repositoryRoot, 'test.compose.yaml');
const testDatabaseUrl =
  'postgresql://admin:admin123@localhost:4100/job_classifier_test';

// Recreate the dedicated test container so every setup starts with an empty DB.
execFileSync(
  'docker',
  ['compose', '-p', 'job-classifier-test', '-f', composeFile, 'down'],
  {
    cwd: repositoryRoot,
    stdio: 'inherit',
  },
);

execFileSync(
  'docker',
  ['compose', '-p', 'job-classifier-test', '-f', composeFile, 'up', '-d', '--wait'],
  {
    cwd: repositoryRoot,
    stdio: 'inherit',
  },
);

// Initialize tables from the current Prisma contract in packages/database.
execSync('pnpm --filter @job-classifier/db db:init', {
  cwd: repositoryRoot,
  env: { ...process.env, DATABASE_URL: testDatabaseUrl },
  stdio: 'inherit',
  shell: true,
});

console.log('Banco E2E criado e schema Prisma inicializado.');
