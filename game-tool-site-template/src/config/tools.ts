export interface ToolDefinition {
  id: 'probability' | 'materials';
  title: string;
  description: string;
  input: string;
  output: string;
  assumptions: string;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'probability',
    title: 'Probability calculator',
    description: 'Estimate the chance of a drop and the attempts needed to reach your target probability.',
    input: 'Success rate · Attempts',
    output: 'Cumulative chance · Milestones',
    assumptions: 'Each attempt is independent with the same probability. No pity, changing rates or luck modifiers are assumed. Sample presets are fictional; a target probability is not a guarantee.'
  },
  {
    id: 'materials',
    title: 'Material planner',
    description: 'Scale a recipe, account for batch sizes and see what is missing from your inventory.',
    input: 'Recipe · Quantity · Inventory',
    output: 'Batches · Material shortfalls',
    assumptions: 'Materials are counted for one recipe level only. Whole batches round up; no recursive crafting, alternate recipes or automatic purchases are included. Sample recipes are fictional.'
  }
];

export function toolHref(id: string, params: Record<string, string> = {}, tools: readonly ToolDefinition[] = TOOLS): string | undefined {
  if (!tools.some((tool) => tool.id === id)) return undefined;
  const query = new URLSearchParams(params).toString();
  return `/tools/${id}/${query ? `?${query}` : ''}`;
}
