export interface WalkthroughStep {
  id: string;
  target: string;
  title: string;
  description: string;
  placement?: "top" | "bottom";
}

export const traineeWalkthroughSteps: WalkthroughStep[] = [
  {
    id: "welcome",
    target: "welcome",
    title: "Welcome to USUS!",
    description:
      "Welcome aboard! USUS helps you develop practical workplace skills through realistic training simulations. Let's take a quick tour of your dashboard.",
    placement: "bottom",
  },

  {
    id: "overall-progress",
    target: "overall-progress",
    title: "Your overall progress",
    description:
      "This section gives you an overview of your training performance. You can see your overall score, completed scenarios and training completion percentage.",
    placement: "bottom",
  },

  {
    id: "skill-performance",
    target: "skill-performance",
    title: "Understand your skills",
    description:
      "Here you can monitor your performance across different training skills. Use these scores to identify your strengths and areas that need improvement.",
    placement: "bottom",
  },

  {
    id: "continue-training",
    target: "continue-training",
    title: "Continue your training",
    description:
      "Pick up where you left off. Your ongoing training scenarios appear here so you can continue practising without starting from scratch.",
    placement: "bottom",
  },

  {
    id: "recent-sessions",
    target: "recent-sessions",
    title: "Review recent sessions",
    description:
      "Your recent training activities appear here. You can revisit completed sessions and review your previous performance.",
    placement: "top",
  },

  {
    id: "quick-actions",
    target: "quick-actions",
    title: "Quick actions",
    description:
      "Quick actions give you shortcuts to important activities, including continuing training, browsing scenarios and viewing your history.",
    placement: "top",
  },

  {
    id: "recommended-scenarios",
    target: "recommended-scenarios",
    title: "Discover recommended scenarios",
    description:
      "Explore scenarios recommended based on your training performance. These can help you practise and improve specific skills.",
    placement: "top",
  },
];