import assert from 'node:assert/strict';
import { test } from 'node:test';
import productionArtifact from '../../scripts/production-artifact.cjs';

const { selectLatestVerifiedArtifact } = productionArtifact;

function candidate(runId, artifactId, createdAt, expired = false) {
  return {
    run: { id: runId },
    artifact: {
      id: artifactId,
      name: 'production-l7-version',
      created_at: createdAt,
      expired,
    },
  };
}

test('selects the artifact from an older run rerun after a newer run passed L7', () => {
  const newerRun = candidate(2, 20, '2026-12-10T10:00:00Z');
  const rerun = candidate(1, 30, '2026-12-10T11:00:00Z');
  const expired = candidate(3, 40, '2026-12-10T12:00:00Z', true);

  assert.equal(selectLatestVerifiedArtifact([expired, newerRun, rerun]), rerun);
  assert.equal(selectLatestVerifiedArtifact([rerun, newerRun, expired]), rerun);
});

test('returns no rollback artifact when all candidates have expired', () => {
  const expired = candidate(1, 10, '2026-12-10T09:00:00Z', true);

  assert.equal(selectLatestVerifiedArtifact([expired]), undefined);
});
