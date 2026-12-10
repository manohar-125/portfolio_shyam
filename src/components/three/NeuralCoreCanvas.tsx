import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ThemeMode } from "../../types/portfolio";

interface NeuralCoreCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  theme: ThemeMode;
}

function NeuralCoreMesh({
  scrollProgressRef,
  theme
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  theme: ThemeMode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerWireRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const isDark = theme === "dark";
  const primaryColor = isDark ? "#10B981" : "#059669";
  const cageColor = isDark ? "#94A3B8" : "#64748B";
  const nodeAltColor = isDark ? "#E4E4E7" : "#475569";

  const orbitingNodes = useMemo(() => {
    const nodes: { pos: [number, number, number]; scale: number }[] = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.05 + (i % 3) * 0.22;
      nodes.push({
        pos: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        ],
        scale: i % 3 === 0 ? 0.065 : 0.042
      });
    }
    return nodes;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const scrollRot = scrollProgressRef.current * Math.PI * 2;
    const pointerX = state.pointer.x * 0.35;
    const pointerY = state.pointer.y * 0.25;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        t * 0.14 + pointerX + scrollRot * 0.6,
        Math.min(1, delta * 3.5)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointerY * 0.8 + Math.sin(t * 0.25) * 0.12,
        Math.min(1, delta * 3.5)
      );
    }

    if (outerWireRef.current) {
      outerWireRef.current.rotation.z += delta * 0.08;
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.25;
      innerCoreRef.current.rotation.x += delta * 0.15;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        <mesh ref={outerWireRef}>
          <icosahedronGeometry args={[1.65, 1]} />
          <meshBasicMaterial
            color={primaryColor}
            wireframe
            transparent
            opacity={isDark ? 0.42 : 0.36}
          />
        </mesh>

        <mesh scale={1.18}>
          <icosahedronGeometry args={[1.65, 0]} />
          <meshBasicMaterial
            color={cageColor}
            wireframe
            transparent
            opacity={isDark ? 0.14 : 0.24}
          />
        </mesh>

        <mesh ref={innerCoreRef}>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color={isDark ? "#064e3b" : "#047857"}
            emissive={primaryColor}
            emissiveIntensity={isDark ? 0.85 : 0.45}
            roughness={0.25}
            metalness={0.8}
          />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.35, 0]}>
          <torusGeometry args={[2.15, 0.012, 12, 96]} />
          <meshBasicMaterial
            color={primaryColor}
            transparent
            opacity={isDark ? 0.38 : 0.42}
          />
        </mesh>

        {orbitingNodes.map((node, idx) => (
          <mesh key={idx} position={node.pos}>
            <sphereGeometry args={[node.scale, 12, 12]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? primaryColor : nodeAltColor}
              transparent
              opacity={isDark ? 0.9 : 0.85}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export default function NeuralCoreCanvas({
  scrollProgressRef,
  theme
}: NeuralCoreCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={theme === "dark" ? 0.6 : 1.0} />
      <pointLight
        position={[4, 4, 4]}
        intensity={theme === "dark" ? 2.4 : 1.8}
        color={theme === "dark" ? "#10B981" : "#059669"}
      />
      <pointLight position={[-4, -3, -2]} intensity={1.1} color="#38BDF8" />
      <NeuralCoreMesh scrollProgressRef={scrollProgressRef} theme={theme} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.65}
        dampingFactor={0.07}
        enableDamping
      />
    </Canvas>
  );
}
