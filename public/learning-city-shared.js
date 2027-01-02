(function(){
  'use strict';
  var PROFILES='learning-city:profiles:v1', ACTIVE='learning-city:active-player:v1';
  function read(){try{return JSON.parse(localStorage.getItem(PROFILES)||'[]')}catch(e){return[]}}
  function active(){var id=localStorage.getItem(ACTIVE);return read().find(function(p){return p.playerId===id})||null}
  function encode(payload){return encodeURIComponent(JSON.stringify(payload))}
  function api(){return window.LearningCityShared={
    storageKeys:{profiles:PROFILES,active:ACTIVE},
    getPlayers:function(){return read()},
    getActivePlayer:function(){return active()},
    buildLaunchPayload:function(gameId,gameTitle,cityReturnUrl){var p=active();return{schemaVersion:2,playerId:p&&p.playerId||'',playerName:p&&p.name||'',gameId:gameId,gameTitle:gameTitle||'',cityReturnUrl:cityReturnUrl||location.origin+'/hspsLG_6a/',archiveUrl:(cityReturnUrl||location.origin+'/hspsLG_6a/')+'?view=collection&tab=history'}},
    openCollection:function(cityReturnUrl,tab){location.href=(cityReturnUrl||location.origin+'/hspsLG_6a/')+'?view=collection'+(tab==='history'?'&tab=history':'')},
    completeGame:function(result){var p=active();if(!p)throw new Error('No active player');var eventId=result.eventId||('event_'+Date.now()+'_'+Math.random().toString(36).slice(2));var payload=Object.assign({},result,{schemaVersion:2,eventId:eventId,playerId:p.playerId,playerName:p.name});return payload},
    syncUrl:function(cityReturnUrl,payload){return(cityReturnUrl||location.origin+'/hspsLG_6a/')+'#sync='+encode(payload)},
    encode:encode
  }}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',api);else api();
})();
