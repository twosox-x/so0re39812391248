import React, { useMemo, useRef, useState, useEffect, useCallback, Component, memo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { mockWallets, MockWallet } from '@/data/mockWallets';

interface BubbleMapProps {
  onWalletClick: (wallet: MockWallet) => void;
}

const COLOR_MAP: Record<string, string> = {
  Infected: '#dc1414',
  Exposed: '#ff6600',
  Dormant: '#555555',
  Mutated: '#8b008b',
};

const WalletNode = memo(function WalletNode({
  wallet,
  onWalletClick,
  texture,
}: {
  wallet: MockWallet;
  onWalletClick: (w: MockWallet) => void;
  texture: THREE.Texture;
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const [hovered, setHovered] = useState(false);

  const baseScale = Math.max(1, Math.min(4, Math.log10(wallet.sporBalance || 1) * 0.75));
  const color = COLOR_MAP[wallet.status] || '#dc1414';
  const hoverColor = '#ffffff';

  useFrame((state) => {
    if (spriteRef.current) {
      const s = baseScale * (1 + Math.sin(state.clock.elapsedTime * 2 + wallet.z) * 0.08);
      spriteRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[wallet.x, wallet.y, wallet.z]}>
      <sprite
        ref={spriteRef}
        onClick={(e) => { e.stopPropagation(); onWalletClick(wallet); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <spriteMaterial
          map={texture}
          color={hovered ? hoverColor : color}
          transparent
          alphaTest={0.01}
          sizeAttenuation
        />
      </sprite>
      {hovered && <pointLight distance={20} intensity={3} color={color} />}
      {hovered && (
        <Html zIndexRange={[100, 0]}>
          <div className="bg-background/90 border border-border p-2 min-w-[200px] pointer-events-none text-xs text-foreground uppercase tracking-wider shadow-[0_0_10px_rgba(220,20,20,0.5)]">
            <div className="border-b border-border/50 pb-1 mb-1 font-bold">NODE: {wallet.shortAddress}</div>
            <div className="flex justify-between py-0.5"><span>STATUS:</span> <span style={{ color }}>{wallet.status}</span></div>
            <div className="flex justify-between py-0.5"><span>$SPOR:</span> <span>{wallet.sporBalance.toLocaleString()}</span></div>
            <div className="flex justify-between py-0.5"><span>GEN:</span> <span>{wallet.infectionGen}</span></div>
            <div className="flex justify-between py-0.5"><span>INF BY:</span> <span>{wallet.infectedBy || 'GENESIS'}</span></div>
          </div>
        </Html>
      )}
    </group>
  );
});

function SporeNodes({ onWalletClick }: { onWalletClick: (w: MockWallet) => void }) {
  const texture = useTexture('/spore-logo.svg');
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  return (
    <>
      {mockWallets.map(wallet => (
        <WalletNode key={wallet.id} wallet={wallet} onWalletClick={onWalletClick} texture={texture} />
      ))}
    </>
  );
}

function Connections({ wallets }: { wallets: MockWallet[] }) {
  const lines = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const walletMap = new Map(wallets.map(w => [w.id, w]));
    wallets.forEach(w => {
      if (w.infectedById) {
        const parent = walletMap.get(w.infectedById);
        if (parent) {
          pts.push(new THREE.Vector3(w.x, w.y, w.z));
          pts.push(new THREE.Vector3(parent.x, parent.y, parent.z));
        }
      }
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [wallets]);

  return (
    <lineSegments geometry={lines}>
      <lineBasicMaterial color="#ff2020" transparent opacity={0.65} />
    </lineSegments>
  );
}

function Particles() {
  const count = 300;
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 200;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#dc1414" size={0.5} transparent opacity={0.25} sizeAttenuation />
    </points>
  );
}

function CameraFocus({
  focusTargetRef,
  controlsRef,
}: {
  focusTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  controlsRef: React.MutableRefObject<any>;
}) {
  const { camera } = useThree();
  const camGoal = useRef(new THREE.Vector3());

  useFrame(() => {
    const target = focusTargetRef.current;
    const controls = controlsRef.current;
    if (!target || !controls) return;

    controls.target.lerp(target, 0.07);
    camGoal.current.set(target.x, target.y + 4, target.z + 26);
    camera.position.lerp(camGoal.current, 0.05);
    controls.update();

    if (
      controls.target.distanceTo(target) < 0.4 &&
      camera.position.distanceTo(camGoal.current) < 0.4
    ) {
      focusTargetRef.current = null;
    }
  });

  return null;
}

function ThreeScene({ onWalletClick }: BubbleMapProps) {
  const controlsRef = useRef<any>(null);
  const focusTargetRef = useRef<THREE.Vector3 | null>(null);

  const handleWalletClick = useCallback((wallet: MockWallet) => {
    focusTargetRef.current = new THREE.Vector3(wallet.x, wallet.y, wallet.z);
    onWalletClick(wallet);
  }, [onWalletClick]);

  return (
    <Canvas camera={{ position: [0, 0, 80], fov: 60 }}>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#1a0000', 60, 150]} />
      <ambientLight intensity={0.1} />
      <directionalLight position={[10, 10, 10]} intensity={0.5} />
      <Particles />
      <Connections wallets={mockWallets} />
      <React.Suspense fallback={null}>
        <SporeNodes onWalletClick={handleWalletClick} />
      </React.Suspense>
      <OrbitControls
        ref={controlsRef}
        enablePan
        enableZoom
        enableRotate
        dampingFactor={0.05}
        enableDamping
      />
      <CameraFocus focusTargetRef={focusTargetRef} controlsRef={controlsRef} />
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

    // Background particles (reduced for performance)
    ctx.save();
    ctx.fillStyle = 'rgba(220,20,20,0.3)';
    for (let i = 0; i < 60; i++) {
      const px = ((i * 137.5) % W);
      const py = ((i * 97.3) % H);
      if (Math.sin(t * 2 + i) > 0.5) {
        ctx.beginPath();
        ctx.arc(px, py, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    const scale = Math.min(W, H) / 120;
    const cx = W / 2;
    const cy = H / 2;

    const toScreen = (w: MockWallet) => ({
      sx: cx + w.x * scale,
      sy: cy + w.y * scale,
    });

    // Draw directed infection connections (child → parent only)
    const walletMap2D = new Map(mockWallets.map(w => [w.id, w]));
    ctx.strokeStyle = 'rgba(220,20,20,0.15)';
    ctx.lineWidth = 0.8;
    mockWallets.forEach(w => {
      if (!w.infectedById) return;
      const parent = walletMap2D.get(w.infectedById);
      if (!parent) return;
      const { sx, sy } = toScreen(w);
      const { sx: tx, sy: ty } = toScreen(parent);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    });

    const glowColorRgba: Record<string, string> = {
      Infected: 'rgba(220,20,20',
      Exposed: 'rgba(255,102,0',
      Dormant: 'rgba(85,85,85',
      Mutated: 'rgba(139,0,139',
    };

    // Draw bubbles (single shadow pass per node for perf)
    mockWallets.forEach(w => {
      const floatY = Math.sin(t + w.x * 0.3) * 3 * scale;
      const sx = cx + w.x * scale;
      const sy = cy + w.y * scale + floatY;
      const r = Math.max(3, Math.min(22, Math.log10(w.sporBalance || 1) * 3)) * scale * 0.6;
      const pulse = 1 + Math.sin(t * 2 + w.z * 0.5) * 0.08;
      const color = colorMap[w.status] || '#dc1414';
      const glowBase = glowColorRgba[w.status] || 'rgba(220,20,20';

      ctx.save();
      ctx.shadowColor = `${glowBase},0.9)`;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sx, sy, r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color + '33';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.7 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color + 'bb';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.32 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    });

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

  const handleTouchEnd = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    const touch = e.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const mx = touch.clientX - rect.left;
    const my = touch.clientY - rect.top;
    const W = canvas.width;
    const H = canvas.height;
    const scale = Math.min(W, H) / 120;
    const cx = W / 2;
    const cy = H / 2;
    for (const w of mockWallets) {
      const sx = cx + w.x * scale;
      const sy = cy + w.y * scale;
      const r = Math.max(3, Math.min(22, Math.log10(w.sporBalance || 1) * 3)) * scale * 0.6;
      if ((mx - sx) ** 2 + (my - sy) ** 2 < (r * 2.5) ** 2) {
        onWalletClick(w);
        break;
      }
    }
  }, [onWalletClick]);

  return (
    <div className="absolute inset-0 bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
        onClick={handleClick}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: tooltip ? 'pointer' : 'crosshair', touchAction: 'pan-x pan-y' }}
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
  // SVG textures fail silently in mobile WebGL — force 2D canvas on mobile
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [use2D, setUse2D] = useState(false);
  const handleNoWebGL = useCallback(() => setUse2D(true), []);

  if (isMobile || use2D) {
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
