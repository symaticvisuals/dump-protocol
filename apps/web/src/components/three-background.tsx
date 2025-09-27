"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// ---- Network of floating cubes + connecting lines ---------------------------------
function NetworkCubes() {
  const count = 140;

  const meshRef =
    useRef<THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>>(
      null
    );

  const linesRef =
    useRef<THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>>(
      null
    );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { size, camera } = useThree();

  // Precompute spread positions across a frustum-like box
  const params = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const current = new Float32Array(count * 3); // updated each frame
    const scales = new Float32Array(count);
    const floatSpeeds = new Float32Array(count);
    const phases = new Float32Array(count);

    const cam = camera as THREE.PerspectiveCamera;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Distribute to cover the whole visible area at a random depth
      const z = -2 - Math.random() * 8; // z in [-10, -2]
      const dist = cam.position.z - z;
      const fov = (cam.fov * Math.PI) / 180;
      const height = 2 * Math.tan(fov / 2) * dist;
      const width = height * (size.width / size.height);
      const margin = 0.9; // keep a small margin inside view

      positions[i3] = (Math.random() - 0.5) * width * margin;
      positions[i3 + 1] = (Math.random() - 0.5) * height * margin;
      positions[i3 + 2] = z;

      current[i3] = positions[i3];
      current[i3 + 1] = positions[i3 + 1];
      current[i3 + 2] = positions[i3 + 2];

      // Slightly larger cubes overall
      scales[i] = 0.12 + Math.random() * 0.12;
      floatSpeeds[i] = 0.3 + Math.random() * 0.5;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, current, scales, floatSpeeds, phases };
  }, [count, size.width, size.height, camera]);

  // k-nearest neighbor connections (static)
  const connections = useMemo(() => {
    const k = 2;
    const pairs: Array<[number, number]> = [];
    const addPair = (a: number, b: number) => {
      if (a === b) return;
      const keyA = Math.min(a, b);
      const keyB = Math.max(a, b);
      if (!pairs.some(([i, j]) => i === keyA && j === keyB))
        pairs.push([keyA, keyB]);
    };

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const ds: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < count; j++) {
        if (i === j) continue;
        const j3 = j * 3;
        const dx = params.positions[i3] - params.positions[j3];
        const dy = params.positions[i3 + 1] - params.positions[j3 + 1];
        const dz = params.positions[i3 + 2] - params.positions[j3 + 2];
        ds.push({ j, d: dx * dx + dy * dy + dz * dz });
      }
      ds.sort((a, b) => a.d - b.d);
      for (let n = 0; n < k; n++) addPair(i, ds[n].j);
    }
    return pairs;
  }, [count, params.positions]);

  // Line segment positions buffer [a,b,a,b,...]
  const linePositions = useMemo(
    () => new Float32Array(connections.length * 2 * 3),
    [connections.length]
  );

  // Per-instance colors (convert to linear so they don't render near-black)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const color = new THREE.Color();
    // brighter tints (works better on a very dark BG)
    const palette = ["#E0F2FE", "#BBF7D0", "#BFDBFE"];

    for (let i = 0; i < count; i++) {
      color.set(palette[i % palette.length]).convertSRGBToLinear();
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const mesh = meshRef.current;
    const lineSeg = linesRef.current;
    if (!mesh) return;

    // Update cube transforms + current positions
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const baseX = params.positions[i3];
      const baseY = params.positions[i3 + 1];
      const baseZ = params.positions[i3 + 2];

      const y =
        baseY + Math.sin(t * params.floatSpeeds[i] + params.phases[i]) * 0.5;
      const x = baseX + Math.sin(t * 0.15 + params.phases[i]) * 0.25;
      const z = baseZ + Math.cos(t * 0.18 + params.phases[i]) * 0.25;

      params.current[i3] = x;
      params.current[i3 + 1] = y;
      params.current[i3 + 2] = z;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0.25, 0.25, 0.25);
      const s = params.scales[i];
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Update line positions
    if (lineSeg) {
      let ptr = 0;
      for (let c = 0; c < connections.length; c++) {
        const [a, b] = connections[c];
        const a3 = a * 3;
        const b3 = b * 3;
        linePositions[ptr++] = params.current[a3];
        linePositions[ptr++] = params.current[a3 + 1];
        linePositions[ptr++] = params.current[a3 + 2];
        linePositions[ptr++] = params.current[b3];
        linePositions[ptr++] = params.current[b3 + 1];
        linePositions[ptr++] = params.current[b3 + 2];
      }
      const attr = lineSeg.geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      (attr.array as Float32Array).set(linePositions);
      attr.needsUpdate = true;
    }
  });

  return (
    <>
      <instancedMesh
        ref={meshRef}
        // provide count via args; child geometry/material define the types
        args={[
          undefined as unknown as THREE.BufferGeometry,
          undefined as unknown as THREE.Material,
          count,
        ]}
      >
        <boxGeometry args={[1, 1, 1]} />
        {/* Lit + specular highlights so cubes clearly catch light */}
        <meshPhongMaterial
          vertexColors
          color={0xffffff}
          specular={0xffffff}
          shininess={60}
          emissive={0x1f2937}
          emissiveIntensity={0.5}
        />
      </instancedMesh>

      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#6ee7ff"
          opacity={0.35}
          transparent
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </>
  );
}

// ---- Faint pulsing grid in the back ---------------------------------------------
function SubtleGrid() {
  const groupRef = useRef<THREE.Group>(null);
  const { size, camera } = useThree();

  const lines = useMemo(() => {
    const temp: {
      from: [number, number, number];
      to: [number, number, number];
      delay: number;
    }[] = [];
    const z = -6;

    const cam = camera as THREE.PerspectiveCamera;
    const dist = cam.position.z - z;
    const fov = (cam.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * dist;
    const width = height * (size.width / size.height);

    const spacing = 1; // world units
    const halfW = (width * 0.9) / 2;
    const halfH = (height * 0.9) / 2;

    for (let y = -halfH; y <= halfH; y += spacing) {
      temp.push({
        from: [-halfW, y, z],
        to: [halfW, y, z],
        delay: Math.abs(y) * 0.05,
      });
    }
    for (let x = -halfW; x <= halfW; x += spacing) {
      temp.push({
        from: [x, -halfH, z],
        to: [x, halfH, z],
        delay: Math.abs(x) * 0.05,
      });
    }
    return temp;
  }, [size.width, size.height, camera]);

  useFrame((state) => {
    const grp = groupRef.current;
    if (!grp) return;

    grp.children.forEach((child, i) => {
      const lineDef = lines[i];
      if (!lineDef) return;

      const pulse =
        Math.sin(state.clock.elapsedTime * 2 + lineDef.delay) * 0.08 + 0.12;

      if (child instanceof THREE.Line) {
        const mat = child.material;
        if (mat instanceof THREE.LineBasicMaterial) {
          mat.opacity = pulse;
          mat.transparent = true;
          mat.needsUpdate = true;
        }
      }
    });
  });

  return (
    <group ref={groupRef}>
      {lines.map((l, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array([...l.from, ...l.to]), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#94a3b8" opacity={0.06} transparent />
        </line>
      ))}
    </group>
  );
}

// ---- Scene & Canvas --------------------------------------------------------------
function Scene() {
  return (
    <>
      <ambientLight intensity={0.75} />
      {/* valid props: color + groundColor */}
      <hemisphereLight
        color={0xaecbfa}
        groundColor={0x0b1220}
        intensity={0.35}
      />
      <directionalLight position={[-5, 3, 2]} intensity={0.8} color={0xa3bffa} />
      <directionalLight position={[6, 5, 8]} intensity={1.2} color={0xffffff} />
      <pointLight position={[6, 6, 6]} intensity={1.6} />
      <pointLight position={[-6, -6, 6]} intensity={1.1} color={0x8ecae6} />
      <SubtleGrid />
      <NetworkCubes />
    </>
  );
}

export default function ThreeBackground() {
  return (
    <div className="absolute inset-0 opacity-100 w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 75 }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
        gl={{ alpha: true, antialias: true }}
        // sRGB output + no tone mapping => prevents dark, muddy colors
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.NoToneMapping;
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
