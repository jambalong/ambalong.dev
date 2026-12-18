// The home page sections, in page order. The nav on every page comes from this list.
// `path` marks the nav link as current on pages that belong to the section.
export const SECTIONS: { id: string; label: string; path?: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects', path: '/projects/' },
  { id: 'logs', label: 'Logs', path: '/logs/' },
];
