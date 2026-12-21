export const LEVELS=['Tutorial island','NPC no more','Side-quest enjoyer','Respawn pro','Glitch in the matrix','Any% optimist','Cheat code: sleep','Boss slayer','Hidden ending','New game plus'];
export const XP_PER_LEVEL=100;
export const readTotalXp=()=>{try{return Math.max(0,Number(localStorage.getItem('mission-total-xp')||20))}catch{return 20}};
export function levelFor(xp:number){const level=Math.min(LEVELS.length,Math.floor(xp/XP_PER_LEVEL)+1);const inLevel=level===LEVELS.length?Math.min(XP_PER_LEVEL,xp-(LEVELS.length-1)*XP_PER_LEVEL):xp%XP_PER_LEVEL;return {level,inLevel,name:LEVELS[level-1]}}
