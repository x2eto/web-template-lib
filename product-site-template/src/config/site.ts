export const site = {
  name: 'Relay',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  links: {
    signup: process.env.NEXT_PUBLIC_SIGNUP_URL || '',
    download: process.env.NEXT_PUBLIC_DOWNLOAD_URL || '',
    contact: process.env.NEXT_PUBLIC_CONTACT_URL || '',
  },
  // Example operator details: replace them with the real operator before launch.
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@example.com',
  legal: {
    operatorName: 'Relay Example Studio',
    address: '123 Example Street, Sample City 00000, Exampleland',
    jurisdiction: 'the laws of Exampleland',
    updatedAt: '2026-12-18',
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
