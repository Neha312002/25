export type GameProgress = {
  mango: boolean;
  dots: boolean;
  excuse: boolean;
  dress: boolean;
  ride: boolean;
  boss: boolean;
};

export const GAME_PROGRESS_KEY = "devos25-progress";

export const defaultProgress: GameProgress = {
  mango: false,
  dots: false,
  excuse: false,
  dress: false,
  ride: false,
  boss: false,
};

export function getProgress(): GameProgress {
  if (typeof window === "undefined") {
    return defaultProgress;
  }

  const raw = window.localStorage.getItem(GAME_PROGRESS_KEY);
  if (!raw) {
    return defaultProgress;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      mango: Boolean(parsed.mango),
      dots: Boolean(parsed.dots),
      excuse: Boolean(parsed.excuse),
      dress: Boolean(parsed.dress),
      ride: Boolean(parsed.ride),
      boss: Boolean(parsed.boss),
    };
  } catch {
    return defaultProgress;
  }
}

export function setProgress(next: GameProgress): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(next));
}

export function completeMission(mission: keyof GameProgress): GameProgress {
  const current = getProgress();
  const next = { ...current, [mission]: true };
  setProgress(next);
  return next;
}

export function resetProgress(): void {
  setProgress(defaultProgress);
}

export function allMissionsDone(progress: GameProgress): boolean {
  return (
    progress.mango &&
    progress.dots &&
    progress.excuse &&
    progress.ride
  );
}
