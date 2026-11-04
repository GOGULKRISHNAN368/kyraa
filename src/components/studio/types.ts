export type FabricId =
  | 'raw_silk'
  | 'banarasi_silk'
  | 'kanchipuram_silk'
  | 'organza'
  | 'georgette'
  | 'velvet'
  | 'chiffon'
  | 'cotton_silk';

export type SilhouetteId =
  | 'anarkali'
  | 'a_line'
  | 'lehenga'
  | 'straight_suit'
  | 'sharara'
  | 'floor_gown'
  | 'indo_western';

export type NecklineId =
  | 'round'
  | 'v_neck'
  | 'square'
  | 'sweetheart'
  | 'boat_neck'
  | 'high_neck';

export type SleevesId =
  | 'sleeveless'
  | 'short'
  | 'elbow'
  | 'full'
  | 'bell'
  | 'puff';

export type SkirtId =
  | 'flared'
  | 'pleated'
  | 'layered'
  | 'circular'
  | 'straight';

export type EmbroideryId =
  | 'zari'
  | 'floral'
  | 'mirror'
  | 'sequin'
  | 'thread'
  | 'heavy_bridal'
  | 'minimal';

export interface FabricConfig {
  id: FabricId;
  name: string;
  subtitle: string;
  description: string;
  roughness: number;
  metalness: number;
  sheen: number;
  sheenColor?: string;
  transmission?: number;
  opacity?: number;
  transparent?: boolean;
  texturePattern: 'slub' | 'brocade' | 'sheer' | 'velvet' | 'matte' | 'crepe';
}

export interface SilhouetteConfig {
  id: SilhouetteId;
  name: string;
  tagline: string;
  description: string;
  hasDupatta: boolean;
  hasSkirt: boolean;
  hasPants?: boolean;
}

export interface NecklineConfig {
  id: NecklineId;
  name: string;
  desc: string;
}

export interface SleevesConfig {
  id: SleevesId;
  name: string;
  desc: string;
}

export interface SkirtConfig {
  id: SkirtId;
  name: string;
  desc: string;
}

export interface EmbroideryConfig {
  id: EmbroideryId;
  name: string;
  desc: string;
  metalness: number;
  roughness: number;
  sparkle: boolean;
}

export interface CoutureColor {
  name: string;
  hex: string;
  family: string;
}

export interface DressDesignState {
  fabric: FabricId;
  silhouette: SilhouetteId;
  neckline: NecklineId;
  sleeves: SleevesId;
  skirt: SkirtId;
  embroidery: EmbroideryId;
  primaryColor: string;
  accentColor: string;
}

export type StudioStep = 1 | 2 | 3 | 4 | 5 | 6;

export type CameraPreset = 'front' | 'side' | 'back' | 'bodice' | 'full';

