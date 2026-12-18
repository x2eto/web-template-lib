export const site = {
  name: 'Morrow',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@example.com',
  // Example operator details: replace them with the real operator before launch.
  legal: {
    operatorName: 'Morrow Example Studio',
    address: '123 Example Street, Sample City 00000, Exampleland',
    jurisdiction: 'the laws of Exampleland',
    updatedAt: '2026-12-18',
    refundWindowDays: 14,
  },
} as const;
