'use client';
import { Sparkles, X } from 'lucide-react';
import type { FigureRecord } from '@/lib/learning-city-shared';

type Props={figure:Pick<FigureRecord,'name'|'imageUrl'|'description'|'gameTitle'|'hiddenEdition'|'editionLabel'>;mode?:'game'|'city';onClose?:()=>void};

export function LearningCityFigureReveal({figure,mode='game',onClose}:Props){
  const hidden=figure.hiddenEdition===true;
  return <div className="figure-reveal-backdrop" role="dialog" aria-modal="true" aria-label="本輪開蛋結果">
    <section className="figure-reveal-card">
      {onClose&&<button className="close" onClick={onClose} aria-label="關閉"><X/></button>}
      <p className="figure-reveal-kicker"><Sparkles size={16}/>本輪開蛋結果</p>
      <div className="figure-reveal-art"><img src={figure.imageUrl} alt={figure.name}/></div>
      <small>{hidden&&mode==='game'?'隱藏版・稀有':mode==='city'?'城市居民':figure.gameTitle}</small>
      <h2>{figure.name}</h2>
      <p>{figure.description||'完成正式任務後遇見的城市居民。'}</p>
      <footer>{figure.gameTitle}{figure.editionLabel&&`・${figure.editionLabel}`}</footer>
    </section>
  </div>;
}
