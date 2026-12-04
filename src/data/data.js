// Placeholder content. Swap every `uri` for your own CDN / API image,
// or use a bundled asset: image: require('./assets/trench.jpg')
const img = (seed, w = 600, h = 800) => ({ uri: `https://picsum.photos/seed/${seed}/${w}/${h}` });

export const AVATAR = { uri: 'https://i.pravatar.cc/120?img=47' };

export const TRENDING = ['Raw Denim', 'Oversized Trench', 'Linen Shirts', 'Wide Leg'];

export const GENDER_TABS = [{id:2,name:'Women'}, {id:1,name:'Men'},{id:3,name:'Kids'}];

export const LOOKBOOKS = [
  { id: 'l1', tag: 'SS25 RUNWAY', count: '24 LOOKS', title: 'Architectural Silhouettes', image: require("../../assets/pop.jpg") },
  { id: 'l2', tag: 'CAPSULE', count: '16 STYLES', title: 'The Heavyweights', image: require("../../assets/pop_3.jpeg") },
  { id: 'l3', tag: 'ARCHIVE', count: '12 LOOKS', title: 'Quiet Tailoring', image: require("../../assets/pop_5.jpg") },
];

export const DESIGNERS = [
  { id: 'd1', name: 'Studio Atelier', logo: img('studio-atelier', 120, 120) },
  { id: 'd2', name: 'Editions Form', logo: img('editions-form', 120, 120) },
  { id: 'd3', name: 'Minimal Tailor', logo: img('minimal-tailor', 120, 120) },
  { id: 'd4', name: 'Raw Arch', logo: img('raw-arch', 120, 120) },
];

export const CATEGORIES = [
  { id: 'c1', title: 'T-Shirts & Tops', subtitle: 'Essential Silhouettes', count: 142, image: img('tshirts', 500, 680) },
  { id: 'c2', title: 'Shirts & Blouses', subtitle: 'Crisp Cotton & Silk', count: 98, image: img('shirts', 500, 680) },
  { id: 'c3', title: 'Pants & Trousers', subtitle: 'Pleated & Tailored', count: 168, image: img('trousers', 500, 680) },
  { id: 'c4', title: 'Outerwear & Coats', subtitle: 'Wool, Trench & Down', count: 64, image: img('coats', 500, 680) },
  { id: 'c5', title: 'Knitwear', subtitle: 'Merino & Fine Cashmere', count: 45, image: img('knitwear', 500, 680) },
  { id: 'c6', title: 'Shoes & Leather', subtitle: 'Handcrafted Details', count: 52, image: img('leather', 500, 680) },
];

export const TABS = [
  { key: 'shop', label: 'SHOP', icon: 'storefront-outline' },
  { key: 'browse', label: 'BROWSE', icon: 'grid-outline' },
  { key: 'saved', label: 'SAVED', icon: 'heart-outline', badge: 5 },
  { key: 'bag', label: 'BAG', icon: 'bag-handle-outline', badge: 3, badgeDark: true },
  { key: 'account', label: 'ACCOUNT', icon: 'person-outline' },
];
