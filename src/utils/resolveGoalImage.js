export function resolveGoalImage({ goalImage, userProfileImageUrl, isOwnContext }) {
  if (isOwnContext && userProfileImageUrl) return userProfileImageUrl;
  return goalImage || null;
}

export function isOwnGoal(goal, user) {
  if (!goal || !user) return false;
  const userIds = [user.id, user._id, user.email, user.nickname].filter(Boolean).map(String);
  const goalOwnerIds = [goal.ownerId, goal.userId, goal.ownerEmail, goal.owner?.id, goal.owner?._id].filter(Boolean).map(String);
  if (goalOwnerIds.some((id) => userIds.includes(id))) return true;
  const id = String(goal?.id || '');
  if (id === 'saved-goal' || id.startsWith('created-')) return true;
  return false;
}
