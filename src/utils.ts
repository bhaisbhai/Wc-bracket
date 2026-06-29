import { INITIAL_TEAMS } from './data';

export function getParticipants(matchId: number, winners: Record<number, string>): [string | null, string | null] {
  if (matchId <= 16) {
    return [INITIAL_TEAMS[(matchId - 1) * 2].id, INITIAL_TEAMS[(matchId - 1) * 2 + 1].id];
  }
  if (matchId <= 24) {
    const prev1 = (matchId - 17) * 2 + 1;
    return [winners[prev1] || null, winners[prev1 + 1] || null];
  }
  if (matchId <= 28) {
    const prev1 = (matchId - 25) * 2 + 17;
    return [winners[prev1] || null, winners[prev1 + 1] || null];
  }
  if (matchId <= 30) {
    const prev1 = (matchId - 29) * 2 + 25;
    return [winners[prev1] || null, winners[prev1 + 1] || null];
  }
  if (matchId === 31) {
    return [winners[29] || null, winners[30] || null];
  }
  return [null, null];
}

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export function polarToCart(cx: number, cy: number, r: number, thetaDegrees: number) {
  const theta = thetaDegrees * (Math.PI / 180);
  return {
    x: cx + r * Math.cos(theta),
    y: cy + r * Math.sin(theta)
  };
}

export function getLeafTheta(i: number) {
  if (i < 16) {
    return 260 - i * (160 / 15);
  } else {
    return -80 + (i - 16) * (160 / 15);
  }
}

export function getMatchTheta(m: number): number {
  if (m <= 16) {
    const leafA = (m - 1) * 2;
    const leafB = (m - 1) * 2 + 1;
    return (getLeafTheta(leafA) + getLeafTheta(leafB)) / 2;
  }
  if (m <= 24) {
    const childA = (m - 17) * 2 + 1;
    const childB = childA + 1;
    return (getMatchTheta(childA) + getMatchTheta(childB)) / 2;
  }
  if (m <= 28) {
    const childA = (m - 25) * 2 + 17;
    const childB = childA + 1;
    return (getMatchTheta(childA) + getMatchTheta(childB)) / 2;
  }
  if (m <= 30) {
    const childA = (m - 29) * 2 + 25;
    const childB = childA + 1;
    return (getMatchTheta(childA) + getMatchTheta(childB)) / 2;
  }
  if (m === 31) {
    return 0; // Final doesn't really have a single theta
  }
  return 0;
}

export function getMatchRadius(m: number) {
  // m is the match number (1-31)
  // 0 is the center.
  // Leaves (teams 0-31) are at radius 420.
  if (m <= 16) return 350;
  if (m <= 24) return 280;
  if (m <= 28) return 210;
  if (m <= 30) return 140;
  return 0; // 31
}

export function getParentMatch(m: number) {
  if (m <= 16) return Math.floor((m - 1) / 2) + 17;
  if (m <= 24) return Math.floor((m - 17) / 2) + 25;
  if (m <= 28) return Math.floor((m - 25) / 2) + 29;
  if (m <= 30) return 31;
  return 0;
}

export function getChildrenMatches(m: number): [number, number] {
  if (m <= 16) return [0, 0];
  if (m <= 24) return [(m - 17) * 2 + 1, (m - 17) * 2 + 2];
  if (m <= 28) return [(m - 25) * 2 + 17, (m - 25) * 2 + 18];
  if (m <= 30) return [(m - 29) * 2 + 25, (m - 29) * 2 + 26];
  if (m === 31) return [29, 30];
  return [0, 0];
}
