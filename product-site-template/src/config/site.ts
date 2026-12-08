export const site = {
  name: 'Relay',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  links: {
    signup: process.env.NEXT_PUBLIC_SIGNUP_URL || '',
    download: process.env.NEXT_PUBLIC_DOWNLOAD_URL || '',
    contact: process.env.NEXT_PUBLIC_CONTACT_URL || '',
  },
} as const;

export function getExternalLinks() {
  return Object.entries(site.links).filter(
    (entry): entry is [keyof typeof site.links, string] => {
      if (!entry[1]) return false;
      try {
        const url = new URL(entry[1]);
        return (
          url.protocol === 'https:' ||
          (entry[0] === 'contact' && url.protocol === 'mailto:')
        );
      } catch {
        return false;
      }
    },
  );
}
