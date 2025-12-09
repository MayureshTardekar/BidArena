import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, MeshDistortMaterial } from '@react-three/drei';
import { Suspense } from 'react';
import * as THREE from 'three';

// Auction Podium
const Podium = () => {
  return (
    <group position={[0, -1.5, 0]}>
      {/* Base */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.5, 0.3, 32]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Middle tier */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[1, 1.2, 0.2, 32]} />
        <meshStandardMaterial color="#16213e" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Top platform */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.8, 1, 0.2, 32]} />
        <meshStandardMaterial color="#0f3460" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};

// Auction Item (Trophy)
const AuctionItem = () => {
  return (
    <group position={[0, 0.5, 0]}>
      {/* Trophy base */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.1, 32]} />
        <meshStandardMaterial color="#ffd700" metalness={1} roughness={0.1} />
      </mesh>
      {/* Trophy stem */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.5, 32]} />
        <meshStandardMaterial color="#ffd700" metalness={1} roughness={0.1} />
      </mesh>
      {/* Trophy cup */}
      <mesh position={[0, 0.4, 0]}>
        <MeshDistortMaterial color="#ffd700" metalness={1} roughness={0.1} distort={0.2} speed={2} />
        <cylinderGeometry args={[0.35, 0.25, 0.5, 32]} />
      </mesh>
    </group>
  );
};

// Floating Info Card
interface InfoCardProps {
  position: [number, number, number];
  delay?: number;
}

const InfoCard3D = ({ position, delay = 0 }: InfoCardProps) => {
  return (
    <mesh position={position}>
      <boxGeometry args={[1.5, 0.8, 0.05]} />
      <meshStandardMaterial 
        color="#0a0a1a" 
        metalness={0.5} 
        roughness={0.3}
        transparent
        opacity={0.7}
      />
      {/* Glowing edge */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1.5, 0.8, 0.05)]} />
        <lineBasicMaterial color="#00d4ff" />
      </lineSegments>
    </mesh>
  );
};

// Scene component
const Scene = () => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 6]} />
      <OrbitControls 
        enableZoom={false} 
        enablePan={false}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 3}
        autoRotate
        autoRotateSpeed={0.5}
      />
      
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 3, 0]} intensity={1} color="#ffd700" />
      <pointLight position={[5, 2, 5]} intensity={0.5} color="#00d4ff" />
      <pointLight position={[-5, 2, -5]} intensity={0.5} color="#00d4ff" />
      <spotLight
        position={[0, 5, 0]}
        angle={0.3}
        penumbra={1}
        intensity={2}
        castShadow
        color="#ffd700"
      />
      
      {/* 3D Elements */}
      <Podium />
      
      <group rotation={[0, 0, 0]}>
        <AuctionItem />
      </group>
      
      {/* Floating info cards in an arc */}
      <InfoCard3D position={[-3, 1.5, 1]} delay={0} />
      <InfoCard3D position={[3, 1.5, 1]} delay={0.5} />
      <InfoCard3D position={[-2.5, 0.5, 3]} delay={1} />
      <InfoCard3D position={[2.5, 0.5, 3]} delay={1.5} />
    </>
  );
};

// Main component
const Hero3DScene = () => {
  return (
    <div className="w-full h-screen relative">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true }}
        className="bg-transparent"
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Hero3DScene;
