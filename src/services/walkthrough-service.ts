export interface WalkthroughProgress {
  currentStep: number;
  completed: boolean;
  skipped: boolean;
}

const STORAGE_PREFIX = "usus-trainee-walkthrough";

function getStorageKey(userId: string) {
  return `${STORAGE_PREFIX}:${userId}`;
}

export function getWalkthroughProgress(
  userId: string,
): WalkthroughProgress | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = localStorage.getItem(
      getStorageKey(userId),
    );

    if (!stored) {
      return null;
    }

    return JSON.parse(stored) as WalkthroughProgress;
  } catch {
    return null;
  }
}

export function saveWalkthroughProgress(
  userId: string,
  progress: WalkthroughProgress,
) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    getStorageKey(userId),
    JSON.stringify(progress),
  );
}

export function clearWalkthroughProgress(
  userId: string,
) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(
    getStorageKey(userId),
  );
}