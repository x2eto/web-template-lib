import { SITE } from './site.config.ts';

export const COPY = {
  ui: {
    home: 'Home',
    skipLink: 'Skip to content',
    updated: `Sample revised ${SITE.dataUpdated}`,
    estimates: 'Fictional sample data',
    methodLink: 'Data & assumptions',
    tools: 'Tools',
    database: 'Database',
    entries: (count: number) => `${count} entries`,
    open: 'Open tool',
    browse: 'Browse collection',
    emptyValue: '—'
  },
  footer: {
    updated: `Sample revised ${SITE.dataUpdated}`,
    disclaimer: 'Independent tools. Fictional examples.',
    rates: 'Not live game data or redeemable rewards.',
    rights: (year: number) => `© ${year} ${SITE.brand} · Website template`
  },
  home: {
    eyebrow: 'Game tools & reference',
    title: 'Less guesswork. More game time.',
    lede: 'Run the numbers, check a recipe, find what you need. Practical tools and reference, built around the way you play.',
    toolsTitle: 'Plan your next move',
    databaseTitle: 'Look it up',
    allTools: 'All tools →',
    allCollections: 'All collections →',
    note: 'A working template with fictional examples. Replace the collections and choose the tools that fit your game.'
  },
  tools: {
    title: 'Tools for the task at hand',
    description: 'Estimate chances or plan supplies. Each tool has its own inputs and clearly stated rules.',
    assumptions: 'Before using the result',
    empty: 'No tools are included in this site yet.',
    input: 'Start with',
    output: 'Find out'
  },
  database: {
    title: 'A reference worth keeping open',
    description: 'Browse fictional sample collections. Each has its own fields and filters; not every game revolves around a drop rate.',
    empty: 'No collections have been added yet.',
    fields: 'In this collection',
    about: 'About this entry',
    facts: 'Reference details',
    related: 'More in this collection',
    actions: 'Use this entry',
    sampleNote: 'Original fictional sample content — replace and verify it before using this site as a game guide.'
  },
  table: {
    name: 'Name',
    searchPlaceholder: 'Search this collection…',
    empty: 'No entries match. Clear the search or change a filter.',
    noEntries: 'This collection has no entries yet.',
    all: (label: string) => `All: ${label}`,
    sort: 'Sort by',
    ascending: 'ascending',
    descending: 'descending',
    reset: 'Clear filters',
    count: (visible: number, total: number) => `${visible} of ${total} entries`
  },
  about: {
    title: 'Know what goes into the answer',
    description: 'Where the sample content comes from, which rules the tools use and what to verify before adapting the template.',
    sourcesTitle: 'Original examples, not a live database',
    sourcesBody: 'The encounter drops and workshop recipes illustrate two different gameplay patterns. Collections share the same browsing and detail pages, but the tools keep their own calculation rules.',
    rulesTitle: 'Tool assumptions',
    reuseTitle: 'Before publishing a real game guide',
    reuseBody: 'Replace the sample content with material you have permission to use. Record sources and actual verification dates. Validate each tool against the target game; do not present fictional values or independent-attempt estimates as official results. The sample revision date only records edits to this template.'
  },
  notFound: {
    seoTitle: 'Page not found',
    seoDescription: 'Find a tool or return to the reference library.',
    headerTitle: 'This page is not in the field guide.',
    headerDescription: 'The address may have changed. Browse the current tools and collections to find what you need.',
    homeLink: 'Back to home',
    toolsLink: 'Browse tools'
  }
} as const;
