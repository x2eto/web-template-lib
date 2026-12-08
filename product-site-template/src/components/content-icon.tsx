import {
  Code2,
  Columns2,
  Compass,
  FolderOpen,
  Globe2,
  Layers2,
  PenLine,
  Terminal,
  Workflow,
} from 'lucide-react';
import type {IconName} from '@/content/types';

const icons = {
  layers: Layers2,
  terminal: Terminal,
  workflow: Workflow,
  folder: FolderOpen,
  globe: Globe2,
  code: Code2,
  pen: PenLine,
  compass: Compass,
  columns: Columns2,
};

export function ContentIcon({
  name,
  size = 22,
}: {
  name: IconName;
  size?: number;
}) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
