import { useLanguage } from '../i18n';

// Template names - will be translated dynamically
export const getTemplateName = (id, t) => {
  const names = {
    1: t('templateFlower') || 'Flower',
    2: t('templateButterfly') || 'Butterfly',
    3: t('templateHouse') || 'House',
    4: t('templateCar') || 'Car',
    5: t('templateFish') || 'Fish',
    6: t('templateStar') || 'Star'
  };
  return names[id] || `Template ${id}`;
};

export const coloringTemplates = {
  1: { // Çiçek
    name: 'Çiçek', // Static fallback
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Çiçek yaprakları -->
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(0 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(45 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(90 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(135 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(180 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(225 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(270 200 200)" />
        <ellipse cx="200" cy="150" rx="30" ry="60" transform="rotate(315 200 200)" />
        <!-- Çiçek merkezi -->
        <circle cx="200" cy="200" r="25" />
        <!-- Gövde -->
        <line x1="200" y1="225" x2="200" y2="350" strokeWidth="8" />
        <!-- Yapraklar -->
        <ellipse cx="170" cy="280" rx="15" ry="30" transform="rotate(-30 170 280)" />
        <ellipse cx="230" cy="300" rx="15" ry="30" transform="rotate(30 230 300)" />
      </svg>
    `,
    regions: [
      { id: 'petal1', name: 'Yaprak 1' },
      { id: 'petal2', name: 'Yaprak 2' },
      { id: 'center', name: 'Merkez' },
      { id: 'stem', name: 'Gövde' },
      { id: 'leaf1', name: 'Yaprak' },
      { id: 'leaf2', name: 'Yaprak' }
    ]
  },
  
  2: { // Kelebek
    name: 'Kelebek',
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Üst kanatlar -->
        <ellipse cx="150" cy="150" rx="60" ry="80" />
        <ellipse cx="250" cy="150" rx="60" ry="80" />
        <!-- Alt kanatlar -->
        <ellipse cx="160" cy="250" rx="40" ry="60" />
        <ellipse cx="240" cy="250" rx="40" ry="60" />
        <!-- Gövde -->
        <ellipse cx="200" cy="200" rx="8" ry="120" />
        <!-- Antenler -->
        <path d="M 200 80 Q 190 60 185 50" strokeLinecap="round" />
        <path d="M 200 80 Q 210 60 215 50" strokeLinecap="round" />
        <circle cx="185" cy="50" r="3" />
        <circle cx="215" cy="50" r="3" />
        <!-- Kanat desenleri -->
        <circle cx="150" cy="140" r="15" />
        <circle cx="250" cy="140" r="15" />
        <circle cx="160" cy="240" r="10" />
        <circle cx="240" cy="240" r="10" />
      </svg>
    `,
    regions: [
      { id: 'wing1', name: 'Üst Kanat 1' },
      { id: 'wing2', name: 'Üst Kanat 2' },
      { id: 'wing3', name: 'Alt Kanat 1' },
      { id: 'wing4', name: 'Alt Kanat 2' },
      { id: 'body', name: 'Gövde' },
      { id: 'spots', name: 'Benekler' }
    ]
  },
  
  3: { // Ev
    name: 'Ev',
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Ev gövdesi -->
        <rect x="100" y="200" width="200" height="150" />
        <!-- Çatı -->
        <polygon points="80,200 200,100 320,200" />
        <!-- Kapı -->
        <rect x="170" y="280" width="60" height="70" />
        <circle cx="220" cy="315" r="3" />
        <!-- Pencereler -->
        <rect x="120" y="230" width="40" height="40" />
        <rect x="240" y="230" width="40" height="40" />
        <!-- Pencere çerçeveleri -->
        <line x1="140" y1="230" x2="140" y2="270" />
        <line x1="120" y1="250" x2="160" y2="250" />
        <line x1="260" y1="230" x2="260" y2="270" />
        <line x1="240" y1="250" x2="280" y2="250" />
        <!-- Baca -->
        <rect x="250" y="120" width="30" height="60" />
        <!-- Güneş -->
        <circle cx="320" cy="80" r="25" />
        <line x1="320" y1="40" x2="320" y2="50" strokeWidth="2" />
        <line x1="320" y1="110" x2="320" y2="120" strokeWidth="2" />
        <line x1="280" y1="80" x2="290" y2="80" strokeWidth="2" />
        <line x1="350" y1="80" x2="360" y2="80" strokeWidth="2" />
      </svg>
    `,
    regions: [
      { id: 'house', name: 'Ev Gövdesi' },
      { id: 'roof', name: 'Çatı' },
      { id: 'door', name: 'Kapı' },
      { id: 'window1', name: 'Pencere 1' },
      { id: 'window2', name: 'Pencere 2' },
      { id: 'chimney', name: 'Baca' },
      { id: 'sun', name: 'Güneş' }
    ]
  },
  
  4: { // Araba
    name: 'Araba',
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Araba gövdesi -->
        <rect x="80" y="200" width="240" height="80" rx="10" />
        <!-- Arabanın üst kısmı -->
        <path d="M 120 200 L 140 150 L 260 150 L 280 200" />
        <!-- Tekerlekler -->
        <circle cx="130" cy="290" r="30" />
        <circle cx="270" cy="290" r="30" />
        <!-- Tekerlek jantları -->
        <circle cx="130" cy="290" r="15" />
        <circle cx="270" cy="290" r="15" />
        <!-- Farlar -->
        <circle cx="320" cy="220" r="15" />
        <circle cx="320" cy="250" r="15" />
        <!-- Arka lambalar -->
        <circle cx="80" cy="220" r="8" />
        <circle cx="80" cy="250" r="8" />
        <!-- Pencereler -->
        <polygon points="145,195 145,155 255,155 255,195" />
        <line x1="200" y1="155" x2="200" y2="195" strokeWidth="2" />
        <!-- Kapı -->
        <line x1="200" y1="200" x2="200" y2="280" strokeWidth="2" />
        <circle cx="180" cy="240" r="3" />
        <circle cx="220" cy="240" r="3" />
      </svg>
    `,
    regions: [
      { id: 'body', name: 'Araba Gövdesi' },
      { id: 'top', name: 'Arabanın Üstü' },
      { id: 'wheel1', name: 'Tekerlek 1' },
      { id: 'wheel2', name: 'Tekerlek 2' },
      { id: 'lights', name: 'Farlar' },
      { id: 'windows', name: 'Pencereler' }
    ]
  },
  
  5: { // Balık
    name: 'Balık',
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Balık gövdesi -->
        <ellipse cx="200" cy="200" rx="120" ry="60" />
        <!-- Kuyruk -->
        <polygon points="80,200 50,160 50,240" />
        <!-- Üst yüzgeç -->
        <path d="M 150 140 Q 180 120 220 140" />
        <!-- Alt yüzgeç -->
        <path d="M 150 260 Q 180 280 220 260" />
        <!-- Yan yüzgeç -->
        <ellipse cx="240" cy="220" rx="25" ry="15" />
        <!-- Göz -->
        <circle cx="250" cy="180" r="20" />
        <circle cx="250" cy="180" r="8" fill="black" />
        <!-- Ağız -->
        <path d="M 320 200 Q 340 190 340 210" strokeLinecap="round" />
        <!-- Vücut desenleri -->
        <path d="M 160 170 Q 200 165 240 170" strokeWidth="2" />
        <path d="M 160 200 Q 200 195 240 200" strokeWidth="2" />
        <path d="M 160 230 Q 200 225 240 230" strokeWidth="2" />
        <!-- Baloncuklar -->
        <circle cx="350" cy="150" r="8" strokeWidth="2" />
        <circle cx="360" cy="130" r="6" strokeWidth="2" />
        <circle cx="370" cy="110" r="4" strokeWidth="2" />
      </svg>
    `,
    regions: [
      { id: 'body', name: 'Gövde' },
      { id: 'tail', name: 'Kuyruk' },
      { id: 'fins', name: 'Yüzgeçler' },
      { id: 'eye', name: 'Göz' },
      { id: 'bubbles', name: 'Baloncuklar' }
    ]
  },
  
  6: { // Yıldız
    name: 'Yıldız',
    svg: `
      <svg viewBox="0 0 400 400" fill="none" stroke="black" strokeWidth="3">
        <!-- Ana yıldız -->
        <polygon points="200,50 220,150 320,150 240,210 260,310 200,250 140,310 160,210 80,150 180,150" />
        <!-- İç desenler -->
        <polygon points="200,100 210,140 240,140 220,160 225,190 200,175 175,190 180,160 160,140 190,140" strokeWidth="2" />
        <!-- Işık çizgileri -->
        <line x1="200" y1="30" x2="200" y2="10" strokeWidth="4" strokeLinecap="round" />
        <line x1="200" y1="330" x2="200" y2="350" strokeWidth="4" strokeLinecap="round" />
        <line x1="60" y1="150" x2="40" y2="150" strokeWidth="4" strokeLinecap="round" />
        <line x1="340" y1="150" x2="360" y2="150" strokeWidth="4" strokeLinecap="round" />
        <line x1="120" y1="80" x2="110" y2="70" strokeWidth="3" strokeLinecap="round" />
        <line x1="280" y1="80" x2="290" y2="70" strokeWidth="3" strokeLinecap="round" />
        <line x1="120" y1="320" x2="110" y2="330" strokeWidth="3" strokeLinecap="round" />
        <line x1="280" y1="320" x2="290" y2="330" strokeWidth="3" strokeLinecap="round" />
        <!-- Küçük yıldızlar -->
        <polygon points="100,100 105,110 115,110 107,117 110,127 100,122 90,127 93,117 85,110 95,110" strokeWidth="2" />
        <polygon points="300,300 305,310 315,310 307,317 310,327 300,322 290,327 293,317 285,310 295,310" strokeWidth="2" />
      </svg>
    `,
    regions: [
      { id: 'star', name: 'Ana Yıldız' },
      { id: 'inner', name: 'İç Desen' },
      { id: 'rays', name: 'Işık Çizgileri' },
      { id: 'small1', name: 'Küçük Yıldız 1' },
      { id: 'small2', name: 'Küçük Yıldız 2' }
    ]
  }
};
