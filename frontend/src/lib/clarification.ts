interface ClarificationContext {
  originalQuestion: string;
  clarificationQuestion: string;
  userAnswer: string;
}

export function buildClarifiedQuestion({
  originalQuestion,
  clarificationQuestion,
  userAnswer,
}: ClarificationContext): string {
  return [
    originalQuestion,
    "",
    "Clarification exchange:",
    `AI question: ${clarificationQuestion}`,
    `User answer: ${userAnswer.trim()}`,
  ].join("\n");
}