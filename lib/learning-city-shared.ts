import { getCityFigureDefinition } from '@/lib/learning-city-figures';

export type Rarity='common'|'rare'|'epic'|'legendary';
export type FigureRecord={figureId:string;name:string;gameId:string;gameTitle:string;rarity:Rarity;imageUrl:string;description?:string;obtainedAt:string;duplicateCount:number;lastObtainedAt:string;hiddenEdition?:boolean;editionLabel?:string};
export type CertificateRecord={certificateId:string;completionId:string;gameId:string;gameTitle:string;issuedAt:string;title:string;summary:string;details:string[];score?:number;hiddenEdition?:boolean};
export type GameProgress={completed:boolean;completedAt?:string;bestScore?:number;attempts:number};
export type Profile={playerId:string;name:string;createdAt:string;updatedAt:string;lastPlayedGameId?:string;completedGames:Record<string,GameProgress>;figures:FigureRecord[];certificates:CertificateRecord[];processedEventIds:string[]};
export type CompletionPayload={schemaVersion?:number;eventId:string;playerId:string;gameId:string;gameTitle?:string;completed?:boolean;completedAt?:string;score?:number;figure?:unknown;certificate?:unknown};

export const STORAGE_KEYS={profiles:'learning-city:profiles:v1',active:'learning-city:active-player:v1',legacyFigures:'learning-city:figures:v1'} as const;
export const RARITIES:Rarity[]=['common','rare','epic','legendary'];
export const isHiddenEdition=(figure:Pick<FigureRecord,'rarity'|'hiddenEdition'>|null|undefined)=>!!figure&&(figure.hiddenEdition===true||figure.rarity==='legendary');
export const makeId=(prefix='id')=>typeof crypto!=='undefined'&&crypto.randomUUID?`${prefix}_${crypto.randomUUID()}`:`${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
const text=(v:unknown,fallback='')=>typeof v==='string'&&v.trim()?v.trim():fallback;
const iso=(v:unknown)=>typeof v==='string'&&v? v:new Date().toISOString();

export function normalizeFigure(value:unknown,validGameIds:Set<string>):FigureRecord|null{
  if(!value||typeof value!=='object')return null;const v=value as Record<string,unknown>;
  if(!['figureId','gameId','gameTitle'].every(k=>typeof v[k]==='string'&&v[k]!==''))return null;
  const definition=getCityFigureDefinition(String(v.figureId));
  const name=definition?.name||text(v.name);const gameId=String(v.gameId);const gameTitle=String(v.gameTitle);const imageUrl=definition?.imageUrl||text(v.imageUrl);
  const rarity=typeof v.rarity==='string'&&RARITIES.includes(v.rarity as Rarity)?v.rarity as Rarity:definition?.defaultRarity;
  if(!name||!imageUrl||!rarity||!validGameIds.has(gameId))return null;
  const now=new Date().toISOString();
  return{figureId:String(v.figureId),name,gameId,gameTitle,rarity,imageUrl,description:definition?.description||text(v.description),obtainedAt:iso(v.obtainedAt||now),duplicateCount:typeof v.duplicateCount==='number'&&v.duplicateCount>=0?Math.floor(v.duplicateCount):0,lastObtainedAt:iso(v.lastObtainedAt||now),hiddenEdition:v.hiddenEdition===true||rarity==='legendary',editionLabel:text(v.editionLabel)};
}

export function normalizeCertificate(value:unknown,validGameIds:Set<string>,fallback?:Partial<CertificateRecord>):CertificateRecord|null{
  const v=value&&typeof value==='object'?value as Record<string,unknown>:{};
  const gameId=text(v.gameId,fallback?.gameId||'');if(!gameId||!validGameIds.has(gameId))return null;
  const completionId=text(v.completionId,text(v.certificateId,fallback?.completionId||fallback?.certificateId||''));if(!completionId)return null;
  const details=Array.isArray(v.details)?v.details.filter(x=>typeof x==='string').map(String):fallback?.details||[];
  const hidden=v.hiddenEdition===true||v.edition==='hidden'||v.rarity==='legendary'||fallback?.hiddenEdition===true;
  return{certificateId:text(v.certificateId,`cert_${completionId}`),completionId,gameId,gameTitle:text(v.gameTitle,fallback?.gameTitle||'學習任務'),issuedAt:iso(v.issuedAt||v.completedAt||fallback?.issuedAt),title:text(v.title,`${text(v.gameTitle,fallback?.gameTitle||'學習任務')}通關證書`),summary:text(v.summary,fallback?.summary||'完成正式學習任務，留下本輪學習紀錄。'),details,score:typeof v.score==='number'?v.score:fallback?.score,hiddenEdition:hidden};
}

export function normalizeProfile(value:unknown,validGameIds:Set<string>):Profile|null{
  if(!value||typeof value!=='object')return null;const v=value as Record<string,unknown>;if(typeof v.playerId!=='string'||typeof v.name!=='string')return null;
  const figures=Array.isArray(v.figures)?v.figures.map(x=>normalizeFigure(x,validGameIds)).filter((x):x is FigureRecord=>!!x):[];
  const certificates=Array.isArray(v.certificates)?v.certificates.map(x=>normalizeCertificate(x,validGameIds)).filter((x):x is CertificateRecord=>!!x):[];
  return{playerId:v.playerId,name:v.name,createdAt:iso(v.createdAt),updatedAt:iso(v.updatedAt),lastPlayedGameId:typeof v.lastPlayedGameId==='string'?v.lastPlayedGameId:undefined,completedGames:v.completedGames&&typeof v.completedGames==='object'?v.completedGames as Record<string,GameProgress>:{},figures,certificates,processedEventIds:Array.isArray(v.processedEventIds)?v.processedEventIds.filter(x=>typeof x==='string').map(String):[]};
}

export function mergeProfiles(current:Profile[],incoming:Profile[],validGameIds:Set<string>):Profile[]{
  const map=new Map(current.map(p=>[p.playerId,p]));
  for(const raw of incoming){const next=normalizeProfile(raw,validGameIds);if(!next)continue;const old=map.get(next.playerId);if(!old){map.set(next.playerId,next);continue}
    const figures=[...old.figures];for(const f of next.figures){const i=figures.findIndex(x=>x.figureId===f.figureId);if(i<0)figures.push(f);else figures[i]={...figures[i],duplicateCount:Math.max(figures[i].duplicateCount,f.duplicateCount),lastObtainedAt:figures[i].lastObtainedAt>f.lastObtainedAt?figures[i].lastObtainedAt:f.lastObtainedAt}}
    const certificates=[...old.certificates];for(const c of next.certificates)if(!certificates.some(x=>x.certificateId===c.certificateId||x.completionId===c.completionId))certificates.push(c);
    const completedGames={...old.completedGames};for(const [id,g] of Object.entries(next.completedGames)){const o=completedGames[id];completedGames[id]=o?{completed:o.completed||g.completed,completedAt:o.completedAt||g.completedAt,bestScore:Math.max(o.bestScore||0,g.bestScore||0),attempts:Math.max(o.attempts||0,g.attempts||0)}:g}
    map.set(next.playerId,{...old,figures,certificates,completedGames,processedEventIds:Array.from(new Set([...old.processedEventIds,...next.processedEventIds])).slice(-200),updatedAt:old.updatedAt>next.updatedAt?old.updatedAt:next.updatedAt});
  }
  return Array.from(map.values());
}

export function drawCapsule(hiddenEditionAvailable:boolean,random=Math.random):'hidden'|'resident'{return hiddenEditionAvailable?(random()<.9?'hidden':'resident'):'resident'}
