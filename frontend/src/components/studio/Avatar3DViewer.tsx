import React, { useRef, useState, Suspense, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { ZoomIn, ZoomOut, RotateCcw, Orbit } from 'lucide-react';
import { Avatar3D } from './Avatar3D';
import { ColorId, FabricId, ViewAngle } from './types';

interface Avatar3DViewerProps {
  color?: ColorId;
  fabric?: FabricId;
  viewAngle: ViewAngle;
  onUpdateViewAngle: (angle: ViewAngle) => void;
}

// Controller inside Canvas to dynamically adjust camera zoom distance with OrbitControls
function CameraZoomController({
  zoomLevel,
  controlsRef
}: {
  zoomLevel: number;
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (!controlsRef.current) return;
    const baseDistance = 5.5;
    const targetDist = baseDistance / zoomLevel;
    const target = controlsRef.current.target as THREE.Vector3;
    const offset = camera.position.clone().sub(target);
    if (offset.lengthSq() > 0.001) {
      offset.normalize().multiplyScalar(targetDist);
      camera.position.copy(target).add(offset);
      controlsRef.current.update();
    }
  }, [zoomLevel, camera, controlsRef]);

  return null;
}

// Model Group that smoothly rotates based on selected view angle
function AvatarModelGroup({ viewAngle }: { viewAngle: ViewAngle }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    let targetRot = 0;
    if (viewAngle === 'side') targetRot = Math.PI * 0.45;
    if (viewAngle === 'back') targetRot = Math.PI;
    if (viewAngle === 'front') targetRot = 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRot, 0.08);
  });

  return (
    <group ref={groupRef} position-y={-1}>
      <ContactShadows opacity={0.9} scale={6} blur={1} far={4} resolution={256} color="#000000" />
      
      {/* Runway Floor Stage */}
      <mesh scale={3} rotation-x={-Math.PI * 0.5} position-y={-0.001} receiveShadow>
        <circleGeometry args={[1, 64]} />
        <meshStandardMaterial color="#221e1a" roughness={0.35} metalness={0.65} />
      </mesh>

      {/* Gold Inlaid Circular Ring */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.85, 2.95, 64]} />
        <meshStandardMaterial color="#c5a880" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* The 3D Standing Avatar */}
      <Avatar3D />
    </group>
  );
}

export const Avatar3DViewer: React.FC<Avatar3DViewerProps> = ({
  viewAngle,
  onUpdateViewAngle
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const controlsRef = useRef<any>(null);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(Number((prev + 0.2).toFixed(2)), 2.0));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(Number((prev - 0.2).toFixed(2)), 0.6));
  const handleResetZoom = () => {
    setZoomLevel(1);
    onUpdateViewAngle('front');
    if (controlsRef.current) {
      controlsRef.current.reset();
      controlsRef.current.target.set(0, 0.05, 0);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[600px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#0c0a09] border border-white/10 shadow-2xl flex flex-col justify-between select-none">

      {/* ================= TOP TOOLBAR ================= */}
      <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        {/* Model Status Pill */}
        <div className="pointer-events-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#c5a880]/30 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#e8d5b5] shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">KYRAA 3D Studio &bull; Standing Runway Avatar</span>
          <span className="sm:hidden">KYRAA 3D Avatar</span>
        </div>

        {/* View Angle Switcher (Front / Side / Back) */}
        <div className="pointer-events-auto flex items-center gap-1 p-0.5 rounded-full bg-black/85 backdrop-blur-md border border-white/15 shadow-lg">
          {(['front', 'side', 'back'] as ViewAngle[]).map((angle) => (
            <button
              key={angle}
              onClick={() => onUpdateViewAngle(angle)}
              className={`px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                viewAngle === angle
                  ? 'bg-[#c5a880] text-[#12100e] shadow-sm'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {angle}
            </button>
          ))}
        </div>
      </div>

      {/* ================= 3D CANVAS VIEWPORT ================= */}
      <div className="relative flex-1 w-full h-full cursor-grab active:cursor-grabbing">
        <Suspense
          fallback={
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0b09] text-gray-400">
              <div className="w-8 h-8 border-2 border-[#c5a880] border-t-transparent rounded-full animate-spin mb-2" />
              <span className="text-xs tracking-wider uppercase text-[#c5a880]">Loading 3D Runway Model...</span>
            </div>
          }
        >
          <Canvas
            shadows
            camera={{ position: [0, 0.65, 5.5], fov: 30 }}
            gl={{ antialias: true, alpha: false }}
          >
            {/* Background Studio Color */}
            <color attach="background" args={['#161310']} />

            {/* Studio Key and Rim Lighting */}
            <ambientLight intensity={1.6} />
            <directionalLight position={[2, 4, 3]} intensity={2.4} castShadow />
            <directionalLight position={[-2, 3, -1]} intensity={1.5} color="#f2dbba" />
            <pointLight position={[0, 2.5, 2]} intensity={1.2} />

            <Environment preset="sunset" />

            <AvatarModelGroup viewAngle={viewAngle} />

            {/* Synchronized Zoom and Distance Controller */}
            <CameraZoomController zoomLevel={zoomLevel} controlsRef={controlsRef} />

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enablePan={false}
              enableZoom={true}
              enableDamping={true}
              dampingFactor={0.06}
              rotateSpeed={0.85}
              minDistance={2.2}
              maxDistance={8.5}
              minPolarAngle={Math.PI * 0.15}
              maxPolarAngle={Math.PI * 0.53}
              target={[0, 0.05, 0]}
            />
          </Canvas>
        </Suspense>

        {/* Subtle Ambient Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-radial from-transparent via-transparent to-black/30" />
      </div>

      {/* ================= BOTTOM TOOLBAR (ZOOM CONTROLS & 360 HINT) ================= */}
      <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-between pointer-events-none">
        {/* Interaction Hint */}
        <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-gray-300 font-light bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 shadow-lg">
          <Orbit className="w-3 h-3 text-[#c5a880]" />
          <span className="hidden sm:inline">Drag to Rotate 360&deg; &bull; Standing Idle Pose</span>
          <span className="sm:hidden">Drag 360&deg; Rotate</span>
        </div>

        {/* Zoom Controls */}
        <div className="pointer-events-auto flex items-center gap-1 bg-black/85 backdrop-blur-md p-1 rounded-full border border-white/15 shadow-lg">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <span className="text-[10px] font-mono text-gray-300 px-1">
            {zoomLevel.toFixed(1)}x
          </span>

          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            disabled={zoomLevel <= 0.6}
            className={`p-1.5 rounded-full transition-colors ${
              zoomLevel <= 0.6
                ? 'opacity-30 cursor-not-allowed text-gray-600'
                : 'text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
            }`}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleResetZoom}
            title="Reset View"
            className="p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
