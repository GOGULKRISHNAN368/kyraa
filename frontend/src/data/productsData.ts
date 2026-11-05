import { Product, CategoryMeta, ProductCategory } from '../types/product';

export const CATEGORIES: CategoryMeta[] = [
  {
    "slug": "kurtas-sets",
    "title": "Kurta Sets",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869876/kyraastyle/categories/kurta_sets.jpg",
    "description": "Tailored silk kurta sets, hand-embroidered yokes, and fluid palazzos crafted for effortless festive elegance.",
    "itemCount": 10
  },
  {
    "slug": "lehengas",
    "title": "Lehengas",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869877/kyraastyle/categories/lehengas.jpg",
    "description": "Regal bridal lehengas, hand-guided zardozi embroidery, and grand kalidar flares designed for wedding celebrations.",
    "itemCount": 10
  },
  {
    "slug": "sarees",
    "title": "Sarees",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869877/kyraastyle/categories/sarees.jpg",
    "description": "Six yards of pure handloom grace, featuring Banarasi katan brocades, sheer organza drapes, and pre-stitched cocktail sarees.",
    "itemCount": 10
  },
  {
    "slug": "gowns",
    "title": "Gowns",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869873/kyraastyle/categories/gowns.jpg",
    "description": "Sweeping imperial couture gowns, structured corsetry, and cascading multi-tiered flares for grand receptions.",
    "itemCount": 10
  },
  {
    "slug": "dresses",
    "title": "Dresses",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869872/kyraastyle/categories/dresses.jpg",
    "description": "Contemporary occasion dresses blending traditional Indian craftsmanship with modern, flattering silhouettes.",
    "itemCount": 10
  },
  {
    "slug": "sharara-sets",
    "title": "Sharara Sets",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869878/kyraastyle/categories/sharara_sets.jpg",
    "description": "Voluminous ruffled shararas, embellished peplum kurtis, and gossamer dupattas tailored for sangeet and festive nights.",
    "itemCount": 10
  },
  {
    "slug": "anarkalis",
    "title": "Anarkalis",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869871/kyraastyle/categories/anarkalis.jpg",
    "description": "Floor-sweeping flared Anarkalis woven from pure chanderi and raw silk, rich with dabka and marodi embroidery.",
    "itemCount": 10
  },
  {
    "slug": "indo-western",
    "title": "Indo-Western",
    "heroImage": "https://res.cloudinary.com/r3jgeild/image/upload/v1793869874/kyraastyle/categories/indo_western.jpg",
    "description": "Daring cape sets, asymmetrical draped skirts, and fusion pant suits bridging heritage artistry with modern runway flair.",
    "itemCount": 10
  }
];

export const PRODUCTS: Product[] = [
  {
    "id": "kyraa-ks-01",
    "slug": "emerald-zari-velvet-kurta-set",
    "name": "Emerald Zari Velvet Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Pure Raw Silk Kurta with Flared Palazzo & Zardozi Yoke",
    "price": 18500,
    "originalPrice": 22000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869789/kyraastyle/bestsellers/newarrival1.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869788/kyraastyle/bestsellers/newarrival1-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869931/kyraastyle/Insta_Img/Kurta1.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Deep Wine",
        "hex": "#581845"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this emerald zari velvet kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handloom raw silk & tissue chanderi, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handloom Raw Silk & Tissue Chanderi",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handloom Raw Silk & Tissue Chanderi"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pure Raw Silk Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Festive",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ks-02",
    "slug": "midnight-slub-silk-kurta-set",
    "name": "Midnight Slub Silk Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "KYRAA ATELIER",
    "subtitle": "Handloom Slub Silk Straight Kurta with Embroidered Organza Dupatta",
    "price": 8490,
    "originalPrice": 10990,
    "discountPercent": 23,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869783/kyraastyle/bestsellers/black-kurti-set.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869782/kyraastyle/bestsellers/black-kurti-set-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869931/kyraastyle/Insta_Img/Kurta2.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869888/kyraastyle/gallery/1700834478902_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Midnight Black",
        "hex": "#1A1A1A"
      },
      {
        "name": "Charcoal",
        "hex": "#36454F"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this midnight slub silk kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure handloom slub silk & glass organza, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Handloom Slub Silk & Glass Organza",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Handloom Slub Silk & Glass Organza"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Handloom Slub Silk Straight Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Festive",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-ks-03",
    "slug": "blush-organza-palazzo-kurta-set",
    "name": "Blush Organza Palazzo Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Pastel Organza Kurti with Floral Resham Motifs & Tissue Pants",
    "price": 14990,
    "originalPrice": 18000,
    "discountPercent": 17,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869806/kyraastyle/bestsellers/newarrival8.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869805/kyraastyle/bestsellers/newarrival8-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869940/kyraastyle/Insta_Img/top1.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869889/kyraastyle/gallery/1702127509017_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Pink",
        "hex": "#E0A899"
      },
      {
        "name": "Powder Peach",
        "hex": "#FAD6A5"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this blush organza palazzo kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious italian sheer organza & mulberry crepe, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Italian Sheer Organza & Mulberry Crepe",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Italian Sheer Organza & Mulberry Crepe"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pastel Organza Kurti"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Sangeet",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-ks-04",
    "slug": "mustard-raw-silk-angrakha-set",
    "name": "Mustard Raw Silk Angrakha Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "PAULMI & HARSH",
    "subtitle": "Cross-over Angrakha Silhouette with Tassels and Gold Foil Accents",
    "price": 12490,
    "originalPrice": 15200,
    "discountPercent": 18,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869798/kyraastyle/bestsellers/newarrival5-cloth.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869935/kyraastyle/Insta_Img/salwar2.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869891/kyraastyle/gallery/1727786502709_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ochre Yellow",
        "hex": "#C68B59"
      },
      {
        "name": "Rust Gold",
        "hex": "#B76E79"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this mustard raw silk angrakha set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious varanasi raw silk with contrast satin piping, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Varanasi Raw Silk with Contrast Satin Piping",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Varanasi Raw Silk with Contrast Satin Piping"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Cross-over Angrakha Silhouette"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-ks-05",
    "slug": "ivory-chanderi-mirrored-kurta-set",
    "name": "Ivory Chanderi Mirrored Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Pure Chanderi Kurta with Shishadur Mirrorwork & Scalloped Hem",
    "price": 16800,
    "originalPrice": 20000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869813/kyraastyle/bestsellers/white-kurti-set.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869812/kyraastyle/bestsellers/white-kurti-set-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869967/kyraastyle/studio/anarkali_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869891/kyraastyle/gallery/1731228616233_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Pearl",
        "hex": "#FFFFF0"
      },
      {
        "name": "Soft Silver",
        "hex": "#E5E4E2"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this ivory chanderi mirrored kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious authentic handspun chanderi with foil mirrors, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Authentic Handspun Chanderi with Foil Mirrors",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Authentic Handspun Chanderi with Foil Mirrors"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pure Chanderi Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ks-06",
    "slug": "royal-navy-marodi-work-kurta-set",
    "name": "Royal Navy Marodi Work Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Navy Blue Silk Crepe Kurta with Antique Marodi Wirework",
    "price": 13500,
    "originalPrice": 16200,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869892/kyraastyle/gallery/1731685940625_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Royal Navy",
        "hex": "#002366"
      },
      {
        "name": "Cobalt Blue",
        "hex": "#0047AB"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this royal navy marodi work kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious fine french silk crepe with metal marodi thread, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Fine French Silk Crepe with Metal Marodi Thread",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Fine French Silk Crepe with Metal Marodi Thread"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Navy Blue Silk Crepe Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-ks-07",
    "slug": "crimson-kashmiri-tilla-kurta-set",
    "name": "Crimson Kashmiri Tilla Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "RITU KUMAR",
    "subtitle": "Rich Crimson Silk Georgette Kurta with Traditional Kashmiri Needlework",
    "price": 21000,
    "originalPrice": 25500,
    "discountPercent": 18,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869811/kyraastyle/bestsellers/pink-salwar-suit.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869810/kyraastyle/bestsellers/pink-salwar-suit-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869970/kyraastyle/studio/anarkali_wine_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869893/kyraastyle/gallery/1739016491239_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Red",
        "hex": "#990000"
      },
      {
        "name": "Garnet",
        "hex": "#733635"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this crimson kashmiri tilla kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure georgette with metallic kashmiri tilla, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Georgette with Metallic Kashmiri Tilla",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Georgette with Metallic Kashmiri Tilla"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Rich Crimson Silk Georgette Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ks-08",
    "slug": "sage-green-handloom-tissue-kurta-set",
    "name": "Sage Green Handloom Tissue Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "DEVNAAGRI",
    "subtitle": "Lustrous Tissue Silk Kurta Set with Pearl Studded Embroidery",
    "price": 15400,
    "originalPrice": 18800,
    "discountPercent": 18,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869785/kyraastyle/bestsellers/green-unstitched.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869784/kyraastyle/bestsellers/green-unstitched-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869894/kyraastyle/gallery/1744377005416_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sage Green",
        "hex": "#9CAF88"
      },
      {
        "name": "Mint Glaze",
        "hex": "#A2E8DD"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this sage green handloom tissue kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handwoven metallic tissue with freshwater pearls, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handwoven Metallic Tissue with Freshwater Pearls",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handwoven Metallic Tissue with Freshwater Pearls"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Lustrous Tissue Silk Kurta Set"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-ks-09",
    "slug": "champagne-gold-chanderi-kurti-set",
    "name": "Champagne Gold Chanderi Kurti Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "ARJAN DUGAL",
    "subtitle": "Tailored Kurti with Gota Patti Highlights & Cigarette Trousers",
    "price": 11990,
    "originalPrice": 14500,
    "discountPercent": 17,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869944/kyraastyle/new_arrivals/arjan_dugal_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869895/kyraastyle/gallery/1748686379105_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Warm Sand",
        "hex": "#C2B280"
      }
    ],
    "description": "An exquisite couture creation by ARJAN DUGAL, this champagne gold chanderi kurti set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious chanderi silk & cotton mulmul lining, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Chanderi Silk & Cotton Mulmul Lining",
    "details": [
      "Signature artisanal couture design by ARJAN DUGAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Chanderi Silk & Cotton Mulmul Lining"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tailored Kurti"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Cocktail",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-ks-10",
    "slug": "plum-damask-silk-straight-kurta-set",
    "name": "Plum Damask Silk Straight Kurta Set",
    "category": "kurtas-sets",
    "categoryTitle": "Kurta Sets",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Deep Plum Woven Damask Kurta with Sheer Organza Stole",
    "price": 17200,
    "originalPrice": 21000,
    "discountPercent": 18,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869790/kyraastyle/bestsellers/newarrival10-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869896/kyraastyle/gallery/1748868168511_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Deep Plum",
        "hex": "#5A2A42"
      },
      {
        "name": "Aubergine",
        "hex": "#3B0910"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this plum damask silk straight kurta set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious woven damask silk with antique gold zari, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Woven Damask Silk with Antique Gold Zari",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Woven Damask Silk with Antique Gold Zari"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Deep Plum Woven Damask Kurta"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-leh-01",
    "slug": "crimson-heritage-zardozi-bridal-lehenga",
    "name": "Crimson Heritage Zardozi Bridal Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Pure Velvet and Tissue Kalidar Lehenga with 16 Handcrafted Panels",
    "price": 185000,
    "originalPrice": 210000,
    "discountPercent": 12,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869879/kyraastyle/featured_designs/design_01_crimson_lehenga.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869981/kyraastyle/studio/lehenga_wine.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869898/kyraastyle/gallery/1753102090134_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Red",
        "hex": "#990000"
      },
      {
        "name": "Sindoor Gold",
        "hex": "#C72C41"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this crimson heritage zardozi bridal lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious micro velvet & italian tissue with real zari wire, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Micro Velvet & Italian Tissue with Real Zari Wire",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Micro Velvet & Italian Tissue with Real Zari Wire"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pure Velvet and Tissue Kalidar Lehenga"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-leh-02",
    "slug": "forest-emerald-velvet-royal-lehenga",
    "name": "Forest Emerald Velvet Royal Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Regal Emerald Green Lehenga with Antique Dabka Wire & Pearl Crafting",
    "price": 145000,
    "originalPrice": 170000,
    "discountPercent": 15,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869978/kyraastyle/studio/lehenga_emerald.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869985/kyraastyle/studio/swatches/embroidery_zari.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869899/kyraastyle/gallery/1757512373872_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Forest Shimmer",
        "hex": "#2E8B57"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this forest emerald velvet royal lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure silk velvet with swarovski crystals & dabka, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Silk Velvet with Swarovski Crystals & Dabka",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Silk Velvet with Swarovski Crystals & Dabka"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Regal Emerald Green Lehenga"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-leh-03",
    "slug": "champagne-tissue-bridal-kalidar-lehenga",
    "name": "Champagne Tissue Bridal Kalidar Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Gossamer Tissue Silk with Intricate Mukaish & Crystal Embellishments",
    "price": 125000,
    "originalPrice": 145000,
    "discountPercent": 14,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869880/kyraastyle/featured_designs/design_02_champagne_gown.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869955/kyraastyle/new_arrivals/varun_chakkilam_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869979/kyraastyle/studio/lehenga_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869901/kyraastyle/gallery/1760451192926_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Gilded Sand",
        "hex": "#E6BE8A"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this champagne tissue bridal kalidar lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handwoven metallic tissue & silk organza, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handwoven Metallic Tissue & Silk Organza",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handwoven Metallic Tissue & Silk Organza"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Gossamer Tissue Silk"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-leh-04",
    "slug": "blush-pink-mirrorwork-sangeet-lehenga",
    "name": "Blush Pink Mirrorwork Sangeet Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "RIDHI MEHRA",
    "subtitle": "Twirl-worthy Layered Georgette Lehenga with High-density Mirror Art",
    "price": 88000,
    "originalPrice": 105000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869980/kyraastyle/studio/lehenga_pink.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869951/kyraastyle/new_arrivals/ridhi_mehra_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869902/kyraastyle/gallery/1760535286237_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Rose",
        "hex": "#E0A899"
      },
      {
        "name": "Carnation",
        "hex": "#FFA6C9"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this blush pink mirrorwork sangeet lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious flowing viscose georgette with acrylic mirror foils, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Flowing Viscose Georgette with Acrylic Mirror Foils",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Flowing Viscose Georgette with Acrylic Mirror Foils"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Twirl-worthy Layered Georgette Lehenga"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Sangeet",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-leh-05",
    "slug": "midnight-sapphire-hand-embroidered-lehenga",
    "name": "Midnight Sapphire Hand-Embroidered Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "PAULMI & HARSH",
    "subtitle": "Deep Sapphire Blue Silk Skirt with Botanical Resham Hand-Weave",
    "price": 95000,
    "originalPrice": 115000,
    "discountPercent": 17,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869977/kyraastyle/studio/lehenga_blue.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869885/kyraastyle/featured_designs/design_07_midnight_sapphire.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869903/kyraastyle/gallery/1760622281461_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sapphire Blue",
        "hex": "#0F52BA"
      },
      {
        "name": "Night Sky",
        "hex": "#191970"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this midnight sapphire hand-embroidered lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious varanasi pure raw silk with resham embroidery, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Varanasi Pure Raw Silk with Resham Embroidery",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Varanasi Pure Raw Silk with Resham Embroidery"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Deep Sapphire Blue Silk Skirt"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-leh-06",
    "slug": "sunset-ochre-organza-flared-lehenga",
    "name": "Sunset Ochre Organza Flared Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Printed Italian Organza Lehenga with Hand-Embroidered Sequin Corset",
    "price": 78500,
    "originalPrice": 92000,
    "discountPercent": 15,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869883/kyraastyle/featured_designs/design_05_sunset_ochre.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/mahima_mahajan_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869904/kyraastyle/gallery/1762263082459_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sunset Ochre",
        "hex": "#C68B59"
      },
      {
        "name": "Marigold",
        "hex": "#EAA221"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this sunset ochre organza flared lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious floral italian sheer organza with cancan layering, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Floral Italian Sheer Organza with Cancan Layering",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Floral Italian Sheer Organza with Cancan Layering"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Printed Italian Organza Lehenga"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Sangeet",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-leh-07",
    "slug": "plum-brocade-regal-heritage-lehenga",
    "name": "Plum Brocade Regal Heritage Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "DEVNAAGRI",
    "subtitle": "Pure Banarasi Katan Silk Brocade Skirt with Gold Zari Border",
    "price": 112000,
    "originalPrice": 132000,
    "discountPercent": 15,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869886/kyraastyle/featured_designs/design_08_plum_velvet.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869906/kyraastyle/gallery/1765175490217_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Plum Velvet",
        "hex": "#5A2A42"
      },
      {
        "name": "Royal Purple",
        "hex": "#4B0082"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this plum brocade regal heritage lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious banarasi katan weave & zari brocade, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Banarasi Katan Weave & Zari Brocade",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Banarasi Katan Weave & Zari Brocade"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pure Banarasi Katan Silk Brocade Skirt"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-leh-08",
    "slug": "ivory-pearl-encrusted-reception-lehenga",
    "name": "Ivory Pearl Encrusted Reception Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Subtle Ivory Net & Silk Base Adorned with Real Freshwater Seed Pearls",
    "price": 135000,
    "originalPrice": 160000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869946/kyraastyle/new_arrivals/contrast_by_parth_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869945/kyraastyle/new_arrivals/contrast_by_parth_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869979/kyraastyle/studio/lehenga_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869907/kyraastyle/gallery/1765175605696_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory White",
        "hex": "#FFFFF0"
      },
      {
        "name": "Alabaster",
        "hex": "#F2F0EB"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this ivory pearl encrusted reception lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious french net with silk crepe lining & seed pearls, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "French Net with Silk Crepe Lining & Seed Pearls",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "French Net with Silk Crepe Lining & Seed Pearls"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Subtle Ivory Net & Silk Base Adorned"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Reception",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-leh-09",
    "slug": "peacock-blue-banarasi-silk-lehenga",
    "name": "Peacock Blue Banarasi Silk Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "RITU KUMAR",
    "subtitle": "Woven Antique Zari Motifs on Rich Jewel-Toned Blue Brocade Silk",
    "price": 84000,
    "originalPrice": 98000,
    "discountPercent": 14,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869977/kyraastyle/studio/lehenga_blue.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_banarasi.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869909/kyraastyle/gallery/1765803956139_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Peacock Blue",
        "hex": "#004953"
      },
      {
        "name": "Ocean Teal",
        "hex": "#008080"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this peacock blue banarasi silk lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure mulberry brocade with antique gold zari, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Mulberry Brocade with Antique Gold Zari",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Mulberry Brocade with Antique Gold Zari"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Woven Antique Zari Motifs on Rich Jewel-Toned Blue Brocade Silk"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Festive",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-leh-10",
    "slug": "rose-gold-sequinned-cocktail-lehenga",
    "name": "Rose Gold Sequinned Cocktail Lehenga",
    "category": "lehengas",
    "categoryTitle": "Lehengas",
    "designer": "ARJAN DUGAL",
    "subtitle": "Modern Fluid Mesh Lehenga Covered with Microscopic Rose Gold Sequins",
    "price": 92500,
    "originalPrice": 110000,
    "discountPercent": 16,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869884/kyraastyle/featured_designs/design_06_blush_rose.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_organza.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869910/kyraastyle/gallery/1767613990017_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Rose Gold",
        "hex": "#B76E79"
      },
      {
        "name": "Blush Copper",
        "hex": "#CB6D51"
      }
    ],
    "description": "An exquisite couture creation by ARJAN DUGAL, this rose gold sequinned cocktail lehenga exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious fine micro-mesh with metallic sequins, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Fine Micro-mesh with Metallic Sequins",
    "details": [
      "Signature artisanal couture design by ARJAN DUGAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Fine Micro-mesh with Metallic Sequins"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Modern Fluid Mesh Lehenga Covered"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Cocktail",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-sar-01",
    "slug": "royal-crimson-banarasi-katan-silk-saree",
    "name": "Royal Crimson Banarasi Katan Silk Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "RITU KUMAR",
    "subtitle": "Authentic Varanasi Handloom with Gold Kadwa Jangla Zari Weave",
    "price": 38500,
    "originalPrice": 45000,
    "discountPercent": 14,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869936/kyraastyle/Insta_Img/Saree_Img1.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_banarasi.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869867/kyraastyle/catalog/saree.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Red",
        "hex": "#990000"
      },
      {
        "name": "Scarlet Gold",
        "hex": "#B22222"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this royal crimson banarasi katan silk saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious 100% certified pure katan silk with real zari, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "100% Certified Pure Katan Silk with Real Zari",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "100% Certified Pure Katan Silk with Real Zari"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Authentic Varanasi Handloom"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sar-02",
    "slug": "emerald-pre-stitched-cocktail-organza-saree",
    "name": "Emerald Pre-Stitched Cocktail Organza Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "RIDHI MEHRA",
    "subtitle": "Ready-to-wear Pleated Saree with Sculpted Velvet Embroidered Blouse",
    "price": 29990,
    "originalPrice": 36000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869937/kyraastyle/Insta_Img/Saree_Img2.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869987/kyraastyle/studio/swatches/fabric_raw_silk.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869910/kyraastyle/gallery/1773233750267_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Deep Jade",
        "hex": "#00A86B"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this emerald pre-stitched cocktail organza saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious italian liquid organza & velvet bodice, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Italian Liquid Organza & Velvet Bodice",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Italian Liquid Organza & Velvet Bodice"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Ready-to-wear Pleated Saree"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Cocktail",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-sar-03",
    "slug": "blush-rose-hand-painted-floral-saree",
    "name": "Blush Rose Hand-Painted Floral Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Hand-painted Sheer Organza with Subtle Gota Hem & Crystal Dusting",
    "price": 24500,
    "originalPrice": 29500,
    "discountPercent": 17,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869939/kyraastyle/Insta_Img/Saree_Img3.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869983/kyraastyle/studio/swatches/embroidery_floral.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869912/kyraastyle/gallery/1778763523813_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Pink",
        "hex": "#E0A899"
      },
      {
        "name": "Rosy Nude",
        "hex": "#D8A39D"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this blush rose hand-painted floral saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious gossamer organza silk with water-based pigments, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Gossamer Organza Silk with Water-based Pigments",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Gossamer Organza Silk with Water-based Pigments"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Hand-painted Sheer Organza"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Festive",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-sar-04",
    "slug": "midnight-blue-sequin-draped-saree",
    "name": "Midnight Blue Sequin Draped Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Contemporary Pre-Draped Saree with Swirling Sequin Patterns",
    "price": 42000,
    "originalPrice": 50000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869877/kyraastyle/categories/sarees.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_organza.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869913/kyraastyle/gallery/1783086109987_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Midnight Blue",
        "hex": "#191970"
      },
      {
        "name": "Dark Navy",
        "hex": "#000080"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this midnight blue sequin draped saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious georgette with midnight metallic sequins, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Georgette with Midnight Metallic Sequins",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Georgette with Midnight Metallic Sequins"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Contemporary Pre-Draped Saree"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sar-05",
    "slug": "champagne-gold-tissue-metallic-saree",
    "name": "Champagne Gold Tissue Metallic Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Ultra-lightweight Metallic Tissue Silk Saree with Antique Border",
    "price": 48000,
    "originalPrice": 56000,
    "discountPercent": 14,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869963/kyraastyle/occasions/wedding.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869985/kyraastyle/studio/swatches/embroidery_zari.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869915/kyraastyle/gallery/1784286673091_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Muted Bronze",
        "hex": "#CD7F32"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this champagne gold tissue metallic saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious varanasi metallic handloom tissue, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Varanasi Metallic Handloom Tissue",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Varanasi Metallic Handloom Tissue"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Ultra-lightweight Metallic Tissue Silk Saree"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-sar-06",
    "slug": "mustard-patola-heritage-silk-saree",
    "name": "Mustard Patola Heritage Silk Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "PAULMI & HARSH",
    "subtitle": "Double Ikkat Patola Inspired Geometry on Lustrous Handloom Mulberry Silk",
    "price": 34000,
    "originalPrice": 40000,
    "discountPercent": 15,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869928/kyraastyle/Insta_Img/Ethnic2.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869987/kyraastyle/studio/swatches/fabric_raw_silk.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869916/kyraastyle/gallery/1785238003794_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Mustard Gold",
        "hex": "#E1AD01"
      },
      {
        "name": "Amber Rust",
        "hex": "#C04000"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this mustard patola heritage silk saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure mulberry handloom silk, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Mulberry Handloom Silk",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Mulberry Handloom Silk"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Double Ikkat Patola Inspired Geometry on Lustrous Handloom Mulberry Silk"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-sar-07",
    "slug": "ivory-pearl-resham-embroidered-saree",
    "name": "Ivory Pearl Resham Embroidered Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Ethereal Georgette Base Decorated with Soft Resham Thread and Beads",
    "price": 39500,
    "originalPrice": 46500,
    "discountPercent": 15,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869929/kyraastyle/Insta_Img/Ethnic3.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869984/kyraastyle/studio/swatches/embroidery_minimal.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869918/kyraastyle/gallery/1785935668153_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Cream",
        "hex": "#FFFFF0"
      },
      {
        "name": "Silver Sheen",
        "hex": "#C0C0C0"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this ivory pearl resham embroidered saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious viscose georgette with freshwater seed pearls, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Viscose Georgette with Freshwater Seed Pearls",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Viscose Georgette with Freshwater Seed Pearls"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Ethereal Georgette Base Decorated"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sar-08",
    "slug": "plum-chanderi-zari-border-saree",
    "name": "Plum Chanderi Zari Border Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "DEVNAAGRI",
    "subtitle": "Feather-light Chanderi Silk Saree with Handcrafted Scalloped Palla",
    "price": 22990,
    "originalPrice": 27500,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869927/kyraastyle/Insta_Img/Ethnic1.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_banarasi.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869920/kyraastyle/gallery/1787324593924_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Plum Wine",
        "hex": "#5A2A42"
      },
      {
        "name": "Magenta Zari",
        "hex": "#8B008B"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this plum chanderi zari border saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious traditional madhya pradesh chanderi silk, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Traditional Madhya Pradesh Chanderi Silk",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Traditional Madhya Pradesh Chanderi Silk"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Feather-light Chanderi Silk Saree"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Festive",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-sar-09",
    "slug": "teal-georgette-ruffled-pre-draped-saree",
    "name": "Teal Georgette Ruffled Pre-Draped Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Fluid Modern Drape with Tiered Cascading Ruffles & Embellished Belt",
    "price": 26800,
    "originalPrice": 32000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869933/kyraastyle/Insta_Img/salwar1.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_organza.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869922/kyraastyle/gallery/1788359220316_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Teal Blue",
        "hex": "#008080"
      },
      {
        "name": "Deep Cyan",
        "hex": "#008B8B"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this teal georgette ruffled pre-draped saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious lightweight poly-georgette with crystal clasp, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Lightweight Poly-Georgette with Crystal Clasp",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Lightweight Poly-Georgette with Crystal Clasp"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Fluid Modern Drape"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Sangeet",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-sar-10",
    "slug": "ruby-raw-silk-temple-border-saree",
    "name": "Ruby Raw Silk Temple Border Saree",
    "category": "sarees",
    "categoryTitle": "Sarees",
    "designer": "KYRAA ATELIER",
    "subtitle": "Classic South Handloom Raw Silk with Korvai Contrast Temple Zari",
    "price": 19990,
    "originalPrice": 24000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869828/kyraastyle/catalog/category-sarees.png",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869987/kyraastyle/studio/swatches/fabric_raw_silk.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869923/kyraastyle/gallery/1788798751230_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ruby Red",
        "hex": "#E0115F"
      },
      {
        "name": "Temple Gold",
        "hex": "#FFD700"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this ruby raw silk temple border saree exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious kanchipuram woven korvai raw silk, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Kanchipuram Woven Korvai Raw Silk",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Kanchipuram Woven Korvai Raw Silk"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Classic South Handloom Raw Silk"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-gwn-01",
    "slug": "ruby-heirloom-velvet-evening-gown",
    "name": "Ruby Heirloom Velvet Evening Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Architectural Structured Corset with Imperial Flared Silk Velvet Train",
    "price": 12990,
    "originalPrice": 16500,
    "discountPercent": 21,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869793/kyraastyle/bestsellers/newarrival2.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869792/kyraastyle/bestsellers/newarrival2-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869976/kyraastyle/studio/a_line_wine.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869925/kyraastyle/gallery/1790772297252_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ruby Velvet",
        "hex": "#9B111E"
      },
      {
        "name": "Crimson Night",
        "hex": "#800000"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this ruby heirloom velvet evening gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious micro velvet with silk satin trail, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Micro Velvet with Silk Satin Trail",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Micro Velvet with Silk Satin Trail"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Architectural Structured Corset"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-gwn-02",
    "slug": "midnight-sapphire-corset-couture-gown",
    "name": "Midnight Sapphire Corset Couture Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Full-length Ballgown with Intricate Crystal Corsetry & Tiered Crinoline",
    "price": 13990,
    "originalPrice": 17500,
    "discountPercent": 20,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869971/kyraastyle/studio/a_line_blue.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869926/kyraastyle/gallery/1791291609368_1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sapphire Blue",
        "hex": "#0F52BA"
      },
      {
        "name": "Cobalt Night",
        "hex": "#002060"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this midnight sapphire corset couture gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious italian satin & stiffened tulle, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Italian Satin & Stiffened Tulle",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Italian Satin & Stiffened Tulle"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Full-length Ballgown"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Reception",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-gwn-03",
    "slug": "champagne-gold-tissue-flared-gown",
    "name": "Champagne Gold Tissue Flared Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Sculpted Draped Silhouette with Regal Cape Sleeves in Liquid Tissue",
    "price": 125000,
    "originalPrice": 140000,
    "discountPercent": 11,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869880/kyraastyle/featured_designs/design_02_champagne_gown.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869974/kyraastyle/studio/a_line_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869959/kyraastyle/occasions/reception.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Sunlit Bronze",
        "hex": "#DAA520"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this champagne gold tissue flared gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious metallic tissue organza with micro crystals, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Metallic Tissue Organza with Micro Crystals",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Metallic Tissue Organza with Micro Crystals"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Sculpted Draped Silhouette"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-gwn-04",
    "slug": "lilac-whisper-cascading-organza-gown",
    "name": "Lilac Whisper Cascading Organza Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Multi-layered Asymmetric Organza Gown with Micro-Pearl Bodice",
    "price": 48000,
    "originalPrice": 54000,
    "discountPercent": 11,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869882/kyraastyle/featured_designs/design_04_lilac_organza.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/mahima_mahajan_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869804/kyraastyle/bestsellers/newarrival7.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Lilac Mist",
        "hex": "#C8A2C8"
      },
      {
        "name": "Lavender Sky",
        "hex": "#E6E6FA"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this lilac whisper cascading organza gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious glass organza & hand-embellished net, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Glass Organza & Hand-embellished Net",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Glass Organza & Hand-embellished Net"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Multi-layered Asymmetric Organza Gown"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Sangeet",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-gwn-05",
    "slug": "sunset-ochre-pleated-corset-gown",
    "name": "Sunset Ochre Pleated Corset Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Sunburst Sun-Ray Accordion Pleats in Ombre Gold & Burnt Ochre",
    "price": 52900,
    "originalPrice": 60000,
    "discountPercent": 12,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869883/kyraastyle/featured_designs/design_05_sunset_ochre.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869945/kyraastyle/new_arrivals/contrast_by_parth_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869832/kyraastyle/catalog/FUll_frocks.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sunset Ochre",
        "hex": "#CC7722"
      },
      {
        "name": "Warm Gold",
        "hex": "#D4AF37"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this sunset ochre pleated corset gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious micro-pleated crepe silk with gold foil trim, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Micro-pleated Crepe Silk with Gold Foil Trim",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Micro-pleated Crepe Silk with Gold Foil Trim"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Sunburst Sun-Ray Accordion Pleats in Ombre Gold & Burnt Ochre"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Cocktail",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-gwn-06",
    "slug": "blush-rose-ruffled-chiffon-gown",
    "name": "Blush Rose Ruffled Chiffon Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "RIDHI MEHRA",
    "subtitle": "Romantic Cascading Ruffles with Hand-Beaded French Lace Bodice",
    "price": 54000,
    "originalPrice": 60000,
    "discountPercent": 10,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869884/kyraastyle/featured_designs/design_06_blush_rose.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869951/kyraastyle/new_arrivals/ridhi_mehra_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869975/kyraastyle/studio/a_line_pink.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869958/kyraastyle/occasions/celebration_suits.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Rose",
        "hex": "#E0A899"
      },
      {
        "name": "Dusty Mauve",
        "hex": "#915C83"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this blush rose ruffled chiffon gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure chiffon silk & french chantilly lace, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Chiffon Silk & French Chantilly Lace",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Chiffon Silk & French Chantilly Lace"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Romantic Cascading Ruffles"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-gwn-07",
    "slug": "royal-plum-velvet-embroidered-gown",
    "name": "Royal Plum Velvet Embroidered Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "DEVNAAGRI",
    "subtitle": "Heavy Zardozi Motifs Spanning from Imperial Collar to Floor Sweep",
    "price": 64500,
    "originalPrice": 72000,
    "discountPercent": 10,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869886/kyraastyle/featured_designs/design_08_plum_velvet.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869960/kyraastyle/occasions/sangeet.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Royal Plum",
        "hex": "#5A2A42"
      },
      {
        "name": "Burgundy Velvet",
        "hex": "#800020"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this royal plum velvet embroidered gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure silk velvet with zari wire & dabka, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Silk Velvet with Zari Wire & Dabka",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Silk Velvet with Zari Wire & Dabka"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Heavy Zardozi Motifs Spanning from Imperial Collar to Floor Sweep"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-gwn-08",
    "slug": "emerald-couture-cape-sleeve-gown",
    "name": "Emerald Couture Cape Sleeve Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "PAULMI & HARSH",
    "subtitle": "Trailing Floor Cape with Hand-Guided Gold Ari Needlework",
    "price": 44000,
    "originalPrice": 52000,
    "discountPercent": 15,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869973/kyraastyle/studio/a_line_emerald.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869881/kyraastyle/featured_designs/design_03_emerald_anarkali.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869823/kyraastyle/catalog/category-full-frocks.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Forest Shimmer",
        "hex": "#014421"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this emerald couture cape sleeve gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious heavy georgette & sheer organza cape, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Heavy Georgette & Sheer Organza Cape",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Heavy Georgette & Sheer Organza Cape"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Trailing Floor Cape"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Cocktail",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-gwn-09",
    "slug": "ivory-crystal-embellished-trail-gown",
    "name": "Ivory Crystal Embellished Trail Gown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "ARJAN DUGAL",
    "subtitle": "Sleek Siren Silhouette Encrusted with Swarovski Crystal Sprays",
    "price": 58000,
    "originalPrice": 68000,
    "discountPercent": 15,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869974/kyraastyle/studio/a_line_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869873/kyraastyle/categories/gowns.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Silk",
        "hex": "#FFFFF0"
      },
      {
        "name": "Pure Crystal",
        "hex": "#F8F8FF"
      }
    ],
    "description": "An exquisite couture creation by ARJAN DUGAL, this ivory crystal embellished trail gown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious stretch satin & crystal-studded net, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Stretch Satin & Crystal-Studded Net",
    "details": [
      "Signature artisanal couture design by ARJAN DUGAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Stretch Satin & Crystal-Studded Net"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Sleek Siren Silhouette Encrusted"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-gwn-10",
    "slug": "noir-silk-corset-reception-ballgown",
    "name": "Noir Silk Corset Reception Ballgown",
    "category": "gowns",
    "categoryTitle": "Gowns",
    "designer": "KYRAA ATELIER",
    "subtitle": "Dramatic Black Satin Gown with Sculptural Sweetheart Bustier",
    "price": 36500,
    "originalPrice": 44000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869789/kyraastyle/bestsellers/newarrival1.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869788/kyraastyle/bestsellers/newarrival1-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869872/kyraastyle/categories/dresses.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Jet Black",
        "hex": "#0A0A0A"
      },
      {
        "name": "Onyx Sheen",
        "hex": "#353839"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this noir silk corset reception ballgown exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious duchess satin & built-in boned bustier, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Duchess Satin & Built-in Boned Bustier",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Duchess Satin & Built-in Boned Bustier"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Dramatic Black Satin Gown"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-drs-01",
    "slug": "amber-sunset-pleated-midi-dress",
    "name": "Amber Sunset Pleated Midi Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Midi Length Cocktail Dress with Sunburst Knife Pleats & Gold Belt",
    "price": 18500,
    "originalPrice": 22000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869946/kyraastyle/new_arrivals/contrast_by_parth_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869945/kyraastyle/new_arrivals/contrast_by_parth_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869868/kyraastyle/catalog/Short_Tops.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Amber Sunset",
        "hex": "#FF7E00"
      },
      {
        "name": "Ochre Gold",
        "hex": "#CC7722"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this amber sunset pleated midi dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pleated georgette & metal buckle trim, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pleated Georgette & Metal Buckle Trim",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pleated Georgette & Metal Buckle Trim"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Midi Length Cocktail Dress"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Cocktail",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-drs-02",
    "slug": "forest-emerald-hand-painted-maxi-dress",
    "name": "Forest Emerald Hand-Painted Maxi Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "PAULMI & HARSH",
    "subtitle": "Flowing Crepe Silk Maxi with Hand-Brushed Botanical Flora",
    "price": 16990,
    "originalPrice": 20500,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869802/kyraastyle/bestsellers/newarrival6.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869800/kyraastyle/bestsellers/newarrival6-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869941/kyraastyle/Insta_Img/top2.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Leaf",
        "hex": "#1B4D3E"
      },
      {
        "name": "Sage Mist",
        "hex": "#9CAF88"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this forest emerald hand-painted maxi dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure crepe silk with artisanal botanical motifs, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Crepe Silk with Artisanal Botanical Motifs",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Crepe Silk with Artisanal Botanical Motifs"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Flowing Crepe Silk Maxi"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-drs-03",
    "slug": "blush-tiered-georgette-fluted-dress",
    "name": "Blush Tiered Georgette Fluted Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "RIDHI MEHRA",
    "subtitle": "Tiered Silhouette with Delicate Ruffle Trim and Pearl Button Placket",
    "price": 19400,
    "originalPrice": 23500,
    "discountPercent": 17,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869952/kyraastyle/new_arrivals/ridhi_mehra_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869951/kyraastyle/new_arrivals/ridhi_mehra_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869942/kyraastyle/Insta_Img/top3.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Pink",
        "hex": "#E0A899"
      },
      {
        "name": "Soft Peach",
        "hex": "#FFDAB9"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this blush tiered georgette fluted dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious layered viscose georgette with mother-of-pearl buttons, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Layered Viscose Georgette with Mother-of-Pearl Buttons",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Layered Viscose Georgette with Mother-of-Pearl Buttons"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tiered Silhouette"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Casual",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-drs-04",
    "slug": "ivory-resham-embroidered-fit-flare-dress",
    "name": "Ivory Resham Embroidered Fit & Flare Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "DEVNAAGRI",
    "subtitle": "Fitted Bustier Flowing into an A-Line Skirt with Tone-on-Tone Stitching",
    "price": 15800,
    "originalPrice": 19000,
    "discountPercent": 17,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/devnaagri_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869829/kyraastyle/catalog/category-short-tops.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Cream",
        "hex": "#FFFFF0"
      },
      {
        "name": "Sand Dune",
        "hex": "#C2B280"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this ivory resham embroidered fit & flare dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious chanderi cotton-silk with fine resham needlework, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Chanderi Cotton-Silk with Fine Resham Needlework",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Chanderi Cotton-Silk with Fine Resham Needlework"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Fitted Bustier Flowing into an A-Line Skirt"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Evening",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-drs-05",
    "slug": "midnight-indigo-angrakha-wrap-dress",
    "name": "Midnight Indigo Angrakha Wrap Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "KYRAA ATELIER",
    "subtitle": "Wrap-around Silhouette with Handloom Border and Beaded Drawstring",
    "price": 11490,
    "originalPrice": 14000,
    "discountPercent": 18,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869787/kyraastyle/bestsellers/ice-blue-unstitched.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869786/kyraastyle/bestsellers/ice-blue-unstitched-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869789/kyraastyle/bestsellers/newarrival1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Indigo Blue",
        "hex": "#3F00FF"
      },
      {
        "name": "Midnight Ink",
        "hex": "#000080"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this midnight indigo angrakha wrap dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handspun khadi silk with natural indigo dyes, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handspun Khadi Silk with Natural Indigo Dyes",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handspun Khadi Silk with Natural Indigo Dyes"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Wrap-around Silhouette"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Casual",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-drs-06",
    "slug": "crimson-silk-cape-jacket-dress",
    "name": "Crimson Silk Cape Jacket Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Inner Sheath Dress Layered with a Detachable Embroidered Silk Cape",
    "price": 28000,
    "originalPrice": 34000,
    "discountPercent": 18,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869954/kyraastyle/new_arrivals/tarun_tahiliani_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869962/kyraastyle/occasions/shades_of_celebration.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Wine",
        "hex": "#990000"
      },
      {
        "name": "Rosewood",
        "hex": "#65000B"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this crimson silk cape jacket dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious habotai silk inner with sheer chiffon cape, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Habotai Silk Inner with Sheer Chiffon Cape",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Habotai Silk Inner with Sheer Chiffon Cape"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Inner Sheath Dress Layered"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-drs-07",
    "slug": "lilac-organza-corset-slip-dress",
    "name": "Lilac Organza Corset Slip Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Corseted Sheer Outer Dress Layered Over a Silk Crepe Under-slip",
    "price": 22500,
    "originalPrice": 27000,
    "discountPercent": 17,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869804/kyraastyle/bestsellers/newarrival7.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869803/kyraastyle/bestsellers/newarrival7-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869949/kyraastyle/new_arrivals/mahima_mahajan_model.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Lilac Pastel",
        "hex": "#C8A2C8"
      },
      {
        "name": "Wisteria",
        "hex": "#C9A0DC"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this lilac organza corset slip dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious crisp glass organza & italian silk crepe, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Crisp Glass Organza & Italian Silk Crepe",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Crisp Glass Organza & Italian Silk Crepe"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Corseted Sheer Outer Dress Layered Over a Silk Crepe Under-slip"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Cocktail",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-drs-08",
    "slug": "teal-chanderi-asymmetrical-hem-dress",
    "name": "Teal Chanderi Asymmetrical Hem Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "RITU KUMAR",
    "subtitle": "High-low Hemline with Traditional Handblock Print & Gota Accents",
    "price": 17800,
    "originalPrice": 21500,
    "discountPercent": 17,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869785/kyraastyle/bestsellers/green-unstitched.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869784/kyraastyle/bestsellers/green-unstitched-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869820/kyraastyle/catalog/category-anarkali-suits.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Teal Sea",
        "hex": "#008080"
      },
      {
        "name": "Peacock Mint",
        "hex": "#3EB489"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this teal chanderi asymmetrical hem dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handloom chanderi with metallic threaded border, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handloom Chanderi with Metallic Threaded Border",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handloom Chanderi with Metallic Threaded Border"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "High-low Hemline"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-drs-09",
    "slug": "golden-metallic-tissue-tunic-dress",
    "name": "Golden Metallic Tissue Tunic Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "ARJAN DUGAL",
    "subtitle": "Straight-cut Modern Tunic Dress with Stand Collar & Concealed Placket",
    "price": 14200,
    "originalPrice": 17000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869944/kyraastyle/new_arrivals/arjan_dugal_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Golden Tissue",
        "hex": "#D4AF37"
      },
      {
        "name": "Sand Dune",
        "hex": "#C2B280"
      }
    ],
    "description": "An exquisite couture creation by ARJAN DUGAL, this golden metallic tissue tunic dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious tissue silk with fine cotton voile underlining, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Tissue Silk with Fine Cotton Voile Underlining",
    "details": [
      "Signature artisanal couture design by ARJAN DUGAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Tissue Silk with Fine Cotton Voile Underlining"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Straight-cut Modern Tunic Dress"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Evening",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-drs-10",
    "slug": "plum-velvet-embroidered-cocktail-dress",
    "name": "Plum Velvet Embroidered Cocktail Dress",
    "category": "dresses",
    "categoryTitle": "Dresses",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Tailored Mini-to-Midi Velvet Dress with Gold Thread Floral Embroidery",
    "price": 24000,
    "originalPrice": 29000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869956/kyraastyle/new_arrivals/varun_chakkilam_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869955/kyraastyle/new_arrivals/varun_chakkilam_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Plum Berry",
        "hex": "#5A2A42"
      },
      {
        "name": "Burgundy",
        "hex": "#800020"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this plum velvet embroidered cocktail dress exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious plush silk velvet with cutdana accents, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Plush Silk Velvet with Cutdana Accents",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Plush Silk Velvet with Cutdana Accents"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tailored Mini-to-Midi Velvet Dress"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Cocktail",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sha-01",
    "slug": "peacock-blue-embellished-sharara-set",
    "name": "Peacock Blue Embellished Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Multi-tiered Gathered Sharara with Sequinned Peplum Top & Net Veil",
    "price": 32500,
    "originalPrice": 38500,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869878/kyraastyle/categories/sharara_sets.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869985/kyraastyle/studio/swatches/embroidery_zari.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869865/kyraastyle/catalog/Salwar_Suits.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Peacock Blue",
        "hex": "#004953"
      },
      {
        "name": "Midnight Cyan",
        "hex": "#003153"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this peacock blue embellished sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure georgette with silver sequins & shishadur work, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Georgette with Silver Sequins & Shishadur Work",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Georgette with Silver Sequins & Shishadur Work"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Multi-tiered Gathered Sharara"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Sangeet",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sha-02",
    "slug": "maroon-velvet-zardozi-peplum-sharara-set",
    "name": "Maroon Velvet Zardozi Peplum Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "DEVNAAGRI",
    "subtitle": "Plush Micro-Velvet Short Kurti with Heavy Zardozi and Brocade Pants",
    "price": 38000,
    "originalPrice": 45000,
    "discountPercent": 16,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869811/kyraastyle/bestsellers/pink-salwar-suit.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869810/kyraastyle/bestsellers/pink-salwar-suit-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869958/kyraastyle/occasions/celebration_suits.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Maroon Velvet",
        "hex": "#800000"
      },
      {
        "name": "Wine Glow",
        "hex": "#581845"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this maroon velvet zardozi peplum sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious micro velvet & pure silk brocade, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Micro Velvet & Pure Silk Brocade",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Micro Velvet & Pure Silk Brocade"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Plush Micro-Velvet Short Kurti"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-sha-03",
    "slug": "champagne-gota-patti-layered-sharara-set",
    "name": "Champagne Gota Patti Layered Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Tissue Silk Peplum Kurti Paired with 3-Tier Handcrafted Gota Sharara",
    "price": 46000,
    "originalPrice": 54000,
    "discountPercent": 15,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869798/kyraastyle/bestsellers/newarrival5-cloth.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869957/kyraastyle/occasions/bridesmaid_collective.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Warm Sand",
        "hex": "#E6BE8A"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this champagne gota patti layered sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious tissue silk & lappe gota detailing, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Tissue Silk & Lappe Gota Detailing",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Tissue Silk & Lappe Gota Detailing"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tissue Silk Peplum Kurti Paired"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sha-04",
    "slug": "emerald-mirrored-chanderi-sharara-set",
    "name": "Emerald Mirrored Chanderi Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "PAULMI & HARSH",
    "subtitle": "Vibrant Green Chanderi Silk with Foil Mirrorwork and Scalloped Lace",
    "price": 28990,
    "originalPrice": 34500,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869795/kyraastyle/bestsellers/newarrival3.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869794/kyraastyle/bestsellers/newarrival3-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869826/kyraastyle/catalog/category-salwar-suits.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Mint Glaze",
        "hex": "#A2E8DD"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this emerald mirrored chanderi sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handspun chanderi with metal mirror applique, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handspun Chanderi with Metal Mirror Applique",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handspun Chanderi with Metal Mirror Applique"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Vibrant Green Chanderi Silk"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-sha-05",
    "slug": "blush-pink-floral-printed-sharara-suit",
    "name": "Blush Pink Floral Printed Sharara Suit",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Lightweight Crepe Sharara with Blooming Floral Graphics & Pearl Border",
    "price": 26500,
    "originalPrice": 31500,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869806/kyraastyle/bestsellers/newarrival8.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869805/kyraastyle/bestsellers/newarrival8-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869936/kyraastyle/Insta_Img/salwar3.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Rose",
        "hex": "#E0A899"
      },
      {
        "name": "Baby Pink",
        "hex": "#F4C2C2"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this blush pink floral printed sharara suit exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious mulberry crepe silk & chiffon dupatta, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Mulberry Crepe Silk & Chiffon Dupatta",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Mulberry Crepe Silk & Chiffon Dupatta"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Lightweight Crepe Sharara"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Sangeet",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-sha-06",
    "slug": "mustard-bandhani-georgette-sharara-set",
    "name": "Mustard Bandhani Georgette Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "RITU KUMAR",
    "subtitle": "Authentic Kutch Bandhani Print with Zari Hand Embroidery on Yoke",
    "price": 24000,
    "originalPrice": 29000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869928/kyraastyle/Insta_Img/Ethnic2.avif",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869986/kyraastyle/studio/swatches/fabric_banarasi.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869878/kyraastyle/categories/sharara_sets.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Mustard Gold",
        "hex": "#E1AD01"
      },
      {
        "name": "Turmeric",
        "hex": "#FFC40C"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this mustard bandhani georgette sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious georgette with hand-knotted bandhani craft, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Georgette with Hand-knotted Bandhani Craft",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Georgette with Hand-knotted Bandhani Craft"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Authentic Kutch Bandhani Print"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Festive",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-sha-07",
    "slug": "ivory-pearl-tulle-scalloped-sharara-set",
    "name": "Ivory Pearl Tulle Scalloped Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Tulle Overlay Sharara with Delicate Seed Pearl Embroidery Throughout",
    "price": 36000,
    "originalPrice": 43000,
    "discountPercent": 16,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869813/kyraastyle/bestsellers/white-kurti-set.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869812/kyraastyle/bestsellers/white-kurti-set-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869830/kyraastyle/catalog/chudi.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Pearl",
        "hex": "#FFFFF0"
      },
      {
        "name": "Oyster Shell",
        "hex": "#D3D3D3"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this ivory pearl tulle scalloped sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious french tulle with shimmer crepe lining, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "French Tulle with Shimmer Crepe Lining",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "French Tulle with Shimmer Crepe Lining"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tulle Overlay Sharara"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-sha-08",
    "slug": "wine-resham-worked-short-kurti-sharara",
    "name": "Wine Resham Worked Short Kurti Sharara",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "RIDHI MEHRA",
    "subtitle": "Deep Wine Georgette Ensemble with Contrast Antique Gold Threading",
    "price": 29500,
    "originalPrice": 35000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869790/kyraastyle/bestsellers/newarrival10-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869793/kyraastyle/bestsellers/newarrival2.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Wine Plum",
        "hex": "#5A2A42"
      },
      {
        "name": "Oxblood",
        "hex": "#4A0404"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this wine resham worked short kurti sharara exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious viscose georgette with resham threadwork, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Viscose Georgette with Resham Threadwork",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Viscose Georgette with Resham Threadwork"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Deep Wine Georgette Ensemble"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-sha-09",
    "slug": "teal-tissue-embroidered-flare-sharara",
    "name": "Teal Tissue Embroidered Flare Sharara",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Liquid Sheen Tissue Fabric Tailored with Extra Wide Flared Hem",
    "price": 27800,
    "originalPrice": 33000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869802/kyraastyle/bestsellers/newarrival6.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869800/kyraastyle/bestsellers/newarrival6-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869785/kyraastyle/bestsellers/green-unstitched.webp"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Teal Sheen",
        "hex": "#008080"
      },
      {
        "name": "Peacock Green",
        "hex": "#005F5F"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this teal tissue embroidered flare sharara exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious metallic tissue with dabka & sequins, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Metallic Tissue with Dabka & Sequins",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Metallic Tissue with Dabka & Sequins"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Liquid Sheen Tissue Fabric Tailored"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Cocktail",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-sha-10",
    "slug": "golden-sunburst-crinkled-sharara-set",
    "name": "Golden Sunburst Crinkled Sharara Set",
    "category": "sharara-sets",
    "categoryTitle": "Sharara Sets",
    "designer": "KYRAA ATELIER",
    "subtitle": "Crinkled Georgette Bottoms with Sleeveless Embroidered Bustier Top",
    "price": 16990,
    "originalPrice": 21000,
    "discountPercent": 19,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869798/kyraastyle/bestsellers/newarrival5-cloth.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869821/kyraastyle/catalog/category-chudi.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Golden Yellow",
        "hex": "#FFD700"
      },
      {
        "name": "Honey Bronze",
        "hex": "#CD7F32"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this golden sunburst crinkled sharara set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious micro-crinkled georgette & raw silk blouse, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Micro-crinkled Georgette & Raw Silk Blouse",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Micro-crinkled Georgette & Raw Silk Blouse"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Crinkled Georgette Bottoms"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Sangeet",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-ana-01",
    "slug": "emerald-garden-hand-embroidered-anarkali",
    "name": "Emerald Garden Hand-Embroidered Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "PAULMI & HARSH",
    "subtitle": "Full-length Pure Raw Silk Anarkali with 28 Kalis & Gold Dabka Yoke",
    "price": 11490,
    "originalPrice": 14200,
    "discountPercent": 19,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869795/kyraastyle/bestsellers/newarrival3.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869794/kyraastyle/bestsellers/newarrival3-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869966/kyraastyle/studio/anarkali_emerald.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869881/kyraastyle/featured_designs/design_03_emerald_anarkali.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Forest Fern",
        "hex": "#4F7942"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this emerald garden hand-embroidered anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious handloom raw silk & chiffon dupatta, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Handloom Raw Silk & Chiffon Dupatta",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Handloom Raw Silk & Chiffon Dupatta"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Full-length Pure Raw Silk Anarkali"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Festive",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ana-02",
    "slug": "teal-blossom-chanderi-silk-anarkali",
    "name": "Teal Blossom Chanderi Silk Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "RIDHI MEHRA",
    "subtitle": "Breezy Handloom Chanderi with Resham Floral Threadwork and Organza Dupatta",
    "price": 10990,
    "originalPrice": 13500,
    "discountPercent": 19,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869802/kyraastyle/bestsellers/newarrival6.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869800/kyraastyle/bestsellers/newarrival6-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869933/kyraastyle/Insta_Img/salwar1.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Teal Blossom",
        "hex": "#008080"
      },
      {
        "name": "Aqua Marine",
        "hex": "#7FFFD4"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this teal blossom chanderi silk anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious varanasi chanderi silk with zari butis, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Varanasi Chanderi Silk with Zari Butis",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Varanasi Chanderi Silk with Zari Butis"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Breezy Handloom Chanderi"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-ana-03",
    "slug": "plum-royale-zardozi-velvet-anarkali",
    "name": "Plum Royale Zardozi Velvet Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "RITU KUMAR",
    "subtitle": "Royal Plum Velvet Bodice with Kalidar Georgette Flare and Zari Shawl",
    "price": 13490,
    "originalPrice": 16800,
    "discountPercent": 20,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869790/kyraastyle/bestsellers/newarrival10-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869969/kyraastyle/studio/anarkali_wine.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869886/kyraastyle/featured_designs/design_08_plum_velvet.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Royal Plum",
        "hex": "#5A2A42"
      },
      {
        "name": "Burgundy",
        "hex": "#800020"
      }
    ],
    "description": "An exquisite couture creation by RITU KUMAR, this plum royale zardozi velvet anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious silk velvet & georgette with antique gold zari, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Silk Velvet & Georgette with Antique Gold Zari",
    "details": [
      "Signature artisanal couture design by RITU KUMAR.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Silk Velvet & Georgette with Antique Gold Zari"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Royal Plum Velvet Bodice"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Wedding",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ana-04",
    "slug": "crimson-heritage-marodi-kalidar-anarkali",
    "name": "Crimson Heritage Marodi Kalidar Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Bridal Quality Silk Anarkali with Marodi Gold Thread and Heavy Border",
    "price": 46500,
    "originalPrice": 55000,
    "discountPercent": 15,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869954/kyraastyle/new_arrivals/tarun_tahiliani_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869970/kyraastyle/studio/anarkali_wine_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869879/kyraastyle/featured_designs/design_01_crimson_lehenga.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Red",
        "hex": "#990000"
      },
      {
        "name": "Kumkum Gold",
        "hex": "#E32636"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this crimson heritage marodi kalidar anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure raw silk with hand-twisted gold wire, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Raw Silk with Hand-Twisted Gold Wire",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Raw Silk with Hand-Twisted Gold Wire"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Bridal Quality Silk Anarkali"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Wedding",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-ana-05",
    "slug": "champagne-tissue-corset-anarkali-suit",
    "name": "Champagne Tissue Corset Anarkali Suit",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Contemporary Corset Fit Anarkali with Fluid Golden Tissue Gown Flare",
    "price": 39000,
    "originalPrice": 46000,
    "discountPercent": 15,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869880/kyraastyle/featured_designs/design_02_champagne_gown.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869955/kyraastyle/new_arrivals/varun_chakkilam_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869967/kyraastyle/studio/anarkali_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869815/kyraastyle/catalog/Anarkali_Suits.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne",
        "hex": "#F7E7CE"
      },
      {
        "name": "Soft Gold",
        "hex": "#E6BE8A"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this champagne tissue corset anarkali suit exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious metallic handloom tissue with pearl embellishments, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Metallic Handloom Tissue with Pearl Embellishments",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Metallic Handloom Tissue with Pearl Embellishments"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Contemporary Corset Fit Anarkali"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ana-06",
    "slug": "blush-rose-embroidered-flared-anarkali",
    "name": "Blush Rose Embroidered Flared Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Pastel Powder Pink with Tone-on-Tone Threadwork and Scalloped Veil",
    "price": 28500,
    "originalPrice": 34000,
    "discountPercent": 16,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869968/kyraastyle/studio/anarkali_pink.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/mahima_mahajan_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869884/kyraastyle/featured_designs/design_06_blush_rose.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Rose",
        "hex": "#E0A899"
      },
      {
        "name": "Pastel Pink",
        "hex": "#FFD1DC"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this blush rose embroidered flared anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious flowing georgette & tulle dupatta, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Flowing Georgette & Tulle Dupatta",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Flowing Georgette & Tulle Dupatta"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Pastel Powder Pink"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Sangeet",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-ana-07",
    "slug": "ivory-chikankari-mukaish-work-anarkali",
    "name": "Ivory Chikankari Mukaish Work Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "DEVNAAGRI",
    "subtitle": "Handcrafted Lucknowi Chikankari Motifs Enriched with Silver Mukaish",
    "price": 34000,
    "originalPrice": 40000,
    "discountPercent": 15,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869967/kyraastyle/studio/anarkali_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869871/kyraastyle/categories/anarkalis.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory White",
        "hex": "#FFFFF0"
      },
      {
        "name": "Silver Cream",
        "hex": "#F5F5DC"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this ivory chikankari mukaish work anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure georgette with authentic hand chikankari, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Georgette with Authentic Hand Chikankari",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Georgette with Authentic Hand Chikankari"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Handcrafted Lucknowi Chikankari Motifs Enriched"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-ana-08",
    "slug": "midnight-navy-raw-silk-regal-anarkali",
    "name": "Midnight Navy Raw Silk Regal Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Deep Midnight Blue Silhouette Adorned with Stars of Cutdana & Crystals",
    "price": 42000,
    "originalPrice": 50000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869965/kyraastyle/studio/anarkali_blue.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869885/kyraastyle/featured_designs/design_07_midnight_sapphire.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Midnight Blue",
        "hex": "#191970"
      },
      {
        "name": "Cobalt",
        "hex": "#0047AB"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this midnight navy raw silk regal anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious raw silk & soft crinoline lining, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Raw Silk & Soft Crinoline Lining",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Raw Silk & Soft Crinoline Lining"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Deep Midnight Blue Silhouette Adorned"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Evening",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-ana-09",
    "slug": "saffron-yellow-gotawork-festive-anarkali",
    "name": "Saffron Yellow Gotawork Festive Anarkali",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Bright Festive Saffron Shade with Layered Geometric Gota Borders",
    "price": 21500,
    "originalPrice": 26000,
    "discountPercent": 17,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869798/kyraastyle/bestsellers/newarrival5-cloth.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869883/kyraastyle/featured_designs/design_05_sunset_ochre.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Saffron Gold",
        "hex": "#F4C430"
      },
      {
        "name": "Marigold",
        "hex": "#FF9933"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this saffron yellow gotawork festive anarkali exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious mulmul silk with gold gota lappe, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Mulmul Silk with Gold Gota Lappe",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Mulmul Silk with Gold Gota Lappe"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Bright Festive Saffron Shade"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Festive",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-ana-10",
    "slug": "sage-green-organza-fluted-anarkali-set",
    "name": "Sage Green Organza Fluted Anarkali Set",
    "category": "anarkalis",
    "categoryTitle": "Anarkalis",
    "designer": "KYRAA ATELIER",
    "subtitle": "Lightweight Organza Kalis with Hand-Finished Micro Sequins on Yoke",
    "price": 14990,
    "originalPrice": 18500,
    "discountPercent": 19,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869785/kyraastyle/bestsellers/green-unstitched.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869784/kyraastyle/bestsellers/green-unstitched-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869820/kyraastyle/catalog/category-anarkali-suits.png"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sage Green",
        "hex": "#9CAF88"
      },
      {
        "name": "Pistachio",
        "hex": "#93C572"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this sage green organza fluted anarkali set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious glass organza & mulberry silk bodice, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Glass Organza & Mulberry Silk Bodice",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Glass Organza & Mulberry Silk Bodice"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Lightweight Organza Kalis"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Festive",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-iw-01",
    "slug": "midnight-sapphire-draped-cape-pant-set",
    "name": "Midnight Sapphire Draped Cape Pant Set",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "SEEMA GUJRAL",
    "subtitle": "Couture Georgette Cape with Hand-Sequinned Bustier and Tailored Pants",
    "price": 36000,
    "originalPrice": 43000,
    "discountPercent": 16,
    "rating": 5.0,
    "reviewsCount": 42,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869874/kyraastyle/categories/indo_western.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869885/kyraastyle/featured_designs/design_07_midnight_sapphire.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869924/kyraastyle/gallery/1788940496674_swedsa1.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Sapphire Blue",
        "hex": "#0F52BA"
      },
      {
        "name": "Navy Black",
        "hex": "#000080"
      }
    ],
    "description": "An exquisite couture creation by SEEMA GUJRAL, this midnight sapphire draped cape pant set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious silk georgette & stretch crepe with sequins, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Silk Georgette & Stretch Crepe with Sequins",
    "details": [
      "Signature artisanal couture design by SEEMA GUJRAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Silk Georgette & Stretch Crepe with Sequins"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Couture Georgette Cape"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Cocktail",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-iw-02",
    "slug": "crimson-silk-corset-dhoti-pant-duo",
    "name": "Crimson Silk Corset Dhoti Pant Duo",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "TARUN TAHILIANI",
    "subtitle": "Structured Zardozi Corset with Pre-Draped Cowl Silk Dhoti Pants",
    "price": 42500,
    "originalPrice": 50000,
    "discountPercent": 15,
    "rating": 4.9,
    "reviewsCount": 59,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869954/kyraastyle/new_arrivals/tarun_tahiliani_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869953/kyraastyle/new_arrivals/tarun_tahiliani_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869793/kyraastyle/bestsellers/newarrival2.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Crimson Red",
        "hex": "#990000"
      },
      {
        "name": "Gold Scarlet",
        "hex": "#FF2400"
      }
    ],
    "description": "An exquisite couture creation by TARUN TAHILIANI, this crimson silk corset dhoti pant duo exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious pure raw silk with hand-embellished metal boning, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Pure Raw Silk with Hand-embellished Metal Boning",
    "details": [
      "Signature artisanal couture design by TARUN TAHILIANI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Pure Raw Silk with Hand-embellished Metal Boning"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Structured Zardozi Corset"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Reception",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-iw-03",
    "slug": "emerald-organza-asymmetrical-jacket-set",
    "name": "Emerald Organza Asymmetrical Jacket Set",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "RIDHI MEHRA",
    "subtitle": "High-Low Sheer Organza Jacket Layered Over Embellished Trousers",
    "price": 31000,
    "originalPrice": 37000,
    "discountPercent": 16,
    "rating": 4.8,
    "reviewsCount": 76,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869973/kyraastyle/studio/a_line_emerald.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869951/kyraastyle/new_arrivals/ridhi_mehra_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869905/kyraastyle/gallery/1764257842151_DSC060281.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Emerald Green",
        "hex": "#1B4D3E"
      },
      {
        "name": "Jade Velvet",
        "hex": "#00A86B"
      }
    ],
    "description": "An exquisite couture creation by RIDHI MEHRA, this emerald organza asymmetrical jacket set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious organza silk & crepe cigarette trousers, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Organza Silk & Crepe Cigarette Trousers",
    "details": [
      "Signature artisanal couture design by RIDHI MEHRA.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Organza Silk & Crepe Cigarette Trousers"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "High-Low Sheer Organza Jacket Layered Over Embellished Trousers"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Sangeet",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-iw-04",
    "slug": "ivory-pre-draped-saree-with-belted-blazer",
    "name": "Ivory Pre-Draped Saree with Belted Blazer",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "VARUN CHAKKILAM",
    "subtitle": "Innovative Saree-Tuxedo Fusion with Embroidered Lapels & Metal Belt",
    "price": 38500,
    "originalPrice": 46000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 93,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869974/kyraastyle/studio/a_line_ivory.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869955/kyraastyle/new_arrivals/varun_chakkilam_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869813/kyraastyle/bestsellers/white-kurti-set.webp"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Ivory Pearl",
        "hex": "#FFFFF0"
      },
      {
        "name": "Polished Silver",
        "hex": "#C0C0C0"
      }
    ],
    "description": "An exquisite couture creation by VARUN CHAKKILAM, this ivory pre-draped saree with belted blazer exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious georgette drape with structured silk wool tuxedo, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Georgette Drape with Structured Silk Wool Tuxedo",
    "details": [
      "Signature artisanal couture design by VARUN CHAKKILAM.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Georgette Drape with Structured Silk Wool Tuxedo"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Innovative Saree-Tuxedo Fusion"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Cocktail",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-iw-05",
    "slug": "mustard-ochre-flared-culottes-cape-set",
    "name": "Mustard Ochre Flared Culottes Cape Set",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "CONTRAST BY PARTH",
    "subtitle": "Modern Fusion Silhouette with Hand-Printed Organza Floating Cape",
    "price": 27000,
    "originalPrice": 32500,
    "discountPercent": 17,
    "rating": 5.0,
    "reviewsCount": 110,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869946/kyraastyle/new_arrivals/contrast_by_parth_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869945/kyraastyle/new_arrivals/contrast_by_parth_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Mustard Ochre",
        "hex": "#E1AD01"
      },
      {
        "name": "Burnt Gold",
        "hex": "#CC7722"
      }
    ],
    "description": "An exquisite couture creation by CONTRAST BY PARTH, this mustard ochre flared culottes cape set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious fine silk crepe & sheer floating cape, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Fine Silk Crepe & Sheer Floating Cape",
    "details": [
      "Signature artisanal couture design by CONTRAST BY PARTH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Fine Silk Crepe & Sheer Floating Cape"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Modern Fusion Silhouette"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Festive",
    "tag": "NEW ARRIVAL"
  },
  {
    "id": "kyraa-iw-06",
    "slug": "blush-ruffled-dupatta-jumpsuit",
    "name": "Blush Ruffled Dupatta Jumpsuit",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "MAHIMA MAHAJAN",
    "subtitle": "Tailored Crepe Silk Jumpsuit with Integrated Ruffled Palla Drape",
    "price": 24990,
    "originalPrice": 30000,
    "discountPercent": 17,
    "rating": 4.9,
    "reviewsCount": 127,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869975/kyraastyle/studio/a_line_pink.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869948/kyraastyle/new_arrivals/mahima_mahajan_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869806/kyraastyle/bestsellers/newarrival8.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Blush Pink",
        "hex": "#E0A899"
      },
      {
        "name": "Rose Sand",
        "hex": "#B76E79"
      }
    ],
    "description": "An exquisite couture creation by MAHIMA MAHAJAN, this blush ruffled dupatta jumpsuit exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious mulberry crepe with georgette ruffles, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Mulberry Crepe with Georgette Ruffles",
    "details": [
      "Signature artisanal couture design by MAHIMA MAHAJAN.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Mulberry Crepe with Georgette Ruffles"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Tailored Crepe Silk Jumpsuit"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Evening",
    "tag": "READY TO SHIP"
  },
  {
    "id": "kyraa-iw-07",
    "slug": "champagne-metallic-corset-slit-skirt",
    "name": "Champagne Metallic Corset Slit Skirt",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "ARJAN DUGAL",
    "subtitle": "Draped Cocktail Skirt with Thigh-High Slit and Jewel-Encrusted Corset",
    "price": 34000,
    "originalPrice": 40000,
    "discountPercent": 15,
    "rating": 4.8,
    "reviewsCount": 144,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869944/kyraastyle/new_arrivals/arjan_dugal_model.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869943/kyraastyle/new_arrivals/arjan_dugal_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869880/kyraastyle/featured_designs/design_02_champagne_gown.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Champagne Gold",
        "hex": "#F7E7CE"
      },
      {
        "name": "Gilded Platinum",
        "hex": "#E5E4E2"
      }
    ],
    "description": "An exquisite couture creation by ARJAN DUGAL, this champagne metallic corset slit skirt exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious liquid metallic lurex & hand-sewn crystals, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Liquid Metallic Lurex & Hand-Sewn Crystals",
    "details": [
      "Signature artisanal couture design by ARJAN DUGAL.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Liquid Metallic Lurex & Hand-Sewn Crystals"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Draped Cocktail Skirt"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Reception",
    "tag": "TRENDING"
  },
  {
    "id": "kyraa-iw-08",
    "slug": "teal-mirrorwork-crop-top-palazzo-cape",
    "name": "Teal Mirrorwork Crop Top Palazzo Cape",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "PAULMI & HARSH",
    "subtitle": "Three-Piece Fusion Set with Extensive Mirror Work and Flared Pants",
    "price": 28500,
    "originalPrice": 34000,
    "discountPercent": 16,
    "rating": 4.7,
    "reviewsCount": 161,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869802/kyraastyle/bestsellers/newarrival6.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869800/kyraastyle/bestsellers/newarrival6-cloth.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869940/kyraastyle/Insta_Img/top1.avif"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Teal Blue",
        "hex": "#008080"
      },
      {
        "name": "Ocean Cyan",
        "hex": "#005F5F"
      }
    ],
    "description": "An exquisite couture creation by PAULMI & HARSH, this teal mirrorwork crop top palazzo cape exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious georgette with silver shishadur & silk crepe, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Georgette with Silver Shishadur & Silk Crepe",
    "details": [
      "Signature artisanal couture design by PAULMI & HARSH.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Georgette with Silver Shishadur & Silk Crepe"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Three-Piece Fusion Set"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "In Stock",
    "occasion": "Sangeet",
    "tag": "BESTSELLER"
  },
  {
    "id": "kyraa-iw-09",
    "slug": "plum-velvet-angrakha-trouser-ensemble",
    "name": "Plum Velvet Angrakha Trouser Ensemble",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "DEVNAAGRI",
    "subtitle": "Modernized Angrakha Tunic in Velvet Paired with Straight Silk Cigarette Pants",
    "price": 33000,
    "originalPrice": 39000,
    "discountPercent": 15,
    "rating": 5.0,
    "reviewsCount": 178,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869976/kyraastyle/studio/a_line_wine.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Plum Velvet",
        "hex": "#5A2A42"
      },
      {
        "name": "Royal Blackberry",
        "hex": "#3B0910"
      }
    ],
    "description": "An exquisite couture creation by DEVNAAGRI, this plum velvet angrakha trouser ensemble exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious silk micro velvet & pure raw silk trousers, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Silk Micro Velvet & Pure Raw Silk Trousers",
    "details": [
      "Signature artisanal couture design by DEVNAAGRI.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Silk Micro Velvet & Pure Raw Silk Trousers"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Modernized Angrakha Tunic in Velvet Paired"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Made to Order",
    "occasion": "Evening",
    "tag": "LIMITED EDITION"
  },
  {
    "id": "kyraa-iw-10",
    "slug": "noir-zari-embroidered-fusion-tunic-set",
    "name": "Noir Zari Embroidered Fusion Tunic Set",
    "category": "indo-western",
    "categoryTitle": "Indo-Western",
    "designer": "KYRAA ATELIER",
    "subtitle": "Black Crepe Tunic with Asymmetric Front Drape and Embroidered Borders",
    "price": 18990,
    "originalPrice": 23500,
    "discountPercent": 19,
    "rating": 4.9,
    "reviewsCount": 195,
    "images": [
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869783/kyraastyle/bestsellers/black-kurti-set.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869782/kyraastyle/bestsellers/black-kurti-set-hover.webp",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869993/kyraastyle/studio/view_side.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869991/kyraastyle/studio/view_back.jpg",
      "https://res.cloudinary.com/r3jgeild/image/upload/v1793869874/kyraastyle/categories/indo_western.jpg"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colours": [
      {
        "name": "Classic Noir",
        "hex": "#000000"
      },
      {
        "name": "Smoked Charcoal",
        "hex": "#2F4F4F"
      }
    ],
    "description": "An exquisite couture creation by KYRAA ATELIER, this noir zari embroidered fusion tunic set exemplifies the golden era of Indian artisanal tailoring. Rich with hand-guided needlework on luxurious viscose crepe with antique gold resham threading, this ensemble offers a breathtaking silhouette for unforgettable grand occasions.",
    "fabric": "Viscose Crepe with Antique Gold Resham Threading",
    "details": [
      "Signature artisanal couture design by KYRAA ATELIER.",
      "Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.",
      "Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).",
      "Certified authentic pure handloom weave with silk authenticity hallmark."
    ],
    "specifications": [
      {
        "label": "Fabric & Weave",
        "value": "Viscose Crepe with Antique Gold Resham Threading"
      },
      {
        "label": "Embroidery Style",
        "value": "Handcrafted Zardozi, Resham & Zari Needlework"
      },
      {
        "label": "Silhouette",
        "value": "Black Crepe Tunic"
      },
      {
        "label": "Neckline",
        "value": "Artisan Sweetheart / High Band Collar"
      },
      {
        "label": "Sleeve Styling",
        "value": "Full Length Churidar Sleeves / Cape Sleeves"
      },
      {
        "label": "Lining",
        "value": "100% Pure Mulberry Silk / Soft Cotton Mulmul"
      },
      {
        "label": "Opening / Closure",
        "value": "Concealed Side YKK Zipper with Hand-knotted Latkan"
      },
      {
        "label": "Origin",
        "value": "Handcrafted in India by Master Hereditary Karigars"
      }
    ],
    "washCare": "Strictly Dry Clean Only. Store wrapped in the complimentary Kyraa unbleached pure cotton muslin garment bag away from direct sunlight.",
    "fit": "Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement. True to luxury size standards.",
    "availability": "Ready to Ship",
    "occasion": "Cocktail",
    "tag": "READY TO SHIP"
  }
];

export function getAllProducts(): Product[] {
  return PRODUCTS;
}

export function normalizeCategorySlug(slug: string): string {
  if (!slug) return 'lehengas';
  const s = slug.toLowerCase().trim();
  if (s === 'kurta-sets' || s === 'kurtas' || s === 'kurta' || s === 'kurtas-sets') return 'kurtas-sets';
  if (s === 'lehenga' || s === 'lehengas') return 'lehengas';
  if (s === 'saree' || s === 'sarees') return 'sarees';
  if (s === 'gown' || s === 'gowns') return 'gowns';
  if (s === 'dress' || s === 'dresses') return 'dresses';
  if (s === 'sharara' || s === 'shararas' || s === 'sharara-sets' || s === 'shararas-sets') return 'sharara-sets';
  if (s === 'anarkali' || s === 'anarkalis') return 'anarkalis';
  if (s === 'indo-western' || s === 'indowestern') return 'indo-western';
  return s;
}

export function getProductsByCategory(category: ProductCategory | string): Product[] {
  const normalized = normalizeCategorySlug(category);
  return PRODUCTS.filter((p) => p.category === normalized);
}

export function getProductBySlug(slug: string): Product | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  return PRODUCTS.find((p) => p.slug === clean || p.id === clean);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getRelatedProducts(currentProduct: Product, limit = 8): Product[] {
  return PRODUCTS.filter(
    (p) => p.category === currentProduct.category && p.id !== currentProduct.id
  ).slice(0, limit);
}

export function getCategoryMeta(categorySlug: string): CategoryMeta | undefined {
  const normalized = normalizeCategorySlug(categorySlug);
  return CATEGORIES.find((c) => c.slug === normalized);
}
