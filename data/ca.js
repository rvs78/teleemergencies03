// Criteris d'avaluació de la programació de MP0060 (curs 2026-27) que avalua aquesta app.
export const CA = {
  '1.1': 'Descriu els objectius d’un centre coordinador d’emergències',
  '1.2': 'Enumera els elements que componen un centre de coordinació',
  '1.3': 'Classifica els tipus de recursos d’una central de coordinació',
  '1.4': 'Valora les característiques d’un centre 112 integrat i d’un 061',
  '1.5': 'Defineix les funcions i elements d’un sistema de despatx',
  '1.6': 'Identifica les plataformes tecnològiques existents',
  '2.1': 'Descriu els diferents canals de comunicació',
  '2.2': 'Descriu les barreres de la radiocomunicació',
  '2.3': 'Classifica els mitjans de transmissió',
  '2.4': 'Descriu els tipus d’ona i els elements d’una estació de ràdio',
  '2.5': 'Defineix el llenguatge radiofònic',
  '2.6': 'Utilitza tècniques de recepció de missatges i d’interrogatori',
  '2.7': 'Utilitza el llenguatge i les normes de comunicació via ràdio',
};
export const RA_OF = ca => ca.startsWith('1') ? 'RA1' : 'RA2';
