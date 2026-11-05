import {
  DressStyleOption,
  FabricOption,
  ColorOption,
  EmbroideryOption,
  DressStyleId,
  ColorId,
  ViewAngle
} from './types';

export const DRESS_STYLES: DressStyleOption[] = [
  {
    id: 'anarkali',
    name: 'Anarkali Gown',
    subtitle: 'Royal flared kalis with full floor sweep',
    tagline: 'Imperial Flared'
  },
  {
    id: 'lehenga',
    name: 'Bridal Lehenga',
    subtitle: 'Ornate choli with sweeping flared ghagra',
    tagline: 'Traditional Couture'
  },
  {
    id: 'a_line',
    name: 'A-Line Gown',
    subtitle: 'Structured corset bodice with architectural fall',
    tagline: 'Contemporary Silhouette'
  }
];

export const FABRICS: FabricOption[] = [
  {
    id: 'raw_silk',
    name: 'Pure Raw Silk',
    subtitle: 'Lustrous structured handloom texture',
    weave: 'Handloom Slub'
  },
  {
    id: 'banarasi_silk',
    name: 'Banarasi Silk',
    subtitle: 'Woven antique gold brocade weave',
    weave: 'Zari Brocade'
  },
  {
    id: 'organza',
    name: 'Silk Organza',
    subtitle: 'Ethereal sheer volume and glass glow',
    weave: 'Translucent Sheer'
  }
];

export const COLORS: ColorOption[] = [
  {
    id: 'emerald',
    name: 'Emerald Green',
    hex: '#0c452e',
    tone: 'Royal Imperial'
  },
  {
    id: 'wine',
    name: 'Wine Red',
    hex: '#4a1525',
    tone: 'Plum Velvet'
  },
  {
    id: 'blue',
    name: 'Royal Blue',
    hex: '#0e2850',
    tone: 'Sapphire Midnight'
  },
  {
    id: 'ivory',
    name: 'Ivory Gold',
    hex: '#eae4d3',
    tone: 'Champagne Celestial'
  },
  {
    id: 'pink',
    name: 'Blush Pink',
    hex: '#d47d8e',
    tone: 'Rose Romantic'
  }
];

export const EMBROIDERIES: EmbroideryOption[] = [
  {
    id: 'minimal',
    name: 'Minimal Embroidery',
    subtitle: 'Clean satin borders & subtle piping',
    desc: 'Understated elegance with fine zari edging.'
  },
  {
    id: 'floral',
    name: 'Floral Threadwork',
    subtitle: 'Delicate hand-embroidered blossoms',
    desc: 'Artisan thread embroidery across kalis.'
  },
  {
    id: 'heavy_zari',
    name: 'Heavy Zari Embroidery',
    subtitle: 'Opulent antique gold zardozi & peacocks',
    desc: 'Dense bridal craftsmanship in real metallic relief.'
  }
];

// Local image lookup table mapping (style, color, viewAngle) -> high quality asset
export const getCoutureImage = (
  style: DressStyleId,
  color: ColorId,
  viewAngle: ViewAngle = 'front'
): string => {
  if (viewAngle === 'side') {
    return 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg';
  }
  if (viewAngle === 'back') {
    return 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg';
  }

  // Primary front variations
  return `/images/studio/${style}_${color}.jpg`;
};

// All images to preload for instantaneous zero-delay switching
export const ALL_STUDIO_IMAGES: string[] = [
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869966/kyraastyle/studio/anarkali_emerald.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869969/kyraastyle/studio/anarkali_wine.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869965/kyraastyle/studio/anarkali_blue.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869968/kyraastyle/studio/anarkali_pink.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869967/kyraastyle/studio/anarkali_ivory.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869978/kyraastyle/studio/lehenga_emerald.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869981/kyraastyle/studio/lehenga_wine.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869977/kyraastyle/studio/lehenga_blue.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869980/kyraastyle/studio/lehenga_pink.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869979/kyraastyle/studio/lehenga_ivory.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869973/kyraastyle/studio/a_line_emerald.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869976/kyraastyle/studio/a_line_wine.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869971/kyraastyle/studio/a_line_blue.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869975/kyraastyle/studio/a_line_pink.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869974/kyraastyle/studio/a_line_ivory.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg',
  'https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg'
];
