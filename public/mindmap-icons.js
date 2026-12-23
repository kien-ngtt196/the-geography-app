const SVG_NS = 'http://www.w3.org/2000/svg';

export const lessonMindmapArt = {
  // Địa lí 8 (12 bài + 2 chủ đề chung)
  g8_l1: {
    emblem: 'vietnam-territory.webp',
    theme: 'terrain',
    alt: 'Bản đồ vị trí địa lí và phạm vi lãnh thổ Việt Nam',
    branches: ['map-pin', 'vietnam-map', 'sun-heat', 'compass-star']
  },
  g8_l2: {
    emblem: 'mountains-terrain.webp',
    theme: 'terrain',
    alt: 'Địa hình đồi núi và đồng bằng Việt Nam',
    branches: ['mountain', 'mountain-range', 'plains-coast', 'terrain-impact']
  },
  g8_l3: {
    emblem: 'minerals-mining.webp',
    theme: 'mineral',
    alt: 'Khoáng sản và khai thác hợp lí ở Việt Nam',
    branches: ['minerals', 'mountain', 'map-pin', 'green-leaf']
  },
  g8_l4: {
    emblem: 'climate-weather.webp',
    theme: 'climate',
    alt: 'Khí hậu nhiệt đới ẩm gió mùa Việt Nam',
    branches: ['sun-heat', 'rain-cloud', 'wind', 'mountain-range']
  },
  g8_l5: {
    emblem: 'climate-weather.webp',
    theme: 'climate',
    alt: 'Thực hành đọc biểu đồ khí hậu',
    branches: ['chart-bar', 'sun-heat', 'rain-cloud', 'compass-star']
  },
  g8_l6: {
    emblem: 'rivers-hydrology.webp',
    theme: 'water',
    alt: 'Mạng lưới sông ngòi và thuỷ văn Việt Nam',
    branches: ['river', 'ocean-wave', 'lake-dam', 'map-pin']
  },
  g8_l7: {
    emblem: 'rivers-hydrology.webp',
    theme: 'water',
    alt: 'Vai trò tài nguyên khí hậu và tài nguyên nước',
    branches: ['rice-crop', 'tourism-luggage', 'lake-dam', 'green-leaf']
  },
  g8_l8: {
    emblem: 'climate-change.webp',
    theme: 'climate',
    alt: 'Tác động của biến đổi khí hậu đối với tự nhiên Việt Nam',
    branches: ['climate-alert', 'ocean-wave', 'green-leaf', 'energy-bolt']
  },
  g8_l9: {
    emblem: 'soil-layers.webp',
    theme: 'nature',
    alt: 'Các nhóm đất chính và bảo vệ đất ở Việt Nam',
    branches: ['soil-layers', 'rice-crop', 'mountain', 'green-leaf']
  },
  g8_l10: {
    emblem: 'forest-biodiversity.svg',
    theme: 'nature',
    alt: 'Đa dạng sinh vật Việt Nam và bảo tồn thiên nhiên',
    branches: ['biodiversity', 'forest-tree', 'climate-alert', 'green-leaf']
  },
  g8_l11: {
    emblem: 'sea-islands.webp',
    theme: 'sea',
    alt: 'Biển Đông, các vùng biển và hải đảo Việt Nam',
    branches: ['ocean-wave', 'scale-law', 'island-flag', 'wind']
  },
  g8_l12: {
    emblem: 'marine-ecology.webp',
    theme: 'sea',
    alt: 'Môi trường và tài nguyên biển đảo Việt Nam',
    branches: ['ocean-wave', 'fish-boat', 'climate-alert', 'green-leaf']
  },
  g8_l13: {
    emblem: 'red-river-delta.svg',
    theme: 'region',
    alt: 'Văn minh châu thổ sông Hồng và sông Cửu Long',
    branches: ['river', 'rice-crop', 'fish-boat']
  },
  g8_l14: {
    emblem: 'sea-islands.webp',
    theme: 'sea',
    alt: 'Bảo vệ chủ quyền và lợi ích hợp pháp ở Biển Đông',
    branches: ['island-flag', 'book-doc', 'scale-law']
  },

  // Địa lí 9 (21 bài + 3 chủ đề chung)
  g9_l1: {
    emblem: 'people-population.webp',
    theme: 'population',
    alt: 'Các dân tộc và cơ cấu dân số Việt Nam',
    branches: ['people-group', 'population-growth', 'age-pyramid', 'gender-balance']
  },
  g9_l2: {
    emblem: 'settlement-urban-rural.webp',
    theme: 'population',
    alt: 'Phân bố dân cư và các loại hình quần cư',
    branches: ['map-pin', 'compass-star', 'village-house', 'city-skyline']
  },
  g9_l3: {
    emblem: 'labor-jobs.webp',
    theme: 'population',
    alt: 'Nguồn lao động và vấn đề việc làm',
    branches: ['worker-helmet', 'gear-factors', 'briefcase-job', 'book-doc']
  },
  g9_l4: {
    emblem: 'labor-jobs.webp',
    theme: 'population',
    alt: 'Thực hành việc làm ở địa phương và thu nhập theo vùng',
    branches: ['map-pin', 'briefcase-job', 'chart-bar', 'book-doc']
  },
  g9_l5: {
    emblem: 'agriculture-farm.svg',
    theme: 'nature',
    alt: 'Nông nghiệp trồng trọt và chăn nuôi Việt Nam',
    branches: ['sun-heat', 'rice-crop', 'livestock', 'chart-bar']
  },
  g9_l6: {
    emblem: 'forestry-fishery.svg',
    theme: 'nature',
    alt: 'Lâm nghiệp và thuỷ sản Việt Nam',
    branches: ['forest-tree', 'fish-boat', 'ocean-wave', 'chart-bar']
  },
  g9_l7: {
    emblem: 'agriculture-farm.svg',
    theme: 'nature',
    alt: 'Mô hình sản xuất nông nghiệp hiệu quả',
    branches: ['rice-crop', 'book-doc', 'gear-factors', 'green-leaf']
  },
  g9_l8: {
    emblem: 'industry-energy.svg',
    theme: 'economy',
    alt: 'Công nghiệp, năng lượng và công nghiệp xanh',
    branches: ['gear-factors', 'energy-bolt', 'factory', 'green-leaf']
  },
  g9_l9: {
    emblem: 'industry-energy.svg',
    theme: 'economy',
    alt: 'Tổ chức lãnh thổ công nghiệp Việt Nam',
    branches: ['map-pin', 'factory', 'chip-tech', 'chart-bar']
  },
  g9_dichvu: {
    emblem: 'services-transport.svg',
    theme: 'economy',
    alt: 'Ngành dịch vụ, giao thông và viễn thông',
    branches: ['compass-star', 'transport', 'telecom', 'map-pin']
  },
  g9_l10: {
    emblem: 'services-transport.svg',
    theme: 'economy',
    alt: 'Xu hướng phát triển ngành thương mại và du lịch',
    branches: ['commerce-shop', 'tourism-luggage', 'book-doc', 'chart-bar']
  },
  g9_l11: {
    emblem: 'mountains-terrain.webp',
    theme: 'terrain',
    alt: 'Vùng Trung du và miền núi phía Bắc',
    branches: ['mountain-range', 'people-group', 'energy-bolt', 'climate-alert']
  },
  g9_l12: {
    emblem: 'red-river-delta.svg',
    theme: 'region',
    alt: 'Vùng Đồng bằng sông Hồng và Thủ đô Hà Nội',
    branches: ['river', 'city-skyline', 'factory', 'heritage-pagoda']
  },
  g9_l13: {
    emblem: 'central-highlands-coast.svg',
    theme: 'region',
    alt: 'Vùng Bắc Trung Bộ từ núi tới biển',
    branches: ['plains-coast', 'people-group', 'rice-crop', 'tourism-luggage']
  },
  g9_l14: {
    emblem: 'climate-change.webp',
    theme: 'climate',
    alt: 'Phòng chống thiên tai và ứng phó biến đổi khí hậu Bắc Trung Bộ',
    branches: ['climate-alert', 'scale-law', 'green-leaf', 'wind']
  },
  g9_l15: {
    emblem: 'central-highlands-coast.svg',
    theme: 'region',
    alt: 'Vùng Duyên hải Nam Trung Bộ và Tây Nguyên',
    branches: ['mountain', 'heritage-pagoda', 'fish-boat', 'forest-tree']
  },
  g9_l16: {
    emblem: 'southeast-hub.svg',
    theme: 'economy',
    alt: 'Vùng Đông Nam Bộ và Thành phố Hồ Chí Minh',
    branches: ['soil-layers', 'people-group', 'factory', 'city-skyline']
  },
  g9_l17: {
    emblem: 'southeast-hub.svg',
    theme: 'economy',
    alt: 'Kết nối liên vùng đối với Đông Nam Bộ',
    branches: ['map-pin', 'transport', 'commerce-shop', 'compass-star']
  },
  g9_l18: {
    emblem: 'mekong-delta.svg',
    theme: 'water',
    alt: 'Vùng Đồng bằng sông Cửu Long',
    branches: ['river', 'village-house', 'rice-crop', 'chart-bar']
  },
  g9_l19: {
    emblem: 'climate-change.webp',
    theme: 'climate',
    alt: 'Biến đổi khí hậu ở Đồng bằng sông Cửu Long',
    branches: ['climate-alert', 'ocean-wave', 'rice-crop', 'green-leaf']
  },
  g9_l20: {
    emblem: 'marine-ecology.webp',
    theme: 'sea',
    alt: 'Phát triển tổng hợp kinh tế và bảo vệ môi trường biển đảo',
    branches: ['ocean-wave', 'fish-boat', 'scale-law', 'green-leaf']
  },
  g9_dothi: {
    emblem: 'settlement-urban-rural.webp',
    theme: 'population',
    alt: 'Đô thị: Lịch sử và hiện tại',
    branches: ['heritage-pagoda', 'city-skyline', 'green-leaf']
  },
  g9_l21: {
    emblem: 'red-river-delta.svg',
    theme: 'region',
    alt: 'Văn minh châu thổ sông Hồng và sông Cửu Long hiện nay',
    branches: ['heritage-pagoda', 'river', 'green-leaf']
  },
  g9_biendong: {
    emblem: 'sea-islands.webp',
    theme: 'sea',
    alt: 'Chủ quyền và phát triển bền vững trên Biển Đông',
    branches: ['island-flag', 'scale-law', 'fish-boat']
  }
};

export const branchIconShapes = {
  'map-pin': `
    <ellipse cx="32" cy="52" rx="18" ry="6" fill="#d9ead3"/>
    <path d="M32 10c-10 0-17 7.5-17 17 0 12 17 26 17 26s17-14 17-26c0-9.5-7-17-17-17z" fill="#ef6b5b"/>
    <circle cx="32" cy="27" r="6.5" fill="#fff7dc"/>
  `,
  'vietnam-map': `
    <rect x="10" y="10" width="44" height="44" rx="10" fill="#eef6e6"/>
    <path d="M31 14l5 4-2 6 6 5-3 6 4 6-5 9-7-2 2-7-4-4 3-7-5-6 3-6z" fill="#63b868"/>
    <circle cx="31" cy="21" r="2.3" fill="#ffd447"/>
  `,
  'sun-heat': `
    <circle cx="32" cy="32" r="13" fill="#ffd54f"/>
    <path d="M32 9v6M32 49v6M9 32h6M49 32h6M15.7 15.7l4.3 4.3M44 44l4.3 4.3M48.3 15.7L44 20M20 44l-4.3 4.3"/>
    <path d="M27 31c1.2 1.8 3.1 2.6 5 2.6s3.8-.8 5-2.6" fill="none"/>
  `,
  'compass-star': `
    <circle cx="32" cy="32" r="22" fill="#f9e6b3"/>
    <circle cx="32" cy="32" r="16" fill="#fffdf6"/>
    <polygon points="32,14 37,32 32,30 27,32" fill="#e55a4b"/>
    <polygon points="32,50 37,32 32,34 27,32" fill="#4f8cc9"/>
    <circle cx="32" cy="32" r="3" fill="#ffd24d"/>
  `,
  'mountain': `
    <path d="M8 50L25 18l10 15 8-11 13 28z" fill="#77bf6b"/>
    <path d="M20 27l5-9 5 9-3 3-4-2z" fill="#fff7e6"/>
    <path d="M12 50h40"/>
  `,
  'mountain-range': `
    <path d="M6 48L18 23l10 13 9-16 10 14 11-9 0 23z" fill="#c98756"/>
    <path d="M6 48L18 31l12 9 12-10 16 18z" fill="#70b966"/>
  `,
  'plains-coast': `
    <path d="M8 38c10-6 20-6 30 0s12 6 18 2v12H8z" fill="#9bd672"/>
    <path d="M8 46c8-4 14 2 22 0s14-4 26 1v7H8z" fill="#68c2e8"/>
    <circle cx="48" cy="18" r="7" fill="#ffd44f"/>
  `,
  'terrain-impact': `
    <path d="M9 48L24 18l12 20 8-11 11 21z" fill="#94c96b"/>
    <path d="M12 20c6-5 14-5 20 0M16 27c5-3 10-3 15 0" fill="none" stroke="#459bd1"/>
    <path d="M35 16l5 6m0-6l-5 6" fill="none" stroke="#e0744a"/>
  `,
  'minerals': `
    <polygon points="32,12 48,24 44,48 20,48 16,24" fill="#5cc3e8"/>
    <polygon points="32,12 40,29 32,48 24,29" fill="#9ce0f8"/>
    <polygon points="16,24 24,29 20,48" fill="#3a98bd"/>
    <polygon points="48,24 40,29 44,48" fill="#3a98bd"/>
  `,
  'green-leaf': `
    <path d="M16 46c0-20 14-32 34-32-2 20-14 32-34 32z" fill="#5ec266"/>
    <path d="M16 46c8-10 18-18 30-26M26 36h10M22 41l4-9" fill="none"/>
  `,
  'rain-cloud': `
    <path d="M19 36h27a9 9 0 0 0 1-18 12 12 0 0 0-23-2 10 10 0 0 0-5 20z" fill="#cde8fb"/>
    <path d="M22 43l-3 8M33 43l-3 8M44 43l-3 8" stroke="#3c96d4"/>
  `,
  'wind': `
    <path d="M10 24h28a6 6 0 1 0-6-6M10 34h36a6 6 0 1 1-6 6M14 44h18" fill="none" stroke="#3d98d4" stroke-width="3.2"/>
    <path d="M40 16l7 8-7 8" fill="none" stroke="#e57f48" stroke-width="2.4"/>
  `,
  'chart-bar': `
    <rect x="11" y="34" width="9" height="16" rx="2" fill="#ef7a68"/>
    <rect x="24" y="24" width="9" height="26" rx="2" fill="#ffd154"/>
    <rect x="37" y="15" width="9" height="35" rx="2" fill="#53b888"/>
    <path d="M9 50h46" stroke-width="2.8"/>
    <path d="M14 28l14-10 15-6" fill="none" stroke="#3c8cc9" stroke-width="2.5"/>
  `,
  'river': `
    <path d="M12 52c4-14 28-12 24-24s-14-12 6-18h10c-16 6-4 12-6 22s-16 10-18 20z" fill="#63c5eb"/>
    <path d="M10 18c8-4 14 2 18 8M42 42c6-4 10-2 14 2" fill="none" stroke="#63b55a"/>
  `,
  'ocean-wave': `
    <path d="M8 38c6-8 14-8 20 0s14 8 20 0c4-5 6-5 8-3v17H8z" fill="#57bee8"/>
    <path d="M10 26c7-7 13-7 20 0s13 7 20 0" fill="none" stroke="#2c89b8" stroke-width="2.6"/>
  `,
  'lake-dam': `
    <path d="M10 24h22v22H10z" fill="#77cef0"/>
    <path d="M30 18h10l8 28H30z" fill="#d9cfc0"/>
    <path d="M40 34h14M42 41h12" stroke="#53b7e2"/>
  `,
  'rice-crop': `
    <path d="M32 52V20M22 52c0-10-4-18-9-24M42 52c0-10 4-18 9-24" fill="none" stroke="#7d5324"/>
    <ellipse cx="32" cy="18" rx="4.5" ry="7.5" fill="#ffd24d"/>
    <ellipse cx="14" cy="28" rx="4" ry="7" transform="rotate(-28 14 28)" fill="#ffd24d"/>
    <ellipse cx="50" cy="28" rx="4" ry="7" transform="rotate(28 50 28)" fill="#ffd24d"/>
    <ellipse cx="26" cy="30" rx="3.8" ry="6.2" transform="rotate(-20 26 30)" fill="#f4b93e"/>
    <ellipse cx="38" cy="30" rx="3.8" ry="6.2" transform="rotate(20 38 30)" fill="#f4b93e"/>
  `,
  'tourism-luggage': `
    <rect x="14" y="21" width="36" height="29" rx="6" fill="#f39d4b"/>
    <path d="M25 21v-6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v6M24 21v29M40 21v29" fill="none"/>
    <circle cx="32" cy="35" r="5" fill="#fff4cf"/>
  `,
  'climate-alert': `
    <polygon points="32,12 54,50 10,50" fill="#ffd352"/>
    <path d="M32 25v12" stroke-width="3.4"/>
    <circle cx="32" cy="43" r="2.2" fill="#4a2c18" stroke="none"/>
  `,
  'energy-bolt': `
    <circle cx="32" cy="32" r="21" fill="#fff0b3"/>
    <polygon points="35,12 18,35 30,35 27,52 46,28 34,28" fill="#ffb82e"/>
  `,
  'soil-layers': `
    <rect x="12" y="18" width="40" height="10" rx="3" fill="#7d4f2b"/>
    <rect x="12" y="28" width="40" height="11" fill="#d97b3b"/>
    <rect x="12" y="39" width="40" height="11" rx="3" fill="#e6b868"/>
    <path d="M32 18v-7m0 4c-5-5-10-4-11 1m11-1c5-5 10-4 11 1" fill="none" stroke="#47a44b"/>
  `,
  'biodiversity': `
    <path d="M18 46c-5-9 3-17 11-9 8-8 16 0 11 9-4 6-18 6-22 0z" fill="#ff98b6"/>
    <path d="M27 28c-8-10 4-18 8-6 4-12 16-4 8 6" fill="#ffd152"/>
    <circle cx="44" cy="24" r="6" fill="#63c26a"/>
  `,
  'forest-tree': `
    <rect x="28" y="40" width="8" height="13" rx="2" fill="#8b5932"/>
    <polygon points="32,10 15,31 23,31 12,43 52,43 41,31 49,31" fill="#4aa858"/>
  `,
  'scale-law': `
    <path d="M32 14v36M20 50h24M14 22h36" fill="none"/>
    <path d="M14 22l-6 14h12zM50 22l-6 14h12z" fill="#ffd359"/>
    <circle cx="32" cy="14" r="3.5" fill="#e6844b"/>
  `,
  'island-flag': `
    <path d="M12 46c8-8 32-8 40 0v6H12z" fill="#85cf69"/>
    <path d="M22 42V13" stroke-width="3"/>
    <rect x="22" y="13" width="24" height="16" rx="2" fill="#e74e42"/>
    <polygon points="34,16 35.5,20.2 40,20.2 36.4,22.8 37.8,27 34,24.4 30.2,27 31.6,22.8 28,20.2 32.5,20.2" fill="#ffd643" stroke="none"/>
  `,
  'fish-boat': `
    <path d="M10 38h44l-7 10H17z" fill="#d98948"/>
    <polygon points="30,36 30,14 46,32" fill="#ffffff"/>
    <path d="M14 52c8-4 14 2 20 0s12-4 18 0" fill="none" stroke="#459bd1"/>
  `,
  'book-doc': `
    <path d="M12 16c8-3 15 0 20 4 5-4 12-7 20-4v30c-8-3-15 0-20 4-5-4-12-7-20-4z" fill="#fff4d6"/>
    <path d="M32 20v30M18 24h8M18 31h8M38 24h8M38 31h8" fill="none"/>
  `,
  'people-group': `
    <circle cx="21" cy="24" r="6.5" fill="#ffd7b3"/>
    <circle cx="43" cy="24" r="6.5" fill="#ffd7b3"/>
    <circle cx="32" cy="20" r="7.5" fill="#ffe1c2"/>
    <path d="M11 48c0-9 5-14 10-14s10 5 10 14z" fill="#68b7e8"/>
    <path d="M33 48c0-9 5-14 10-14s10 5 10 14z" fill="#f39072"/>
    <path d="M21 50c0-10 5-16 11-16s11 6 11 16z" fill="#ffd25a"/>
  `,
  'population-growth': `
    <rect x="13" y="34" width="10" height="16" rx="2" fill="#82c968"/>
    <rect x="27" y="25" width="10" height="25" rx="2" fill="#58b3de"/>
    <rect x="41" y="15" width="10" height="35" rx="2" fill="#ef7a5c"/>
    <path d="M14 25l16-10 16-4m-6-2l7 2-3 6" fill="none" stroke="#c84336"/>
  `,
  'age-pyramid': `
    <rect x="25" y="15" width="14" height="8" rx="2" fill="#e8795f"/>
    <rect x="19" y="26" width="26" height="9" rx="2" fill="#ffd259"/>
    <rect x="12" y="38" width="40" height="10" rx="2" fill="#5cc28c"/>
  `,
  'gender-balance': `
    <path d="M32 14v36M20 50h24M14 24h36" fill="none"/>
    <circle cx="17" cy="37" r="7" fill="#62b4e8"/>
    <circle cx="47" cy="37" r="7" fill="#f586a7"/>
  `,
  'village-house': `
    <polygon points="10,32 32,14 54,32" fill="#e0674a"/>
    <rect x="16" y="32" width="32" height="19" fill="#fce4b8"/>
    <rect x="27" y="38" width="10" height="13" fill="#8b5932"/>
    <path d="M52 51V30m-3 6l6-3m-6 10l6-3" fill="none" stroke="#53a756"/>
  `,
  'city-skyline': `
    <rect x="12" y="24" width="14" height="27" rx="2" fill="#77b7eb"/>
    <rect x="26" y="12" width="16" height="39" rx="2" fill="#ffd35c"/>
    <rect x="42" y="20" width="11" height="31" rx="2" fill="#5698d6"/>
    <path d="M16 30h6M16 36h6M31 19h6M31 26h6M31 33h6M45 27h5M45 34h5" stroke="#ffffff"/>
  `,
  'worker-helmet': `
    <path d="M14 36a18 18 0 0 1 36 0z" fill="#ffd247"/>
    <path d="M10 36h44v5H10z" fill="#f2a930"/>
    <path d="M32 18v18M22 21l-2 15M42 21l2 15" fill="none"/>
  `,
  'gear-factors': `
    <circle cx="26" cy="34" r="13" fill="#f5b849"/>
    <circle cx="26" cy="34" r="5" fill="#fff7dc"/>
    <circle cx="44" cy="21" r="9" fill="#63b9e8"/>
    <circle cx="44" cy="21" r="3.5" fill="#fff7dc"/>
  `,
  'briefcase-job': `
    <rect x="11" y="22" width="42" height="27" rx="5" fill="#c77943"/>
    <path d="M24 22v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M11 33h42" fill="none"/>
    <rect x="28" y="30" width="8" height="6" rx="1" fill="#ffd75e"/>
  `,
  'livestock': `
    <ellipse cx="32" cy="35" rx="17" ry="12" fill="#f7e7c8"/>
    <path d="M17 24c-4-6-1-10 4-6M47 24c4-6 1-10-4-6" fill="none"/>
    <ellipse cx="32" cy="40" rx="9" ry="6" fill="#f5a5a5"/>
    <circle cx="24" cy="30" r="2.2" fill="#4a2c18" stroke="none"/>
    <circle cx="40" cy="30" r="2.2" fill="#4a2c18" stroke="none"/>
  `,
  'factory': `
    <rect x="16" y="13" width="9" height="17" fill="#e47253"/>
    <path d="M12 50V29l13-7v7l13-7v7l14-7v28z" fill="#f0b05f"/>
    <rect x="20" y="36" width="8" height="8" fill="#cdebfa"/>
    <rect x="35" y="36" width="8" height="8" fill="#cdebfa"/>
  `,
  'chip-tech': `
    <rect x="19" y="19" width="26" height="26" rx="5" fill="#63b5e8"/>
    <rect x="26" y="26" width="12" height="12" rx="2" fill="#ffd452"/>
    <path d="M26 11v8M38 11v8M26 45v8M38 45v8M11 26h8M11 38h8M45 26h8M45 38h8" fill="none"/>
  `,
  'transport': `
    <rect x="10" y="24" width="28" height="19" rx="3" fill="#5aa8e3"/>
    <path d="M38 29h11l5 7v7H38z" fill="#ffd24d"/>
    <circle cx="19" cy="45" r="5" fill="#4e5864"/>
    <circle cx="45" cy="45" r="5" fill="#4e5864"/>
  `,
  'telecom': `
    <path d="M24 50l8-28 8 28M27 40h10" fill="none"/>
    <circle cx="32" cy="19" r="3.5" fill="#ef6855"/>
    <path d="M22 18a11 11 0 0 1 20 0M16 14a18 18 0 0 1 32 0" fill="none" stroke="#3c96d1"/>
  `,
  'commerce-shop': `
    <path d="M12 24l4-10h32l4 10z" fill="#ef6b5b"/>
    <rect x="15" y="24" width="34" height="25" fill="#fff1cc"/>
    <rect x="25" y="34" width="14" height="15" fill="#77bfeb"/>
  `,
  'heritage-pagoda': `
    <path d="M14 28c12-6 24-6 36 0zM18 19c9-5 19-5 28 0z" fill="#dc6749"/>
    <rect x="20" y="28" width="24" height="22" fill="#f7dca4"/>
    <path d="M28 50v-11a4 4 0 0 1 8 0v11" fill="#7a4829"/>
  `
};

export function getLessonArt(lessonId) {
  return lessonMindmapArt[lessonId] || {
    emblem: 'vietnam-territory.webp',
    theme: 'terrain',
    alt: 'Sơ đồ tư duy Địa lí Việt Nam',
    branches: ['compass-star', 'mountain', 'book-doc', 'green-leaf']
  };
}

export function renderBranchIcon(iconKey) {
  const el = document.createElementNS(SVG_NS, 'svg');
  el.setAttribute('viewBox', '0 0 64 64');
  el.setAttribute('width', '48');
  el.setAttribute('height', '48');
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('focusable', 'false');
  el.innerHTML = `<g stroke="#4a2c18" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${
    branchIconShapes[iconKey] || branchIconShapes['compass-star']
  }</g>`;
  return el;
}
