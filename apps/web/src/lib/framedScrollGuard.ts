/**
 * 3DnaKlik: inside the frame of the main site's tool page, a mouse wheel over
 * the ribbon or a panel that has nothing left to scroll would scroll the page
 * around the editor and push the editor off screen. The frame keeps the wheel
 * to itself: an element that can still scroll in the wheel's direction does,
 * anything else stops here. Form fields keep the browser's own handling, and a
 * pinch (ctrl + wheel) is left alone.
 *
 * Runs only while framed, so a tab of its own behaves exactly as upstream.
 * `overscroll-behavior` alone does this in Chromium; the listener covers the
 * browsers where a frame's root does not stop the chain.
 */
export const FRAMED_SCROLL_GUARD_SCRIPT = `try{if(window.parent!==window){
document.documentElement.style.overscrollBehavior="none";
var more=function(pos,view,full,delta){return delta<0?pos>0:pos+view<full-1};
var scrolls=function(el,dx,dy){var s=getComputedStyle(el),y=s.overflowY,x=s.overflowX;
if(dy&&(y==="auto"||y==="scroll"||y==="overlay")&&more(el.scrollTop,el.clientHeight,el.scrollHeight,dy))return true;
if(dx&&(x==="auto"||x==="scroll"||x==="overlay")&&more(el.scrollLeft,el.clientWidth,el.scrollWidth,dx))return true;
return false};
addEventListener("wheel",function(e){
if(e.ctrlKey)return;
var t=e.target;if(!t||t.nodeType!==1)return;
var tag=t.tagName;if(tag==="INPUT"||tag==="SELECT"||tag==="TEXTAREA")return;
var sideways=e.shiftKey&&!e.deltaX,dx=sideways?e.deltaY:e.deltaX,dy=sideways?0:e.deltaY;
for(var el=t;el&&el.nodeType===1;el=el.parentElement){if(scrolls(el,dx,dy))return}
var r=document.scrollingElement;
if(r&&((dy&&more(r.scrollTop,r.clientHeight,r.scrollHeight,dy))||(dx&&more(r.scrollLeft,r.clientWidth,r.scrollWidth,dx))))return;
e.preventDefault();
},{passive:false,capture:true});
}}catch(e){}`;
