const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const SEED_PROJECTS = require('../db/seedData');
const { TEAM } = require('../db/studioData');

const OUTPUT_ROOT = path.resolve(__dirname, '../public/images');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Генерирует SVG-композицию для обложки или кадра галереи проекта.
 * variant: 0 = cover, 1..3 = gallery frames
 */
function buildProjectSvg(project, variant, index) {
  const [bg, accent, light] = project.palette || ['#18181B', '#E11D48', '#F4F4F5'];
  const title = escapeXml(project.title);
  const category = escapeXml(project.category.toUpperCase());
  const client = escapeXml(project.client);
  const year = escapeXml(project.year);
  const seed = (index + 1) * 37 + variant * 19;

  const circleX = 820 + ((seed * 13) % 180);
  const circleY = 220 + ((seed * 7) % 240);
  const rectRotate = ((seed % 5) - 2) * 6;

  // Разные композиционные схемы для обложки и 3 кадров галереи
  let composition = '';
  if (variant === 0) {
    // Обложка: крупная геометрическая композиция + модульная сетка
    composition = `
      <rect width="1200" height="800" fill="${bg}"/>
      <g opacity="0.12" stroke="${light}" stroke-width="1">
        <line x1="120" y1="0" x2="120" y2="800"/>
        <line x1="400" y1="0" x2="400" y2="800"/>
        <line x1="800" y1="0" x2="800" y2="800"/>
        <line x1="0" y1="200" x2="1200" y2="200"/>
        <line x1="0" y1="600" x2="1200" y2="600"/>
      </g>
      <circle cx="${circleX}" cy="${circleY}" r="230" fill="${accent}" opacity="0.9"/>
      <rect x="640" y="340" width="380" height="280" rx="24" fill="${light}" opacity="0.94" transform="rotate(${rectRotate} 830 480)"/>
      <rect x="680" y="385" width="160" height="22" rx="11" fill="${bg}" opacity="0.85" transform="rotate(${rectRotate} 830 480)"/>
      <rect x="680" y="425" width="260" height="14" rx="7" fill="${bg}" opacity="0.35" transform="rotate(${rectRotate} 830 480)"/>
      <rect x="680" y="455" width="210" height="14" rx="7" fill="${bg}" opacity="0.35" transform="rotate(${rectRotate} 830 480)"/>
      <circle cx="940" cy="540" r="38" fill="${accent}" transform="rotate(${rectRotate} 830 480)"/>
      <rect x="80" y="88" width="180" height="36" rx="18" fill="${accent}"/>
      <text x="170" y="112" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="${light}" letter-spacing="1.5">${category}</text>
      <text x="80" y="560" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="800" fill="${light}">${title.slice(0, 28)}</text>
      <text x="80" y="612" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${light}" opacity="0.72">${client} · ${year}</text>
      <text x="80" y="720" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" fill="${accent}" letter-spacing="2">MODUL STUDIO</text>
    `;
  } else if (variant === 1) {
    // Кадр 1: интерфейс / мокап презентации
    composition = `
      <rect width="1200" height="800" fill="${light}"/>
      <rect x="90" y="80" width="1020" height="640" rx="28" fill="${bg}"/>
      <rect x="90" y="80" width="1020" height="64" rx="28" fill="${accent}" opacity="0.22"/>
      <circle cx="145" cy="112" r="9" fill="${accent}"/>
      <circle cx="177" cy="112" r="9" fill="${light}" opacity="0.5"/>
      <circle cx="209" cy="112" r="9" fill="${light}" opacity="0.5"/>
      <rect x="150" y="195" width="440" height="260" rx="18" fill="${accent}"/>
      <rect x="630" y="195" width="420" height="115" rx="16" fill="${light}" opacity="0.14"/>
      <rect x="630" y="340" width="420" height="115" rx="16" fill="${light}" opacity="0.14"/>
      <rect x="150" y="490" width="900" height="165" rx="16" fill="${light}" opacity="0.08"/>
      <text x="180" y="255" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="${light}">01 · Концепция и сетка</text>
      <text x="180" y="300" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="${light}" opacity="0.88">${title}</text>
      <text x="665" y="262" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="${light}">Компоненты и палитра</text>
      <text x="665" y="407" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="${light}">Адаптивная типографика</text>
    `;
  } else if (variant === 2) {
    // Кадр 2: типографика и цветовая система
    composition = `
      <rect width="1200" height="800" fill="${bg}"/>
      <rect x="80" y="80" width="320" height="640" rx="22" fill="${accent}"/>
      <rect x="440" y="80" width="680" height="300" rx="22" fill="${light}"/>
      <rect x="440" y="420" width="320" height="300" rx="22" fill="${light}" opacity="0.12"/>
      <rect x="800" y="420" width="320" height="300" rx="22" fill="${light}" opacity="0.12"/>
      <text x="120" y="185" font-family="Segoe UI, Arial, sans-serif" font-size="96" font-weight="800" fill="${light}">Aa</text>
      <text x="120" y="245" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="${light}" opacity="0.9">Типографика проекта</text>
      <text x="120" y="660" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="${light}" opacity="0.85">${category}</text>
      <text x="490" y="180" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="800" fill="${bg}">02 · Визуальная система</text>
      <text x="490" y="235" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="${bg}" opacity="0.72">${client} (${year})</text>
      <circle cx="600" cy="570" r="76" fill="${accent}"/>
      <rect x="885" y="495" width="150" height="150" rx="24" fill="${light}" opacity="0.85"/>
    `;
  } else {
    // Кадр 3: детали и носители
    composition = `
      <rect width="1200" height="800" fill="${light}"/>
      <circle cx="300" cy="400" r="240" fill="${bg}"/>
      <circle cx="300" cy="400" r="140" fill="${accent}"/>
      <rect x="610" y="130" width="500" height="540" rx="28" fill="${bg}"/>
      <rect x="660" y="190" width="400" height="180" rx="18" fill="${accent}" opacity="0.92"/>
      <text x="700" y="265" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="${light}">03 · Носители и запуск</text>
      <text x="700" y="315" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="${light}" opacity="0.85">${title}</text>
      <rect x="660" y="410" width="185" height="190" rx="16" fill="${light}" opacity="0.14"/>
      <rect x="875" y="410" width="185" height="190" rx="16" fill="${light}" opacity="0.14"/>
      <text x="685" y="510" font-family="Segoe UI, Arial, sans-serif" font-size="42" font-weight="800" fill="${light}">100%</text>
      <text x="900" y="510" font-family="Segoe UI, Arial, sans-serif" font-size="42" font-weight="800" fill="${accent}">03</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">${composition}</svg>`;
}

/**
 * Генерирует SVG-портрет участника команды.
 */
function buildTeamSvg(member, index) {
  const palettes = [
    ['#18181B', '#E11D48', '#F4F4F5'],
    ['#1E293B', '#3B82F6', '#EFF6FF'],
    ['#27272A', '#D97706', '#FEF3C7'],
    ['#1C3D3A', '#10B981', '#ECFDF5'],
    ['#231942', '#8B5CF6', '#F5F3FF'],
  ];
  const [bg, accent, light] = palettes[index % palettes.length];
  const initials = escapeXml(
    member.name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
  );

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="720" viewBox="0 0 600 720">
      <rect width="600" height="720" fill="${bg}"/>
      <circle cx="300" cy="260" r="140" fill="${accent}" opacity="0.24"/>
      <circle cx="300" cy="250" r="92" fill="${accent}"/>
      <path d="M135 610 C135 450, 465 450, 465 610 Z" fill="${light}" opacity="0.16"/>
      <text x="300" y="274" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="800" fill="${light}">${initials}</text>
      <text x="300" y="650" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="${light}">${escapeXml(member.name)}</text>
      <text x="300" y="684" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="${accent}" letter-spacing="1">${escapeXml(member.role.toUpperCase())}</text>
    </svg>
  `;
}

/**
 * Генерирует SVG-карту расположения офиса студии «Модуль».
 */
function buildMapSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700">
      <rect width="1200" height="700" fill="#EAECEF"/>
      <g stroke="#FFFFFF" stroke-width="18" fill="none">
        <line x1="0" y1="180" x2="1200" y2="210"/>
        <line x1="0" y1="420" x2="1200" y2="390"/>
        <line x1="280" y1="0" x2="310" y2="700"/>
        <line x1="650" y1="0" x2="620" y2="700"/>
        <line x1="940" y1="0" x2="960" y2="700"/>
      </g>
      <rect x="340" y="220" width="260" height="150" rx="14" fill="#D5DBE3"/>
      <rect x="680" y="230" width="230" height="140" rx="14" fill="#D5DBE3"/>
      <rect x="350" y="440" width="250" height="160" rx="14" fill="#D5DBE3"/>
      <path d="M80 610 Q220 500 420 580 T900 560" stroke="#93C5FD" stroke-width="34" fill="none" opacity="0.6"/>
      <circle cx="635" cy="395" r="46" fill="#E11D48" opacity="0.22"/>
      <circle cx="635" cy="395" r="18" fill="#E11D48"/>
      <circle cx="635" cy="395" r="7" fill="#FFFFFF"/>
      <rect x="665" y="340" width="290" height="76" rx="12" fill="#18181B"/>
      <text x="685" y="372" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Студия «Модуль»</text>
      <text x="685" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#CBD5E1">ул. Малышева, 51 · офис 408</text>
    </svg>
  `;
}

async function generateAllImages({ force = false } = {}) {
  const projectsDir = path.join(OUTPUT_ROOT, 'projects');
  const teamDir = path.join(OUTPUT_ROOT, 'team');
  ensureDir(projectsDir);
  ensureDir(teamDir);

  let createdCount = 0;

  // 1. Изображения для 16 проектов (обложка + 3 кадра галереи)
  for (let i = 0; i < SEED_PROJECTS.length; i += 1) {
    const project = SEED_PROJECTS[i];
    const files = [
      { file: `${project.slug}-cover.webp`, variant: 0 },
      { file: `${project.slug}-1.webp`, variant: 1 },
      { file: `${project.slug}-2.webp`, variant: 2 },
      { file: `${project.slug}-3.webp`, variant: 3 },
    ];

    for (const item of files) {
      const targetPath = path.join(projectsDir, item.file);
      if (!force && fs.existsSync(targetPath)) continue;
      const svg = buildProjectSvg(project, item.variant, i);
      await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(targetPath);
      createdCount += 1;
    }
  }

  // 2. Портреты команды
  for (let i = 0; i < TEAM.length; i += 1) {
    const member = TEAM[i];
    const targetPath = path.join(teamDir, `${member.id}.webp`);
    if (!force && fs.existsSync(targetPath)) continue;
    const svg = buildTeamSvg(member, i);
    await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(targetPath);
    createdCount += 1;
  }

  // 3. Карта проезда
  const mapPath = path.join(OUTPUT_ROOT, 'studio-map.webp');
  if (force || !fs.existsSync(mapPath)) {
    await sharp(Buffer.from(buildMapSvg())).webp({ quality: 88 }).toFile(mapPath);
    createdCount += 1;
  }

  return createdCount;
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  generateAllImages({ force })
    .then((count) => {
      console.log(`Генерация изображений завершена. Создано файлов: ${count}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Ошибка генерации изображений:', err);
      process.exit(1);
    });
}

module.exports = { generateAllImages };
