export function formatAdvTargetAction(
  field: 'Reach' | 'Engagement' | 'Go to profile'
): 'REACH' | 'ENGAGEMENT' | 'GO_TO_PROFILE' {
  return field.toUpperCase().replace(/\s+/g, '_') as
    | 'REACH'
    | 'ENGAGEMENT'
    | 'GO_TO_PROFILE';
}

export function formatTimesToRepeat(
  field: 'Once' | 'Twice a week' | 'Three times a week'
): 'ONCE' | 'TWICE' | 'THREE' | undefined {
  const mapping: Record<string, 'ONCE' | 'TWICE' | 'THREE'> = {
    Once: 'ONCE',
    'Twice a week': 'TWICE',
    'Three times a week': 'THREE'
  };

  return mapping[field];
}

export function parseAdvTargetAction(
  field: 'REACH' | 'ENGAGEMENT' | 'GO_TO_PROFILE'
): 'Reach' | 'Engagement' | 'Go to profile' {
  const mapping: Record<
    typeof field,
    'Reach' | 'Engagement' | 'Go to profile'
  > = {
    REACH: 'Reach',
    ENGAGEMENT: 'Engagement',
    GO_TO_PROFILE: 'Go to profile'
  };

  return mapping[field];
}

export function parseTimesToRepeat(
  field: 'ONCE' | 'TWICE' | 'THREE'
): 'Once' | 'Twice a week' | 'Three times a week' {
  const mapping: Record<
    typeof field,
    'Once' | 'Twice a week' | 'Three times a week'
  > = {
    ONCE: 'Once',
    TWICE: 'Twice a week',
    THREE: 'Three times a week'
  };

  return mapping[field];
}
