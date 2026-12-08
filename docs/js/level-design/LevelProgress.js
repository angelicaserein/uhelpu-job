/**
 * @fileoverview Linear level order + persistent player progress.
 * 线性关卡顺序 + 玩家进度存档（localStorage）。
 *
 * To reorder / drop levels, only edit LEVEL_ORDER below.
 * 想调整关卡顺序或去掉某些关卡，只需修改下面的 LEVEL_ORDER。
 */

/** Play order for the main campaign / 主线关卡顺序。 */
export const LEVEL_ORDER = [
  "easy_level1",
  "easy_level2",
  "hard_level1",
  "easy_level3",
  "hard_level2",
  "easy_level5",
  "hard_level3",
  "easy_level6",
  "hard_level4",
];

const STORAGE_KEY = "uhelpu_level_progress_v1";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      completed: Array.isArray(data.completed) ? data.completed : [],
    };
  } catch {
    return { completed: [] };
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable — progress just won't persist
  }
}

export const LevelProgress = {
  /** @returns {number} index in LEVEL_ORDER, or -1 for non-linear levels */
  indexOf(levelId) {
    return LEVEL_ORDER.indexOf(levelId);
  },

  /** @returns {string|null} next level id, or null if last / not in order */
  getNext(levelId) {
    const i = LEVEL_ORDER.indexOf(levelId);
    return i >= 0 && i < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[i + 1] : null;
  },

  isCompleted(levelId) {
    return load().completed.includes(levelId);
  },

  markCompleted(levelId) {
    if (LEVEL_ORDER.indexOf(levelId) < 0) return;
    const state = load();
    if (!state.completed.includes(levelId)) {
      state.completed.push(levelId);
      save(state);
    }
  },

  /** First level not yet completed (the one the player is "on"). null = all done. */
  getCurrent() {
    const { completed } = load();
    return LEVEL_ORDER.find((id) => !completed.includes(id)) ?? null;
  },

  /** A level is unlocked if it is completed or is the current one. */
  isUnlocked(levelId) {
    return this.isCompleted(levelId) || this.getCurrent() === levelId;
  },

  getCompletedCount() {
    const { completed } = load();
    return LEVEL_ORDER.filter((id) => completed.includes(id)).length;
  },

  reset() {
    save({ completed: [] });
  },
};
