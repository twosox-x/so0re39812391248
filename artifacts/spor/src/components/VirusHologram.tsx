import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function VirusScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.28;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.11) * 0.08;
    }
  });

  const coreR = 2;
  const spikeCount = 22;

  const spikes = useMemo(() => {
    const phi = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: spikeCount }, (_, i) => {
      const yNorm = 1 - (i / (spikeCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = phi * i;
      const dir = new THREE.Vector3(
        Math.cos(theta) * r, yNorm, Math.sin(theta) * r
      ).normalize();
      const len = 1.0 + (i % 5) * 0.22;
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0), dir
      );
      const tipR = 0.18 + (i % 4) * 0.05;
      return { pos: dir.clone().multiplyScalar(coreR + len * 0.55), len, quat, tipR };
    });
  }, []);

  return (
    <group ref={groupRef}>
      {/* Aura */}
      <mesh>
        <sphereGeometry args={[coreR + 0.7, 12, 12]} />
        <meshBasicMaterial color="#002200" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>

      {/* Core solid */}
      <mesh>
        <sphereGeometry args={[coreR, 24, 24]} />
        <meshPhongMaterial
          color="#001200"
          emissive="#003a0a"
          emissiveIntensity={1}
          transparent
          opacity={0.88}
          shininess={100}
        />
      </mesh>

      {/* Core wireframe */}
      <mesh>
        <sphereGeometry args={[coreR + 0.02, 14, 14]} />
        <meshBasicMaterial color="#00ff55" wireframe transparent opacity={0.2} />
      </mesh>

      {/* Spikes */}
      {spikes.map(({ pos, len, quat, tipR }, i) => (
        <group
          key={i}
          position={pos.toArray() as [number, number, number]}
          quaternion={quat}
        >
          <mesh>
            <cylinderGeometry args={[0.035, 0.11, len, 5]} />
            <meshPhongMaterial color="#990000" emissive="#cc0000" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0, len * 0.5, 0]}>
            <sphereGeometry args={[tipR, 8, 8]} />
            <meshPhongMaterial color="#ff2222" emissive="#ff1100" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* Orbital rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[coreR + 2.2, 0.03, 6, 80]} />
        <meshBasicMaterial color="#00ff44" transparent opacity={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 4, Math.PI / 5, 0]}>
        <torusGeometry args={[coreR + 1.9, 0.02, 6, 80]} />
        <meshBasicMaterial color="#00cc33" transparent opacity={0.18} />
      </mesh>

      <pointLight color="#00ff44" intensity={1.8} distance={20} />
      <pointLight color="#ff1100" intensity={0.9} distance={14} position={[4, 2, 3]} />
      <ambientLight intensity={0.04} />
    </group>
  );
}

export function VirusHologram() {
  return (
    <div className="border border-green-500/50 bg-black font-mono">
      {/* Title bar */}
      <div className="border-b border-green-500/40 px-3 py-1.5 bg-green-950/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500/80"></span>
            <span className="w-2 h-2 rounded-full bg-yellow-500/50"></span>
            <span className="w-2 h-2 rounded-full bg-green-500/80"></span>
          </div>
          <span className="text-green-400 text-[10px] font-bold tracking-widest uppercase">
            BIOLAB‑VIS_v2.4.1 // SPECIMEN: SPOR‑Δ0001 // CONTAINMENT: ACTIVE
          </span>
        </div>
        <span className="text-green-500/60 text-[10px]">
          ROT: AUTO // ZOOM: 1.0× // <span className="blink">■</span>
        </span>
      </div>

      {/* 3D Canvas */}
      <div className="relative" style={{ height: '360px' }}>
        <Canvas camera={{ position: [0, 0, 9], fov: 50 }}>
          <VirusScene />
        </Canvas>

        {/* Scanlines overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.012) 2px, rgba(0,255,0,0.012) 4px)'
          }}
        />

        {/* Corner HUD overlays */}
        <div className="absolute top-2 left-3 text-green-500/50 text-[9px] pointer-events-none leading-4">
          <div>X: 0.000  Y: 0.000  Z: 9.000</div>
          <div>SCALE: 1:1  MAG: ×40</div>
          <div>MODE: HOLOGRAPHIC</div>
        </div>
        <div className="absolute top-2 right-3 text-red-500/70 text-[9px] pointer-events-none text-right leading-4">
          <div className="blink">⚠ BIOHAZARD LVL-4</div>
          <div>CLEARANCE: DELTA</div>
          <div>DO NOT SCREENSHOT</div>
        </div>
        <div className="absolute bottom-2 left-3 text-green-500/40 text-[9px] pointer-events-none leading-4">
          <div>STRAIN: SPOR-Δ TYPE-IV MUTATED</div>
          <div>DIAMETER: 0.12μm // RNA: ██████████</div>
        </div>
        <div className="absolute bottom-2 right-3 text-red-500/60 text-[9px] pointer-events-none text-right">
          <span className="blink">◉ LIVE FEED</span>
        </div>
      </div>

      {/* Status bar */}
      <div className="border-t border-green-500/30 px-3 py-1 flex items-center justify-between bg-green-950/20">
        <span className="text-green-500/50 text-[9px] tracking-wider">
          SPIKE COUNT: 22 // GENOME SEQUENCE: ████████████████████ // ORIGIN: ███████████████
        </span>
        <span className="text-yellow-500/70 text-[9px]">SYS: NOMINAL</span>
      </div>
    </div>
  );
}
