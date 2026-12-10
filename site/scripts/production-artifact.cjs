const artifactName = 'production-l7-version';

function selectLatestVerifiedArtifact(candidates) {
  let latest;
  let latestTimestamp = -Infinity;
  for (const candidate of candidates) {
    const { artifact } = candidate;
    if (artifact.name !== artifactName || artifact.expired) continue;
    const timestamp = Date.parse(artifact.created_at);
    if (timestamp > latestTimestamp ||
        (timestamp === latestTimestamp && artifact.id > latest.artifact.id)) {
      latest = candidate;
      latestTimestamp = timestamp;
    }
  }
  return latest;
}

module.exports = async ({ github, context, core }) => {
  try {
    const candidates = [];
    const runs = github.paginate.iterator(github.rest.actions.listWorkflowRuns, {
      ...context.repo,
      workflow_id: 'ci.yml',
      branch: 'main',
      event: 'push',
      per_page: 100,
    });
    for await (const { data } of runs) {
      for (const run of data) {
        const artifacts = github.paginate.iterator(github.rest.actions.listWorkflowRunArtifacts, {
          ...context.repo,
          run_id: run.id,
          name: artifactName,
          per_page: 100,
        });
        for await (const { data } of artifacts) {
          for (const artifact of data) candidates.push({ run, artifact });
        }
      }
    }
    const latest = selectLatestVerifiedArtifact(candidates);
    if (!latest) {
      core.notice('No production version with an unexpired L7 artifact');
      return;
    }
    core.setOutput('run_id', latest.run.id);
    core.setOutput('artifact_id', latest.artifact.id);
    core.setOutput('commit', latest.run.head_sha);
  } catch (error) {
    core.setFailed(`Could not look up the last verified production version: ${error.message}`);
  }
};

module.exports.selectLatestVerifiedArtifact = selectLatestVerifiedArtifact;
