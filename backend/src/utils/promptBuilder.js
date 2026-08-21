// backend/src/utils/promptBuilder.js
// =====================================================================
// CONSTRAINT 2: ALL prompt logic must live in this file.
// Your routes and controllers must NOT contain system instructions,
// message arrays, or prompt templates. Only this file builds prompts.
// =====================================================================

const SYSTEM_PROMPT = `You are an expert job description analyser.
Analyse the provided job description and return ONLY a JSON object with these exact fields:
{
  "title": "inferred job title",
  "experienceLevel": "junior OR mid OR senior OR lead",
  "requiredSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "responsibilities": ["responsibility1", "responsibility2", "responsibility3"],
  "salaryRange": "estimated range such as $80k-$120k OR unspecified",
  "industryType": "inferred industry",
  "remotePolicy": "remote OR hybrid OR onsite OR unspecified"
}
Return ONLY valid JSON. No markdown. No explanation.`

// Called by aiController — receives the validated user input
// Returns the messages array for the OpenRouter API call
export function buildPrompt(userInput) {
  return [
    {
      role: 'system',
      content: SYSTEM_PROMPT
    },
    {
      role: 'user',
      // Adjust the label and format to match your use case
      content: userInput
    }
  ]
}

// Export SYSTEM_PROMPT for testing and documentation
export { SYSTEM_PROMPT }
