"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Center, ContactShadows, Environment } from "@react-three/drei";
import { useMemo, Suspense } from "react";
import * as THREE from "three";

export interface ShapeDims {
  [key: string]: number;
}

export type ShapeType =
  | "Rectangular Plate"
  | "Rectangular Block"
  | "Square Bar"
  | "Round Bar"
  | "Cylinder"
  | "Disc"
  | "Tube"
  | "Ring"
  | "L Block"
  | "U Block"
  | "Step Block"
  | "Hollow Cylinder"
  | "Custom Multi-Section";

// Build geometry based on shape + dimensions (in mm, normalized)
function ShapeGeometry({ shape, dims }: { shape: string; dims: ShapeDims }) {
  const scene = useMemo(() => {
    const d = (k: string, def = 0) => {
      const v = dims[k];
      return v && v > 0 ? v : def;
    };

    // Normalize to a reasonable display scale
    const maxDim = Math.max(1, ...Object.values(dims).filter((v) => v > 0));
    const s = 2 / maxDim;

    const group = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({
      color: "#94a3b8",
      metalness: 0.85,
      roughness: 0.3,
    });
    const accent = new THREE.MeshStandardMaterial({
      color: "#eab308",
      metalness: 0.6,
      roughness: 0.4,
    });

    const box = (w: number, h: number, depth: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w * s, h * s, depth * s), mat);
      m.position.set(x * s, y * s, z * s);
      return m;
    };
    const cyl = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * s, r * s, h * s, 48), mat);
      m.position.set(x * s, y * s, z * s);
      return m;
    };

    switch (shape) {
      case "Rectangular Plate":
      case "Rectangular Block": {
        const L = d("length", 30), W = d("width", 20), H = d("height", d("thickness", 10));
        group.add(box(L, H, W, metal));
        break;
      }
      case "Square Bar": {
        const A = d("side", 20), L = d("length", 40);
        group.add(box(A, A, L, metal));
        break;
      }
      case "Round Bar":
      case "Cylinder": {
        const dia = d("diameter", 20), H = d("height", d("length", 40));
        const m = cyl(dia / 2, H, metal);
        m.rotation.x = Math.PI / 2;
        group.add(m);
        break;
      }
      case "Disc": {
        const dia = d("diameter", 30), T = d("thickness", 5);
        group.add(cyl(dia / 2, T, metal));
        break;
      }
      case "Tube":
      case "Hollow Cylinder": {
        const od = d("outerDiameter", 30);
        let id = d("innerDiameter", 0);
        if (shape === "Tube") id = Math.max(od / 2 - d("wallThickness", 2), 0);
        const height = d("height", d("length", 25));
        const outer = new THREE.Mesh(
          new THREE.CylinderGeometry((od / 2) * s, (od / 2) * s, height * s, 48, 1, true),
          metal
        );
        const inner = new THREE.Mesh(
          new THREE.CylinderGeometry((id / 2) * s, (id / 2) * s, height * s, 48, 1, true),
          new THREE.MeshStandardMaterial({ color: "#0b1220", metalness: 0.2, roughness: 1, side: THREE.BackSide })
        );
        outer.add(inner);
        outer.rotation.x = Math.PI / 2;
        group.add(outer);
        break;
      }
      case "Ring": {
        const od = d("outerDiameter", 30), id = d("innerDiameter", 10), T = d("thickness", 5);
        const outer = new THREE.Mesh(
          new THREE.CylinderGeometry((od / 2) * s, (od / 2) * s, T * s, 48, 1, true),
          metal
        );
        const inner = new THREE.Mesh(
          new THREE.CylinderGeometry((id / 2) * s, (id / 2) * s, T * s, 48, 1, true),
          new THREE.MeshStandardMaterial({ color: "#0b1220", side: THREE.BackSide })
        );
        outer.add(inner);
        group.add(outer);
        break;
      }
      case "L Block": {
        const L = d("length", 30), W = d("width", 20), H = d("height", 30), F = d("flange", 12);
        const leg = F / 2;
        // Two boxes forming the L
        group.add(box(L, H, leg, metal, 0, 0, (W - leg) / 2));
        group.add(box(leg, H, W, metal, (L - leg) / 2, 0, 0));
        break;
      }
      case "Step Block": {
        const L = d("length", 40), W = d("width", 20), H = d("height", 15);
        const sh = d("stepHeight", 10), sl = d("stepLength", 20);
        group.add(box(L, H, W, metal, 0, -sh / 2, 0));
        group.add(box(sl, sh, W, accent, (L - sl) / 2, H / 2, 0));
        break;
      }
      case "U Block": {
        const L = d("length", 30), W = d("width", 20), H = d("height", 30), wall = d("wall", 5);
        // base
        group.add(box(L, wall, W, metal, 0, -H / 2 + wall / 2, 0));
        // two arms
        group.add(box(wall, H, W, metal, -L / 2 + wall / 2, 0, 0));
        group.add(box(wall, H, W, metal, L / 2 - wall / 2, 0, 0));
        break;
      }
      case "Custom Multi-Section":
      default: {
        const L = d("length", 30), W = d("width", 20), H = d("height", 15);
        group.add(box(L, H, W, metal));
        break;
      }
    }

    return group;
  }, [shape, dims]);

  return <primitive object={scene} />;
}

export default function Shape3D({ shape, dims }: { shape: string; dims: ShapeDims }) {
  return (
    <div className="h-[300px] w-full overflow-hidden rounded-xl bg-[#0b1220] sm:h-[360px]">
      <Canvas camera={{ position: [3.2, 2.2, 3.2], fov: 45 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 6, 4]} intensity={1.1} />
          <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#eab308" />
          <Center>
            <ShapeGeometry shape={shape} dims={dims} />
          </Center>
          <ContactShadows position={[0, -1.4, 0]} opacity={0.4} scale={8} blur={2.5} far={3} />
          <Environment preset="warehouse" />
          <OrbitControls enablePan={false} minDistance={1.6} maxDistance={8} />
        </Suspense>
      </Canvas>
    </div>
  );
}
