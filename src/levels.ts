export const LEVELS=['Tutorial island','NPC no more','Side-quest enjoyer','Respawn pro','Glitch in the matrix','Any% optimist','Cheat code: sleep','Boss slayer','Hidden ending','New game plus'];
// Total XP needed to reach each level (level 1 starts at 0). Each level asks a little more than the last.
export const LEVEL_XP=[0,400,1100,2100,3500,5300,7600,10500,14000,18000];
export const readTotalXp=()=>{try{return Math.max(0,Number(localStorage.getItem('mission-total-xp')||20))}catch{return 20}};
export function levelFor(xp:number){
  let level=1;for(let i=0;i<LEVEL_XP.length;i++)if(xp>=LEVEL_XP[i])level=i+1;
  const last=level===LEVELS.length;
  const base=LEVEL_XP[level-1];const span=last?LEVEL_XP[level-1]-LEVEL_XP[level-2]:LEVEL_XP[level]-base;
  const inLevel=last?span:xp-base;
  return {level,inLevel,span,pct:Math.min(100,Math.round(inLevel/span*100)),name:LEVELS[level-1],toNext:last?0:LEVEL_XP[level]-xp};
}
