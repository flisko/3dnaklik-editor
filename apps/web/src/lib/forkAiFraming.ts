// 3DnaKlik fork: the AI dock stands over the right of the 3D view. A build step frames the model in the part of the
// view the dock leaves free, so the model is not half under the dock while it grows.
import * as THREE from "three";
import { CAMERA_FOV, CAMERA_MAX_DISTANCE, CAMERA_MIN_DISTANCE, frameBounds, orthographicZoomRange, type CameraRig } from "@/components/workplane/cameraRig";
import { cameraRightInset } from "@/components/workplane/viewCentre";
import { orthographicFramingZoom, perspectiveFramingDistance } from "@/lib/cameraFraming";

export type Rect = { left: number; top: number; width: number; height: number };
export type Span = { left: number; width: number };

/** A panel narrower than this share of the view is left out of the reckoning, as is a view left narrower than it. */
const SMALLEST_SHARE = 0.3;

/**
 * The widest stretch of the canvas, left to right, that no panel standing over it covers. A panel counts when it
 * covers more than half the canvas's height (a dock beside the model, not a notice or a bottom sheet). The whole
 * canvas when nothing counts, or when what is left would be too narrow to frame in.
 */
export function uncoveredSpan(canvas: Rect, covers: readonly Rect[]): Span {
  const whole = { left: canvas.left, width: canvas.width };
  const right = canvas.left + canvas.width;
  const blocks = covers
    .filter((cover) => cover.width > 0 && cover.height > 0)
    .filter((cover) => {
      const top = Math.max(cover.top, canvas.top);
      const bottom = Math.min(cover.top + cover.height, canvas.top + canvas.height);
      return bottom - top > canvas.height / 2;
    })
    .map((cover) => [Math.max(cover.left, canvas.left), Math.min(cover.left + cover.width, right)] as const)
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0]);
  if (!blocks.length) return whole;
  let best: Span = { left: canvas.left, width: 0 };
  let edge = canvas.left;
  for (const [from, to] of blocks) {
    if (from - edge > best.width) best = { left: edge, width: from - edge };
    edge = Math.max(edge, to);
  }
  if (right - edge > best.width) best = { left: edge, width: right - edge };
  return best.width >= canvas.width * SMALLEST_SHARE ? best : whole;
}

/** Where the AI dock stands over the page, when it is open (the collapsed tab and a closed dock have no box). */
export function dockRects(): Rect[] {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll<HTMLElement>(".fork-ai-dock")]
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0)
    .map((rect) => ({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }));
}

/**
 * Frames the box as the F key does (same direction, same padding), but in `span` of the canvas: close enough that it
 * fits the span's width, and moved sideways so its middle sits in the span's middle. The orbit pivot moves with it.
 */
export function frameBoundsInSpan(state: CameraRig, bounds: THREE.Box3, canvas: Rect, span: Span) {
  frameBounds(state, bounds);
  if (canvas.width <= 0 || canvas.height <= 0 || span.width >= canvas.width - 1) return;
  const radius = Math.max(bounds.getSize(new THREE.Vector3()).length() / 2, 0.5);
  const aspect = canvas.width / canvas.height;
  const spanAspect = span.width / canvas.height;
  const camera = state.camera;
  const target = state.controls.target;
  let worldWidth: number;
  if (camera instanceof THREE.OrthographicCamera) {
    const halfHeight = Math.max(0.001, (camera.top - camera.bottom) / 2);
    const zoom = orthographicFramingZoom(radius, halfHeight, spanAspect);
    const range = orthographicZoomRange(camera);
    if (zoom) camera.zoom = Math.min(range.max, Math.max(range.min, zoom));
    worldWidth = (camera.right - camera.left) / camera.zoom;
  } else {
    const distance = Math.min(CAMERA_MAX_DISTANCE, Math.max(CAMERA_MIN_DISTANCE, perspectiveFramingDistance(radius, CAMERA_FOV, spanAspect)));
    const direction = camera.position.clone().sub(target).normalize();
    camera.position.copy(target).add(direction.multiplyScalar(distance));
    worldWidth = 2 * distance * Math.tan(((CAMERA_FOV * Math.PI) / 180) / 2) * aspect;
  }
  camera.lookAt(target);
  camera.updateMatrixWorld();
  // The span's middle lies this far left of the picture's middle, which the lens already shows left of the canvas's own
  // while the properties panel covers the right (viewCentre.ts): the camera goes that far right, so the model shows there.
  const offsetPixels = (canvas.width - cameraRightInset(camera)) / 2 - (span.left - canvas.left + span.width / 2);
  const sideways = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar((offsetPixels / canvas.width) * worldWidth);
  camera.position.add(sideways);
  target.add(sideways);
  // The pivot may stay beside the model: constrainCamera holds it within the reach of the last framing.
  state.focusReach = bounds.clone().expandByPoint(target);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  state.controls.update();
  state.needsRender = true;
}
