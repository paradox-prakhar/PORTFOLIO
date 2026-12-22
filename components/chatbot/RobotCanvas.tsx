"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Box3,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  Texture,
} from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { Pose } from "./Avatar";

function Robot({ pose, ready }: { pose: Pose; ready: () => void }) {
  const root = useRef<Group>(null);
  const gltf = useGLTF("/models/robot.glb", "/draco/", false);
  const rig = useMemo(() => {
    const model = gltf.scene.clone(true);
    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = 3.35 / Math.max(size.x, size.y, size.z);
    const head = model.getObjectByName("Head");
    const mouth = model.getObjectByName("Mouth");
    const arm = model.getObjectByName("WaveArm");
    const eyes: MeshStandardMaterial[] = [];
    model.traverse((obj) => {
      if (
        obj instanceof Mesh &&
        obj.name.startsWith("Eye") &&
        obj.material instanceof MeshStandardMaterial
      )
        eyes.push(obj.material);
    });
    return { model, scale, center: center.negate(), head, mouth, arm, eyes };
  }, [gltf]);
  const parts = useRef(rig);
  // Keep the static avatar until the GPU completes its first model draw.
  const frame = useRef(0);
  const fence = useRef<WebGLSync | null>(null);
  const context = useRef<WebGL2RenderingContext | null>(null);
  const cursor = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (event: PointerEvent) => {
      cursor.current = {
        x: (event.clientX / innerWidth) * 2 - 1,
        y: 1 - (event.clientY / innerHeight) * 2,
      };
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  const prev = useRef<Pose | null>(null),
    time = useRef(0);
  useEffect(() => {
    parts.current = rig;
    frame.current = 0;
    return () => {
      if (fence.current) context.current?.deleteSync(fence.current);
      fence.current = null;
      gltf.scene.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          for (const m of Array.isArray(obj.material)
            ? obj.material
            : [obj.material]) {
            for (const t of Object.values(m))
              if (t instanceof Texture) t.dispose();
            m.dispose();
          }
        }
      });
      useGLTF.clear("/models/robot.glb");
    };
  }, [gltf, ready, rig]);
  useFrame(({ gl }, dt) => {
    if (frame.current === 1) {
      const ctx = gl.getContext() as WebGL2RenderingContext;
      context.current = ctx;
      fence.current = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
    }
    if (frame.current >= 2 && frame.current < 4) {
      const sync = fence.current,
        ctx = context.current;
      if (
        sync &&
        ctx &&
        ctx.clientWaitSync(sync, 0, 0) === ctx.TIMEOUT_EXPIRED
      ) {
        frame.current = 2;
      } else {
        if (sync) ctx?.deleteSync(sync);
        fence.current = null;
        frame.current = 4;
        ready();
      }
    } else if (frame.current < 2) frame.current++;
    const pointer = cursor.current;
    if (!root.current) return;
    if (prev.current !== pose) {
      prev.current = pose;
      time.current = 0;
    }
    time.current += Math.min(dt, 0.06);
    const t = time.current;
    const thinking = pose === "thinking",
      talking = pose === "talking",
      wave = pose === "wave" && t < 1.9;
    const jump = pose === "celebrate" ? Math.min(t / 0.82, 1) : 0;
    const bob = Math.sin(t * (talking ? 13 : 2.6)) * 0.065;
    const { head, mouth, arm, eyes } = parts.current;
    root.current.position.y = bob + Math.sin(jump * Math.PI) * 0.32;
    root.current.rotation.set(
      -pointer.y * 0.12,
      pointer.x * 0.22 +
        jump * Math.PI * 2 +
        (wave && !arm ? Math.sin(t * 8) * 0.3 : 0),
      !head && thinking ? 0.2 : 0,
    );
    root.current.scale.setScalar(1 + (!mouth && talking ? bob * 0.65 : 0));
    if (head)
      head.rotation.set(
        talking ? bob : 0,
        pointer.x * 0.24,
        thinking ? 0.23 : Math.sin(t * 2) * 0.05,
      );
    if (mouth) mouth.scale.y = talking ? 1.5 + Math.sin(t * 24) : 1;
    if (arm) arm.rotation.z = wave ? 2.34 + Math.sin(t * 13) * 0.42 : 0.2;
    for (const eye of eyes)
      eye.emissive
        .copy(eye.color)
        .multiplyScalar(thinking ? 1 + Math.sin(t * 7) * 0.9 : 0.8);
  });
  return (
    <group ref={root}>
      <group scale={rig.scale}>
        <primitive object={rig.model} position={rig.center} />
      </group>
    </group>
  );
}
export default function RobotCanvas({
  pose,
  ready,
  fail,
}: {
  pose: Pose;
  ready: () => void;
  fail: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 6], fov: 36 }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", fail, { once: true })
      }
    >
      <ambientLight intensity={1.75} />
      <directionalLight position={[4, 6, 5]} intensity={3} />
      <directionalLight position={[-5, 3, -1]} intensity={2} />
      <Suspense fallback={null}>
        <Robot pose={pose} ready={ready} />
      </Suspense>
    </Canvas>
  );
}
