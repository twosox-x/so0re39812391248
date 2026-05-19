import React, { useMemo, useRef, useState, useEffect, useCallback, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { mockWallets, MockWallet } from '@/data/mockWallets';

interface BubbleMapProps {
  onWalletClick: (wallet: MockWallet) => void;
}

function WalletNode({ wallet, onWalletClick }: { wallet: MockWallet; onWalletClick: (w: MockWallet) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const radius = Math.max(0.5, Math.min(4.5, Math.log10(wallet.sporBalance || 1) * 0.5));

  const colorMap: Record<string, string> = {
    Infected: '#dc1414',
    Exposed: '#ff6600',
    Dormant: '#555555',
    Mutated: '#8b008b',
  };
  const color = colorMap[wallet.status] || '#dc1414';

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = wallet.y + Math.sin(state.clock.elapsedTime + wallet.x) * 2;
      const scaleBase = 1 + Math.sin(state.clock.elapsedTime * 2 + wallet.z) * 0.1;
      meshRef.current.scale.setScalar(scaleBase);
    }
  });

  return (
    <group position={[wallet.x, wallet.y, wallet.z]}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onWalletClick(wallet); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 1.5 : 0.8}
          transparent
          opacity={0.9}
        />
      </mesh>
      <pointLight distance={15} intensity={hovered ? 2 : 0.5} color={color} />
      {hovered && (
        <Html distanceFactor={100} zIndexRange={[100, 0]}>
          <div className="bg-background/90 border border-border p-2 min-w-[200px] pointer-events-none text-xs text-foreground uppercase tracking-wider shadow-[0_0_10px_rgba(220,20,20,0.5)]">
            <div className="border-b border-border/50 pb-1 mb-1 font-bold">NODE: {wallet.shortAddress}</div>
            <div className="flex justify-between py-0.5"><span>STATUS:</span> <span style={{ color }}>{wallet.status}</span></div>
            <div className="flex justify-between py-0.5"><span>$SPOR:</span> <span>{wallet.sporBalance.toLocaleString()}</span></div>
            <div className="flex justify-between py-0.5"><span>GEN:</span> <span>{wallet.infectionGen}</span></div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Connections({ wallets }: { wallets: MockWallet[] }) {
  const lines = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const walletMap = new Map(wallets.map(w => [w.id, w]));
    wallets.forEach(w => {
      w.connections.forEach(targetId => {
        const target = walletMap.get(targetId);
        if (target) {
          pts.push(new THREE.Vector3(w.x, w.y, w.z));
          pts.push(new THREE.Vector3(target.x, target.y, target.z));
        }
      });
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [wallets]);

  return (
    <lineSegments geometry={lines}>
      <lineBasicMaterial color="#ff0000" transparent opacity={0.15} linewidth={1} />
    </lineSegments>
  );
}

function Particles() {
  const count = 1000;
  const { positions, geo } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 200;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { positions: pos, geo: g };
  }, []);
  void positions;
  return (
    <points geometry={geo}>
      <pointsMaterial color="#dc1414" size={0.5} transparent opacity={0.3} sizeAttenuation />
    </points>
  );
}

function ThreeScene({ onWalletClick }: BubbleMapProps) {
  return (
    <Canvas camera={{ position: [0, 0, 80], fov: 60 }}>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#1a0000', 60, 150]} />
      <ambientLight intensity={0.1} />
      <directionalLight position={[10, 10, 10]} intensity={0.5} />
      <Particles />
      <Connections wallets={mockWallets} />
      {mockWallets.map(wallet => (
        <WalletNode key={wallet.id} wallet={wallet} onWalletClick={onWalletClick} />
      ))}
      <OrbitControls enablePan enableZoom enableRotate dampingFactor={0.05} enableDamping />
    </Canvas>
  );
}

function BubbleMap2DFallback({ onWalletClick }: BubbleMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);
  const [tooltip, setTooltip] = useState<{ wallet: MockWallet; x: number; y: number } | null>(null);

  const colorMap: Record<string, string> = {
    Infected: '#dc1414',
    Exposed: '#ff6600',
    Dormant: '#555555',
    Mutated: '#8b008b',
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    timeRef.current += 0.016;
    const t = timeRef.current;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Background fog tint
    const radialGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.6);
    radialGrad.addColorStop(0, 'rgba(40,0,0,0.2)');
    radialGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radialGrad;
    ctx.fillRect(0, 0, W, H);

    // Random background particles
    ctx.save();
    for (let i = 0; i < 200; i++) {
      const px = ((i * 137.5) % W);
      const py = ((i * 97.3) % H);
      const blink = Math.sin(t * 2 + i) > 0.7 ? 0.6 : 0.2;
      ctx.fillStyle = `rgba(220,20,20,${blink})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const scale = Math.min(W, H) / 120;
    const cx = W / 2;
    const cy = H / 2;

    const toScreen = (w: MockWallet) => ({
      sx: cx + w.x * scale,
      sy: cy + w.y * scale,
    });

    // Draw connections
    const walletMap = new Map(mockWallets.map(w => [w.id, w]));
    ctx.strokeStyle = 'rgba(220,20,20,0.12)';
    ctx.lineWidth = 0.8;
    mockWallets.forEach(w => {
      const { sx, sy } = toScreen(w);
      w.connections.slice(0, 2).forEach(targetId => {
        const target = walletMap.get(targetId);
        if (!target) return;
        const { sx: tx, sy: ty } = toScreen(target);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      });
    });

    const glowColorRgba: Record<string, string> = {
      Infected: 'rgba(220,20,20',
      Exposed: 'rgba(255,102,0',
      Dormant: 'rgba(85,85,85',
      Mutated: 'rgba(139,0,139',
    };

    // Draw bubbles
    mockWallets.forEach(w => {
      const floatY = Math.sin(t + w.x * 0.3) * 3 * scale;
      const { sx } = toScreen(w);
      const sy = toScreen(w).sy + floatY;
      const r = Math.max(3, Math.min(22, Math.log10(w.sporBalance || 1) * 3)) * scale * 0.6;
      const pulse = 1 + Math.sin(t * 2 + w.z * 0.5) * 0.08;
      const color = colorMap[w.status] || '#dc1414';
      const glowBase = glowColorRgba[w.status] || 'rgba(220,20,20';

      ctx.save();
      ctx.shadowColor = `${glowBase},1)`;
      ctx.shadowBlur = 10 * pulse;
      ctx.beginPath();
      ctx.arc(sx, sy, r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color + '33';
      ctx.fill();

      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.75 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color + 'cc';
      ctx.fill();

      ctx.shadowBlur = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.35 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    });

    // Scanline overlay
    ctx.save();
    for (let y = 0; y < H; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, W, 2);
    }
    ctx.restore();

    animRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [draw]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const W = canvas.width;
    const H = canvas.height;
    const scale = Math.min(W, H) / 120;
    const cx = W / 2;
    const cy = H / 2;

    let found: MockWallet | null = null;
    for (const w of mockWallets) {
      const sx = cx + w.x * scale;
      const sy = cy + w.y * scale;
      const r = Math.max(3, Math.min(22, Math.log10(w.sporBalance || 1) * 3)) * scale * 0.6;
      const dx = mx - sx;
      const dy = my - sy;
      if (dx * dx + dy * dy < r * r * 1.5) { found = w; break; }
    }
    setTooltip(found ? { wallet: found, x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tooltip) onWalletClick(tooltip.wallet);
  }, [tooltip, onWalletClick]);

  return (
    <div className="absolute inset-0 bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
        onClick={handleClick}
        style={{ cursor: tooltip ? 'pointer' : 'crosshair' }}
      />
      {tooltip && (
        <div
          className="absolute pointer-events-none z-50 bg-black/90 border border-primary p-2 min-w-[200px] text-xs uppercase tracking-wider"
          style={{
            left: Math.min(tooltip.x + 12, (canvasRef.current?.offsetWidth ?? 400) - 220),
            top: Math.min(tooltip.y + 12, (canvasRef.current?.offsetHeight ?? 300) - 120),
            boxShadow: '0 0 10px rgba(220,20,20,0.5)',
            fontFamily: 'monospace',
            color: '#dc1414',
          }}
        >
          <div style={{ borderBottom: '1px solid rgba(220,20,20,0.3)', paddingBottom: 4, marginBottom: 4, fontWeight: 'bold' }}>
            NODE: {tooltip.wallet.shortAddress}
          </div>
          <div className="flex justify-between py-0.5">
            <span style={{ color: '#888' }}>STATUS:</span>
            <span style={{ color: colorMap[tooltip.wallet.status] }}>{tooltip.wallet.status}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span style={{ color: '#888' }}>$SPOR:</span>
            <span>{tooltip.wallet.sporBalance.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span style={{ color: '#888' }}>GEN:</span>
            <span>{tooltip.wallet.infectionGen}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span style={{ color: '#888' }}>INF BY:</span>
            <span>{tooltip.wallet.infectedBy}</span>
          </div>
        </div>
      )}
      <div className="absolute top-2 right-2 text-xs font-mono opacity-40" style={{ color: '#dc1414' }}>
        [2D RENDER MODE — WEBGL UNAVAILABLE]
      </div>
    </div>
  );
}

interface ErrorBoundaryState { hasError: boolean }
class WebGLErrorBoundary extends Component<{ children: React.ReactNode; fallback: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function WebGLChecker({ onNoWebGL, onWalletClick }: { onNoWebGL: () => void } & BubbleMapProps) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl && gl instanceof WebGLRenderingContext) {
        setWebglOk(true);
      } else {
        setWebglOk(false);
        onNoWebGL();
      }
    } catch {
      setWebglOk(false);
      onNoWebGL();
    }
  }, [onNoWebGL]);

  if (webglOk === null) return <div className="absolute inset-0 bg-black" />;
  if (webglOk === false) return <BubbleMap2DFallback onWalletClick={onWalletClick} />;

  return (
    <WebGLErrorBoundary fallback={<BubbleMap2DFallback onWalletClick={onWalletClick} />}>
      <ThreeScene onWalletClick={onWalletClick} />
    </WebGLErrorBoundary>
  );
}

export function BubbleMap3D({ onWalletClick }: BubbleMapProps) {
  const [use2D, setUse2D] = useState(false);
  const handleNoWebGL = useCallback(() => setUse2D(true), []);

  if (use2D) {
    return (
      <div className="absolute inset-0 bg-black">
        <BubbleMap2DFallback onWalletClick={onWalletClick} />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black">
      <WebGLChecker onNoWebGL={handleNoWebGL} onWalletClick={onWalletClick} />
    </div>
  );
}
