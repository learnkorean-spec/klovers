import { Vector3 } from "three";
import { CAMERA, PLAYER } from "../config/world";
import type { AnimationState } from "../player/animation";

/**
 * Per-frame mutable state shared by the player and the camera. Lives in a
 * ref, outside React, so the 60 fps loop never triggers a re-render.
 */
export interface PlayerState {
  position: Vector3;
  velocity: { x: number; z: number };
  yaw: number;
  animation: AnimationState;
  /** True during a room change or story moment: input is ignored. */
  frozen: boolean;
  /** True while a web-UI card is open: input is ignored. */
  paused: boolean;
  /**
   * Tap-to-go: walk by itself to this point (a tapped sign) and stop within
   * `stop` metres. `path` is the way round what stands between (systems/path),
   * `reach` how near still counts as there, `face` who or what to turn to.
   * Any key or the joystick takes the controls back.
   */
  autoTarget: { id: string; x: number; z: number; stop: number; reach?: number; path?: { x: number; z: number }[]; face?: { x: number; z: number } } | null;
  /** The thing a tap just led to: it is the one offered until the learner moves on. */
  chosen: string | null;
}

export interface CameraState {
  yaw: number;
  pitch: number;
  /** Zoom distance the player chose (wheel). */
  distance: number;
  /** Distance actually used this frame after wall checks. */
  currentDistance: number;
  /** Set after a teleport: the camera jumps behind the player next frame. */
  snap: boolean;
  /** Story moments: look at this point instead of the player (eases in/out). */
  focus: { x: number; y: number; z: number } | null;
  /** Story moments: swing the orbit to this yaw / pitch. */
  yawTarget: number | null;
  pitchTarget: number | null;
  /** First-person view: the camera is the learner's eyes (own body hidden). */
  pov: boolean;
  /** First person: turn the eyes to this once (someone being talked to). */
  gaze: { yaw: number; pitch: number } | null;
  /** When the learner last dragged the view by hand (ms): touch steering waits after it. */
  lastLookAt?: number;
}

export function createPlayerState(): PlayerState {
  return {
    position: new Vector3(PLAYER.spawn.x, 0, PLAYER.spawn.z),
    velocity: { x: 0, z: 0 },
    yaw: PLAYER.spawnYaw,
    animation: "idle",
    frozen: false,
    paused: false,
    autoTarget: null,
    chosen: null,
  };
}

export function createCameraState(): CameraState {
  return {
    // Behind the player: player faces −z, so the camera sits on +z (yaw 0).
    yaw: PLAYER.spawnYaw - Math.PI,
    pitch: CAMERA.startPitch,
    distance: CAMERA.distance,
    currentDistance: CAMERA.distance,
    snap: false,
    focus: null,
    yawTarget: null,
    pitchTarget: null,
    pov: false,
    gaze: null,
  };
}
