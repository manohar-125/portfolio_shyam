import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Billboard, OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import type { ThemeMode } from "../../types/portfolio";

interface SkillNode {
  name: string;
  highlighted: boolean;
}

interface SkillSphereCanvasProps {
  nodes: SkillNode[];
  theme: ThemeMode;
  onHoverSkill: (skill: string | null) => void;
}

function SphereCloud({ nodes, theme, onHoverSkill }: SkillSphereCanvasProps) {
  const groupRef = useRef<THREE.Group>(null);
  const isDark = theme === "dark";
  const activeColor = isDark ? "#10B981" : "#059669";
  const dimColor = isDark ? "#52525B" : "#94A3B8";

  const positions = useMemo(() => {
    const count = Math.max(1, nodes.length);
    const radius = 2.45;
    return nodes.map((_, i) => {
      const phi = Math.acos(-1 + (2 * i + 1) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      return new THREE.Vector3(
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi)
      );
    });
  }, [nodes]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.14;
      groupRef.current.rotation.x += delta * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[2.1, 18, 18]} />
        <meshBasicMaterial
          color={activeColor}
          wireframe
          transparent
          opacity={isDark ? 0.07 : 0.14}
        />
      </mesh>

      {nodes.map((node, i) => (
        <Billboard key={node.name} position={positions[i]}>
          <Text
            fontSize={node.highlighted ? 0.21 : 0.15}
            color={node.highlighted ? activeColor : dimColor}
            anchorX="center"
            anchorY="middle"
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverSkill(node.name);
            }}
            onPointerOut={() => onHoverSkill(null)}
          >
            {node.name}
          </Text>
        </Billboard>
      ))}
    </group>
  );
}

export default function SkillSphereCanvas({
  nodes,
  theme,
  onHoverSkill
}: SkillSphereCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={1} />
      <SphereCloud nodes={nodes} theme={theme} onHoverSkill={onHoverSkill} />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.7} />
    </Canvas>
  );
}
