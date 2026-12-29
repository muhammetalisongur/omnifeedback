/** The component pages, in the order of the sidebar */
export const COMPONENTS: { name: string; path: string; icon: string; description: string }[] = [
  { name: 'Toast', path: '/toast', icon: '🔔', description: 'Short notifications that close by themselves' },
  { name: 'Modal', path: '/modal', icon: '📦', description: 'Dialogs with your own content' },
  { name: 'Loading', path: '/loading', icon: '⏳', description: 'A spinner over the page, or around a promise' },
  { name: 'Confirm', path: '/confirm', icon: '❓', description: 'A yes or no question that resolves to a boolean' },
  { name: 'Progress', path: '/progress', icon: '📊', description: 'Linear or circular progress' },
  { name: 'Drawer', path: '/drawer', icon: '📂', description: 'A panel from any edge' },
  { name: 'Sheet', path: '/sheet', icon: '📄', description: 'A sheet from the bottom, with snap points' },
  { name: 'Banner', path: '/banner', icon: '🏷️', description: 'An announcement across the page' },
  { name: 'Prompt', path: '/prompt', icon: '✏️', description: 'Asks for a value and checks it' },
  { name: 'Alert', path: '/alert', icon: '⚠️', description: 'Messages that stay in the page' },
  { name: 'Popconfirm', path: '/popconfirm', icon: '💬', description: 'A small question next to a button' },
  { name: 'Skeleton', path: '/skeleton', icon: '🦴', description: 'Placeholders while content loads' },
  { name: 'Empty', path: '/empty', icon: '📭', description: 'What to show when there is nothing' },
  { name: 'Result', path: '/result', icon: '✅', description: 'Success, error, 404, 403 and 500 pages' },
  { name: 'Connection', path: '/connection', icon: '🌐', description: 'Online and offline, with a queue' },
];
