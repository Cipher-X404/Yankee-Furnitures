// The host owns the copy, the art and every state change.
// Use the project’s GSAP and ScrollTrigger if loaded. Otherwise use the native driver.
(() => {
'use strict';
function reveal(t,x,y) {
    // 150% of the normalized diagonal covers every point from any corner.
    return {top:'none',mask:'circle('+(150*t)+'% at '+x+'% '+y+'%)'};
  }
function position(scene,pose,progress,x,y) {
  const t=Math.max(0,Math.min(1,progress));
  const eased=t*t*(3-2*t);
  for(const [key,value] of Object.entries(pose(eased,x,y)))
    scene.style.setProperty('--shift-'+key,value);
}
function animateNative(root,render) {
  const pin=root.querySelector('.ts-scene');
  let frame=0;
  const sync=()=>{
    frame=0;
    const rect=root.getBoundingClientRect();
    const top=parseFloat(getComputedStyle(pin).top)||0;
    const length=rect.height-pin.offsetHeight;
    render(length>1?(top-rect.top)/length:1);
  };
  const request=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(request):null;
  resize?.observe(root);
  if(document.body)resize?.observe(document.body);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  window.addEventListener('pageshow',request);
  sync();
  return ()=>{
    resize?.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll',request);
    window.removeEventListener('resize',request);
    window.removeEventListener('pageshow',request);
  };
}
function animateGSAP(root,render,gsap,ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const state={progress:0};
  const pin=root.querySelector('.ts-scene');
  const ctx=gsap.context(()=>{
    const timeline=gsap.timeline({
      scrollTrigger:{
        trigger:root,scrub:true,invalidateOnRefresh:true,
        start:()=>'top '+getComputedStyle(pin).top,
        end:()=>'+='+Math.max(1,root.offsetHeight-pin.offsetHeight)
      }
    });
    timeline.to(state,{duration:1,progress:1,ease:'none',onUpdate:()=>render(state.progress)});
  },root);
  return ()=>ctx.revert();
}
function mount(root,pose,x,y,useGSAP,driver) {
  const scene=root.querySelector('.ts-scene');
  if(!scene||root.hasAttribute('data-mounted'))return ()=>{};
  root.setAttribute('data-mounted','');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-height: 390px)');
  const state=!!driver.state;
  const gsap=useGSAP&&window.gsap;
  const trigger=useGSAP&&window.ScrollTrigger;
  const render=t=>position(scene,pose,t,x,y);
  let stop=()=>{};
  function reset(){
    stop();
    stop=()=>{};
    root.removeAttribute('data-running');
    for(const key of ['origin','base','top','mask','shade','shadow','offset'])
      scene.style.removeProperty('--shift-'+key);
  }
  function start(){
    reset();
    if(!state&&(reduced.matches||narrow.matches))return;
    root.setAttribute('data-running','');
    if(state&&reduced.matches){
      const sync=()=>render(root.dataset.state==='before'?0:1);
      const observer=new MutationObserver(sync);
      observer.observe(root,{attributes:true,attributeFilter:['data-state']});
      sync();
      stop=()=>observer.disconnect();
    }else if(state){
      stop=driver.state(root,render,gsap);
    }else if(gsap&&trigger&&driver.scroll){
      stop=driver.scroll(root,render,gsap,trigger);
    }else{
      stop=driver.native(root,render);
    }
  }
  start();
  reduced.addEventListener('change',start);
  narrow.addEventListener('change',start);
  return ()=>{
    reduced.removeEventListener('change',start);
    narrow.removeEventListener('change',start);
    reset();
    root.removeAttribute('data-mounted');
  };
}
const driver = {native:animateNative, scroll:animateGSAP};
for (const root of document.querySelectorAll('[data-taste-shift="reveal"]')) {
  if (root.hasAttribute("data-mounted")) continue;
  const dispose = mount(root, reveal, 63, 22, true, driver);
  root.addEventListener("taste:detach", dispose, {once:true});
}
})();
