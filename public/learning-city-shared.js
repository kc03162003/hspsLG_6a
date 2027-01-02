(function(){
  'use strict';
  var PROFILES='learning-city:profiles:v1', ACTIVE='learning-city:active-player:v1';
  function read(){try{return JSON.parse(localStorage.getItem(PROFILES)||'[]')}catch(e){return[]}}
  function active(){var id=localStorage.getItem(ACTIVE);return read().find(function(p){return p.playerId===id})||null}
  function encode(payload){return encodeURIComponent(JSON.stringify(payload))}
  function drawCapsule(hiddenEditionAvailable,_random){return hiddenEditionAvailable?'hidden':'resident'}
  function pickCapsuleFigure(hiddenFigures,residentFigures,random){var hidden=(hiddenFigures||[]).filter(Boolean),residents=(residentFigures||[]).filter(Boolean),pool=hidden.length?hidden:residents;if(!pool.length)return undefined;var value=Math.max(0,Math.min(.999999999,(random||Math.random)()));return pool[Math.floor(value*pool.length)]}
  function createCertificatePng(input){
    var canvas=document.createElement('canvas');canvas.width=1400;canvas.height=980;var ctx=canvas.getContext('2d');if(!ctx)return'';
    var gradient=ctx.createLinearGradient(0,0,1400,980);gradient.addColorStop(0,'#fffdf5');gradient.addColorStop(1,'#f3e0ad');ctx.fillStyle=gradient;ctx.fillRect(0,0,1400,980);
    ctx.strokeStyle='#b37a20';ctx.lineWidth=8;ctx.strokeRect(34,34,1332,912);ctx.strokeStyle='#e3c777';ctx.lineWidth=2;ctx.strokeRect(58,58,1284,864);
    ctx.textAlign='center';ctx.fillStyle='#1b656a';ctx.font='bold 28px sans-serif';ctx.fillText('SHIGUANG LEARNING CITY  ·  HISTORY ARCHIVE',700,130);
    ctx.fillStyle='#b37a20';ctx.font='bold 64px serif';ctx.fillText(input.title||'通關證書',700,245);ctx.fillStyle='#fff0a8';ctx.beginPath();ctx.arc(700,420,104,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d39b26';ctx.lineWidth=6;ctx.stroke();ctx.fillStyle='#b37a20';ctx.font='bold 72px serif';ctx.fillText('✦',700,445);
    ctx.fillStyle='#2d5558';ctx.font='bold 34px sans-serif';ctx.fillText((input.playerName?input.playerName+' 完成 ':'')+(input.gameTitle||'學習任務'),700,590);ctx.fillStyle='#607471';ctx.font='26px sans-serif';ctx.fillText(input.summary||'完成正式學習任務，留下本輪學習紀錄。',700,670);
    if(typeof input.score==='number'){ctx.fillStyle='#1b7778';ctx.font='bold 28px sans-serif';ctx.fillText('本輪分數：'+input.score,700,770)}ctx.fillStyle='#8b7a59';ctx.font='22px sans-serif';ctx.fillText('頒發日期：'+new Date(input.issuedAt||Date.now()).toLocaleString('zh-TW'),700,870);return canvas.toDataURL('image/png');
  }
  function api(){return window.LearningCityShared={
    storageKeys:{profiles:PROFILES,active:ACTIVE},
    getPlayers:function(){return read()},getActivePlayer:function(){return active()},
    buildLaunchPayload:function(gameId,gameTitle,cityReturnUrl){var p=active();return{schemaVersion:2,playerId:p&&p.playerId||'',playerName:p&&p.name||'',gameId:gameId,gameTitle:gameTitle||'',cityReturnUrl:cityReturnUrl||location.origin+'/hspsLG_6a/',archiveUrl:(cityReturnUrl||location.origin+'/hspsLG_6a/')+'?view=collection&tab=history'}},
    openCollection:function(cityReturnUrl,tab){location.href=(cityReturnUrl||location.origin+'/hspsLG_6a/')+'?view=collection'+(tab==='history'?'&tab=history':'')},
    completeGame:function(result){var p=active();if(!p)throw new Error('No active player');var eventId=result.eventId||('event_'+Date.now()+'_'+Math.random().toString(36).slice(2));return Object.assign({},result,{schemaVersion:2,eventId:eventId,playerId:p.playerId,playerName:p.name})},
    syncUrl:function(cityReturnUrl,payload){return(cityReturnUrl||location.origin+'/hspsLG_6a/')+'#sync='+encode(payload)},
    drawCapsule:drawCapsule,pickCapsuleFigure:pickCapsuleFigure,createCertificatePng:createCertificatePng,
    getFigureCatalog:function(){return fetch((location.origin+'/hspsLG_6a/').replace(/\/$/,'')+'/learning-city-figures.json').then(function(r){return r.json()})},
    encode:encode
  }}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',api);else api();
})();
