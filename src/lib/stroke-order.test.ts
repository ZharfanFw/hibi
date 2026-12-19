import { describe, expect, it } from "vitest";
import {
  createStrokePlaybackState,
  getStrokeDurationMs,
  strokePlaybackReducer,
} from "./stroke-order";

describe("strokePlaybackReducer", () => {
  it("starts idle showing zero drawn progress with numbers enabled", () => {
    const state = createStrokePlaybackState(3, false);

    expect(state).toEqual({
      status: "idle",
      activeStroke: 0,
      totalStrokes: 3,
      speed: 1,
      showNumbers: true,
      reducedMotion: false,
    });
  });

  it("transitions idle -> playing -> tick -> completed cleanly", () => {
    let state = createStrokePlaybackState(2, false);

    state = strokePlaybackReducer(state, { type: "play" });
    expect(state.status).toBe("playing");
    expect(state.activeStroke).toBe(1);

    state = strokePlaybackReducer(state, { type: "tick" });
    expect(state.status).toBe("playing");
    expect(state.activeStroke).toBe(2);

    state = strokePlaybackReducer(state, { type: "tick" });
    expect(state.status).toBe("completed");
    expect(state.activeStroke).toBe(2);
  });

  it("restarts from stroke 1 when play is pressed after completed", () => {
    let state = createStrokePlaybackState(2, false);
    state = strokePlaybackReducer(state, { type: "play" });
    state = strokePlaybackReducer(state, { type: "tick" });
    state = strokePlaybackReducer(state, { type: "tick" });
    expect(state.status).toBe("completed");

    state = strokePlaybackReducer(state, { type: "play" });
    expect(state.status).toBe("playing");
    expect(state.activeStroke).toBe(1);
  });

  it("supports stepForward, stepBackward, pause, and reset within bounds", () => {
    let state = createStrokePlaybackState(3, false);

    state = strokePlaybackReducer(state, { type: "stepForward" });
    expect(state.activeStroke).toBe(1);
    expect(state.status).toBe("paused");

    state = strokePlaybackReducer(state, { type: "stepForward" });
    state = strokePlaybackReducer(state, { type: "stepForward" });
    expect(state.activeStroke).toBe(3);
    expect(state.status).toBe("completed");

    state = strokePlaybackReducer(state, { type: "stepForward" });
    expect(state.activeStroke).toBe(3);

    state = strokePlaybackReducer(state, { type: "stepBackward" });
    expect(state.activeStroke).toBe(2);
    expect(state.status).toBe("paused");

    state = strokePlaybackReducer(state, { type: "stepBackward" });
    state = strokePlaybackReducer(state, { type: "stepBackward" });
    expect(state.activeStroke).toBe(0);
    expect(state.status).toBe("idle");

    state = strokePlaybackReducer(state, { type: "stepBackward" });
    expect(state.activeStroke).toBe(0);

    state = strokePlaybackReducer(state, { type: "play" });
    state = strokePlaybackReducer(state, { type: "pause" });
    expect(state.status).toBe("paused");

    state = strokePlaybackReducer(state, { type: "reset" });
    expect(state.status).toBe("idle");
    expect(state.activeStroke).toBe(0);
  });

  it("updates speed and toggles stroke numbers without resetting stroke index", () => {
    let state = createStrokePlaybackState(4, false);
    state = strokePlaybackReducer(state, { type: "stepForward" });
    state = strokePlaybackReducer(state, { type: "setSpeed", speed: 2 });
    state = strokePlaybackReducer(state, { type: "toggleNumbers" });

    expect(state.activeStroke).toBe(1);
    expect(state.speed).toBe(2);
    expect(state.showNumbers).toBe(false);
  });

  it("returns zero stroke sweep duration under reduced motion", () => {
    expect(getStrokeDurationMs(120, 1, true)).toBe(0);
    expect(getStrokeDurationMs(120, 2, false)).toBeLessThan(
      getStrokeDurationMs(120, 1, false),
    );
    expect(getStrokeDurationMs(120, 0.5, false)).toBeGreaterThan(
      getStrokeDurationMs(120, 1, false),
    );
  });
});
