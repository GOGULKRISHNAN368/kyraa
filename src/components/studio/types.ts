export type DressStyleId = 'anarkali' | 'lehenga' | 'a_line';
export type FabricId = 'raw_silk' | 'banarasi_silk' | 'organza';
export type ColorId = 'emerald' | 'wine' | 'blue' | 'ivory' | 'pink';
export type EmbroideryId = 'minimal' | 'floral' | 'heavy_zari';
export type ViewAngle = 'front' | 'side' | 'back';

export interface CoutureDesignState {
  style: DressStyleId;
  fabric: FabricId;
  color: ColorId;
  embroidery: EmbroideryId;
  viewAngle: ViewAngle;
}

export interface DressStyleOption {
  id: DressStyleId;
  name: string;
  subtitle: string;
  tagline: string;
}

export interface FabricOption {
  id: FabricId;
  name: string;
  subtitle: string;
  weave: string;
}

export interface ColorOption {
  id: ColorId;
  name: string;
  hex: string;
  tone: string;
}

export interface EmbroideryOption {
  id: EmbroideryId;
  name: string;
  subtitle: string;
  desc: string;
}
