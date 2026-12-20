// Kyraastyle Luxury E-Commerce Data

export interface BulletMenuItem {
  id: number;
  title: string;
  url: string;
  image: string;
  [key: string]: any;
}

export interface BannerItem {
  title?: string;
  subtitle?: string;
  designersList?: string;
  image: string;
  mobileImage?: string;
  link: string;
  buttonText?: string;
  [key: string]: any;
}

export interface ProductItem {
  name: string;
  designer: string;
  image: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  link: string;
  [key: string]: any;
}

export const HERO_BANNERS: BannerItem[] = [
  {
    title: "Just In",
    subtitle: "New arrivals from India's leading designers",
    designersList: "PAULMI & HARSH | SHEETAL BATRA | TARUN TAHILIANI | PAYAL & ZINAL | RIDHI MEHRA",
    buttonText: "SHOP NOW >",
    image: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg",
    mobileImage: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg",
    link: "/collection/women/lehengas"
  },
  {
    title: "Wedding Stories",
    subtitle: "Breathtaking bridal couture and grooms wear",
    designersList: "SABYASACHI | SEEMA GUJRAL | ANITA DONGRE | AMIT AGGARWAL",
    buttonText: "EXPLORE EDIT >",
    image: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg",
    mobileImage: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg",
    link: "/wedding"
  },
  {
    title: "Festive State of Mind",
    subtitle: "Celebratory silhouettes woven with heritage charm",
    designersList: "RITU KUMAR | MASABA | ABHINAV MISHRA | PAYAL SINGHAL",
    buttonText: "SHOP FESTIVE >",
    image: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1792757722907festive-state-of-mind-women.jpg",
    mobileImage: "https://static3.azafashions.com/tr:w-1440/uploads/landing_page_section_content_image/1792757722907festive-state-of-mind-women.jpg",
    link: "/the-festive-shop"
  }
];

export const PRIMARY_NAV = [
  { name: "Kurta Sets", url: "/collection/women/kurtas-sets" },
  { name: "Lehengas", url: "/collection/women/lehengas" },
  { name: "Sarees", url: "/collection/women/sarees" },
  { name: "Gowns", url: "/collection/women/gowns" },
  { name: "Dresses", url: "/collection/women/dresses" },
  { name: "Sharara Sets", url: "/collection/women/sharara-sets" },
  { name: "Anarkalis", url: "/collection/women/anarkalis" },
  { name: "Indo-Western", url: "/collection/women/indo-western" },
  { name: "Virtual Atelier", url: "/#bespoke-atelier" },
  { name: "On Sale", url: "/collection/women/sarees", isSale: true }
];

export const BULLET_MENU: BulletMenuItem[] = [
  { id: 17, title: "New", url: "/new", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_New.jpg" },
  { id: 74, title: "Kurta Sets", url: "/collection/women/kurta-sets", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Kurta-Sets.jpg" },
  { id: 25, title: "Lehengas", url: "/collection/women/lehengas", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Lehengas.jpg" },
  { id: 23, title: "Sarees", url: "/collection/women/sarees", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Sarees.jpg" },
  { id: 16, title: "Ready To Ship", url: "/ready-to-ship/women", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Ready-to-Ship.jpg" },
  { id: 21, title: "Wedding", url: "/wedding", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Wedding.jpg" },
  { id: 15, title: "Indo-Western", url: "/women/indo-western", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Indo-Western.jpg" },
  { id: 14, title: "Western Wear", url: "/women/western-wear", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Western_Wear.jpg" },
  { id: 26, title: "Festive", url: "/the-festive-shop", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women.jpg" },
  { id: 76, title: "Kyraastyle Exclusive", url: "/women/kyraastyle-exclusives", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Aza_Exclusive.jpg" },
  { id: 22, title: "Dresses", url: "/collection/women/dresses", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Dresses-Nav-Bar-new.jpg" },
  { id: 24, title: "Designers", url: "/designers", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Designers-5th-June.jpg" },
  { id: 20, title: "On Sale", url: "/on-sale", image: "https://static3.azafashions.com/tr:w-140/uploads/bullet_menu_images/Women_Sale.jpg" }
];

export const SHOP_CATEGORIES = [
  {
    title: "Kurta Sets",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869876/kyraastyle/categories/kurta_sets.jpg",
    link: "/collection/women/kurtas-sets"
  },
  {
    title: "Lehengas",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869877/kyraastyle/categories/lehengas.jpg",
    link: "/collection/women/lehengas"
  },
  {
    title: "Sarees",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869877/kyraastyle/categories/sarees.jpg",
    link: "/collection/women/sarees"
  },
  {
    title: "Gowns",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869873/kyraastyle/categories/gowns.jpg",
    link: "/collection/women/gowns"
  },
  {
    title: "Dresses",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869872/kyraastyle/categories/dresses.jpg",
    link: "/collection/women/dresses"
  },
  {
    title: "Sharara Sets",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869878/kyraastyle/categories/sharara_sets.jpg",
    link: "/collection/women/sharara-sets"
  },
  {
    title: "Anarkalis",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869871/kyraastyle/categories/anarkalis.jpg",
    link: "/collection/women/anarkalis"
  },
  {
    title: "Indo-Western",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869874/kyraastyle/categories/indo_western.jpg",
    link: "/collection/women/indo-western"
  }
];

export const SPOTLIGHT_DESIGNERS = [
  { name: "Tarun Tahiliani", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg", link: "/designers/tarun-tahiliani" },
  { name: "Anita Dongre", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792757722907festive-state-of-mind-women.jpg", link: "/designers/anita-dongre" },
  { name: "Seema Gujral", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg", link: "/designers/seema-gujral" },
  { name: "Amit Aggarwal", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793198787642shades-of-monochrome.jpg", link: "/designers/amit-aggarwal" }
];

export const FEATURED_PRODUCTS: ProductItem[] = [
  {
    name: "Crimson Heritage Zardozi Lehenga",
    designer: "TARUN TAHILIANI",
    price: "₹1,85,000",
    originalPrice: "₹2,10,000",
    discount: "12% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869879/kyraastyle/featured_designs/design_01_crimson_lehenga.jpg",
    link: "/collection/women/lehengas/crimson-heritage-zardozi-bridal-lehenga"
  },
  {
    name: "Champagne Gold Tissue Bridal Gown",
    designer: "VARUN CHAKKILAM",
    price: "₹1,25,000",
    originalPrice: "₹1,40,000",
    discount: "11% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869880/kyraastyle/featured_designs/design_02_champagne_gown.jpg",
    link: "/collection/women/gowns/champagne-gold-tissue-flared-gown"
  },
  {
    name: "Forest Emerald Hand-Embroidered Anarkali",
    designer: "PAULMI & HARSH",
    price: "₹46,500",
    originalPrice: "₹52,000",
    discount: "11% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869881/kyraastyle/featured_designs/design_03_emerald_anarkali.jpg",
    link: "/collection/women/anarkalis/emerald-garden-hand-embroidered-anarkali"
  },
  {
    name: "Lilac Whisper Cascading Organza Gown",
    designer: "MAHIMA MAHAJAN",
    price: "₹48,000",
    originalPrice: "₹54,000",
    discount: "11% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869882/kyraastyle/featured_designs/design_04_lilac_organza.jpg",
    link: "/collection/women/gowns/lilac-whisper-cascading-organza-gown"
  },
  {
    name: "Sunset Ochre Pleated Corset Gown",
    designer: "CONTRAST BY PARTH",
    price: "₹52,900",
    originalPrice: "₹60,000",
    discount: "12% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869883/kyraastyle/featured_designs/design_05_sunset_ochre.jpg",
    link: "/collection/women/gowns/sunset-ochre-pleated-corset-gown"
  },
  {
    name: "Blush Rose Ruffled Chiffon Silhouette",
    designer: "RIDHI MEHRA",
    price: "₹54,000",
    originalPrice: "₹60,000",
    discount: "10% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869884/kyraastyle/featured_designs/design_06_blush_rose.jpg",
    link: "/collection/women/gowns/blush-rose-ruffled-chiffon-gown"
  },
  {
    name: "Midnight Sapphire Corset Couture Gown",
    designer: "SEEMA GUJRAL",
    price: "₹1,45,000",
    originalPrice: "₹1,65,000",
    discount: "12% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869885/kyraastyle/featured_designs/design_07_midnight_sapphire.jpg",
    link: "/collection/women/gowns/midnight-sapphire-corset-couture-gown"
  },
  {
    name: "Royal Plum Velvet Embroidered Gown",
    designer: "DEVNAAGRI",
    price: "₹64,500",
    originalPrice: "₹72,000",
    discount: "10% off",
    image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869886/kyraastyle/featured_designs/design_08_plum_velvet.jpg",
    link: "/collection/women/gowns/royal-plum-velvet-embroidered-gown"
  }
];

export const SHOP_OCCASIONS = [
  { title: "Celebration Suits", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869958/kyraastyle/occasions/celebration_suits.jpg", link: "/collection/women/kurta-sets" },
  { title: "The Bridesmaid Collective", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869957/kyraastyle/occasions/bridesmaid_collective.jpg", link: "/wedding" },
  { title: "The Shades of Celebration", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869962/kyraastyle/occasions/shades_of_celebration.jpg", link: "/the-festive-shop" },
  { title: "Wedding", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869963/kyraastyle/occasions/wedding.jpg", link: "/wedding" },
  { title: "Reception", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869959/kyraastyle/occasions/reception.jpg", link: "/collection/women/lehengas" },
  { title: "Sangeet", image: "https://res.cloudinary.com/r3jgeild/image/upload/v1793869960/kyraastyle/occasions/sangeet.jpg", link: "/collection/women/lehengas" }
];

export const REVIEWS = [
  { rating: 5, text: "Exceptional quality and exquisite craftsmanship. The outfit arrived impeccably packaged and tailored to perfection.", author: "Ananya Sharma", location: "Mumbai" },
  { rating: 5, text: "Kyraastyle made my wedding shopping seamless from London! Customer service on WhatsApp was outstanding.", author: "Pooja Patel", location: "London, UK" },
  { rating: 5, text: "The fit and finish exceeded my expectations. Will definitely shop again for upcoming family celebrations.", author: "Simran Kaur", location: "New Delhi" }
];

export const STORES = [
  { city: "Mumbai - Altamount", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg", link: "/store-locator" },
  { city: "Delhi - Mehrauli", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg", link: "/store-locator" },
  { city: "Hyderabad - Banjara Hills", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792757722907festive-state-of-mind-women.jpg", link: "/store-locator" }
];

export const EDITORIALS = [
  { title: "Top 10 Bridal Trends of the Season", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg", date: "November 2026", link: "#" },
  { title: "Handcrafted Heirlooms: Inside Sabyasachi's Heritage Atelier", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg", date: "November 2026", link: "#" }
];

export const TRUST_STATS = [
  { count: "5M+", label: "Successful Deliveries", spritePosition: "-321px -334px" },
  { count: "1500+", label: "Designers", spritePosition: "-374px -334px" },
  { count: "24/7", label: "Customer Support", spritePosition: "-425px -334px" },
  { count: "75+", label: "Countries Served", spritePosition: "-268.5px -336.5px" }
];

export const NAV_CATEGORIES: Array<{ title: string; url: string; active?: boolean; external?: boolean }> = [
  { title: "WOMEN", url: "/", active: true },
  { title: "MEN", url: "/men" },
  { title: "KIDS", url: "/kids" },
  { title: "JEWELLERY", url: "/jewellery" },
  { title: "ACCESSORIES", url: "/accessories" },
  { title: "KYRAASTYLE EDITORIALS", url: "/editorials" },
  { title: "WHAT'S NEXT?", url: "/whats-next" }
];
