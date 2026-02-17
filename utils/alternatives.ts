
import { ProductiveAlternative, AlternativeCategory } from '../types';

export const allAlternatives: ProductiveAlternative[] = [
  // Fysiek
  { id: 'stretchen', category: 'fysiek', label: 'Stretchen', emoji: '🧘', description: 'Rek je lichaam even uit' },
  { id: 'wandelen', category: 'fysiek', label: 'Wandelen', emoji: '🚶', description: 'Pak wat frisse lucht' },
  { id: 'ademhaling', category: 'fysiek', label: 'Ademhaling', emoji: '🌬️', description: 'Doe een ademhalingsoefening' },

  // Cognitief
  { id: 'journalen', category: 'cognitief', label: 'Journalen', emoji: '📝', description: 'Schrijf je gedachten op' },
  { id: 'lezen', category: 'cognitief', label: 'Lezen', emoji: '📖', description: 'Lees een paar pagina\'s' },
  { id: 'mediteren', category: 'cognitief', label: 'Mediteren', emoji: '🧠', description: 'Stilte voor je geest' },

  // Educatief
  { id: 'educatieve-video', category: 'educatief', label: 'Educatieve video', emoji: '🎓', description: 'Bekijk iets leerrijks' },
  { id: 'puzzelen', category: 'educatief', label: 'Puzzelen', emoji: '🧩', description: 'Daag je brein uit' },
  { id: 'taal-oefenen', category: 'educatief', label: 'Taal oefenen', emoji: '🗣️', description: 'Oefen een nieuwe taal' },

  // Sociaal
  { id: 'vriend-bellen', category: 'sociaal', label: 'Vriend bellen', emoji: '📞', description: 'Bel iemand die je waardeert' },
  { id: 'lief-berichtje', category: 'sociaal', label: 'Lief berichtje sturen', emoji: '💌', description: 'Stuur iemand een warm bericht' },
];

export const categoryLabels: Record<AlternativeCategory, string> = {
  fysiek: 'Fysiek',
  cognitief: 'Cognitief',
  educatief: 'Educatief',
  sociaal: 'Sociaal',
};

export const categoryEmojis: Record<AlternativeCategory, string> = {
  fysiek: '💪',
  cognitief: '🧠',
  educatief: '📚',
  sociaal: '❤️',
};

export function getAlternativesByCategory(category: AlternativeCategory): ProductiveAlternative[] {
  return allAlternatives.filter(a => a.category === category);
}

export function getAlternativeById(id: string): ProductiveAlternative | undefined {
  return allAlternatives.find(a => a.id === id);
}

export function getRandomAlternatives(selectedIds: string[], count: number = 3): ProductiveAlternative[] {
  const selected = allAlternatives.filter(a => selectedIds.includes(a.id));
  const shuffled = [...selected].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
