// The home page sections, in page order. The nav and the section numbers come from this list.
// `path` marks the nav link as current on pages that belong to the section.
export const SECTIONS: { id: string; label: string; path?: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'software', label: 'Software', path: '/projects/' },
  { id: 'logs', label: 'Logs', path: '/logs/' },
];
