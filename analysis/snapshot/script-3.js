
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){materialSymbolsLoader();sdImg();},{once:true})}else{materialSymbolsLoader();sdImg();}
function initModules() {
    try{modal();}catch(e){console.error(e);}try{appear();}catch(e){console.error(e);}try{sendAnalytics("brqEE31wq4");}catch(e){console.error(e);}
}
if (document.readyState === 'complete') {
  initModules();
} else {
  window.addEventListener('load', initModules, { once: true });
}
