const e="home_gate_link:",t="butlr_home_icon:",n=`(function(){try{
if(/^\\/crm(\\/|$)/.test(location.pathname)){window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__butlrInstall=e});return}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__butlrInstall=e});
var q=location.search.match(/[?&]hotel=([^&]+)/);
var id=q?decodeURIComponent(q[1]):null;
if(!id){try{id=localStorage.getItem('selected_hotel_id')}catch(e){}}
var icon=null;if(id){try{icon=localStorage.getItem('${t}'+id)}catch(e){}}
var manifest='/manifest.webmanifest'+(id?'?hotel='+encodeURIComponent(id):'');
if(id&&/^\\/access\\/?$/.test(location.pathname)&&(/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1))){
var m=location.search.match(/[?&]k=([A-Za-z0-9]+)/);var k=m?m[1]:null;
if(!k){try{k=sessionStorage.getItem('${e}'+id)}catch(e){}}
if(k)manifest+='&k='+encodeURIComponent(k)}
if(!document.querySelector('link[rel="manifest"]')){
var tag=document.createElement('link');tag.setAttribute('rel','manifest');tag.setAttribute('crossorigin','use-credentials');tag.setAttribute('href',manifest);
document.head.appendChild(tag);window.__butlrManifest=manifest}
if(!id)return;
var fix=function(el){
var rel=el.getAttribute('rel');
if(rel==='manifest'){el.setAttribute('href',manifest);el.setAttribute('crossorigin','use-credentials');return true}
if(rel==='apple-touch-icon'){if(icon){el.setAttribute('href',icon)}else{el.parentNode&&el.parentNode.removeChild(el)}return true}
return false};
var done={};
var sweep=function(root){
var found=root.querySelectorAll?root.querySelectorAll('link[rel="apple-touch-icon"],link[rel="manifest"]'):[];
for(var i=0;i<found.length;i++){done[found[i].getAttribute('rel')]=true;fix(found[i])}
return done['manifest']&&done['apple-touch-icon']};
if(sweep(document))return;
var mo=new MutationObserver(function(recs){
for(var i=0;i<recs.length;i++){var added=recs[i].addedNodes;
for(var j=0;j<added.length;j++){var n=added[j];
if(n.nodeType===1&&n.tagName==='LINK'){if(fix(n))done[n.getAttribute('rel')]=true}}}
if(done['manifest']&&done['apple-touch-icon'])mo.disconnect()});
mo.observe(document.documentElement,{childList:true,subtree:true});
setTimeout(function(){mo.disconnect()},10000);
}catch(e){}})();`;export{t as H,n as a};
