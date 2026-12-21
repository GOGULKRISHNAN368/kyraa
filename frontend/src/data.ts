// Kyraastyle Luxury E-Commerce Data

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

export const SPOTLIGHT_DESIGNERS = [
  { name: "Tarun Tahiliani", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793792699532wedding-stories-by-aza.jpg", link: "/designers/tarun-tahiliani" },
  { name: "Anita Dongre", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792757722907festive-state-of-mind-women.jpg", link: "/designers/anita-dongre" },
  { name: "Seema Gujral", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1792414628042women-just-in.jpg", link: "/designers/seema-gujral" },
  { name: "Amit Aggarwal", image: "https://static3.azafashions.com/uploads/landing_page_section_content_image/1793198787642shades-of-monochrome.jpg", link: "/designers/amit-aggarwal" }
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
