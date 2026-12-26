export interface WasherPartSpec {
  id: string;
  /** Localised part name (also used as the i18n key) */
  name: string;
  chapter: number;
  /** Stacking order in the assembled view — higher sits closer to the viewer */
  z: number;
  /**
   * Offset (in source-image pixels) that moves the part from its exploded
   * position to its seat in the assembled machine, plus an optional tilt.
   */
  assembled: { dx: number; dy: number; rot?: number; scale?: number };
  /** Timeline window (0–1) in which the part leaves/returns to its seat */
  motion: [number, number];
  ease?: string;
}

export interface AnatomyChapter {
  id: string;
  step: string;
  title: string;
  body: string;
  chips: string[];
  range: [number, number];
}

export interface AnatomyPin {
  label: string;
  note: string;
  x: number;
  y: number;
}

export interface AnatomySystem {
  icon: 'tools' | 'water' | 'vibration' | 'spin' | 'warning' | 'down';
  title: string;
  parts: string;
  body: string;
  linkLabel: string;
  href: string;
}

export const WASHPART_COUNT = 29;

export const ANATOMY_CHAPTERS: AnatomyChapter[] = [
  {
    id: 'assembled',
    step: '00',
    title: 'Assembled',
    body: 'This is the washer as it reaches our Sharjah workshop: lid seated, door closed, every panel in place. Scroll to open it up the way our technicians do.',
    chips: ['Cabinet', 'Drum', 'Drive', 'Controls'],
    range: [0, 0.07],
  },
  {
    id: 'shell',
    step: '01',
    title: 'Shell & panels',
    body: 'The top lid lifts away first, then the side panels and the rear cover slide off their tabs. Four sheet-metal pieces carry the whole cabinet.',
    chips: ['Top lid', 'Left side panel', 'Right side panel', 'Rear cover'],
    range: [0.07, 0.2],
  },
  {
    id: 'front',
    step: '02',
    title: 'Door & front',
    body: 'The chrome-ringed glass door lifts out on its hinge. Next the rubber bellows seal, then the front panel that frames the drum opening.',
    chips: ['Glass door', 'Door seal', 'Front panel'],
    range: [0.2, 0.34],
  },
  {
    id: 'controls',
    step: '03',
    title: 'Controls & water inlet',
    body: 'Across the top sits the fascia with its dial and display, backed by the control board. The detergent drawer and inlet valve share the same top rail.',
    chips: ['Fascia, dial & display', 'Control board', 'Detergent drawer', 'Drawer slide', 'Inlet valve'],
    range: [0.34, 0.46],
  },
  {
    id: 'drum',
    step: '04',
    title: 'Drum & suspension',
    body: 'The perforated stainless drum hangs inside the outer tub on springs and dampers. A concrete counterweight holds it steady through the spin cycle.',
    chips: ['Stainless drum', 'Tub front ring', 'Tub housing', 'Counterweight', 'Suspension springs'],
    range: [0.46, 0.6],
  },
  {
    id: 'drive',
    step: '05',
    title: 'Motor & drive',
    body: 'A belt loops from the motor pulley to the drum shaft. Glazed belts, worn pulleys and tired stator windings are the usual sources of spin noise.',
    chips: ['Motor stator', 'Drive belt', 'Motor pulley', 'Mount bracket'],
    range: [0.6, 0.71],
  },
  {
    id: 'drain',
    step: '06',
    title: 'Drain & frame',
    body: 'Beneath the drum sit the drain pump, pump filter and hoses that empty the tub. Everything bolts to a welded steel frame above the galvanized base plate.',
    chips: ['Drain pump', 'Pump filter', 'Drain hoses', 'Support frame', 'Base plate & feet'],
    range: [0.71, 0.9],
  },
  {
    id: 'exploded',
    step: '07',
    title: 'Fully exploded',
    body: 'All 29 parts, laid out exactly as the workshop sees them. Scroll back up and the washer closes itself together again.',
    chips: [],
    range: [0.9, 1.01],
  },
];

export const ANATOMY_PINS: AnatomyPin[] = [
  {
    label: 'Stainless drum',
    note: 'Bearings and the spider arm are checked for play and rust.',
    x: 604,
    y: 436,
  },
  {
    label: 'Motor stator',
    note: 'Copper windings and the rotor are tested for burn marks and drag.',
    x: 868,
    y: 456,
  },
  {
    label: 'Door seal',
    note: 'A torn or mildewed bellows is the most common cause of front leaks.',
    x: 226,
    y: 584,
  },
  {
    label: 'Drain pump',
    note: 'Blocked filters and stuck impellers leave water in the drum.',
    x: 522,
    y: 654,
  },
];

export const ANATOMY_SYSTEMS: AnatomySystem[] = [
  {
    icon: 'tools',
    title: 'Cabinet & base',
    parts: 'Top lid · Side panels · Rear cover · Base plate',
    body: 'Dented panels, missing feet and a bowed base plate throw a washer off balance. We straighten and re-seat the cabinet before touching the drum.',
    linkLabel: 'Washer types we repair',
    href: '#machine-types',
  },
  {
    icon: 'water',
    title: 'Door & seal',
    parts: 'Glass door · Door seal · Front panel',
    body: 'Water on the floor at the front usually points to a torn bellows seal or a door hinge that no longer pulls the glass tight against the tub.',
    linkLabel: 'Water leak repairs',
    href: '#product-repair-title',
  },
  {
    icon: 'vibration',
    title: 'Drum & suspension',
    parts: 'Stainless drum · Tub rings · Counterweight · Springs',
    body: 'Banging, grinding or walking at high spin means bearings, dampers or the counterweight mounts need attention. We inspect before recommending a rebuild.',
    linkLabel: 'Drum noise & vibration',
    href: '#product-update-title',
  },
  {
    icon: 'spin',
    title: 'Motor & drive',
    parts: 'Motor stator · Drive belt · Motor pulley',
    body: 'A squeal during spin often starts with a glazed belt or a worn pulley. Stator windings are tested when the drum turns freely but never spins.',
    linkLabel: 'Automatic washer faults',
    href: '#product-delivery-title',
  },
  {
    icon: 'warning',
    title: 'Controls & water inlet',
    parts: 'Control board · Fascia & dial · Detergent drawer · Inlet valve',
    body: 'Error codes, dead displays and machines that never fill usually trace back to the control board, a stuck inlet valve or a clogged drawer outlet.',
    linkLabel: 'Frequently asked questions',
    href: '#faqs',
  },
  {
    icon: 'down',
    title: 'Drain & filter',
    parts: 'Drain pump · Pump filter · Drain hoses',
    body: 'When clothes come out soaked or water stays in the drum, we check the filter, hoses, pump and spin system in that order.',
    linkLabel: 'Drainage & spin problems',
    href: '#product-pickup-title',
  },
];

/**
 * Part layers in the order they are claimed from the source image
 * (front-most first). Stacking is controlled separately via `z`.
 */
export const WASHER_PARTS: WasherPartSpec[] = [
  { id: 'door', name: 'Glass door', chapter: 2, z: 60, assembled: { dx: 396.5, dy: -213, rot: 9, scale: 0.72 }, motion: [0.205, 0.29], ease: 'power2.inOut' },
  { id: 'seal', name: 'Door seal', chapter: 2, z: 45, assembled: { dx: 275.5, dy: -155, rot: 5 }, motion: [0.235, 0.32], ease: 'power2.inOut' },
  { id: 'frontPanel', name: 'Front panel', chapter: 2, z: 48, assembled: { dx: 201, dy: -137 }, motion: [0.265, 0.35], ease: 'power3.inOut' },
  { id: 'drawer', name: 'Detergent drawer', chapter: 3, z: 46, assembled: { dx: 165, dy: -7, rot: 3 }, motion: [0.365, 0.44], ease: 'power2.inOut' },
  { id: 'leftPanel', name: 'Left side panel', chapter: 1, z: 30, assembled: { dx: 272, dy: 95 }, motion: [0.115, 0.2], ease: 'power2.inOut' },
  { id: 'tubRing', name: 'Tub front ring', chapter: 4, z: 27, assembled: { dx: 100, dy: -10, rot: -4 }, motion: [0.485, 0.575], ease: 'power2.inOut' },
  { id: 'drum', name: 'Stainless drum', chapter: 4, z: 26, assembled: { dx: -65, dy: 0 }, motion: [0.505, 0.595], ease: 'power3.inOut' },
  { id: 'housing', name: 'Tub housing', chapter: 4, z: 24, assembled: { dx: -175, dy: 70 }, motion: [0.525, 0.61], ease: 'power2.inOut' },
  { id: 'motor', name: 'Drive motor', chapter: 5, z: 28, assembled: { dx: -55, dy: -55 }, motion: [0.645, 0.72], ease: 'power2.inOut' },
  { id: 'pump', name: 'Drain pump', chapter: 6, z: 28, assembled: { dx: 71, dy: -200 }, motion: [0.73, 0.8], ease: 'power2.inOut' },
  { id: 'filter', name: 'Pump filter', chapter: 6, z: 27, assembled: { dx: 70, dy: -205 }, motion: [0.735, 0.8], ease: 'power2.inOut' },
  { id: 'hoseBL', name: 'Elbow hose', chapter: 6, z: 26, assembled: { dx: 106, dy: -195 }, motion: [0.72, 0.79], ease: 'power2.inOut' },
  { id: 'hoses', name: 'Drain hoses', chapter: 6, z: 25, assembled: { dx: 47, dy: -255 }, motion: [0.71, 0.785], ease: 'power2.inOut' },
  { id: 'hoseR', name: 'Pressure hose', chapter: 6, z: 25, assembled: { dx: -213, dy: -60 }, motion: [0.74, 0.82], ease: 'power2.inOut' },
  { id: 'bracket', name: 'Mount bracket', chapter: 5, z: 25, assembled: { dx: -148, dy: -90 }, motion: [0.635, 0.7], ease: 'power2.inOut' },
  { id: 'belt', name: 'Drive belt', chapter: 5, z: 23, assembled: { dx: -285, dy: 50 }, motion: [0.605, 0.675], ease: 'power2.inOut' },
  { id: 'pulley', name: 'Motor pulley', chapter: 5, z: 23, assembled: { dx: -278, dy: 50 }, motion: [0.605, 0.67], ease: 'power2.inOut' },
  { id: 'rightPanel', name: 'Right side panel', chapter: 1, z: 50, assembled: { dx: -388, dy: -140 }, motion: [0.095, 0.185], ease: 'power3.inOut' },
  { id: 'rearPanel', name: 'Rear cover', chapter: 1, z: 10, assembled: { dx: -353, dy: 75 }, motion: [0.135, 0.215], ease: 'power2.inOut' },
  { id: 'frame', name: 'Support frame', chapter: 6, z: 14, assembled: { dx: -35, dy: -158, scale: 0.72 }, motion: [0.77, 0.87], ease: 'power2.inOut' },
  { id: 'base', name: 'Base plate & feet', chapter: 6, z: 12, assembled: { dx: -40, dy: -200, scale: 0.84 }, motion: [0.79, 0.89], ease: 'power2.inOut' },
  { id: 'lid', name: 'Top lid', chapter: 1, z: 52, assembled: { dx: -30, dy: 175, scale: 0.95 }, motion: [0.075, 0.145], ease: 'power2.inOut' },
  { id: 'controls', name: 'Fascia, dial & display', chapter: 3, z: 49, assembled: { dx: 28, dy: 120, rot: 3, scale: 0.72 }, motion: [0.345, 0.425], ease: 'power2.inOut' },
  { id: 'pcb', name: 'Control board', chapter: 3, z: 41, assembled: { dx: 30, dy: 135, rot: 3 }, motion: [0.335, 0.415], ease: 'power2.inOut' },
  { id: 'counterweight', name: 'Concrete counterweight', chapter: 4, z: 30, assembled: { dx: -1, dy: 62 }, motion: [0.465, 0.535], ease: 'power2.inOut' },
  { id: 'rail', name: 'Drawer slide', chapter: 3, z: 44, assembled: { dx: 150, dy: 75, rot: 3 }, motion: [0.36, 0.43], ease: 'power2.inOut' },
  { id: 'stator', name: 'Motor stator', chapter: 5, z: 22, assembled: { dx: -235, dy: -20 }, motion: [0.62, 0.695], ease: 'power2.inOut' },
  { id: 'valve', name: 'Inlet valve', chapter: 3, z: 28, assembled: { dx: -60, dy: 120 }, motion: [0.4, 0.47], ease: 'power2.inOut' },
  { id: 'springs', name: 'Suspension springs', chapter: 4, z: 29, assembled: { dx: 12, dy: 26 }, motion: [0.48, 0.555], ease: 'power2.inOut' },
];

export const ANATOMY_IMAGE_ALT =
  'Exploded isometric view of a front-load washing machine: top lid, control panel and circuit board, counterweight, detergent drawer, inlet valve, side panels, stainless drum, rear tub housing with pulley and belt, copper-wound motor stator, springs, rubber door seal, front panel, chrome glass door, base plate with feet, drain pump and tubular support frame floating apart.';
