module.exports = async ({ github, context }) => {
  const marker = '<!-- preview-url -->';
  const body = `${marker}\nPreview: ${process.env.PREVIEW_URL}\n\nCommit: ${context.sha.slice(0, 7)} (noindex, chỉ để xem thử)`;
  const { owner, repo } = context.repo;
  const issue_number = context.issue.number;
  const comments = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number });
  const old = comments.find(c => c.body && c.body.startsWith(marker));
  if (old) await github.rest.issues.updateComment({ owner, repo, comment_id: old.id, body });
  else await github.rest.issues.createComment({ owner, repo, issue_number, body });
};
