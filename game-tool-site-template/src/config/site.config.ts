export const SITE = {
  url: 'https://fieldkit.example.com',
  brand: 'Fieldkit',
  title: 'Fieldkit — Game Tools & Reference',
  description: 'Useful tools and searchable reference for your next session. Explore fictional drop tables, workshop recipes and working calculators in this game-site template.',
  keywords: 'game tools template, game database, probability calculator, material planner',
  dataUpdated: '2026-12-08',
  dataSources: [
    'Original fictional encounter rewards, workshop recipes and non-redeemable reward codes.',
    'Sample rates and quantities demonstrate the template; they are not verified game data.',
    'Probability and material calculations use the explicit assumptions listed for each tool.'
  ],
  accent: '#087f8c',
  lang: 'en',
  adsEnabled: false,
  adsenseId: '',
  analyticsId: '',
  // 以下均为示例资料，上线前必须替换为运营者的真实信息
  supportEmail: 'support@example.com',
  operator: {
    name: 'Fieldkit Example Studio',
    address: '123 Example Street, Sample City 00000, Exampleland',
    jurisdiction: 'the laws of Exampleland'
  },
  legalUpdated: '2026-12-18'
} as const;
