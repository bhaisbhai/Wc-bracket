import { useState, useEffect } from 'react';
import { cn, getLeafTheta, getMatchTheta, getMatchRadius, getParentMatch, getChildrenMatches, polarToCart } from './utils';
import { Trophy, Loader2 } from 'lucide-react';

const MY_TO_ESPN_INDEX: Record<number, number> = {
  1: 0, 2: 2, 3: 4, 4: 1, 5: 11, 6: 10, 7: 9, 8: 8,
  9: 5, 10: 3, 11: 7, 12: 6, 13: 15, 14: 13, 15: 14, 16: 12,
  17: 16, 18: 17, 19: 20, 20: 21, 21: 18, 22: 19, 23: 22, 24: 23,
  25: 24, 26: 25, 27: 26, 28: 27,
  29: 28, 30: 29,
  31: 31
};

const drawHalfBracket = (cx: number, cy: number, rOut: number, rIn: number, tOut: number, tIn: number) => {
  const rArc = (rOut + rIn) / 2;
  const pOut = polarToCart(cx, cy, rOut, tOut);
  const pArc = polarToCart(cx, cy, rArc, tOut);
  const pInArc = polarToCart(cx, cy, rArc, tIn);
  const pIn = polarToCart(cx, cy, rIn, tIn);
  
  let sweep = tIn > tOut ? 1 : 0;
  if (Math.abs(tIn - tOut) > 180) sweep = 1 - sweep; // handle any 360 wrap edge cases
  
  if (Math.abs(tIn - tOut) < 0.1) {
    return `M ${pOut.x} ${pOut.y} L ${pIn.x} ${pIn.y}`;
  }
  
  return `M ${pOut.x} ${pOut.y} L ${pArc.x} ${pArc.y} A ${rArc} ${rArc} 0 0 ${sweep} ${pInArc.x} ${pInArc.y} L ${pIn.x} ${pIn.y}`;
};

export default function App() {
  const [winners, setWinners] = useState<Record<number, string>>({});
  const [teamsMap, setTeamsMap] = useState<Record<string, any>>({});
  const [initialTeams, setInitialTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard?dates=20260628-20260719')
      .then(r => r.json())
      .then(data => {
        const events = data.events;
        const newTeamsMap: Record<string, any> = {};
        const newInitialTeams: any[] = new Array(32).fill(null);
        const newWinners: Record<number, string> = {};

        for (let m = 1; m <= 16; m++) {
          const espnIdx = MY_TO_ESPN_INDEX[m];
          const event = events[espnIdx];
          if (event && event.competitions[0]) {
            const comps = event.competitions[0].competitors;
            const teamA = {
              id: comps[0].team.id,
              name: comps[0].team.displayName,
              abbreviation: comps[0].team.abbreviation,
              logo: comps[0].team.logo
            };
            const teamB = {
              id: comps[1].team.id,
              name: comps[1].team.displayName,
              abbreviation: comps[1].team.abbreviation,
              logo: comps[1].team.logo
            };
            newTeamsMap[teamA.id] = teamA;
            newTeamsMap[teamB.id] = teamB;
            
            const teamAIdx = (m - 1) * 2;
            const teamBIdx = (m - 1) * 2 + 1;
            newInitialTeams[teamAIdx] = teamA;
            newInitialTeams[teamBIdx] = teamB;
          }
        }

        for (let m = 1; m <= 31; m++) {
          const espnIdx = MY_TO_ESPN_INDEX[m];
          const event = events[espnIdx];
          if (event && event.competitions[0]) {
            const comp = event.competitions[0];
            if (comp.status.type.completed) {
              const winnerComp = comp.competitors.find((c: any) => c.winner);
              if (winnerComp) {
                newWinners[m] = winnerComp.team.id;
              }
            }
          }
        }

        setTeamsMap(newTeamsMap);
        setInitialTeams(newInitialTeams);
        setWinners(newWinners);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const getParticipants = (matchId: number, currentWinners: Record<number, string>): [string | null, string | null] => {
    if (matchId <= 16) {
      return [initialTeams[(matchId - 1) * 2]?.id || null, initialTeams[(matchId - 1) * 2 + 1]?.id || null];
    }
    if (matchId <= 24) {
      const prev1 = (matchId - 17) * 2 + 1;
      return [currentWinners[prev1] || null, currentWinners[prev1 + 1] || null];
    }
    if (matchId <= 28) {
      const prev1 = (matchId - 25) * 2 + 17;
      return [currentWinners[prev1] || null, currentWinners[prev1 + 1] || null];
    }
    if (matchId <= 30) {
      const prev1 = (matchId - 29) * 2 + 25;
      return [currentWinners[prev1] || null, currentWinners[prev1 + 1] || null];
    }
    if (matchId === 31) {
      return [currentWinners[29] || null, currentWinners[30] || null];
    }
    return [null, null];
  };

  const cleanWinnersObj = (currentWinners: Record<number, string>): Record<number, string> => {
    const newW = { ...currentWinners };
    for (let m = 17; m <= 31; m++) {
      const [p1, p2] = getParticipants(m, newW);
      if (newW[m] && newW[m] !== p1 && newW[m] !== p2) {
         delete newW[m];
      }
    }
    return newW;
  };

  const handleSelect = (matchId: number, teamId: string) => {
    setWinners(prev => {
      if (prev[matchId] === teamId) {
        const next = { ...prev };
        delete next[matchId];
        return cleanWinnersObj(next);
      }
      return cleanWinnersObj({ ...prev, [matchId]: teamId });
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center font-sans">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        <p className="mt-4 text-amber-600 tracking-widest uppercase font-bold text-xs">Loading Live Data...</p>
      </div>
    );
  }

  // Generate SVG Paths
  const paths = [];
  for (let m = 1; m <= 31; m++) {
    const winner = winners[m];
    const [teamA_id, teamB_id] = getParticipants(m, winners);
    const pathA_active = winner === teamA_id && winner != null;
    const pathB_active = winner === teamB_id && winner != null;

    if (m <= 16) {
      const leafA = (m - 1) * 2;
      const leafB = leafA + 1;
      const rOut = 420;
      const tA = getLeafTheta(leafA);
      const tB = getLeafTheta(leafB);
      const rm = getMatchRadius(m);
      const tm = getMatchTheta(m);
      paths.push({ d: drawHalfBracket(500, 500, rOut, rm, tA, tm), active: pathA_active });
      paths.push({ d: drawHalfBracket(500, 500, rOut, rm, tB, tm), active: pathB_active });
    } else if (m <= 30) {
      const [childA, childB] = getChildrenMatches(m);
      const rOut = getMatchRadius(childA);
      const tA = getMatchTheta(childA);
      const tB = getMatchTheta(childB);
      const rm = getMatchRadius(m);
      const tm = getMatchTheta(m);
      paths.push({ d: drawHalfBracket(500, 500, rOut, rm, tA, tm), active: pathA_active });
      paths.push({ d: drawHalfBracket(500, 500, rOut, rm, tB, tm), active: pathB_active });
    } else if (m === 31) {
      const p29 = polarToCart(500, 500, getMatchRadius(29), getMatchTheta(29));
      const p30 = polarToCart(500, 500, getMatchRadius(30), getMatchTheta(30));
      paths.push({ d: `M ${p29.x} ${p29.y} L 500 500`, active: pathA_active });
      paths.push({ d: `M ${p30.x} ${p30.y} L 500 500`, active: pathB_active });
    }
  }

  const nodeElements = [];
  
  // 32 Leaves
  for (let i = 0; i < 32; i++) {
    const team = initialTeams[i];
    const r = 420;
    const t = getLeafTheta(i);
    const p = polarToCart(500, 500, r, t);
    const parentMatch = Math.floor(i / 2) + 1;
    const isWinner = team && winners[parentMatch] === team?.id;
    
    if (team) {
      nodeElements.push(
        <div key={`leaf_${i}`} className="absolute z-20 group cursor-pointer" style={{ left: `${p.x/10}%`, top: `${p.y/10}%`, transform: 'translate(-50%, -50%)' }} onClick={() => handleSelect(parentMatch, team.id)}>
           <div className={cn("w-7 h-7 rounded-full overflow-hidden flex items-center justify-center transition-all duration-300 ring-offset-2 ring-offset-[#0a0a0a]", isWinner ? "ring-2 ring-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)] scale-110" : "opacity-80 hover:opacity-100 bg-[#151515]")}>
             {team.logo ? <img src={team.logo} alt={team.abbreviation} className="object-cover w-full h-full bg-white" /> : <span className="text-xs">{team.flag}</span>}
           </div>
           <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 bg-[#111] border border-[#333] text-[#d4af37] text-[10px] font-bold tracking-wider uppercase rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-50 drop-shadow-xl transition-opacity">
             {team.name}
           </div>
        </div>
      );
    }
  }

  // 30 Match Nodes
  for (let m = 1; m <= 30; m++) {
    const r = getMatchRadius(m);
    const t = getMatchTheta(m);
    const p = polarToCart(500, 500, r, t);
    
    const teamId = winners[m];
    const team = teamId ? teamsMap[teamId] : null;
    const parentMatch = getParentMatch(m);
    const isWinner = team && winners[parentMatch] === team.id;

    if (team) {
       nodeElements.push(
        <div key={`match_${m}`} className="absolute z-30 group cursor-pointer" style={{ left: `${p.x/10}%`, top: `${p.y/10}%`, transform: 'translate(-50%, -50%)' }} onClick={() => handleSelect(parentMatch, team.id)}>
           <div className={cn("w-8 h-8 rounded-full overflow-hidden flex items-center justify-center transition-all duration-300 ring-offset-2 ring-offset-[#0a0a0a]", isWinner ? "ring-2 ring-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)] scale-110" : "opacity-90 hover:opacity-100 bg-[#151515]")}>
             {team.logo ? <img src={team.logo} alt={team.abbreviation} className="object-cover w-full h-full bg-white" /> : <span className="text-sm">{team.flag}</span>}
           </div>
           <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 bg-[#111] border border-[#333] text-[#d4af37] text-[10px] font-bold tracking-wider uppercase rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-50 drop-shadow-xl transition-opacity">
             {team.name}
           </div>
        </div>
       );
    } else {
       nodeElements.push(
         <div key={`match_${m}`} className="absolute z-10" style={{ left: `${p.x/10}%`, top: `${p.y/10}%`, transform: 'translate(-50%, -50%)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[#5c4a30]"></div>
         </div>
       );
    }
  }

  const championId = winners[31];
  const champion = championId ? teamsMap[championId] : null;

  const centerNode = (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-40 pointer-events-none">
       {champion ? (
          <div className="flex flex-col items-center animate-in zoom-in duration-700">
             <div className="w-20 h-20 rounded-full bg-[#111] border-2 border-[#d4af37] flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.3)] overflow-hidden">
               {champion.logo ? (
                  <img src={champion.logo} alt={champion.abbreviation} className="object-cover w-20 h-20 bg-white" />
               ) : (
                  <span className="text-5xl drop-shadow-xl">{champion.flag}</span>
               )}
             </div>
             <div className="absolute top-[110%] flex flex-col items-center w-64 bg-[#0a0a0a]/80 px-4 py-2 rounded border border-[#333] backdrop-blur-md">
               <span className="text-lg font-black text-[#d4af37] uppercase tracking-widest drop-shadow-md text-center">{champion.name}</span>
               <span className="text-[9px] text-[#8a7350] font-bold tracking-[0.4em] mt-1 uppercase">Champion</span>
             </div>
          </div>
       ) : (
          <div className="w-16 h-16 rounded-full bg-[#151515] border border-[#333] flex items-center justify-center shadow-inner">
             <Trophy className="w-7 h-7 text-[#4a3c28]" strokeWidth={1.5} />
          </div>
       )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden flex flex-col items-center justify-center relative font-sans">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#1f1a14] via-[#0a0a0a] to-[#0a0a0a] pointer-events-none"></div>

      <div className="absolute top-8 left-8 text-left z-10 pointer-events-none">
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#d4af37] uppercase drop-shadow-lg">
          World Cup
        </h1>
        <p className="text-[9px] sm:text-[10px] font-bold tracking-[0.4em] text-[#8a7350] mt-1">2026 BRACKET</p>
      </div>

      <div className="w-full max-w-[1000px] sm:max-w-[95vh] aspect-square relative mx-auto my-auto z-20">
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 w-full h-full pointer-events-none">
          {paths.map((p, i) => (
            <path 
              key={i} 
              d={p.d} 
              fill="none" 
              stroke={p.active ? "#d4af37" : "#4a3c28"} 
              strokeWidth={p.active ? 2 : 1.5} 
              className={cn("transition-all duration-500", p.active ? "opacity-100" : "opacity-80")}
            />
          ))}
        </svg>
        
        {nodeElements}
        {centerNode}
      </div>
    </div>
  );
}
