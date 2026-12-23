/** Line drawings for the menu of a phone, named by the page they lead to. */
const PATHS = {
  '/': 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13M15.3 15.3L20 20',
  '/scams': 'M12 4L21 19.5H3ZM12 10v4.5M12 17v.2',
  '/help':
    'M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 0 1 0-17M9.6 9.7a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6M12 16.6v.2',
  '/official':
    'M12 3.5l7.5 3v5c0 4.4-3 7.6-7.5 9c-4.500-1.400-7.500-4.600-7.500-9v-5ZM8.800 12l2.300 2.300L15.300 10',
  '/quiz': 'M5 4h14v16H5ZM8.5 9l1.3 1.3L12 8M14.5 9.3H16M8.5 15l1.3 1.3L12 14M14.5 15.3H16',
  '/history': 'M4 12a8 8 0 1 0 2.6-5.9M4 4.5V8h3.5M12 8v4.3l2.8 1.7',
} as const;

export type IconName = keyof typeof PATHS;

export function NavIcon({ name }: { readonly name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="site-navigation__icon">
      <path d={PATHS[name]} />
    </svg>
  );
}
