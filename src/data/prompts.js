// =========================================================
// RaïmiPrompts — Catalogue des prompts
// =========================================================
// Le contenu est ajouté MANUELLEMENT par l'administrateur dans ce fichier.
// Pas de panneau d'admin ni d'upload automatique : une simple structure de données.
//
// Chaque prompt = {
//   id:         identifiant unique (slug),
//   title:      titre affiché,
//   category:   clé de catégorie (voir CATEGORIES),
//   prompt:     texte EXACT du prompt à copier-coller,
//   image:      chemin de l'image générée par IA (dans /public/images),
//   premium:    true => réservé aux comptes premium payants,
//   tags:       mots-clés optionnels pour la recherche,
// }
//
// Pour ajouter une image : dépose le fichier dans /public/images/
// et référence-le comme "/images/mon-image.jpg".

export const CATEGORIES = [
  { key: 'all', label: 'Tous', icon: '⚡' },
  { key: 'rain', label: 'Pluie cinématique', icon: '🌧️' },
  { key: 'birthday', label: 'Anniversaire', icon: '🎂' },
  { key: 'cartoon', label: 'Cartoon', icon: '🎨' },
  { key: 'pixar3d', label: '3D / Pixar', icon: '✨' },
  { key: 'studio', label: 'Portrait studio', icon: '📸' },
  { key: 'vintage', label: 'Polaroid vintage', icon: '📷' },
];

// Map pour retrouver le label d'une catégorie
export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c])
);

export const PROMPTS = [
  // -------------------------------------------------------
  // PLUIE — ambiance cinématographique
  // -------------------------------------------------------
  {
    id: 'rain-cinematic-night',
    title: 'Portrait sous la pluie, nuit cinématique',
    category: 'rain',
    premium: false,
    tags: ['pluie', 'cinematic', 'nuit', 'portrait'],
    image: '/images/rain-cinematic-night.jpg',
    prompt:
      'Cinematic portrait of a person standing in heavy rain at night, neon city lights reflecting on wet pavement, [INSERER_PHOTO_REFERENCE], dramatic side lighting, bokeh background, rain droplets on lens, moody teal and orange color grade, photorealistic, 85mm lens, shallow depth of field, 4k',
  },
  {
    id: 'rain-neon-alley',
    title: 'Ruelle néon sous l\'orage',
    category: 'rain',
    premium: true,
    tags: ['pluie', 'neon', 'ruelle', 'cyberpunk'],
    image: '/images/rain-neon-alley.jpg',
    prompt:
      'Cyberpunk alley scene during a thunderstorm, [INSERER_PHOTO_REFERENCE] walking under glowing neon signs, rain pouring down, reflections on puddles, purple and cyan neon glow, volumetric fog, cinematic lighting, Blade Runner aesthetic, ultra detailed, 8k',
  },

  // -------------------------------------------------------
  // ANNIVERSAIRE — scènes chaleureuses
  // -------------------------------------------------------
  {
    id: 'birthday-warm-cake',
    title: 'Anniversaire chaleureux aux bougies',
    category: 'birthday',
    premium: false,
    tags: ['anniversaire', 'bougie', 'chaleureux'],
    image: '/images/birthday-warm-cake.jpg',
    prompt:
      'Warm birthday celebration, [INSERER_PHOTO_REFERENCE] smiling beside a glowing birthday cake with lit candles, cozy golden ambient light, friends blurred in background, confetti in the air, joyful emotion, soft bokeh, photorealistic, 50mm, shallow depth of field',
  },
  {
    id: 'birthday-surprise-party',
    title: 'Fête surprise festive',
    category: 'birthday',
    premium: true,
    tags: ['anniversaire', 'surprise', 'fête', 'festif'],
    image: '/images/birthday-surprise-party.jpg',
    prompt:
      'Surprise birthday party moment, [INSERER_PHOTO_REFERENCE] with a surprised happy expression, balloons and streamers, confetti explosion, colorful warm lighting, festive atmosphere, cinematic candid shot, ultra detailed, 4k',
  },

  // -------------------------------------------------------
  // CARTOON — transformation en personnage cartoon
  // -------------------------------------------------------
  {
    id: 'cartoon-2d-character',
    title: 'Transformation en personnage cartoon 2D',
    category: 'cartoon',
    premium: false,
    tags: ['cartoon', '2d', 'animation', 'stylisé'],
    image: '/images/cartoon-2d-character.jpg',
    prompt:
      'Turn [INSERER_PHOTO_REFERENCE] into a flat 2D cartoon character, modern animation style, bold clean outlines, vibrant flat colors, exaggerated expressive features, Adventure Time / Gravity Falls aesthetic, full body, simple gradient background',
  },
  {
    id: 'cartoon-comic-hero',
    title: 'Super-héros en style comics',
    category: 'cartoon',
    premium: true,
    tags: ['cartoon', 'comics', 'super-héros', 'hero'],
    image: '/images/cartoon-comic-hero.jpg',
    prompt:
      'Transform [INSERER_PHOTO_REFERENCE] into a comic book superhero, Marvel/DC illustration style, dynamic heroic pose, dramatic ink shading, halftone dots, bold panel lighting, vibrant primary colors, detailed comic art, full body, action background',
  },

  // -------------------------------------------------------
  // 3D / PIXAR — style animation 3D Pixar
  // -------------------------------------------------------
  {
    id: 'pixar3d-character',
    title: 'Personnage 3D style Pixar',
    category: 'pixar3d',
    premium: false,
    tags: ['3d', 'pixar', 'animation', 'personnage'],
    image: '/images/pixar3d-character.jpg',
    prompt:
      '3D animated character in Pixar style based on [INSERER_PHOTO_REFERENCE], big expressive eyes, smooth subsurface skin shading, stylized proportions, soft studio lighting, Pixar render quality, octane render, cute and friendly, clean background',
  },
  {
    id: 'pixar3d-fantasy-scene',
    title: 'Scène de fantasy 3D animée',
    category: 'pixar3d',
    premium: true,
    tags: ['3d', 'pixar', 'fantasy', 'scène'],
    image: '/images/pixar3d-fantasy-scene.jpg',
    prompt:
      'Magical fantasy scene in Pixar 3D animation style, [INSERER_PHOTO_REFERENCE] as a wizard in an enchanted forest, glowing magical particles, volumetric light rays through trees, vibrant saturated colors, cinematic Pixar lighting, ultra detailed render, 8k',
  },

  // -------------------------------------------------------
  // PORTRAIT STUDIO — professionnels
  // -------------------------------------------------------
  {
    id: 'studio-pro-portrait',
    title: 'Portrait studio professionnel',
    category: 'studio',
    premium: false,
    tags: ['studio', 'portrait', 'professionnel', 'tête'],
    image: '/images/studio-pro-portrait.jpg',
    prompt:
      'Professional studio headshot of [INSERER_PHOTO_REFERENCE], soft Rembrandt lighting, dark grey seamless backdrop, sharp focus on eyes, 85mm f/1.8, neutral skin tones, high-end commercial photography, magazine quality, 4k',
  },
  {
    id: 'studio-editorial-fashion',
    title: 'Portrait éditorial mode',
    category: 'studio',
    premium: true,
    tags: ['studio', 'éditorial', 'mode', 'fashion'],
    image: '/images/studio-editorial-fashion.jpg',
    prompt:
      'High-fashion editorial portrait of [INSERER_PHOTO_REFERENCE], dramatic split lighting, colored gel lights (magenta and blue), minimalist studio, confident pose, Vogue magazine style, crisp detail, 8k, professional retouching',
  },

  // -------------------------------------------------------
  // POLAROID VINTAGE — style nostalgique
  // -------------------------------------------------------
  {
    id: 'vintage-polaroid-summer',
    title: 'Polaroid vintage été années 80',
    category: 'vintage',
    premium: false,
    tags: ['vintage', 'polaroid', 'été', '80s'],
    image: '/images/vintage-polaroid-summer.jpg',
    prompt:
      'Vintage Polaroid snapshot of [INSERER_PHOTO_REFERENCE], 1980s summer aesthetic, warm faded colors, light leaks, soft film grain, slightly overexposed, nostalgic mood, white Polaroid border, instant film look',
  },
  {
    id: 'vintage-retro-film',
    title: 'Portrait rétro sur pellicule',
    category: 'vintage',
    premium: true,
    tags: ['vintage', 'rétro', 'pellicule', 'film'],
    image: '/images/vintage-retro-film.jpg',
    prompt:
      'Retro film portrait of [INSERER_PHOTO_REFERENCE] on Kodak Portra 400, 1970s aesthetic, warm earthy tones, natural soft window light, gentle grain, shallow depth of field, nostalgic analog photography look, 35mm',
  },
];

export default PROMPTS;
