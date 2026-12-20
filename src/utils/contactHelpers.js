export function formatOutgoingMessage(inspiredProject, userMessage) {
  const trimmed = (userMessage ?? '').trim();
  if (!inspiredProject) return userMessage ?? '';
  const refLine = `Inspired by ${inspiredProject.title}`;
  return trimmed ? `${refLine}\n\n${userMessage}` : refLine;
}

export function navigateToMailto(href) {
  window.location.assign(href);
}
