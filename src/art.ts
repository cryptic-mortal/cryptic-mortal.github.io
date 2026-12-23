const files = import.meta.glob('./assets/art/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export const art = (name: string): string => files[`./assets/art/${name}.svg`]
