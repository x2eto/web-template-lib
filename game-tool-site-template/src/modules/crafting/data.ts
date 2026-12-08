import type { Recipe } from '../../lib/crafting.ts';

export interface CraftingRecipe extends Recipe {
  /** 制作站位，仅资料展示，不参与计算 */
  station: string;
  /** 一句话说明，仅资料展示，不参与计算 */
  description: string;
}

export const RECIPES: CraftingRecipe[] = [
  {
    id: 'glow-lantern-kit',
    name: 'Glow Lantern Kit',
    outputQuantity: 1,
    station: "Tinker's Bench",
    description: 'A hand-sized lantern frame wired for a steady ember glow.',
    ingredients: [
      { id: 'copper-coil', name: 'Copper Coil', quantity: 2 },
      { id: 'glass-pane', name: 'Glass Pane', quantity: 1 },
      { id: 'ember-dust', name: 'Ember Dust', quantity: 3 }
    ]
  },
  {
    id: 'ember-vial',
    name: 'Ember Vial',
    outputQuantity: 4,
    station: 'Alchemy Still',
    description: 'Four sealed vials per batch, each holding a slow-burning ember charge.',
    ingredients: [
      { id: 'glass-pane', name: 'Glass Pane', quantity: 1 },
      { id: 'ember-dust', name: 'Ember Dust', quantity: 2 },
      { id: 'moss-salt', name: 'Moss Salt', quantity: 1 }
    ]
  },
  {
    id: 'kiln-brick',
    name: 'Kiln Brick',
    outputQuantity: 1,
    station: 'Stone Kiln',
    description: 'A dense fired block used to patch kiln walls and hearth bases.',
    ingredients: [
      { id: 'clay-lump', name: 'Clay Lump', quantity: 4 },
      { id: 'ember-dust', name: 'Ember Dust', quantity: 1 }
    ]
  },
  {
    id: 'survey-kite',
    name: 'Survey Kite',
    outputQuantity: 2,
    station: "Tinker's Bench",
    description: 'Two light kites per batch, built to carry a marker line over rough ground.',
    ingredients: [
      { id: 'copper-coil', name: 'Copper Coil', quantity: 3 },
      { id: 'cloth-strip', name: 'Cloth Strip', quantity: 2 }
    ]
  }
];
