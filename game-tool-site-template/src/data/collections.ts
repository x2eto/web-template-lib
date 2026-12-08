import type { CatalogCollection } from './types.ts';
import { DROP_SAMPLES } from '../modules/probability/data.ts';
import { RECIPES } from '../modules/crafting/data.ts';

export const COLLECTIONS: CatalogCollection[] = [
  {
    slug: 'drops',
    title: 'Drop catalog',
    description: 'Fictional encounter rewards. Compare sources and base rates, then explore a drop in the probability calculator.',
    fields: [
      { key: 'tier', label: 'Rarity', format: 'badge', filter: true },
      { key: 'encounter', label: 'Encounter', filter: true },
      { key: 'probability', label: 'Base rate', format: 'percent' }
    ],
    columns: ['tier', 'encounter', 'probability'],
    entries: DROP_SAMPLES.map((drop) => ({
      slug: drop.id,
      name: drop.name,
      summary: `A fictional reward from ${drop.encounter}.`,
      description: drop.description,
      values: { tier: drop.tier, encounter: drop.encounter, probability: drop.probability },
      actions: [{ tool: 'probability', label: 'Explore drop probability', params: { preset: drop.id } }]
    }))
  },
  {
    slug: 'recipes',
    title: 'Crafting recipes',
    description: 'Fictional workshop recipes. Check batch yields and ingredients, then plan quantities against your inventory.',
    fields: [
      { key: 'station', label: 'Station', filter: true },
      { key: 'output', label: 'Output per batch', format: 'number' },
      { key: 'ingredients', label: 'Ingredients per batch' }
    ],
    columns: ['station', 'output'],
    entries: RECIPES.map((recipe) => ({
      slug: recipe.id,
      name: recipe.name,
      summary: `A fictional recipe prepared at the ${recipe.station}.`,
      description: recipe.description,
      values: {
        station: recipe.station,
        output: recipe.outputQuantity,
        ingredients: recipe.ingredients.map((item) => `${item.quantity} × ${item.name}`).join(', ')
      },
      actions: [{ tool: 'materials', label: 'Plan required materials', params: { recipe: recipe.id } }]
    }))
  },
  {
    slug: 'codes',
    title: 'Reward code examples',
    description: 'Non-redeemable samples showing how a code directory can display rewards and states. None works in a game.',
    fields: [
      { key: 'status', label: 'Example state', format: 'badge', filter: true },
      { key: 'reward', label: 'Example reward' }
    ],
    columns: ['status', 'reward'],
    entries: [
      { slug: 'sample-workshop', name: 'SAMPLE-WORKSHOP', summary: 'A fictional active-state example, not redeemable.', values: { status: 'Active example', reward: '20 workshop tokens' } },
      { slug: 'sample-expedition', name: 'SAMPLE-EXPEDITION', summary: 'A fictional active-state example, not redeemable.', values: { status: 'Active example', reward: '3 supply packs' } },
      { slug: 'sample-archive', name: 'SAMPLE-ARCHIVE', summary: 'A fictional expired-state example, not redeemable.', values: { status: 'Expired example', reward: 'An archive banner' } }
    ]
  }
];
