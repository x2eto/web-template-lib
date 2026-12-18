import { SITE } from './site.config.ts';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalPage {
  slug: 'privacy' | 'terms' | 'refunds';
  title: string;
  description: string;
  sections: LegalSection[];
}

const contact = () => `Email: ${SITE.supportEmail}`;

export const legalUpdatedAt = SITE.legalUpdated;

const shared = {
  controller: {
    heading: 'Who is responsible for this site',
    paragraphs: [
      `This website is operated by ${SITE.operator.name} (“we”, “us”), ${SITE.operator.address}. ${contact()}.`,
      'These details are examples. Before publishing, replace them with the legal name, postal address and contact address of the person or organisation that operates the site.'
    ]
  },
  rights: {
    heading: 'Your rights and how to use them',
    paragraphs: [
      'Where the GDPR or similar laws apply, you may ask to access, correct, delete or restrict the personal data we hold about you, object to processing based on legitimate interests, or ask for a copy of your data in a portable format. You may also withdraw consent at any time for processing that relies on it, and you have the right to lodge a complaint with your local supervisory authority.',
      `To make a request, email ${SITE.supportEmail}. We may ask you to confirm your identity before acting. We respond within the period required by applicable law.`,
      'This template does not provide an automated export or account-deletion feature. If you add accounts, decide how requests will be verified and handled before launch.'
    ]
  },
  transfer: {
    heading: 'Service providers and international transfers',
    paragraphs: [
      'We rely on third-party services to run this site, such as hosting, content delivery and, when enabled, analytics and advertising. These providers process data on our instructions and may be located outside your country.',
      'Where data is transferred out of the EEA, the United Kingdom or Switzerland, we rely on safeguards such as the European Commission’s adequacy decisions or Standard Contractual Clauses. List the actual providers and the safeguard that applies to each before launch.'
    ]
  },
  retention: {
    heading: 'How long we keep data',
    paragraphs: [
      'We keep personal data only as long as needed for the purposes described here, to comply with legal obligations, or to resolve disputes. The retention periods listed below are examples and must be replaced with your real periods before launch.',
      `Hosting and server logs: [retention period to be defined]. Analytics and advertising data: kept by the providers under their own retention settings. Correspondence received at ${SITE.supportEmail}: [retention period to be defined].`
    ]
  },
  changes: {
    heading: 'Changes to this page',
    paragraphs: [
      `When we change this page, the “Last updated” date above changes as well. Material changes are highlighted on the site where appropriate. Questions about this page can be sent to ${SITE.supportEmail}.`
    ]
  }
};

export const privacyPolicy: LegalPage = {
  slug: 'privacy',
  title: 'Privacy Policy',
  description: 'What this site stores in your browser, what the hosting provider logs, and the choices you have when optional analytics or advertising are enabled.',
  sections: [
    shared.controller,
    {
      heading: 'Data processed to provide the site',
      paragraphs: [
        'The calculators and planners run in your browser. The values you type, such as drop rates, attempt counts or inventory, are not sent to our servers and are not stored by this site.',
        'Your theme choice (light or dark) is saved in your browser’s local storage so the site remembers it on your next visit. This is necessary for the feature you asked for and is not used for any other purpose. You can remove it by clearing site data in your browser.',
        'Our hosting provider records standard request logs to deliver and secure the site, which may include your IP address, browser and device information, referring page and the time of each request. We do not use these logs to build a profile of you. Replace this paragraph with the log fields and retention period of your actual host.'
      ]
    },
    {
      heading: 'Optional analytics and advertising',
      paragraphs: [
        'This template can load Google Analytics and Google AdSense. They are optional: both are off until you enable them in the site configuration, and they only run after you have given consent through the privacy settings panel.',
        'When enabled, these services set cookies or similar identifiers to recognise your browser and device. Google Analytics reports aggregated visits and interactions; AdSense uses information about your visit and device to select and measure ads. IP addresses are processed by these providers under their own terms. See the providers’ policies for details and for the choices they offer.',
        'You can change or withdraw your choice at any time through “Privacy settings” in the footer. Withdrawing consent does not affect processing that has already taken place.'
      ]
    },
    {
      heading: 'Legal bases (EEA, United Kingdom and Switzerland)',
      paragraphs: [
        'Where the GDPR or the UK GDPR applies, we process request logs to provide and secure the site and to meet legal obligations (legitimate interests and legal obligation), and we store your theme choice to provide the feature you requested (contract performance or legitimate interests, depending on your setup). Analytics and advertising run only on your consent.',
        'Confirm these bases with the operator’s legal adviser and adjust them to the actual configuration before launch.'
      ]
    },
    shared.retention,
    shared.transfer,
    shared.rights,
    shared.changes
  ]
};

export const termsOfService: LegalPage = {
  slug: 'terms',
  title: 'Terms of Service',
  description: 'The conditions for using this website, the status of its sample data and what responsibility the operator does and does not take.',
  sections: [
    shared.controller,
    {
      heading: 'Using the site',
      paragraphs: [
        'You may use the tools and reference content for personal, non-commercial purposes. You agree not to interfere with the operation of the site, not to attempt to access it by automated means at a volume that burdens the service, and not to use it for unlawful purposes.',
        'If you add accounts, payments or uploaded content, extend these terms with the rules that apply to those features before launch.'
      ]
    },
    {
      heading: 'Sample data and calculation results',
      paragraphs: [
        'All drop tables, recipes, reward codes and game references on this site are fictional examples that demonstrate the template. They are not official game data, and reward codes are not redeemable in any game.',
        'The calculators apply the assumptions stated on each tool page. Results are estimates based on those assumptions and the values you enter; they are not guarantees of any outcome in a game.',
        'Before publishing real game content, make sure you have the rights to use it, state your sources and verification dates, and do not present estimates as official information.'
      ]
    },
    {
      heading: 'Intellectual property',
      paragraphs: [
        `The design, code and original sample content of this site belong to ${SITE.operator.name} or their licensors, unless stated otherwise. Game names, trademarks and related content that you add may belong to their respective owners; their use here does not imply endorsement.`,
        'The Manrope typeface is distributed under the SIL Open Font License; the licence text is available at /fonts/OFL.txt.'
      ]
    },
    {
      heading: 'Availability and liability',
      paragraphs: [
        'The site is provided on an “as is” basis. We work to keep it accurate and available but do not guarantee that it will be uninterrupted or free of errors, and we may change or discontinue parts of it.',
        'To the extent permitted by law, we are not liable for indirect or consequential loss arising from your use of the site or reliance on its results. Nothing in these terms excludes liability that cannot be excluded under applicable law, including your statutory rights as a consumer.'
      ]
    },
    {
      heading: 'Changes to the site and these terms',
      paragraphs: [
        'We may update the tools, content and these terms. The date at the top shows when these terms were last revised. Continued use of the site after a revision means you accept the revised terms.'
      ]
    },
    {
      heading: 'Governing law',
      paragraphs: [
        `These terms are governed by ${SITE.operator.jurisdiction}, without prejudice to mandatory consumer protection rules that apply in your country of residence. Replace this clause with the governing law that fits the operator and its audience.`,
        `Questions about these terms can be sent to ${SITE.supportEmail}.`
      ]
    }
  ]
};

export const refundPolicy: LegalPage = {
  slug: 'refunds',
  title: 'Refund Policy',
  description: 'This site is free to use and does not sell anything. The rules below explain the current position and what must be added before paid features are introduced.',
  sections: [
    shared.controller,
    {
      heading: 'No paid products on this site',
      paragraphs: [
        'All tools and reference content on this site are free of charge. We do not sell subscriptions, licences, digital goods or in-game items, and no payment can be made through this site. Because nothing is purchased here, there are no payments to refund.',
        'Reward codes shown on this site are illustrative examples and cannot be redeemed or purchased.'
      ]
    },
    {
      heading: 'Before adding paid features',
      paragraphs: [
        'If the site later offers paid products or services, this page must be replaced before the first sale. The replacement should state the price and currency, the billing period, how to cancel, the conditions under which refunds are given, the refund method and timing, and how to request a refund.',
        'Where consumers have a statutory right of withdrawal, such as the 14-day right for distance contracts in the European Union, describe it accurately together with any exception that applies, such as digital content or services supplied immediately at the consumer’s express request. A refund policy must not remove or misstate rights that consumers have by law.'
      ]
    },
    {
      heading: 'Contact',
      paragraphs: [
        `If you believe a payment was taken in connection with this site, contact ${SITE.supportEmail} with the date, the amount and the name shown on the payment so that it can be investigated.`
      ]
    },
    shared.changes
  ]
};

export const legalPages: Record<LegalPage['slug'], LegalPage> = {
  privacy: privacyPolicy,
  terms: termsOfService,
  refunds: refundPolicy
};
