export type Team = {
  id: string;
  name: string;
  flag: string;
};

export const INITIAL_TEAMS: Team[] = [
  // Top Left
  { id: 'fra', name: 'France', flag: '🇫🇷' },
  { id: 'swe', name: 'Sweden', flag: '🇸🇪' },
  { id: 'rsa', name: 'South Africa', flag: '🇿🇦' },
  { id: 'can', name: 'Canada', flag: '🇨🇦' },
  { id: 'ned', name: 'Netherlands', flag: '🇳🇱' },
  { id: 'mar', name: 'Morocco', flag: '🇲🇦' },
  { id: 'por', name: 'Portugal', flag: '🇵🇹' },
  { id: 'cro', name: 'Croatia', flag: '🇭🇷' },
  // Bottom Left
  { id: 'esp', name: 'Spain', flag: '🇪🇸' },
  { id: 'aut', name: 'Austria', flag: '🇦🇹' },
  { id: 'usa', name: 'USA', flag: '🇺🇸' },
  { id: 'bih', name: 'Bosnia & Herz.', flag: '🇧🇦' },
  { id: 'bel', name: 'Belgium', flag: '🇧🇪' },
  { id: 'sen', name: 'Senegal', flag: '🇸🇳' },
  { id: 'gha', name: 'Ghana', flag: '🇬🇭' },
  { id: 'col', name: 'Colombia', flag: '🇨🇴' },
  // Top Right
  { id: 'par', name: 'Paraguay', flag: '🇵🇾' },
  { id: 'ger', name: 'Germany', flag: '🇩🇪' },
  { id: 'bra', name: 'Brazil', flag: '🇧🇷' },
  { id: 'jpn', name: 'Japan', flag: '🇯🇵' },
  { id: 'civ', name: 'Ivory Coast', flag: '🇨🇮' },
  { id: 'nor', name: 'Norway', flag: '🇳🇴' },
  { id: 'mex', name: 'Mexico', flag: '🇲🇽' },
  { id: 'ecu', name: 'Ecuador', flag: '🇪🇨' },
  // Bottom Right
  { id: 'eng', name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { id: 'cod', name: 'DR Congo', flag: '🇨🇩' },
  { id: 'arg', name: 'Argentina', flag: '🇦🇷' },
  { id: 'cpv', name: 'Cape Verde', flag: '🇨🇻' },
  { id: 'aus', name: 'Australia', flag: '🇦🇺' },
  { id: 'egy', name: 'Egypt', flag: '🇪🇬' },
  { id: 'sui', name: 'Switzerland', flag: '🇨🇭' },
  { id: 'alg', name: 'Algeria', flag: '🇩🇿' },
];

export const TEAM_MAP = INITIAL_TEAMS.reduce((acc, team) => {
  acc[team.id] = team;
  return acc;
}, {} as Record<string, Team>);
