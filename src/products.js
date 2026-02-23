const products = [
  {
    id: 1,
    name: "Designer Seating",
    variants: [
      // ── VARIANT 1: Lounge Series ─────────────────────────────────────────
      {
        name: "Lounge Series",
        thumbnail: "/products/p1.jpg",
        model: "/models/chair/chair.glb",
        scale: [3, 3, 3],
        offset: -0.9,
        rotation: [0, 0, 0],
        description: "The classic lounge silhouette in premium Nappa Leather.",
        accent: "#c8906a",
        specs: {
          "Height": "86 cm",
          "Width": "74 cm",
          "Depth": "80 cm",
          "Weight": "12.4 kg",
          "Material": "Nappa Leather",
          "Frame": "Solid Walnut",
        },
        colors: [
          // Warm caramel leather → ivory cream page
          { name: "Caramel", hex: "#c8906a", bg: "#faf3ec", textColor: "#7a4e2d" },
          // Jet black leather → warm off-white page
          { name: "Jet", hex: "#1e1e1e", bg: "#f2f0ed", textColor: "#1e1e1e" },
          // Cognac leather → light tan page
          { name: "Cognac", hex: "#9b5e35", bg: "#f5ede3", textColor: "#6b3318" },
        ]
      },

      // ── VARIANT 2: Executive Flow ────────────────────────────────────────
      {
        name: "Executive Flow",
        thumbnail: "/products/p2.jpg",
        model: "/models/chair/high-poly_pbr_office_chair.glb",
        scale: [0.03, 0.03, 0.03],
        offset: -0.9,
        rotation: [0, Math.PI, 0],
        description: "High-level ergonomics meet brutalist geometry for the modern office.",
        accent: "#3a5a8a",
        specs: {
          "Height": "112–125 cm",
          "Width": "68 cm",
          "Depth": "65 cm",
          "Weight": "18.2 kg",
          "Material": "Breathable Mesh",
          "Frame": "Aluminium Alloy",
        },
        colors: [
          // Graphite mesh → clean light grey page
          { name: "Graphite", hex: "#2d2d2d", bg: "#f3f3f3", textColor: "#1a1a1a" },
          // Midnight navy → powder blue page
          { name: "Navy", hex: "#1a2c4e", bg: "#edf2f8", textColor: "#1a2c4e" },
          // Arctic white → pure white-grey page
          { name: "Arctic", hex: "#d8d8d8", bg: "#f8f9fa", textColor: "#5a6570" },
        ]
      },

      // ── VARIANT 3: Heritage Oak ──────────────────────────────────────────
      {
        name: "Heritage Oak",
        thumbnail: "/products/p3.jpg",
        model: "/models/chair/wooden_dining_chair.glb",
        scale: [2.5, 2.5, 2.5],
        offset: -0.9,
        rotation: [0, Math.PI / 6, 0],
        description: "Solid oak craftsmanship with a timeless Scandinavian finish.",
        accent: "#a07040",
        specs: {
          "Height": "94 cm",
          "Width": "52 cm",
          "Depth": "56 cm",
          "Weight": "6.8 kg",
          "Material": "Cotton Weave",
          "Frame": "Solid White Oak",
        },
        colors: [
          // Warm honey oak → sandy ivory page
          { name: "Honey Oak", hex: "#b8845a", bg: "#faf3eb", textColor: "#704c26" },
          // Dark walnut stain → warm parchment page
          { name: "Walnut", hex: "#3a2010", bg: "#ede6dd", textColor: "#3a2010" },
          // Scandinavian whitewash → pure linen page
          { name: "Whitewash", hex: "#ddd6c8", bg: "#faf8f5", textColor: "#706050" },
        ]
      },

      // ── VARIANT 4: Concept Alpha ─────────────────────────────────────────
      // {
      //   name: "Concept Alpha",
      //   thumbnail: "/products/p4.jpg",
      //   model: "/models/chair/chair GLB.glb",
      //   scale: [1.5, 1.5, 1.5],
      //   offset: -1.5,
      //   rotation: [0, Math.PI / 2, 0],
      //   description: "Experimental organic curves crafted for natural comfort.",
      //   accent: "#5c7a5c",
      //   specs: {
      //     "Height": "79 cm",
      //     "Width": "61 cm",
      //     "Depth": "70 cm",
      //     "Weight": "9.1 kg",
      //     "Material": "Organic Felt",
      //     "Frame": "Bent Plywood",
      //   },
      //   colors: [
      //     // Sage green felt → mint pastel page
      //     { name: "Sage", hex: "#5c7a5c", bg: "#edf4ed", textColor: "#2e4a2e" },
      //     // Terracotta felt → warm blush page
      //     { name: "Terracotta", hex: "#b85c38", bg: "#faf0eb", textColor: "#8a3018" },
      //     // Slate indigo felt → cool lavender page
      //     { name: "Indigo", hex: "#3c3c90", bg: "#eeeef8", textColor: "#2a2a6a" },
      //   ]
      // },

      // ── VARIANT 5: Luxe Recline ──────────────────────────────────────────
      {
        name: "Luxe Recline",
        thumbnail: "/products/p5.jpg",
        model: "/models/chair/chair (2).glb",
        scale: [1, 1, 1],
        offset: -0.9,
        rotation: [0, -Math.PI / 4, 0],
        description: "Bold curves and deep-cushion comfort for the discerning collector.",
        accent: "#b07060",
        specs: {
          "Height": "102 cm",
          "Width": "88 cm",
          "Depth": "92 cm",
          "Weight": "22.6 kg",
          "Material": "Bouclé Fabric",
          "Frame": "Powder-coat Steel",
        },
        colors: [
          // Ivory bouclé → warm cream page
          { name: "Ivory", hex: "#e8dcc8", bg: "#faf7f2", textColor: "#8a7a60" },
          // Ebony velvet → warm pale grey page
          { name: "Ebony", hex: "#1e1e1e", bg: "#f0edea", textColor: "#1e1e1e" },
          // Dusty rose → blush page
          { name: "Blush", hex: "#c4948a", bg: "#faf2f0", textColor: "#8a4e48" },
        ]
      }
    ]
  }
]

export default products