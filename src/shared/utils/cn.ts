import type { ClassValue } from '../components/ui/ui.types';

export const cn = (...classes: ClassValue[]): string => classes.filter(Boolean).join(' ');
