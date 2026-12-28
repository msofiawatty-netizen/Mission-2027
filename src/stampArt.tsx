/// <reference types="vite/client" />
// Stamp artwork: cut-outs from vintage stamp scans, stored in public/stamps/<key>.jpg
export const LIB:{k:string;l:string;t:string}[]=[
 {k:"bloom",l:"White blossom",t:"flower garden plant spring wedding"},
 {k:"songbird",l:"Songbird",t:"music sing song bird guitar piano band voice"},
 {k:"folk",l:"Folk print",t:"craft print pattern ethnic culture"},
 {k:"orangebells",l:"Orange blooms",t:"flower garden plant"},
 {k:"petunia",l:"White petunia",t:"flower garden plant"},
 {k:"crocus",l:"Crocus",t:"flower garden plant spring"},
 {k:"toadstool",l:"Toadstool",t:"cook pasta dinner lunch meal cake bread curry soup salad dessert snack food bake recipe mushroom forage"},
 {k:"wren",l:"Brown bird",t:"bird birdwatch"},
 {k:"blossomtree",l:"Blossom tree",t:"tree plant nature garden"},
 {k:"anemone",l:"Anemone",t:"flower garden plant"},
 {k:"foliage",l:"Foliage",t:"forest leaf nature plant"},
 {k:"leafbrown",l:"Autumn leaf",t:"leaf nature journal write"},
 {k:"grasshopper",l:"Grasshopper",t:"insect science research biology experiment"},
 {k:"lily",l:"Lily",t:"flower garden plant"},
 {k:"whiteflowers",l:"White flowers",t:"flower garden plant"},
 {k:"sparrow",l:"Sparrow",t:"bird music sing"},
 {k:"browntlily",l:"Brown lily",t:"flower garden plant"},
 {k:"greenleaf",l:"Green leaves",t:"leaf nature plant"},
 {k:"orangecluster",l:"Orange cluster",t:"flower garden plant"},
 {k:"snailvine",l:"Snail vine",t:"garden plant nature"},
 {k:"creambloom",l:"Cream bloom",t:"flower garden plant"},
 {k:"fern",l:"Fern",t:"plant nature forest"},
 {k:"butterfly",l:"Butterfly",t:"dance dancing ballet movement"},
 {k:"dahlia",l:"Dahlia",t:"flower garden plant"},
 {k:"aster",l:"Mountain aster",t:"science research botany study learn flower"},
 {k:"trout",l:"Leaping trout",t:"swim swimming fish water pool river fishing"},
 {k:"starry",l:"Starry night",t:"art paint painting draw sketch night astronomy star"},
 {k:"daisies",l:"Alpine daisies",t:"flower garden plant"},
 {k:"hydrangea",l:"Hydrangea",t:"flower garden plant"},
 {k:"ermine",l:"Ermine",t:"animal winter nature wildlife"},
 {k:"cactus",l:"Cactus bloom",t:"succulent plant garden"},
 {k:"parrot",l:"Blue parrot",t:"bird language speak talk"},
 {k:"wave",l:"Great wave",t:"wave surf swim swimming water sea ocean sail"},
 {k:"nightsky",l:"Night sky",t:"art paint night astronomy star"},
 {k:"egret",l:"Egret",t:"photo photography camera bird nature"},
 {k:"oyster",l:"Oyster mushrooms",t:"cook pasta dinner lunch meal cake bread curry soup salad dessert snack food mushroom kitchen"},
 {k:"blueflower",l:"Blue flower",t:"flower garden plant"},
 {k:"blueberries",l:"Blueberries",t:"cook pasta dinner lunch meal cake bread curry soup salad dessert snack bake food fruit recipe kitchen"},
 {k:"tile",l:"Azulejo tile",t:"code coding program web app software design pattern tech website"},
 {k:"rider",l:"Horse rider",t:"ride riding horse sport travel adventure"},
 {k:"portrait",l:"Portrait",t:"portrait draw drawing sketch face people"},
 {k:"tiger",l:"Tiger",t:"gym fitness workout run strength sport martial"},
 {k:"veena",l:"Veena player",t:"music guitar instrument sitar classical dance"},
 {k:"elephant",l:"Royal elephant",t:"travel history culture india"},
 {k:"reader",l:"Reading sculpture",t:"read reading book study write writing journal poem"},
 {k:"fuji",l:"Mount Fuji",t:"hike trek climb mountain trail camp"},
 {k:"oranges",l:"Oranges",t:"cook pasta dinner lunch meal cake bread curry soup salad dessert snack food fruit juice kitchen"},
 {k:"horns",l:"Loudspeakers",t:"podcast speak speech debate talk radio public announce"}
];
export const ART_KEYS=LIB.map(a=>a.k);
export const artLabel=(k:string)=>LIB.find(a=>a.k===k)?.l||k;
export const artSrc=(k:string)=>import.meta.env.BASE_URL+'stamps/'+k+'.jpg';
export const hasArt=(k?:string)=>!!k&&LIB.some(a=>a.k===k);
const words=(t:string)=>t.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const find=(text:string)=>{const ws=words(text);if(!ws.length)return[];return LIB.filter(a=>words(a.t).some(w=>ws.some(x=>x.startsWith(w)&&w.length>2)))};
export function guess(title:string,skill:string):string{
 const h=(s:string)=>{let n=0;for(const c of s)n=(n*31+c.charCodeAt(0))>>>0;return n};
 const pool=find(title);const p2=pool.length?pool:find(skill);
 if(p2.length)return p2[h(title)%p2.length].k;
 return LIB[h(title+skill)%LIB.length].k;
}
export function pickArt(title:string,skill:string,used:(string|undefined)[]):string{
 const h=(x:string)=>{let n=0;for(const c of x)n=(n*31+c.charCodeAt(0))>>>0;return n};
 const taken=new Set(used.filter(Boolean));
 const rot=<T,>(a:T[],n:number)=>a.length?a.slice(n%a.length).concat(a.slice(0,n%a.length)):a;
 const pool=find(title);const p2=pool.length?pool:find(skill);
 const first=(l:{k:string}[])=>l.find(a=>!taken.has(a.k));
 const hit=first(rot(p2,h(title)))||first(rot(LIB,h(title+skill)));
 return (hit||LIB[h(title)%LIB.length]).k;
}
