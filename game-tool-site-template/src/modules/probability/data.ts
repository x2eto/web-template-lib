export type DropTier = 'Common' | 'Rare' | 'Epic' | 'Legendary';

/** 计算器可选的预设：id 用于 ?preset= 预选，probability 为 0~1 的单次概率 */
export interface ProbabilityPreset {
  id: string;
  name: string;
  probability: number;
}

/** 掉落样本条目 */
export interface DropSample {
  id: string;
  name: string;
  /** 单次尝试掉落概率，0~1 */
  probability: number;
  /** 副本地点 */
  encounter: string;
  tier: DropTier;
  description: string;
}

// 名称、地点与数值均为本模板虚构，仅用于演示概率工具。
export const DROP_SAMPLES: DropSample[] = [
  {
    id: 'hollow-lantern-oil',
    name: 'Hollow Lantern Oil',
    probability: 0.62,
    encounter: 'Mossgrave Crypts · Antechamber',
    tier: 'Common',
    description: 'A stoppered flask of pale oil that still gutters when the crypt drafts go still.'
  },
  {
    id: 'brass-warden-crest',
    name: 'Brass Warden Crest',
    probability: 0.08,
    encounter: 'Mossgrave Crypts · Warden Gallery',
    tier: 'Rare',
    description: 'A dented shoulder crest stamped with the sigil of a watch that never stood down.'
  },
  {
    id: 'glimmerglass-lens',
    name: 'Glimmerglass Lens',
    probability: 0.02,
    encounter: 'Sunken Reliquary · Mirror Hall',
    tier: 'Rare',
    description: 'A ground lens that bends lamp light into thin arcs across the flooded floor.'
  },
  {
    id: 'cinderbound-sigil',
    name: 'Cinderbound Sigil',
    probability: 0.004,
    encounter: 'Cinderfall Depths · Furnace Choir',
    tier: 'Epic',
    description: 'A slate disc whose engraved ring stays warm long after the choir fires die.'
  },
  {
    id: 'ashen-bell-clapper',
    name: 'Ashen Bell Clapper',
    probability: 0.0015,
    encounter: 'Cinderfall Depths · Vault of the Ninth Bell',
    tier: 'Epic',
    description: 'The iron tongue of a cracked bell, still furred with grey ash from the vault.'
  },
  {
    id: 'whispering-key-of-ulm',
    name: 'Whispering Key of Ulm',
    probability: 0.0002,
    encounter: 'Sunken Reliquary · Drowned Archive',
    tier: 'Legendary',
    description: 'A key of pale coral that hums a low note whenever it nears a locked shelf.'
  }
];

export const PROBABILITY_PRESETS: ProbabilityPreset[] = DROP_SAMPLES.map(({ id, name, probability }) => ({
  id,
  name,
  probability
}));
