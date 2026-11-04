import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { DressDesignState } from './types';
import { FABRICS, EMBROIDERIES } from './data';

interface AvatarModel3DProps {
  design: DressDesignState;
  isAutoRotate: boolean;
}

export const AvatarModel3D: React.FC<AvatarModel3DProps> = ({ design, isAutoRotate }) => {
  const groupRef = useRef<THREE.Group>(null);
  const dupattaRef = useRef<THREE.Group>(null);
  const tasselRef = useRef<THREE.Group>(null);

  const activeFabric = useMemo(
    () => FABRICS.find((f) => f.id === design.fabric) || FABRICS[0],
    [design.fabric]
  );

  const activeEmbroidery = useMemo(
    () => EMBROIDERIES.find((e) => e.id === design.embroidery) || EMBROIDERIES[0],
    [design.embroidery]
  );

  // Subtle natural idle sway & turntable rotation
  useFrame((state) => {
    if (groupRef.current && isAutoRotate) {
      groupRef.current.rotation.y += 0.006;
    }
    const t = state.clock.elapsedTime;
    if (dupattaRef.current) {
      dupattaRef.current.rotation.z = Math.sin(t * 1.2) * 0.025;
      dupattaRef.current.rotation.y = Math.cos(t * 0.8) * 0.015;
    }
    if (tasselRef.current) {
      tasselRef.current.rotation.z = Math.sin(t * 2.0) * 0.05;
    }
  });

  // ================= 1. LUXURY COUTURE SHADER MATERIALS =================

  // Porcelain Mannequin Skin (Soft luminous couture matte finish)
  const mannequinSkinMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#e0c2a5'),
        roughness: 0.38,
        metalness: 0.05,
        clearcoat: 0.25,
        clearcoatRoughness: 0.2,
        sheen: 0.4,
        sheenColor: new THREE.Color('#f5deb3')
      }),
    []
  );

  // Gloss High-Fashion Chignon Hair
  const hairMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#16120e'),
        roughness: 0.3,
        metalness: 0.2
      }),
    []
  );

  // Antique 22K Royal Gold Jewelry & Filigree Trim
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#e8c15a'),
        metalness: 0.95,
        roughness: 0.18
      }),
    []
  );

  // Primary Fabric Material - Dynamically adapts to Silk, Velvet, Organza, Georgette, etc.
  const dressMaterial = useMemo(() => {
    const primaryColor = new THREE.Color(design.primaryColor);
    const mat = new THREE.MeshPhysicalMaterial({
      color: primaryColor,
      roughness: activeFabric.roughness,
      metalness: activeFabric.metalness,
      sheen: activeFabric.sheen || 0.6,
      sheenColor: activeFabric.sheenColor
        ? new THREE.Color(activeFabric.sheenColor)
        : primaryColor.clone().offsetHSL(0, 0, 0.18),
      sheenRoughness: 0.22,
      side: THREE.DoubleSide
    });

    if (activeFabric.transmission) {
      mat.transmission = activeFabric.transmission;
      mat.opacity = activeFabric.opacity || 0.78;
      mat.transparent = true;
      mat.ior = 1.42;
    }

    return mat;
  }, [design.primaryColor, activeFabric]);

  // Metallic Zari & Embroidery Material
  const embroideryMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(design.accentColor),
      metalness: activeEmbroidery.metalness,
      roughness: activeEmbroidery.roughness,
      side: THREE.DoubleSide
    });
  }, [design.accentColor, activeEmbroidery]);

  // Faceted Mirror Medallions
  const mirrorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffffff'),
        metalness: 0.98,
        roughness: 0.02
      }),
    []
  );

  // Sheer Georgette / Net Dupatta with Gold Piping
  const dupattaMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(design.primaryColor),
      roughness: 0.25,
      metalness: 0.08,
      transmission: 0.72,
      opacity: 0.68,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, [design.primaryColor]);

  // ================= 2. GEOMETRY & SILHOUETTE LOGIC =================
  const isLehenga = design.silhouette === 'lehenga';
  const isAnarkali = design.silhouette === 'anarkali';
  const isFloorGown = design.silhouette === 'floor_gown';
  const isSharara = design.silhouette === 'sharara';
  const isStraightSuit = design.silhouette === 'straight_suit';

  // Skirt dimensions
  const skirtTopRadius = isAnarkali ? 0.28 : isLehenga ? 0.32 : 0.30;
  const skirtBottomRadius = useMemo(() => {
    if (isFloorGown) return 1.15;
    if (design.skirt === 'circular') return 1.12;
    if (design.skirt === 'layered') return 0.98;
    if (design.skirt === 'straight' || isStraightSuit) return 0.40;
    if (isLehenga) return 1.05;
    if (isAnarkali) return 0.92;
    return 0.85; // flared / a_line
  }, [design.skirt, isFloorGown, isLehenga, isAnarkali, isStraightSuit]);

  const skirtHeight = isLehenga ? 1.08 : isAnarkali ? 1.15 : 1.18;
  const skirtCenterY = skirtHeight / 2 + 0.05;

  // Custom Pleated/Fluted Skirt Geometry with Realistic Fabric Folds
  const pleatedSkirtGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(
      skirtTopRadius,
      skirtBottomRadius,
      skirtHeight,
      64,
      24,
      true
    );
    const pos = geom.attributes.position;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // t is normalized distance from top (0) to hem (1)
      const t = Math.max(0, Math.min(1, 0.5 - y / skirtHeight));
      const angle = Math.atan2(z, x);

      let wave = 0;
      if (design.skirt === 'pleated') {
        // High frequency accordion pleats
        wave = Math.sin(angle * 32) * 0.032 * Math.pow(t, 1.2);
      } else if (design.skirt === 'circular' || isLehenga) {
        // Deep royal flared flutes
        wave = (Math.sin(angle * 16) + Math.cos(angle * 8) * 0.5) * 0.038 * Math.pow(t, 1.5);
      } else if (design.skirt === 'layered') {
        // Tiered steps
        wave = Math.sin(angle * 18) * 0.02 * t + (Math.sin(y * 14) > 0 ? 0.02 : -0.015) * t;
      } else {
        // Natural soft garment drape
        wave = Math.sin(angle * 12) * 0.022 * Math.pow(t, 1.4);
      }

      const r = Math.sqrt(x * x + z * z) + wave;
      pos.setX(i, Math.cos(angle) * r);
      pos.setZ(i, Math.sin(angle) * r);
    }
    geom.computeVertexNormals();
    return geom;
  }, [skirtTopRadius, skirtBottomRadius, skirtHeight, design.skirt, isLehenga]);

  // Sharara Tier 2 Lower Flares
  const shararaFlareGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.18, 0.42, 0.55, 36, 12, true);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = Math.max(0, Math.min(1, 0.5 - y / 0.55));
      const angle = Math.atan2(z, x);
      const wave = Math.sin(angle * 20) * 0.025 * t;
      const r = Math.sqrt(x * x + z * z) + wave;
      pos.setX(i, Math.cos(angle) * r);
      pos.setZ(i, Math.sin(angle) * r);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  return (
    <group ref={groupRef} position={[0, -0.95, 0]}>
      {/* ================= 1. HAUTE ATELIER RUNWAY PODIUM ================= */}
      {/* Polished Black Obsidian Pedestal */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[1.4, 1.48, 0.04, 48]} />
        <meshStandardMaterial color="#12100e" roughness={0.15} metalness={0.7} />
      </mesh>
      {/* Glowing Warm Gold Inset Halo Ring (Lying flat on podium) */}
      <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.32, 1.38, 48]} />
        <meshStandardMaterial
          color="#c5a880"
          emissive="#d4af37"
          emissiveIntensity={0.8}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* ================= 2. ELEGANT FEMALE RUNWAY MANNEQUIN ================= */}
      {/* Anatomically sculpted high-fashion figure: total height ~1.85m */}

      {/* --- HEAD & COIFFURE --- */}
      <group position={[0, 1.76, 0]}>
        {/* Sculpted Head */}
        <mesh castShadow material={mannequinSkinMaterial} scale={[0.88, 1.15, 0.95]}>
          <sphereGeometry args={[0.095, 32, 32]} />
        </mesh>
        {/* High Runway Chignon Bun */}
        <mesh position={[0, 0.08, -0.05]} castShadow material={hairMaterial}>
          <sphereGeometry args={[0.075, 24, 24]} />
        </mesh>
        <mesh position={[0, 0.12, -0.07]} material={hairMaterial}>
          <sphereGeometry args={[0.05, 20, 20]} />
        </mesh>
        {/* Antique Gold Maang Tikka & Hair Filigree */}
        <mesh position={[0, 0.08, 0.07]} material={goldMaterial}>
          <cylinderGeometry args={[0.003, 0.003, 0.08, 8]} />
        </mesh>
        <mesh position={[0, 0.035, 0.092]} material={goldMaterial}>
          <coneGeometry args={[0.015, 0.025, 12]} />
        </mesh>
        {/* Chandelier Jhumka Earrings */}
        <mesh position={[-0.105, -0.03, 0]} material={goldMaterial}>
          <coneGeometry args={[0.015, 0.04, 12]} />
        </mesh>
        <mesh position={[0.105, -0.03, 0]} material={goldMaterial}>
          <coneGeometry args={[0.015, 0.04, 12]} />
        </mesh>
      </group>

      {/* --- SLENDER NECK & ROYAL CHOKER --- */}
      <group position={[0, 1.58, 0]}>
        <mesh castShadow material={mannequinSkinMaterial}>
          <cylinderGeometry args={[0.048, 0.062, 0.14, 24]} />
        </mesh>
        {/* Royal Multi-Strand Gold Choker */}
        <mesh position={[0, -0.02, 0]} material={goldMaterial}>
          <torusGeometry args={[0.06, 0.008, 12, 24]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} material={goldMaterial}>
          <torusGeometry args={[0.064, 0.007, 12, 24]} />
        </mesh>
      </group>

      {/* --- COLLARBONE & DECOLLETAGE --- */}
      <mesh position={[0, 1.46, 0]} castShadow material={mannequinSkinMaterial}>
        <cylinderGeometry args={[0.155, 0.14, 0.12, 24]} />
      </mesh>

      {/* --- EXPOSED MIDRIFF WAIST (For Lehenga Choli) --- */}
      {isLehenga && (
        <group position={[0, 1.16, 0]}>
          <mesh castShadow material={mannequinSkinMaterial}>
            <cylinderGeometry args={[0.135, 0.15, 0.12, 24]} />
          </mesh>
          {/* Delicate Gold Navel Jewel */}
          <mesh position={[0, -0.01, 0.142]} material={goldMaterial}>
            <sphereGeometry args={[0.005, 8, 8]} />
          </mesh>
        </group>
      )}

      {/* --- SLENDER ARMS & HANDS --- */}
      {/* Left Arm */}
      <group position={[-0.22, 1.42, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow material={mannequinSkinMaterial}>
          <cylinderGeometry args={[0.035, 0.03, 0.45, 16]} />
        </mesh>
        {/* Forearm & Delicate Hand */}
        <group position={[0, -0.45, 0]}>
          <mesh position={[0, -0.16, 0.02]} castShadow material={mannequinSkinMaterial}>
            <cylinderGeometry args={[0.03, 0.024, 0.32, 16]} />
          </mesh>
          {/* Gold Kadas / Bangles */}
          <mesh position={[0, -0.28, 0.02]} material={goldMaterial}>
            <torusGeometry args={[0.032, 0.006, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.30, 0.02]} material={goldMaterial}>
            <torusGeometry args={[0.032, 0.006, 12, 20]} />
          </mesh>
          {/* Sculpted Hand */}
          <mesh position={[0, -0.36, 0.02]} material={mannequinSkinMaterial}>
            <sphereGeometry args={[0.028, 16, 16]} />
          </mesh>
        </group>
      </group>

      {/* Right Arm */}
      <group position={[0.22, 1.42, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow material={mannequinSkinMaterial}>
          <cylinderGeometry args={[0.035, 0.03, 0.45, 16]} />
        </mesh>
        {/* Forearm & Delicate Hand */}
        <group position={[0, -0.45, 0]}>
          <mesh position={[0, -0.16, 0.02]} castShadow material={mannequinSkinMaterial}>
            <cylinderGeometry args={[0.03, 0.024, 0.32, 16]} />
          </mesh>
          {/* Gold Kadas / Bangles */}
          <mesh position={[0, -0.28, 0.02]} material={goldMaterial}>
            <torusGeometry args={[0.032, 0.006, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.30, 0.02]} material={goldMaterial}>
            <torusGeometry args={[0.032, 0.006, 12, 20]} />
          </mesh>
          {/* Sculpted Hand */}
          <mesh position={[0, -0.36, 0.02]} material={mannequinSkinMaterial}>
            <sphereGeometry args={[0.028, 16, 16]} />
          </mesh>
        </group>
      </group>

      {/* ================= 3. COUTURE BODICE / CHOLI ================= */}
      {/* Height spans from ~1.22 to 1.46 (or longer for anarkali / gowns) */}
      <group position={[0, isLehenga ? 1.32 : isAnarkali ? 1.34 : 1.30, 0]}>
        {/* Form-fitting Couture Bodice */}
        <mesh castShadow receiveShadow material={dressMaterial}>
          <cylinderGeometry
            args={[
              0.16,
              isLehenga ? 0.14 : isAnarkali ? 0.15 : 0.155,
              isLehenga ? 0.22 : 0.28,
              32
            ]}
          />
        </mesh>

        {/* Sculpted Bustier Contours */}
        <mesh position={[-0.065, 0.04, 0.08]} castShadow material={dressMaterial}>
          <sphereGeometry args={[0.072, 24, 24]} />
        </mesh>
        <mesh position={[0.065, 0.04, 0.08]} castShadow material={dressMaterial}>
          <sphereGeometry args={[0.072, 24, 24]} />
        </mesh>

        {/* --- CUSTOMIZABLE NECKLINES --- */}
        {design.neckline === 'high_neck' && (
          // Royal Mandarin Collar with Gold Piping
          <group position={[0, 0.15, 0]}>
            <mesh material={dressMaterial}>
              <cylinderGeometry args={[0.068, 0.074, 0.06, 24, 1, true]} />
            </mesh>
            <mesh position={[0, 0.03, 0]} material={goldMaterial}>
              <torusGeometry args={[0.07, 0.005, 12, 24]} />
            </mesh>
          </group>
        )}

        {design.neckline === 'boat_neck' && (
          // Wide Regal Boat Neck Piping
          <mesh position={[0, 0.13, 0.02]} rotation={[0.2, 0, 0]} material={goldMaterial}>
            <torusGeometry args={[0.13, 0.007, 12, 28, Math.PI * 0.9]} />
          </mesh>
        )}

        {design.neckline === 'sweetheart' && (
          // Sweetheart Plunge Arch with Zari Piping
          <group position={[0, 0.08, 0.11]}>
            <mesh position={[-0.035, 0.02, 0]} material={goldMaterial}>
              <torusGeometry args={[0.035, 0.006, 12, 20, Math.PI]} />
            </mesh>
            <mesh position={[0.035, 0.02, 0]} material={goldMaterial}>
              <torusGeometry args={[0.035, 0.006, 12, 20, Math.PI]} />
            </mesh>
          </group>
        )}

        {design.neckline === 'v_neck' && (
          // Deep V-Neck Gold Embroidered Trim
          <group position={[0, 0.06, 0.115]}>
            <mesh position={[-0.035, 0.03, 0]} rotation={[0, 0, -0.6]} material={goldMaterial}>
              <cylinderGeometry args={[0.005, 0.005, 0.11, 8]} />
            </mesh>
            <mesh position={[0.035, 0.03, 0]} rotation={[0, 0, 0.6]} material={goldMaterial}>
              <cylinderGeometry args={[0.005, 0.005, 0.11, 8]} />
            </mesh>
          </group>
        )}

        {design.neckline === 'square' && (
          // Regal Square Cut Bodice Border
          <group position={[0, 0.07, 0.115]}>
            <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI / 2]} material={goldMaterial}>
              <cylinderGeometry args={[0.005, 0.005, 0.12, 8]} />
            </mesh>
            <mesh position={[-0.06, 0.02, 0]} material={goldMaterial}>
              <cylinderGeometry args={[0.005, 0.005, 0.10, 8]} />
            </mesh>
            <mesh position={[0.06, 0.02, 0]} material={goldMaterial}>
              <cylinderGeometry args={[0.005, 0.005, 0.10, 8]} />
            </mesh>
          </group>
        )}

        {design.neckline === 'round' && (
          // Classic Round Gold Neckline
          <mesh position={[0, 0.10, 0.06]} rotation={[0.4, 0, 0]} material={goldMaterial}>
            <torusGeometry args={[0.08, 0.006, 12, 24, Math.PI * 0.9]} />
          </mesh>
        )}

        {/* Bodice Hemline Embroidered Border (Blouse border) */}
        <mesh position={[0, isLehenga ? -0.11 : -0.14, 0]} material={embroideryMaterial}>
          <cylinderGeometry
            args={[
              (isLehenga ? 0.14 : 0.155) + 0.004,
              (isLehenga ? 0.14 : 0.155) + 0.004,
              0.035,
              32,
              1,
              true
            ]}
          />
        </mesh>
      </group>

      {/* ================= 4. CUSTOMIZABLE SLEEVES ================= */}
      {/* Left Sleeve */}
      <group position={[-0.22, 1.42, 0]}>
        {design.sleeves === 'sleeveless' && (
          // Gold Embroidered Armhole Trim
          <mesh rotation={[0, 0, Math.PI / 2]} material={goldMaterial}>
            <torusGeometry args={[0.042, 0.006, 12, 24]} />
          </mesh>
        )}

        {design.sleeves === 'short' && (
          // Cap Sleeve with Zari Hem
          <group>
            <mesh position={[0, -0.06, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.042, 0.12, 20]} />
            </mesh>
            <mesh position={[0, -0.12, 0]} material={embroideryMaterial}>
              <torusGeometry args={[0.043, 0.006, 12, 20]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'elbow' && (
          // Traditional Elbow-Length Sleeve
          <group>
            <mesh position={[0, -0.14, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.038, 0.28, 20]} />
            </mesh>
            <mesh position={[0, -0.28, 0]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.039, 0.039, 0.04, 20, 1, true]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'full' && (
          // Royal Fitted Churidar Full Sleeve
          <group>
            <mesh position={[0, -0.28, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.030, 0.58, 20]} />
            </mesh>
            <mesh position={[0, -0.56, 0.02]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.032, 0.032, 0.05, 20, 1, true]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'bell' && (
          // Flared Trumpet Bell Sleeve
          <group>
            <mesh position={[0, -0.16, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.044, 0.036, 0.26, 20]} />
            </mesh>
            <mesh position={[0, -0.38, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.036, 0.088, 0.22, 24, 1, true]} />
            </mesh>
            <mesh position={[0, -0.49, 0.01]} material={embroideryMaterial}>
              <torusGeometry args={[0.089, 0.007, 12, 24]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'puff' && (
          // Mughal / Victorian Pleated Puff Sleeve
          <group>
            <mesh position={[0, -0.04, 0]} material={dressMaterial}>
              <sphereGeometry args={[0.072, 24, 24]} />
            </mesh>
            <mesh position={[0, -0.12, 0]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.042, 0.042, 0.03, 20, 1, true]} />
            </mesh>
            <mesh position={[0, -0.32, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.040, 0.030, 0.38, 20]} />
            </mesh>
          </group>
        )}
      </group>

      {/* Right Sleeve */}
      <group position={[0.22, 1.42, 0]}>
        {design.sleeves === 'sleeveless' && (
          <mesh rotation={[0, 0, Math.PI / 2]} material={goldMaterial}>
            <torusGeometry args={[0.042, 0.006, 12, 24]} />
          </mesh>
        )}

        {design.sleeves === 'short' && (
          <group>
            <mesh position={[0, -0.06, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.042, 0.12, 20]} />
            </mesh>
            <mesh position={[0, -0.12, 0]} material={embroideryMaterial}>
              <torusGeometry args={[0.043, 0.006, 12, 20]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'elbow' && (
          <group>
            <mesh position={[0, -0.14, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.038, 0.28, 20]} />
            </mesh>
            <mesh position={[0, -0.28, 0]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.039, 0.039, 0.04, 20, 1, true]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'full' && (
          <group>
            <mesh position={[0, -0.28, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.045, 0.030, 0.58, 20]} />
            </mesh>
            <mesh position={[0, -0.56, 0.02]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.032, 0.032, 0.05, 20, 1, true]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'bell' && (
          <group>
            <mesh position={[0, -0.16, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.044, 0.036, 0.26, 20]} />
            </mesh>
            <mesh position={[0, -0.38, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.036, 0.088, 0.22, 24, 1, true]} />
            </mesh>
            <mesh position={[0, -0.49, 0.01]} material={embroideryMaterial}>
              <torusGeometry args={[0.089, 0.007, 12, 24]} />
            </mesh>
          </group>
        )}

        {design.sleeves === 'puff' && (
          <group>
            <mesh position={[0, -0.04, 0]} material={dressMaterial}>
              <sphereGeometry args={[0.072, 24, 24]} />
            </mesh>
            <mesh position={[0, -0.12, 0]} material={embroideryMaterial}>
              <cylinderGeometry args={[0.042, 0.042, 0.03, 20, 1, true]} />
            </mesh>
            <mesh position={[0, -0.32, 0.01]} material={dressMaterial}>
              <cylinderGeometry args={[0.040, 0.030, 0.38, 20]} />
            </mesh>
          </group>
        )}
      </group>

      {/* ================= 5. SKIRT / LEHENGA / GOWN BOTTOM ================= */}
      {!isSharara ? (
        <group position={[0, skirtCenterY, 0]}>
          {/* Main Pleated/Fluted Skirt Mesh */}
          <mesh geometry={pleatedSkirtGeometry} castShadow receiveShadow material={dressMaterial} />

          {/* Waistband (Kamarbandh) */}
          <mesh position={[0, skirtHeight / 2, 0]} material={goldMaterial}>
            <cylinderGeometry
              args={[skirtTopRadius + 0.008, skirtTopRadius + 0.008, 0.04, 36, 1, true]}
            />
          </mesh>

          {/* Bridal Latkan (Hanging Waist Tassels) */}
          {isLehenga && (
            <group ref={tasselRef} position={[-skirtTopRadius - 0.01, skirtHeight / 2 - 0.02, 0.08]}>
              <mesh material={goldMaterial}>
                <cylinderGeometry args={[0.002, 0.002, 0.22, 8]} />
              </mesh>
              <mesh position={[0, -0.12, 0]} material={goldMaterial}>
                <coneGeometry args={[0.016, 0.035, 12]} />
              </mesh>
              <mesh position={[0, -0.16, 0]} material={embroideryMaterial}>
                <coneGeometry args={[0.02, 0.04, 12]} />
              </mesh>
            </group>
          )}

          {/* Intricate Hemline Border (Zari / Zardozi / Gotta Patti) */}
          <mesh position={[0, -skirtHeight / 2 + 0.05, 0]} material={embroideryMaterial}>
            <cylinderGeometry
              args={[
                skirtBottomRadius * 0.96 + 0.004,
                skirtBottomRadius + 0.004,
                0.12,
                48,
                1,
                true
              ]}
            />
          </mesh>

          {/* Mirror-Work Medallions (if mirror is active) */}
          {design.embroidery === 'mirror' && (
            <group position={[0, -skirtHeight / 2 + 0.16, 0]}>
              {[...Array(16)].map((_, idx) => {
                const angle = (idx / 16) * Math.PI * 2;
                const r = skirtBottomRadius * 0.88;
                return (
                  <mesh
                    key={idx}
                    position={[Math.cos(angle) * r, 0, Math.sin(angle) * r]}
                    material={mirrorMaterial}
                  >
                    <cylinderGeometry args={[0.015, 0.015, 0.004, 16]} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Heavy Bridal Double Gold Border */}
          {design.embroidery === 'heavy_bridal' && (
            <mesh position={[0, -skirtHeight / 2 + 0.18, 0]} material={goldMaterial}>
              <cylinderGeometry
                args={[
                  skirtBottomRadius * 0.86 + 0.004,
                  skirtBottomRadius * 0.90 + 0.004,
                  0.05,
                  48,
                  1,
                  true
                ]}
              />
            </mesh>
          )}
        </group>
      ) : (
        // Sharara Suit (Fitted thighs + dramatic fluted lower legs)
        <group position={[0, 0.55, 0]}>
          {/* Upper Kurta Bodice Extension */}
          <mesh position={[0, 0.35, 0]} material={dressMaterial}>
            <cylinderGeometry args={[0.18, 0.22, 0.45, 24]} />
          </mesh>
          {/* Left Sharara Leg */}
          <group position={[-0.14, 0, 0]}>
            <mesh position={[0, 0.08, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.08, 0.09, 0.40, 20]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={goldMaterial}>
              <torusGeometry args={[0.092, 0.008, 12, 24]} />
            </mesh>
            <mesh position={[0, -0.38, 0]} geometry={shararaFlareGeometry} material={dressMaterial} />
            <mesh position={[0, -0.62, 0]} material={embroideryMaterial}>
              <torusGeometry args={[0.42, 0.01, 12, 32]} />
            </mesh>
          </group>
          {/* Right Sharara Leg */}
          <group position={[0.14, 0, 0]}>
            <mesh position={[0, 0.08, 0]} material={dressMaterial}>
              <cylinderGeometry args={[0.08, 0.09, 0.40, 20]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={goldMaterial}>
              <torusGeometry args={[0.092, 0.008, 12, 24]} />
            </mesh>
            <mesh position={[0, -0.38, 0]} geometry={shararaFlareGeometry} material={dressMaterial} />
            <mesh position={[0, -0.62, 0]} material={embroideryMaterial}>
              <torusGeometry args={[0.42, 0.01, 12, 32]} />
            </mesh>
          </group>
        </group>
      )}

      {/* ================= 6. FLOWING DRAPED DUPATTA ================= */}
      {/* Sheer fabric draped over the left shoulder and cascading down */}
      <group ref={dupattaRef} position={[-0.18, 1.10, 0.06]}>
        {/* Shoulder Pin Brooch */}
        <mesh position={[0, 0.34, 0]} material={goldMaterial}>
          <sphereGeometry args={[0.018, 16, 16]} />
        </mesh>
        {/* Draped Sheer Stole */}
        <mesh position={[0.04, -0.10, 0.02]} rotation={[0.05, 0.1, -0.08]} material={dupattaMaterial}>
          <cylinderGeometry args={[0.12, 0.22, 0.95, 24, 1, true, 0, Math.PI * 1.3]} />
        </mesh>
        {/* Gold Border Piping on Dupatta */}
        <mesh position={[0.04, -0.56, 0.02]} material={goldMaterial}>
          <torusGeometry args={[0.22, 0.006, 12, 24, Math.PI * 1.3]} />
        </mesh>
      </group>
    </group>
  );
};
