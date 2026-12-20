export const TOP_NAV_LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Work', id: 'projects' },
  { label: 'Process', id: 'process' },
];

export const BACKGROUND_NAV_LINKS = [
  { label: 'Experience', id: 'experience' },
  { label: 'Tech stack', id: 'skills' },
  { label: 'Milestones', id: 'achievements' },
];

export const END_NAV_LINKS = [
  { label: 'Contact', id: 'contact' },
];

export const ALL_NAV_SECTIONS = [
  ...TOP_NAV_LINKS,
  ...BACKGROUND_NAV_LINKS,
  ...END_NAV_LINKS,
];

export const ALL_SECTION_IDS = ALL_NAV_SECTIONS.map((item) => item.id);
