'use client';

import { ArrowRight, BookOpen, Building2, Calculator, CircleDot, ExternalLink, LibraryBig, LockKeyhole, Map, Sparkles, Star, Trophy } from 'lucide-react';
import { useState } from 'react';

type Area = 'all' | 'math' | 'chinese';

const games = [
  { id:'ratio', area:'math' as const, eyebrow:'六上數學・單元 5', title:'比與比值', place:'星光調配所', description:'用配對、調配與生活情境，掌握相等的比與比值。', skills:['比的意義','相等的比','比值應用'], url:'https://kc03162003.github.io/6A-5_exam/', icon:Calculator, className:'ratio' },
  { id:'sector', area:'math' as const, eyebrow:'六上數學・單元 6', title:'扇形的周長和面積', place:'圓弧工藝坊', description:'在圖形工坊裡辨認公式、計算弧長，完成扇形挑戰。', skills:['弧長','扇形周長','扇形面積'], url:'https://kc03162003.github.io/capybara_MATH6-6-_exam/', icon:CircleDot, className:'sector' },
  { id:'fox', area:'chinese' as const, eyebrow:'六上國語・文言寓言', title:'狐假虎威', place:'森林真相局', description:'蒐集語句證據，辨別狐狸的話術與老虎看到的表象。', skills:['文言詞義','因果推論','寓意理解'], url:'https://kc03162003.github.io/fox_tiger_exam/', icon:BookOpen, className:'fox' },
  { id:'fort', area:'chinese' as const, eyebrow:'六上國語・歷史故事', title:'空城計', place:'西城情報局', description:'整理事件線索、判讀人物心理，破解諸葛亮的布局。', skills:['事件排序','人物性格','推論證據'], url:'https://kc03162003.github.io/Empty-Fort-Strategy_exam/', icon:LibraryBig, className:'fort' },
];

const residents = [
  { id:'M', name:'小 M', role:'數學領域精靈', note:'數與運算・幾何・測量・規律', image:'/xiaom-board.png' },
  { id:'C', name:'小 C', role:'國語領域精靈', note:'閱讀・詞語・推論・表達', image:'/xiaoc-board.png' },
];

export default function Home() {
  const [area, setArea] = useState<Area>('all');
  const [museumOpen, setMuseumOpen] = useState(false);
  const filtered = games.filter((game) => area === 'all' || game.area === area);
  return <main>
    <header className="topbar">
      <a className="brand" href="#city" aria-label="回到學習城市首頁"><span className="brand-mark"><Sparkles size={19}/></span><span><b>拾光學城</b><small>六上複習入口</small></span></a>
      <nav aria-label="主要導覽"><a href="#districts">學習街區</a><button onClick={()=>setMuseumOpen(true)}>公仔收藏館</button></nav>
      <div className="city-status"><span className="status-light"/>4 個單元已開放</div>
    </header>

    <section className="hero" id="city">
      <img src="/city-overview.png" alt="拾光學城的斜俯視城市全景，包含圖書館、工坊、溫室與中央研究所"/><div className="hero-shade"/>
      <div className="hero-copy"><p className="kicker"><Map size={17}/>今天想去哪一區？</p><h1>走進城市，<br/>把學過的知識找回來。</h1><p>四座學習建築已經亮起。和小 M、小 C 一起完成任務，把遇見的居民公仔帶回收藏館。</p><div className="hero-actions"><a href="#districts" className="primary-action">選擇學習任務 <ArrowRight size={18}/></a><button className="secondary-action" onClick={()=>setMuseumOpen(true)}><Building2 size={18}/>參觀收藏館</button></div></div>
      <div className="hero-guide" aria-label="領域精靈介紹"><div><span className="guide-orb m">M</span><p><b>小 M</b><small>數學探索嚮導</small></p></div><div><span className="guide-orb c">C</span><p><b>小 C</b><small>國語閱讀嚮導</small></p></div></div>
    </section>

    <section className="districts" id="districts">
      <div className="section-heading"><div><p className="kicker"><Star size={16}/>已開放街區</p><h2>選一座建築，開始今天的複習</h2></div><div className="filter" aria-label="篩選學習領域">{([['all','全部'],['math','數學區'],['chinese','國語區']] as const).map(([value,label])=><button key={value} className={area===value?'active':''} onClick={()=>setArea(value)}>{label}</button>)}</div></div>
      <div className="game-grid">{filtered.map((game)=>{const Icon=game.icon;return <article className={`game-card ${game.className}`} key={game.id}>
        <div className="building-scene" aria-hidden="true"><span className="sun"/><div className="building"><Icon size={36}/><i/><i/></div><span className="path"/><span className="tree one"/><span className="tree two"/></div>
        <div className="card-content"><p className="card-eyebrow">{game.eyebrow}</p><div className="title-row"><div><h3>{game.title}</h3><span>{game.place}</span></div><span className="area-chip">{game.area==='math'?'數學區':'國語區'}</span></div><p>{game.description}</p><div className="skills">{game.skills.map((skill)=><span key={skill}>{skill}</span>)}</div><a href={game.url} target="_blank" rel="noreferrer">進入遊戲 <ExternalLink size={16}/></a></div>
      </article>})}</div>
    </section>

    <section className="museum-teaser">
      <div className="museum-building" aria-hidden="true"><Building2 size={54}/><span>COLLECTION</span></div>
      <div className="museum-copy"><p className="kicker"><Trophy size={16}/>中央地標</p><h2>公仔收藏館</h2><p>每完成一個學習任務，就有機會遇見新的城市居民。公仔不影響分數，也不用付費；它們記錄的是你走過的學習旅程。</p><div className="museum-points"><span>領域精靈</span><span>街區居民</span><span>單元紀念公仔</span></div><button onClick={()=>setMuseumOpen(true)}>查看目前館藏 <ArrowRight size={17}/></button></div>
      <div className="shelf-preview" aria-label="目前可見的館藏公仔">{residents.map((resident)=><div key={resident.id}><span>{resident.id}</span><b>{resident.name}</b><small>{resident.role}</small></div>)}{[1,2].map((slot)=><div className="locked" key={slot}><LockKeyhole/><b>尚未相遇</b><small>完成任務後解鎖</small></div>)}</div>
    </section>

    <footer><span>拾光學城・六上學習複習入口</span><span>先學習，再收藏；每一次進步都值得被看見。</span></footer>

    {museumOpen&&<div className="modal-backdrop" role="presentation" onMouseDown={()=>setMuseumOpen(false)}><section className="museum-modal" role="dialog" aria-modal="true" aria-labelledby="museum-title" onMouseDown={(event)=>event.stopPropagation()}><button className="close" onClick={()=>setMuseumOpen(false)} aria-label="關閉收藏館">×</button><div className="modal-heading"><p className="kicker"><Trophy size={16}/>CITY COLLECTION</p><h2 id="museum-title">公仔收藏館</h2><p>目前先展示兩位領域主精靈；居民公仔將隨四個遊戲逐步加入。</p></div><div className="resident-grid">{residents.map((resident)=><article key={resident.id}><div className="resident-image"><img src={resident.image} alt={`${resident.name}的三姿勢造型概念`}/></div><span>領域精靈</span><h3>{resident.name}</h3><b>{resident.role}</b><p>{resident.note}</p></article>)}{[1,2,3,4].map((slot)=><article className="empty-slot" key={slot}><LockKeyhole/><h3>神秘居民</h3><p>在學習街區完成任務後相遇</p></article>)}</div></section></div>}
  </main>;
}
