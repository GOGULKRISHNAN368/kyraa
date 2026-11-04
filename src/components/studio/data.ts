import {
  FabricConfig,
  SilhouetteConfig,
  NecklineConfig,
  SleevesConfig,
  SkirtConfig,
  EmbroideryConfig,
  CoutureColor
} from './types';

export const FABRICS: FabricConfig[] = [
  {
    id: 'raw_silk',
    name: 'Pure Raw Silk',
    subtitle: 'Lustrous, structured handloom texture',
    description: 'Crisp hand with subtle slub texture, rich light refraction, and regal drape.',
    roughness: 0.38,
    metalness: 0.12,
    sheen: 0.85,
    sheenColor: '#ffeedd',
    texturePattern: 'slub'
  },
  {
    id: 'banarasi_silk',
    name: 'Banarasi Silk',
    subtitle: 'Woven antique gold zari brocade',
    description: 'Woven with real metallic threads, creating heavy shimmering brocade relief.',
    roughness: 0.32,
    metalness: 0.45,
    sheen: 1.0,
    sheenColor: '#ffd700',
    texturePattern: 'brocade'
  },
  {
    id: 'kanchipuram_silk',
    name: 'Kanchipuram Silk',
    subtitle: 'Heavy South Indian temple zari weave',
    description: 'Substantial weight with brilliant metallic sheen and contrasting zari borders.',
    roughness: 0.3,
    metalness: 0.4,
    sheen: 0.9,
    sheenColor: '#e6c280',
    texturePattern: 'brocade'
  },
  {
    id: 'organza',
    name: 'Organza',
    subtitle: 'Ethereal, featherlight translucent glass',
    description: 'Crisp sheer finish with delicate translucent volume and soft structural flare.',
    roughness: 0.22,
    metalness: 0.08,
    sheen: 0.7,
    transmission: 0.65,
    opacity: 0.78,
    transparent: true,
    texturePattern: 'sheer'
  },
  {
    id: 'georgette',
    name: 'Georgette',
    subtitle: 'Fluid, pebbled crêpe with cascading drape',
    description: 'Granular crinkled texture that hugs the form and falls in liquid ripples.',
    roughness: 0.62,
    metalness: 0.05,
    sheen: 0.45,
    texturePattern: 'crepe'
  },
  {
    id: 'velvet',
    name: 'Royal Silk Velvet',
    subtitle: 'Deep plush pile with radiant edge sheen',
    description: 'Luxurious light absorption with luminous grazing highlights along curves.',
    roughness: 0.75,
    metalness: 0.02,
    sheen: 1.2,
    sheenColor: '#ffffff',
    texturePattern: 'velvet'
  },
  {
    id: 'chiffon',
    name: 'Chiffon',
    subtitle: 'Gossamer floating sheer drape',
    description: 'Ultra-lightweight sheer silk that billows gracefully with every movement.',
    roughness: 0.2,
    metalness: 0.04,
    sheen: 0.6,
    transmission: 0.8,
    opacity: 0.68,
    transparent: true,
    texturePattern: 'sheer'
  },
  {
    id: 'cotton_silk',
    name: 'Cotton Silk',
    subtitle: 'Breathable artisanal weave with golden undertone',
    description: 'Soft natural matte foundation woven with fine mulberry silk for an understated glow.',
    roughness: 0.52,
    metalness: 0.08,
    sheen: 0.5,
    texturePattern: 'matte'
  }
];

export const SILHOUETTES: SilhouetteConfig[] = [
  {
    id: 'anarkali',
    name: 'Anarkali Suit',
    tagline: 'Empire waist with multi-kali flared umbrella sweep',
    description: 'Fitted bodice opening into a majestic flared kalidar skirt, paired with a trailing sheer dupatta.',
    hasDupatta: true,
    hasSkirt: true
  },
  {
    id: 'a_line',
    name: 'A-Line Gown',
    tagline: 'Timeless tailored elegance with balanced flare',
    description: 'Continuous vertical princess seams tapering gently from a fitted waist to an architectural hem.',
    hasDupatta: false,
    hasSkirt: true
  },
  {
    id: 'lehenga',
    name: 'Royal Bridal Lehenga',
    tagline: 'Cropped choli with 16-kali voluminous circular flare',
    description: 'Handcrafted bridal skirt with a heavy embroidered waistband and border, sculpted choli, and diagonal drape.',
    hasDupatta: true,
    hasSkirt: true
  },
  {
    id: 'straight_suit',
    name: 'Straight Cut Suit',
    tagline: 'Sleek architectural silhouette with side slits',
    description: 'Modern straight-line tunic with elongated proportions, sharp side slits, and cigarette trousers.',
    hasDupatta: true,
    hasSkirt: false,
    hasPants: true
  },
  {
    id: 'sharara',
    name: 'Sharara Suit',
    tagline: 'Fitted kurti with two-tiered flared trousers',
    description: 'Regal Mughal silhouette featuring a short embroidered kurti and dramatic double-flared ruffled legs.',
    hasDupatta: true,
    hasSkirt: false,
    hasPants: true
  },
  {
    id: 'floor_gown',
    name: 'Floor-Length Gown',
    tagline: 'Couture ballroom flare with cascading royal train',
    description: 'Dramatic evening ballroom silhouette featuring an elongated cascading train that glides across the floor.',
    hasDupatta: false,
    hasSkirt: true
  },
  {
    id: 'indo_western',
    name: 'Indo-Western Dress',
    tagline: 'Contemporary asymmetric drape with corset bodice',
    description: 'Avant-garde fusion dress with pre-sculpted shoulder pallu pleats and high-low draped hemline.',
    hasDupatta: false,
    hasSkirt: true
  }
];

export const NECKLINES: NecklineConfig[] = [
  { id: 'round', name: 'Round Neck', desc: 'Classic scooped neckline with delicate hand-embroidered border.' },
  { id: 'v_neck', name: 'Plunging V-Neck', desc: 'Angular elongated neckline with fine zardozi framing.' },
  { id: 'square', name: 'Square Neck', desc: 'Architectural straight cut highlighting the collarbones.' },
  { id: 'sweetheart', name: 'Sweetheart', desc: 'Sculpted romantic heart-shaped bustier curve.' },
  { id: 'boat_neck', name: 'Boat Neck (Bateau)', desc: 'Wide sweeping horizontal curve extending toward shoulders.' },
  { id: 'high_neck', name: 'Mandarin High Neck', desc: 'Regal Victorian-Mughal closed stand collar with keyhole cutout.' }
];

export const SLEEVES: SleevesConfig[] = [
  { id: 'sleeveless', name: 'Sleeveless', desc: 'Clean cutaway shoulder line for an effortless modern look.' },
  { id: 'short', name: 'Cap / Short Sleeves', desc: 'Dainty short sleeves ending mid-bicep with delicate border.' },
  { id: 'elbow', name: 'Royal Elbow Sleeves', desc: 'Traditional royal elbow-length sleeves with zardozi cuffs.' },
  { id: 'full', name: 'Churidar Full Sleeves', desc: 'Fitted full-length sleeves extending gracefully to wrist.' },
  { id: 'bell', name: 'Flared Bell Sleeves', desc: 'Dramatic trumpet flare flowing gracefully from elbow down.' },
  { id: 'puff', name: 'Mughal Puff Sleeves', desc: 'Voluminous gathered shoulder puffs with tapered cuffs.' }
];

export const SKIRTS: SkirtConfig[] = [
  { id: 'flared', name: 'Classic Flared', desc: 'Balanced voluminous silhouette with natural sway.' },
  { id: 'pleated', name: 'Knife Pleated', desc: 'Crisp vertical knife pleats creating rich geometric shadows.' },
  { id: 'layered', name: 'Cascading Tiered', desc: 'Double-tiered overlapping layers of lightweight fabric.' },
  { id: 'circular', name: '360° Circular Twirl', desc: 'Full circular sweep for maximum dramatic volume.' },
  { id: 'straight', name: 'Straight Column', desc: 'Tailored sleek drape falling vertically to the floor.' }
];

export const EMBROIDERIES: EmbroideryConfig[] = [
  {
    id: 'zari',
    name: 'Antique Gold Zari',
    desc: 'Pure metallic gold French bullion wire and dabka threadwork.',
    metalness: 0.9,
    roughness: 0.25,
    sparkle: true
  },
  {
    id: 'floral',
    name: 'Fine Resham Floral',
    desc: 'Hand-shaded silk floss flowers with organic vine arabesques.',
    metalness: 0.15,
    roughness: 0.45,
    sparkle: false
  },
  {
    id: 'mirror',
    name: 'Abhla Mirror-Work',
    desc: 'Reflective circular mirror medallions with silver foil framing.',
    metalness: 0.98,
    roughness: 0.05,
    sparkle: true
  },
  {
    id: 'sequin',
    name: 'Glimmering Paillette Sequin',
    desc: 'Dense cascading micro-sequins catching stage light as you move.',
    metalness: 0.85,
    roughness: 0.2,
    sparkle: true
  },
  {
    id: 'thread',
    name: 'Tone-on-Tone Threadwork',
    desc: 'Subtle monochromatic artisanal relief for an understated finish.',
    metalness: 0.1,
    roughness: 0.6,
    sparkle: false
  },
  {
    id: 'heavy_bridal',
    name: 'Heavy Bridal Zardozi',
    desc: 'Opulent full-coverage bridal embroidery with pearls, crystals & dabka.',
    metalness: 0.92,
    roughness: 0.2,
    sparkle: true
  },
  {
    id: 'minimal',
    name: 'Minimal Border Piping',
    desc: 'Clean edge piping and delicate micro-bootis on hem and collar.',
    metalness: 0.6,
    roughness: 0.35,
    sparkle: false
  }
];

export const COUTURE_PALETTE: CoutureColor[] = [
  { name: 'Emerald Imperial', hex: '#0f4c3a', family: 'Green' },
  { name: 'Royal Plum / Wine', hex: '#441434', family: 'Purple' },
  { name: 'Sunset Terracotta', hex: '#c85a32', family: 'Orange' },
  { name: 'Ivory Champagne', hex: '#f2e8dc', family: 'Neutral' },
  { name: 'Midnight Sapphire', hex: '#162b4d', family: 'Blue' },
  { name: 'Blush Rose Quartz', hex: '#e3a8b4', family: 'Pink' },
  { name: 'Crimson Mughal Red', hex: '#8b1e28', family: 'Red' },
  { name: 'Heritage Antique Gold', hex: '#b38e5d', family: 'Gold' },
  { name: 'Deep Peacock Teal', hex: '#005f73', family: 'Teal' },
  { name: 'Onyx Noir', hex: '#1a1a1a', family: 'Black' },
  { name: 'Lavender Mist', hex: '#9d81ba', family: 'Lilac' },
  { name: 'Saffron Marigold', hex: '#d97724', family: 'Yellow' }
];

export const ACCENT_PALETTE: CoutureColor[] = [
  { name: 'Antique Gold Zari', hex: '#c5a880', family: 'Metallic' },
  { name: 'Champagne Silver', hex: '#d6d3d1', family: 'Metallic' },
  { name: 'Rose Gold', hex: '#b76e79', family: 'Metallic' },
  { name: 'Pristine Pearl', hex: '#fffff0', family: 'Pearl' },
  { name: 'Burnished Copper', hex: '#a75d3f', family: 'Metallic' }
];

