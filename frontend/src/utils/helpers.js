export function generateBrief(result) {
  const list = (items, empty) =>
    items.length ? items.map((i) => '- ' + i).join('\n') : empty

  const confirmed = result.confirmed.map((c) => c.text)
  const unclear = result.unclear.map((u) => u.text)
  const missing = result.missing.map((m) => m.text)

  const features = result.confirmed
    .filter((c) => c.text.startsWith('Feature: '))
    .map((c) => c.text.replace('Feature: ', ''))
  const purposes = result.confirmed
    .filter((c) => c.text.startsWith('Purpose: '))
    .map((c) => c.text.replace('Purpose: ', ''))

  const overview = result.project_type
    ? 'The client has requested a ' + result.project_type.toLowerCase() + '. Details are based only on the original client message.'
    : 'The client has not clearly stated the type of project.'

  const questions = result.questions.map((q) => '[' + q.priority + '] ' + q.question)

  return [
    'PROJECT BRIEF',
    '',
    '1. PROJECT TITLE',
    result.project_title,
    '',
    '2. PROJECT OVERVIEW',
    overview,
    '',
    '3. PROJECT OBJECTIVES',
    list(purposes, 'Not stated by the client.'),
    '',
    '4. CONFIRMED REQUIREMENTS',
    list(confirmed, 'None found.'),
    '',
    '5. UNCLEAR REQUIREMENTS',
    list(unclear, 'None found.'),
    '',
    '6. MISSING INFORMATION',
    list(missing, 'None found.'),
    '',
    '7. PROJECT SCOPE',
    list(features, 'No specific features stated yet.'),
    '',
    '8. TIMELINE AND DEADLINE',
    result.deadline || 'Not stated by the client.',
    '',
    '9. BUDGET INFORMATION',
    result.budget || 'Not stated by the client.',
    '',
    '10. EXPECTED DELIVERABLES',
    list(result.deliverables, 'To be decided.'),
    '',
    '11. PENDING CLARIFICATIONS',
    list(questions, 'None.'),
    '',
    'ORIGINAL CLIENT MESSAGE',
    result.client_message,
  ].join('\n')
}