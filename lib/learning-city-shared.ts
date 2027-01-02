import { getCityFigureDefinition } from '@/lib/learning-city-figures';

export type Rarity='common'|'rare'|'epic'|'legendary';
export type FigureRecord={figureId:string;name:string;gameId:string;gameTitle:string;rarity:Rarity;imageUrl:string;description?:string;obtainedAt:string;duplicateCount:number;lastObtainedAt:string;hiddenEdition?:boolean;editionLabel?:string};
export type CertificateRecord={certificateId:string;completionId:string;gameId:string;gameTitle:string;issuedAt:string;title:string;summary:string;details:string[];score?:number;hiddenEdition?:boolean;imageDataUrl?:string;imageKind?:'game-template'|'generated'|'legacy-text'};
export type GameProgress={completed:boolean;completedAt?:string;bestScore?:number;attempts:number};
export type Profile={playerId:string;name:string;createdAt:string;updatedAt:string;lastPlayedGameId?:string;completedGames:Record<string,GameProgress>;figures:FigureRecord[];certificates:CertificateRecord[];processedEventIds:string[]};
export type CompletionPayload={schemaVersion?:number;eventId:string;playerId:string;playerName?:string;gameId:string;gameTitle?:string;completed?:boolean;completedAt?:string;score?:number;figure?:unknown;certificate?:unknown};

export const STORAGE_KEYS={profiles:'learning-city:profiles:v1',active:'learning-city:active-player:v1',legacyFigures:'learning-city:figures:v1'} as const;
export const RARITIES:Rarity[]=['common','rare','epic','legendary'];
export const isHiddenEdition=(figure:Pick<FigureRecord,'rarity'|'hiddenEdition'>|null|undefined)=>!!figure&&(figure.hiddenEdition===true||figure.rarity==='legendary');
export const makeId=(prefix='id')=>typeof crypto!=='undefined'&&crypto.randomUUID?`${prefix}_${crypto.randomUUID()}`:`${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
const text=(v:unknown,fallback='')=>typeof v==='string'&&v.trim()?v.trim():fallback;
const iso=(v:unknown)=>typeof v==='string'&&v? v:new Date().toISOString();

export function normalizeFigure(value:unknown,validGameIds:Set<string>):FigureRecord|null{
  if(!value||typeof value!=='object')return null;
  const v=value as Record<string,unknown>;
  if(!['figureId','gameId','gameTitle'].every(k=>typeof v[k]==='string'&&v[k]!==''))return null;
  const definition=getCityFigureDefinition(String(v.figureId));
  const gameId=String(v.gameId);const gameTitle=String(v.gameTitle);
  const name=definition?.name||text(v.name);const imageUrl=definition?.imageUrl||text(v.imageUrl);
  const rarity=typeof v.rarity==='string'&&RARITIES.includes(v.rarity as Rarity)?v.rarity as Rarity:definition?.defaultRarity;
  if(!name||!imageUrl||!rarity||!validGameIds.has(gameId))return null;
  const now=new Date().toISOString();
  return{figureId:String(v.figureId),name,gameId,gameTitle,rarity,imageUrl,description:definition?.description||text(v.description),obtainedAt:iso(v.obtainedAt||now),duplicateCount:typeof v.duplicateCount==='number'&&v.duplicateCount>=0?Math.floor(v.duplicateCount):0,lastObtainedAt:iso(v.lastObtainedAt||now),hiddenEdition:v.hiddenEdition===true||rarity==='legendary',editionLabel:text(v.editionLabel)};
}

export function normalizeCertificate(value:unknown,validGameIds:Set<string>,fallback?:Partial<CertificateRecord>):CertificateRecord|null{
  const v=value&&typeof value==='object'?value as Record<string,unknown>:{};const gameId=text(v.gameId,fallback?.gameId||'');
  if(!gameId||!validGameIds.has(gameId))return null;
  const completionId=text(v.completionId,text(v.certificateId,fallback?.completionId||fallback?.certificateId||''));if(!completionId)return null;
  const details=Array.isArray(v.details)?v.details.filter(x=>typeof x==='string').map(String):fallback?.details||[];
  const hidden=v.hiddenEdition===true||v.edition==='hidden'||v.rarity==='legendary'||fallback?.hiddenEdition===true;
  const imageDataUrl=text(v.imageDataUrl,text(v.pngDataUrl,text(v.imageUrl,fallback?.imageDataUrl||'')));
  const imageKind=imageDataUrl?((text(v.imageKind,fallback?.imageKind||'game-template') as CertificateRecord['imageKind'])||'game-template'):'legacy-text';
  return{certificateId:text(v.certificateId,`cert_${completionId}`),completionId,gameId,gameTitle:text(v.gameTitle,fallback?.gameTitle||'學習任務'),issuedAt:iso(v.issuedAt||v.completedAt||fallback?.issuedAt),title:text(v.title,`${text(v.gameTitle,fallback?.gameTitle||'學習任務')}通關證書`),summary:text(v.summary,fallback?.summary||'完成正式學習任務，留下本輪學習紀錄。'),details,score:typeof v.score==='number'?v.score:fallback?.score,hiddenEdition:hidden,imageDataUrl:imageDataUrl||undefined,imageKind};
}

export function normalizeProfile(value:unknown,validGameIds:Set<string>):Profile|null{
  if(!value||typeof value!=='object')return null;const v=value as Record<string,unknown>;
  if(typeof v.playerId!=='string'||typeof v.name!=='string')return null;
  const figures=Array.isArray(v.figures)?v.figures.map(x=>normalizeFigure(x,validGameIds)).filter((x):x is FigureRecord=>!!x):[];
  const certificates=Array.isArray(v.certificates)?v.certificates.map(x=>normalizeCertificate(x,validGameIds)).filter((x):x is CertificateRecord=>!!x):[];
  return{playerId:v.playerId,name:v.name,createdAt:iso(v.createdAt),updatedAt:iso(v.updatedAt),lastPlayedGameId:typeof v.lastPlayedGameId==='string'?v.lastPlayedGameId:undefined,completedGames:v.completedGames&&typeof v.completedGames==='object'?v.completedGames as Record<string,GameProgress>:{},figures,certificates,processedEventIds:Array.isArray(v.processedEventIds)?v.processedEventIds.filter(x=>typeof x==='string').map(String):[]};
}

function drawWrapped(ctx:CanvasRenderingContext2D,textValue:string,x:number,y:number,maxWidth:number,lineHeight:number,maxLines:number){
  let line='';let lineCount=0;
  for(const char of textValue){const next=line+char;if(ctx.measureText(next).width>maxWidth&&line){ctx.fillText(line,x,y+lineCount*lineHeight);line=char;lineCount++;if(lineCount>=maxLines-1)break}else line=next}
  if(lineCount<maxLines)ctx.fillText(line,x,y+lineCount*lineHeight);
}

export function createCertificatePng(input:{title:string;gameTitle:string;issuedAt:string;playerName?:string;summary?:string;score?:number}):string|undefined{
  if(typeof document==='undefined')return undefined;const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=980;
  const ctx=canvas.getContext('2d');if(!ctx)return undefined;
  const gradient=ctx.createLinearGradient(0,0,1400,980);gradient.addColorStop(0,'#fffdf5');gradient.addColorStop(1,'#f3e0ad');ctx.fillStyle=gradient;ctx.fillRect(0,0,1400,980);
  ctx.strokeStyle='#b37a20';ctx.lineWidth=8;ctx.strokeRect(34,34,1332,912);ctx.strokeStyle='#e3c777';ctx.lineWidth=2;ctx.strokeRect(58,58,1284,864);
  ctx.fillStyle='#1b656a';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText('SHIGUANG LEARNING CITY  ・  HISTORY ARCHIVE',700,130);
  ctx.fillStyle='#b37a20';ctx.font='bold 64px "Noto Serif TC", serif';ctx.fillText(input.title,700,245);
  ctx.fillStyle='#fff0a8';ctx.beginPath();ctx.arc(700,420,104,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d39b26';ctx.lineWidth=6;ctx.stroke();ctx.fillStyle='#b37a20';ctx.font='bold 72px serif';ctx.fillText('✦',700,445);
  ctx.fillStyle='#2d5558';ctx.font='bold 34px "Noto Serif TC", sans-serif';ctx.fillText(input.playerName?`${input.playerName} 完成 ${input.gameTitle}`:input.gameTitle,700,590);
  ctx.fillStyle='#607471';ctx.font='26px "Noto Serif TC", sans-serif';drawWrapped(ctx,input.summary||'完成正式學習任務，留下本輪學習紀錄。',700,660,940,42,2);
  if(typeof input.score==='number'){ctx.fillStyle='#1b7778';ctx.font='bold 28px sans-serif';ctx.fillText(`本輪分數：${input.score}`,700,770)}
  ctx.fillStyle='#8b7a59';ctx.font='22px sans-serif';ctx.fillText(`頒發日期：${new Date(input.issuedAt).toLocaleString('zh-TW')}`,700,870);
  return canvas.toDataURL('image/png');
}

export function drawCapsule(hiddenEditionAvailable:boolean,_random=Math.random):'hidden'|'resident'{return hiddenEditionAvailable?'hidden':'resident'}

export function pickCapsuleFigure<T>(hiddenFigures:T[],residentFigures:T[],random=Math.random):T|undefined{
  const pool=(hiddenFigures||[]).filter(Boolean).length?(hiddenFigures||[]).filter(Boolean):(residentFigures||[]).filter(Boolean);
  if(!pool.length)return undefined;
  const value=Math.max(0,Math.min(0.999999999,random()));
  return pool[Math.floor(value*pool.length)];
}
