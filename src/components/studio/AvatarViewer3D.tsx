import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Compass
} from 'lucide-react';
import { DressDesignState, CameraPreset } from './types';
import { AvatarModel3D } from './AvatarModel3D';

interface AvatarViewer3DProps {
  design: DressDesignState;
}

// Camera Controller that animates towards preset target positions
const CameraController: React.FC<{ preset: CameraPreset; controlsRef: React.RefObject<any> }> = ({
  preset,
  controlsRef
}) => {
  const targetPos = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.05, 4.0));
  const targetLook = useRef<THREE.Vector3>(new THREE.Vector3(0, -0.05, 0));

  useEffect(() => {
    switch (preset) {
      case 'front':
        targetPos.current.set(0, 0.05, 4.0);
        targetLook.current.set(0, -0.05, 0);
        break;
      case 'side':
        targetPos.current.set(3.7, 0.05, 0.5);
        targetLook.current.set(0, -0.05, 0);
        break;
      case 'back':
        targetPos.current.set(0, 0.05, -4.0);
        targetLook.current.set(0, -0.05, 0);
        break;
      case 'bodice':
        targetPos.current.set(0, 0.45, 1.8);
        targetLook.current.set(0, 0.40, 0);
        break;
      case 'full':
        targetPos.current.set(0, 0.05, 4.5);
        targetLook.current.set(0, -0.05, 0);
        break;
    }
  }, [preset]);

  useFrame(() => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      camera.position.lerp(targetPos.current, 0.08);
      controlsRef.current.target.lerp(targetLook.current, 0.08);
      controlsRef.current.update();
    }
  });

  return null;
};

export const AvatarViewer3D: React.FC<AvatarViewer3DProps> = ({ design }) => {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('front');
  const [isAutoRotate, setIsAutoRotate] = useState<boolean>(true);
  const controlsRef = useRef<any>(null);

  const handleZoom = (delta: number) => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      const factor = delta > 0 ? 0.88 : 1.14;
      camera.position.multiplyScalar(factor);
      controlsRef.current.update();
    }
  };

  const handleReset = () => {
    setCameraPreset('front');
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="relative w-full h-full min-h-[300px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#0a0908] border border-white/10 shadow-xl select-none flex flex-col justify-between">
      
      {/* ================= TOP OVERLAY CONTROLS ================= */}
      <div className="absolute top-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-1.5 pointer-events-none">
        
        {/* Status Pill */}
        <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-[#c5a880]/30 text-[10px] font-medium tracking-wider uppercase text-[#e8d5b5]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880] animate-pulse" />
          <span className="hidden sm:inline">3D Runway Avatar</span>
          <span className="sm:hidden">3D Runway</span>
        </div>

        {/* Camera Angle Presets */}
        <div className="pointer-events-auto flex items-center gap-0.5 p-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15">
          {(['front', 'side', 'back', 'bodice', 'full'] as CameraPreset[]).map((p) => (
            <button
              key={p}
              onClick={() => {
                setCameraPreset(p);
                setIsAutoRotate(false);
              }}
              className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                cameraPreset === p
                  ? 'bg-[#c5a880] text-[#12100e] shadow-sm'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* ================= 3D CANVAS ================= */}
      <div className="flex-1 w-full h-full cursor-grab active:cursor-grabbing">
        <Canvas
          shadows
          camera={{ position: [0, 0.05, 4.0], fov: 36 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#0a0908']} />

          {/* 3-Point Studio Lighting */}
          <ambientLight intensity={0.9} color="#fbf4ea" />

          {/* Key Light */}
          <spotLight
            position={[3, 4.5, 3.5]}
            angle={0.55}
            penumbra={0.8}
            intensity={2.8}
            color="#fff8f0"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0001}
          />

          {/* Fill Light */}
          <directionalLight position={[-3.5, 2.5, 2]} intensity={1.2} color="#e6f0fa" />

          {/* Rim Light */}
          <directionalLight position={[0, 3.2, -3.2]} intensity={2.8} color="#ffd8a8" />

          {/* Low Accent Light */}
          <spotLight position={[0, 0.2, 2.4]} angle={0.8} penumbra={1} intensity={1.3} color="#ffffff" />

          {/* 3D Avatar Garment Model */}
          <AvatarModel3D design={design} isAutoRotate={isAutoRotate} />

          {/* Soft Ground Contact Shadow */}
          <ContactShadows
            position={[0, -0.95, 0]}
            opacity={0.65}
            scale={3.6}
            blur={2.2}
            far={2.5}
            color="#000000"
          />

          {/* Orbit Controls */}
          <OrbitControls
            ref={controlsRef}
            target={[0, -0.05, 0]}
            enablePan={false}
            enableZoom={true}
            minDistance={1.1}
            maxDistance={4.8}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.95}
            dampingFactor={0.06}
          />

          <CameraController preset={cameraPreset} controlsRef={controlsRef} />
        </Canvas>
      </div>

      {/* ================= BOTTOM VIEW TOOLBAR ================= */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-20 flex items-center justify-between pointer-events-none">
        
        {/* Interaction Hint */}
        <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-gray-400 font-light bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
          <Compass className="w-3 h-3 text-[#c5a880] animate-spin" style={{ animationDuration: '8s' }} />
          <span className="hidden sm:inline">Drag to rotate 360&deg; &bull; Pinch to zoom</span>
          <span className="sm:hidden">Drag 360&deg;</span>
        </div>

        {/* Action Pills */}
        <div className="pointer-events-auto flex items-center gap-1 bg-black/80 backdrop-blur-md p-0.5 rounded-full border border-white/15">
          <button
            onClick={() => setIsAutoRotate(!isAutoRotate)}
            title={isAutoRotate ? 'Pause 360° spin' : 'Start 360° spin'}
            className={`px-2 py-1 rounded-full text-[10px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
              isAutoRotate ? 'bg-[#c5a880] text-black font-semibold' : 'text-gray-300 hover:text-white'
            }`}
          >
            {isAutoRotate ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
            <span className="hidden sm:inline">{isAutoRotate ? '360°' : 'Rotate'}</span>
          </button>

          <button
            onClick={() => handleZoom(1)}
            title="Zoom In"
            className="p-1 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3 h-3" />
          </button>

          <button
            onClick={() => handleZoom(-1)}
            title="Zoom Out"
            className="p-1 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3 h-3" />
          </button>

          <button
            onClick={handleReset}
            title="Reset View"
            className="p-1 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

    </div>
  );
};
