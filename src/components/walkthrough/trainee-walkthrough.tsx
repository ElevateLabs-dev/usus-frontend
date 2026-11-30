"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
} from "lucide-react";

import {
  traineeWalkthroughSteps,
} from "@/config/trainee-walkthrough-config";

import {
  clearWalkthroughProgress,
  getWalkthroughProgress,
  saveWalkthroughProgress,
} from "@/services/walkthrough-service";

interface TraineeWalkthroughProps {
  userId: string;
}

type PointerSide = "top" | "bottom" | "left" | "right";

interface WalkthroughPosition {
  targetX: number;
  targetY: number;
  targetLeft: number;
  targetTop: number;
  targetWidth: number;
  targetHeight: number;
  tooltipX: number;
  tooltipY: number;
  tooltipWidth: number;
  tooltipHeight: number;
  pointerSide: PointerSide;
}

interface InitialProgress {
  active: boolean;
  currentStep: number;
}

const TOOLTIP_WIDTH = 320;
const TOOLTIP_GAP = 28;
const VIEWPORT_MARGIN = 16;

export function TraineeWalkthrough({
  userId,
}: TraineeWalkthroughProps) {
  const steps = traineeWalkthroughSteps;

  /*
   * INITIALISE PROGRESS
   *
   * The component must be mounted with a valid userId.
   * Its parent should use key={userId}.
   */

  const [initialProgress] = useState<InitialProgress>(() => {
    if (typeof window === "undefined" || !userId) {
      return {
        active: false,
        currentStep: 0,
      };
    }

    const saved = getWalkthroughProgress(userId);

    if (saved?.completed || saved?.skipped) {
      return {
        active: false,
        currentStep: 0,
      };
    }

    return {
      active: true,
      currentStep: saved
        ? Math.min(
            Math.max(saved.currentStep, 0),
            steps.length - 1,
          )
        : 0,
    };
  });

  const [active, setActive] = useState(
    initialProgress.active,
  );

  const [currentStep, setCurrentStep] = useState(
    initialProgress.currentStep,
  );

  const [position, setPosition] =
    useState<WalkthroughPosition | null>(null);

  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = steps[currentStep];

  const isLastStep = currentStep === steps.length - 1;

  /*
   * SAVE PROGRESS
   */

  const saveProgress = useCallback(
    (
      index: number,
      completed = false,
      skipped = false,
    ) => {
      if (!userId) return;

      saveWalkthroughProgress(userId, {
        currentStep: index,
        completed,
        skipped,
      });
    },
    [userId],
  );

  /*
   * FIND TARGET AND POSITION TOOLTIP
   */

  const updatePosition = useCallback(() => {
    if (!active || !step) return;

    const target = document.querySelector<HTMLElement>(
      `[data-walkthrough="${step.target}"]`,
    );

    if (!target) {
      setPosition(null);
      return;
    }

    const rect = target.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const mobile = viewportWidth < 640;

    const tooltipWidth = mobile
      ? viewportWidth - VIEWPORT_MARGIN * 2
      : TOOLTIP_WIDTH;

    const tooltipHeight =
      tooltipRef.current?.getBoundingClientRect().height ?? 250;

    const targetX = rect.left + rect.width / 2;
    const targetY = rect.top + rect.height / 2;

    let tooltipX = VIEWPORT_MARGIN;
    let tooltipY = VIEWPORT_MARGIN;

    let pointerSide: PointerSide = "bottom";

    if (mobile) {
      tooltipX = VIEWPORT_MARGIN;

      tooltipY = Math.max(
        VIEWPORT_MARGIN,
        viewportHeight - tooltipHeight - VIEWPORT_MARGIN,
      );

      pointerSide = "bottom";
    } else {
      const space = {
        top: rect.top - VIEWPORT_MARGIN,

        bottom:
          viewportHeight - rect.bottom - VIEWPORT_MARGIN,

        left: rect.left - VIEWPORT_MARGIN,

        right:
          viewportWidth - rect.right - VIEWPORT_MARGIN,
      };

      const verticalFits = {
        top: space.top >= tooltipHeight + TOOLTIP_GAP,

        bottom: space.bottom >= tooltipHeight + TOOLTIP_GAP,
      };

      const horizontalFits = {
        left: space.left >= tooltipWidth + TOOLTIP_GAP,

        right: space.right >= tooltipWidth + TOOLTIP_GAP,
      };

      // Prefer positioning above or below the target.
      if (verticalFits.bottom || verticalFits.top) {
        pointerSide =
          verticalFits.bottom &&
          (!verticalFits.top || space.bottom >= space.top)
            ? "bottom"
            : "top";

        tooltipX = Math.max(
          VIEWPORT_MARGIN,
          Math.min(
            targetX - tooltipWidth / 2,
            viewportWidth - tooltipWidth - VIEWPORT_MARGIN,
          ),
        );

        tooltipY =
          pointerSide === "bottom"
            ? rect.bottom + TOOLTIP_GAP
            : rect.top - tooltipHeight - TOOLTIP_GAP;
      } else if (
        horizontalFits.right ||
        horizontalFits.left
      ) {
        pointerSide = horizontalFits.right
          ? "right"
          : "left";

        tooltipY = Math.max(
          VIEWPORT_MARGIN,
          Math.min(
            targetY - tooltipHeight / 2,
            viewportHeight - tooltipHeight - VIEWPORT_MARGIN,
          ),
        );

        tooltipX =
          pointerSide === "right"
            ? rect.right + TOOLTIP_GAP
            : rect.left - tooltipWidth - TOOLTIP_GAP;
      } else {
        // Fallback when there is limited space.
        pointerSide = "bottom";

        tooltipX = Math.max(
          VIEWPORT_MARGIN,
          Math.min(
            targetX - tooltipWidth / 2,
            viewportWidth - tooltipWidth - VIEWPORT_MARGIN,
          ),
        );

        tooltipY = Math.max(
          VIEWPORT_MARGIN,
          viewportHeight - tooltipHeight - VIEWPORT_MARGIN,
        );
      }
    }

    setPosition({
      targetX,
      targetY,
      targetLeft: rect.left,
      targetTop: rect.top,
      targetWidth: rect.width,
      targetHeight: rect.height,
      tooltipX,
      tooltipY,
      tooltipWidth,
      tooltipHeight,
      pointerSide,
    });
  }, [active, step]);

  /*
   * SCROLL TO ACTIVE TARGET
   */

  useEffect(() => {
    if (!active || !step) return;

    let frame = 0;
    let retryTimer: number | undefined;

    const findTarget = () => {
      const target = document.querySelector<HTMLElement>(
        `[data-walkthrough="${step.target}"]`,
      );

      if (!target) {
        retryTimer = window.setTimeout(findTarget, 200);
        return;
      }

      target.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });

      frame = requestAnimationFrame(() => {
        updatePosition();
      });

      retryTimer = window.setTimeout(
        updatePosition,
        500,
      );
    };

    findTarget();

    return () => {
      cancelAnimationFrame(frame);

      if (retryTimer) {
        clearTimeout(retryTimer);
      }
    };
  }, [active, currentStep, step, updatePosition]);

  /*
   * UPDATE POSITION ON SCROLL AND RESIZE
   */

  useEffect(() => {
    if (!active) return;

    let frame = 0;

    const handleUpdate = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        updatePosition();
      });
    };

    window.addEventListener("resize", handleUpdate);

    window.addEventListener(
      "scroll",
      handleUpdate,
      true,
    );

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener(
        "resize",
        handleUpdate,
      );

      window.removeEventListener(
        "scroll",
        handleUpdate,
        true,
      );
    };
  }, [active, updatePosition]);

  /*
   * NAVIGATION
   */

  const handleNext = () => {
    if (isLastStep) {
      saveProgress(currentStep, true, false);

      setActive(false);
      setPosition(null);

      return;
    }

    const next = currentStep + 1;

    setCurrentStep(next);
    setPosition(null);

    saveProgress(next);
  };

  const handlePrevious = () => {
    if (currentStep === 0) return;

    const previous = currentStep - 1;

    setCurrentStep(previous);
    setPosition(null);

    saveProgress(previous);
  };

  const handleSkip = useCallback(() => {
    saveProgress(currentStep, false, true);

    setActive(false);
    setPosition(null);
  }, [currentStep, saveProgress]);

  /*
   * RESTART TOUR
   */

  useEffect(() => {
    const restart = () => {
      if (!userId) return;

      clearWalkthroughProgress(userId);

      setCurrentStep(0);
      setPosition(null);
      setActive(true);
    };

    window.addEventListener(
      "usus-walkthrough-restart",
      restart,
    );

    return () => {
      window.removeEventListener(
        "usus-walkthrough-restart",
        restart,
      );
    };
  }, [userId]);

  /*
   * KEYBOARD NAVIGATION
   */

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleSkip();
      }

      if (event.key === "ArrowRight") {
        handleNext();
      }

      if (event.key === "ArrowLeft") {
        handlePrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  });

  if (!active || !step) {
    return null;
  }

  /*
   * SPOTLIGHT GEOMETRY
   */

  const spotlightPadding = 8;

  const spotlightX =
    (position?.targetLeft ?? 0) - spotlightPadding;

  const spotlightY =
    (position?.targetTop ?? 0) - spotlightPadding;

  const spotlightWidth =
    (position?.targetWidth ?? 0) + spotlightPadding * 2;

  const spotlightHeight =
    (position?.targetHeight ?? 0) + spotlightPadding * 2;

  /*
   * POINTER GEOMETRY
   */

  const getPointerPath = () => {
    if (!position) return "";

    const {
      targetX,
      targetY,
      tooltipX,
      tooltipY,
      tooltipWidth,
      tooltipHeight,
      pointerSide,
    } = position;

    let endX = tooltipX + tooltipWidth / 2;
    let endY = tooltipY + tooltipHeight / 2;

    if (pointerSide === "bottom") {
      endX = Math.max(
        tooltipX + 28,
        Math.min(
          targetX,
          tooltipX + tooltipWidth - 28,
        ),
      );

      endY = tooltipY;
    }

    if (pointerSide === "top") {
      endX = Math.max(
        tooltipX + 28,
        Math.min(
          targetX,
          tooltipX + tooltipWidth - 28,
        ),
      );

      endY = tooltipY + tooltipHeight;
    }

    if (pointerSide === "right") {
      endX = tooltipX;

      endY = Math.max(
        tooltipY + 28,
        Math.min(
          targetY,
          tooltipY + tooltipHeight - 28,
        ),
      );
    }

    if (pointerSide === "left") {
      endX = tooltipX + tooltipWidth;

      endY = Math.max(
        tooltipY + 28,
        Math.min(
          targetY,
          tooltipY + tooltipHeight - 28,
        ),
      );
    }

    const controlX = (targetX + endX) / 2;
    const controlY = (targetY + endY) / 2;

    return `
      M ${targetX} ${targetY}
      Q ${controlX} ${controlY},
        ${endX} ${endY}
    `;
  };

  /*
   * RENDER
   */

  return (
    <div className="fixed inset-0 z-[9999]">

      {/* DARK OVERLAY WITH SPOTLIGHT */}

      {position && (
        <svg
          className="pointer-events-none fixed inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <mask id="usus-walkthrough-mask">
              <rect
                width="100%"
                height="100%"
                fill="white"
              />

              <rect
                x={spotlightX}
                y={spotlightY}
                width={spotlightWidth}
                height={spotlightHeight}
                rx="14"
                fill="black"
              />
            </mask>
          </defs>

          <rect
            width="100%"
            height="100%"
            fill="rgba(10, 15, 18, 0.58)"
            mask="url(#usus-walkthrough-mask)"
          />

          {/* SPOTLIGHT BORDER */}

          <rect
            x={spotlightX}
            y={spotlightY}
            width={spotlightWidth}
            height={spotlightHeight}
            rx="14"
            fill="none"
            stroke="var(--usus-primary)"
            strokeWidth="2"
            className="usus-walkthrough-target"
          />

          {/* POINTER */}

          <path
            d={getPointerPath()}
            fill="none"
            stroke="var(--usus-primary)"
            strokeWidth="2"
            strokeDasharray="6 5"
            strokeLinecap="round"
            className="usus-walkthrough-pointer"
          />

          {/* TARGET MARKER */}

          <circle
            cx={position.targetX}
            cy={position.targetY}
            r="5"
            fill="var(--usus-primary)"
          />

          <circle
            cx={position.targetX}
            cy={position.targetY}
            r="13"
            fill="none"
            stroke="var(--usus-primary)"
            strokeWidth="2"
            className="usus-walkthrough-pulse"
          />
        </svg>
      )}

      {/* EXPLANATION CARD */}

      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        className="
          fixed
          z-[10001]
          overflow-hidden
          rounded-2xl
          border
          border-[var(--usus-border)]
          bg-[var(--usus-surface)]
          text-[var(--usus-text)]
          shadow-2xl
          transition-[top,left,opacity,transform]
          duration-300
          ease-out
        "
        style={{
          left: position?.tooltipX ?? VIEWPORT_MARGIN,
          top: position?.tooltipY ?? "auto",
          bottom: position ? "auto" : VIEWPORT_MARGIN,
          width:
            position?.tooltipWidth ??
            "calc(100vw - 32px)",
          opacity: position ? 1 : 0,
          transform: position
            ? "translateY(0)"
            : "translateY(10px)",
        }}
      >
        <div className="h-1 w-full bg-[var(--usus-primary)]" />

        <div className="usus-walkthrough-card-inner p-4">

          {/* HEADER */}

          <div className="flex items-center justify-between">
            <span className="
              text-[11px]
              font-bold
              uppercase
              tracking-[0.15em]
              text-[var(--usus-primary)]
            ">
              USUS PRODUCT TOUR
            </span>

            <button
              type="button"
              onClick={handleSkip}
              aria-label="Close walkthrough"
              className="
                flex h-8 w-8 items-center justify-center
                rounded-lg
                text-[var(--usus-text-muted)]
                transition-colors
                hover:bg-[var(--usus-surface-soft)]
                hover:text-[var(--usus-text)]
              "
            >
              <X size={17} />
            </button>
          </div>

          {/* PROGRESS */}

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-[var(--usus-text-muted)]">
                Step {currentStep + 1} of {steps.length}
              </span>

              <span className="text-xs font-semibold">
                {Math.round(
                  ((currentStep + 1) / steps.length) * 100,
                )}%
              </span>
            </div>

            <div className="
              h-1.5
              overflow-hidden
              rounded-full
              bg-[var(--usus-progress-track)]
            ">
              <div
                className="
                  h-full
                  rounded-full
                  bg-[var(--usus-primary)]
                  transition-all
                  duration-500
                "
                style={{
                  width: `${
                    ((currentStep + 1) / steps.length) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* EXPLANATION */}

          <div
            key={step.id}
            className="
              mt-5
              animate-in
              fade-in
              slide-in-from-bottom-2
              duration-300
            "
          >
            <h2
              id="walkthrough-title"
              className="text-lg font-bold tracking-tight"
            >
              {step.title}
            </h2>

            <p className="
              mt-2
              text-sm
              leading-6
              text-[var(--usus-text-muted)]
            ">
              {step.description}
            </p>
          </div>

          {/* CONTROLS */}

          <div className="
            mt-6
            flex
            items-center
            justify-between
            gap-3
          ">
            <button
              type="button"
              onClick={handleSkip}
              className="
                text-xs
                font-medium
                text-[var(--usus-text-muted)]
                transition-colors
                hover:text-[var(--usus-text)]
              "
            >
              Skip tour
            </button>

            <div className="flex items-center gap-2">

              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="
                    flex h-10 items-center gap-1.5
                    rounded-lg
                    border border-[var(--usus-border)]
                    px-3
                    text-sm
                    font-medium
                    transition-colors
                    hover:bg-[var(--usus-surface-soft)]
                  "
                >
                  <ArrowLeft size={15} />
                  Back
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="
                  flex h-10 items-center gap-2
                  rounded-lg
                  bg-[var(--usus-primary)]
                  px-4
                  text-sm
                  font-semibold
                  text-white
                  transition-all
                  hover:opacity-90
                  active:scale-[0.97]
                "
              >
                {isLastStep ? (
                  <>
                    Finish
                    <Check size={16} />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}