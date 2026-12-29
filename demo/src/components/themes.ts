import type { AdapterType } from '../stores/playground-store';

/** The themes in the order the demo offers them, on every page */
export const THEMES: { value: AdapterType; label: string }[] = [
  { value: 'shadcn', label: 'shadcn/ui' },
  { value: 'mantine', label: 'Mantine' },
  { value: 'chakra', label: 'Chakra UI' },
  { value: 'mui', label: 'MUI' },
  { value: 'antd', label: 'Ant Design' },
  { value: 'headless', label: 'Headless' },
];
