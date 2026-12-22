import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CameraRig } from "@/components/workplane/cameraRig";
import { applyViewCentre } from "@/components/workplane/viewCentre";
import { frameBoundsInSpan, uncoveredSpan } from "@/lib/forkAiFraming";

const canvas = { left: 0, top: 0, width: 1280, height: 800 };

describe("uncoveredSpan", () => {
  it("is the view left of the dock", () => {
    expect(uncoveredSpan(canvas, [{ left: 920, top: 0, width: 360, height: 800 }])).toEqual({ left: 0, width: 920 });
  });

  it("is the whole view without a panel, or with only a notice or a bottom sheet over it", () => {
    expect(uncoveredSpan(canvas, [])).toEqual({ left: 0, width: 1280 });
    expect(uncoveredSpan(canvas, [{ left: 10, top: 10, width: 300, height: 60 }])).toEqual({ left: 0, width: 1280 });
    expect(uncoveredSpan(canvas, [{ left: 0, top: 400, width: 1280, height: 400 }])).toEqual({ left: 0, width: 1280 });
  });

  it("takes the widest stretch between panels on both sides, and the part of a panel inside the view", () => {
    expect(uncoveredSpan(canvas, [{ left: -50, top: 0, width: 300, height: 800 }, { left: 1000, top: 0, width: 400, height: 800 }])).toEqual({ left: 250, width: 750 });
  });

  it("keeps the whole view when what is left is too narrow to frame in", () => {
    expect(uncoveredSpan({ left: 0, top: 0, width: 600, height: 800 }, [{ left: 150, top: 0, width: 450, height: 800 }])).toEqual({ left: 0, width: 600 });
  });
});

function rig(camera: THREE.Camera): CameraRig {
  return {
    camera,
    controls: { target: new THREE.Vector3(), update() {} },
    renderer: { domElement: { clientWidth: 1280, clientHeight: 800 } },
    needsRender: false,
    focusReach: null,
    cameraTurn: null,
  } as unknown as CameraRig;
}

const bounds = new THREE.Box3(new THREE.Vector3(-60, 0, -35), new THREE.Vector3(60, 80, 35));
const corners = () => {
  const points: THREE.Vector3[] = [];
  for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) points.push(new THREE.Vector3(x, y, z));
  return points;
};
// The span's right edge in the camera's x from -1 (left of the canvas) to 1 (right): 920 px of 1280.
const spanRight = (920 / 1280) * 2 - 1;
const spanMiddle = (460 / 1280) * 2 - 1;

describe("frameBoundsInSpan", () => {
  it("frames a model in the view left of the dock with a perspective camera, from the same direction", () => {
    const camera = new THREE.PerspectiveCamera(38, 1280 / 800, 0.1, 20000);
    camera.position.set(300, 300, 300);
    const state = rig(camera);
    frameBoundsInSpan(state, bounds, canvas, { left: 0, width: 920 });
    camera.updateMatrixWorld();
    const middle = bounds.getCenter(new THREE.Vector3()).project(camera);
    expect(middle.x).toBeCloseTo(spanMiddle, 2);
    expect(Math.abs(middle.y)).toBeLessThan(0.05);
    for (const corner of corners()) {
      const seen = corner.project(camera);
      expect(seen.x).toBeGreaterThan(-1);
      expect(seen.x).toBeLessThan(spanRight);
      expect(Math.abs(seen.y)).toBeLessThan(1);
    }
    const direction = camera.position.clone().sub(state.controls.target).normalize();
    expect(direction.x).toBeCloseTo(direction.y, 5);
    expect(direction.y).toBeCloseTo(direction.z, 5);
    expect(state.focusReach?.containsPoint(state.controls.target)).toBe(true);
  });

  it("frames it beside the dock with a flat (orthographic) camera too", () => {
    const camera = new THREE.OrthographicCamera(-640, 640, 400, -400, -10000, 10000);
    camera.position.set(300, 300, 300);
    frameBoundsInSpan(rig(camera), bounds, canvas, { left: 0, width: 920 });
    camera.updateMatrixWorld();
    const middle = bounds.getCenter(new THREE.Vector3()).project(camera);
    expect(middle.x).toBeCloseTo(spanMiddle, 2);
    for (const corner of corners()) {
      const seen = corner.project(camera);
      expect(seen.x).toBeGreaterThan(-1);
      expect(seen.x).toBeLessThan(spanRight);
    }
  });

  it("frames it beside the dock too while the properties panel has the lens shifted (upstream's viewCentre.ts)", () => {
    const camera = new THREE.PerspectiveCamera(38, 1280 / 800, 0.1, 20000);
    camera.position.set(300, 300, 300);
    applyViewCentre(camera, 1280, 800, 320);
    frameBoundsInSpan(rig(camera), bounds, canvas, { left: 0, width: 920 });
    camera.updateMatrixWorld();
    expect(bounds.getCenter(new THREE.Vector3()).project(camera).x).toBeCloseTo(spanMiddle, 2);
  });

  it("leaves the F key's framing as it is when nothing covers the view", () => {
    const camera = new THREE.PerspectiveCamera(38, 1280 / 800, 0.1, 20000);
    camera.position.set(300, 300, 300);
    const state = rig(camera);
    frameBoundsInSpan(state, bounds, canvas, { left: 0, width: 1280 });
    expect(state.controls.target.toArray()).toEqual(bounds.getCenter(new THREE.Vector3()).toArray());
  });
});
