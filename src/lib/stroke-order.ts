export const STROKE_SPEEDS = [0.5, 1, 1.5, 2] as const;
export type StrokeSpeed = (typeof STROKE_SPEEDS)[number];

export type PlaybackStatus = "idle" | "playing" | "paused" | "completed";

export interface StrokePlaybackState {
  status: PlaybackStatus;
  activeStroke: number;
  totalStrokes: number;
  speed: StrokeSpeed;
  showNumbers: boolean;
  reducedMotion: boolean;
}

export type StrokePlaybackAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "tick" }
  | { type: "stepForward" }
  | { type: "stepBackward" }
  | { type: "reset" }
  | { type: "setSpeed"; speed: StrokeSpeed }
  | { type: "toggleNumbers" }
  | { type: "setReducedMotion"; reducedMotion: boolean }
  | { type: "setTotalStrokes"; totalStrokes: number };

export function createStrokePlaybackState(
  totalStrokes: number,
  reducedMotion: boolean,
): StrokePlaybackState {
  return {
    status: "idle",
    activeStroke: 0,
    totalStrokes: Math.max(0, totalStrokes),
    speed: 1,
    showNumbers: true,
    reducedMotion,
  };
}

export function strokePlaybackReducer(
  state: StrokePlaybackState,
  action: StrokePlaybackAction,
): StrokePlaybackState {
  switch (action.type) {
    case "play": {
      if (state.totalStrokes <= 0) return state;
      const shouldRestart =
        state.status === "completed" ||
        state.status === "idle" ||
        state.activeStroke <= 0 ||
        state.activeStroke >= state.totalStrokes;
      return {
        ...state,
        status: "playing",
        activeStroke: shouldRestart ? 1 : state.activeStroke,
      };
    }
    case "pause": {
      if (state.status !== "playing") return state;
      return { ...state, status: "paused" };
    }
    case "tick": {
      if (state.status !== "playing") return state;
      if (state.activeStroke >= state.totalStrokes) {
        return {
          ...state,
          status: "completed",
          activeStroke: state.totalStrokes,
        };
      }
      return {
        ...state,
        activeStroke: state.activeStroke + 1,
      };
    }
    case "stepForward": {
      if (state.totalStrokes <= 0) return state;
      const next = Math.min(state.totalStrokes, state.activeStroke + 1);
      return {
        ...state,
        activeStroke: next,
        status: next >= state.totalStrokes ? "completed" : "paused",
      };
    }
    case "stepBackward": {
      const prev = Math.max(0, state.activeStroke - 1);
      return {
        ...state,
        activeStroke: prev,
        status: prev === 0 ? "idle" : "paused",
      };
    }
    case "reset": {
      return {
        ...state,
        status: "idle",
        activeStroke: 0,
      };
    }
    case "setSpeed": {
      return { ...state, speed: action.speed };
    }
    case "toggleNumbers": {
      return { ...state, showNumbers: !state.showNumbers };
    }
    case "setReducedMotion": {
      return { ...state, reducedMotion: action.reducedMotion };
    }
    case "setTotalStrokes": {
      return {
        ...state,
        totalStrokes: Math.max(0, action.totalStrokes),
        activeStroke: 0,
        status: "idle",
      };
    }
  }
}

export function getStrokeDurationMs(
  pathHintLength: number,
  speed: StrokeSpeed,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return 0;
  const clamped = Math.max(380, Math.min(920, Math.round(pathHintLength * 4.5)));
  return Math.max(180, Math.round(clamped / speed));
}

export function getStrokeHoldMs(
  speed: StrokeSpeed,
  reducedMotion: boolean,
): number {
  const base = reducedMotion ? 650 : 280;
  return Math.max(140, Math.round(base / speed));
}
