(() => {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let request=0,last=null;
  const actors=[];
  const ready=actor=>actor.visible&&actor.loaded&&!actor.done;
  function paint(actor){
    if(!actor.loaded)return;
    const {canvas,ctx,clip}=actor;
    const frame=reduced.matches?clip.rest:Math.floor((actor.elapsed%clip.duration)/clip.duration*clip.frames);
    if(frame===actor.drawn)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(clip.vector){
      drawJozeeIdle(ctx,frame*clip.duration/clip.frames);
    }else{
      const scale=Math.min(canvas.width/clip.width,canvas.height/clip.height),width=clip.width*scale,height=clip.height*scale;
      const [x,y,w,h,left,top]=clip.rects[frame];
      ctx.drawImage(actor.image,x,y,w,h,(canvas.width-width)/2+left*scale,canvas.height-height+top*scale,w*scale,h*scale);
    }
    actor.drawn=frame;
    const stage=canvas.closest('.jozy-stage'),fallback=stage.querySelector('.jozy-fallback');
    if(fallback){fallback.hidden=true;fallback.style.display='none';}
    stage.classList.add('is-ready');
  }
  function frame(time){
    request=0;
    const delta=last===null?0:Math.max(0,Math.min(50,time-last));last=time;
    for(const actor of actors)if(ready(actor)){
      actor.elapsed+=delta;paint(actor);
    }
    if(!reduced.matches&&!document.hidden&&actors.some(ready))request=requestAnimationFrame(frame);
    else last=null;
  }
  function sync(){
    if(request)cancelAnimationFrame(request);
    request=0;last=null;
    if(!reduced.matches&&!document.hidden&&actors.some(ready))request=requestAnimationFrame(frame);
  }
  function sizePortrait(actor){
    const {canvas}=actor;
    const density=Math.max(2,window.devicePixelRatio||1);
    const width=Math.round(canvas.clientWidth*density);
    const height=Math.round(canvas.clientHeight*density);
    if(!width||!height||(canvas.width===width&&canvas.height===height))return;
    canvas.width=width;
    canvas.height=height;
    actor.drawn=-1;
    if(actor.visible)paint(actor);
  }
  function load(actor){
    if(actor.loaded||actor.loading)return;
    const {clip}=actor;
    if(clip.vector){
      if(typeof drawJozeeIdle!=='function')return;
      sizePortrait(actor);
      actor.loaded=true;
      paint(actor);
      sync();
      return;
    }
    actor.loading=true;
    const image=new Image();
    image.onload=()=>{
      actor.loading=false;
      if(image.naturalWidth<clip.imageWidth||image.naturalHeight<clip.imageHeight)return;
      actor.image=image;
      actor.loaded=true;
      paint(actor);
      sync();
    };
    image.onerror=()=>{actor.loading=false;};
    image.src=clip.src;
  }
  for(const canvas of document.querySelectorAll('.jozy-canvas')){
    const ctx=canvas.getContext('2d'),clip=JozeeClips[canvas.dataset.scene];
    if(ctx&&clip){
      const actor={canvas,ctx,clip,elapsed:0,drawn:-1,done:false,visible:false,loaded:false};actors.push(actor);
      if(clip.vector){
        const resize=()=>sizePortrait(actor);
        window.addEventListener('resize',resize);
        if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
      }
    }
  }
  reduced.addEventListener('change',()=>{
    for(const actor of actors){actor.elapsed=0;actor.done=false;actor.drawn=-1;paint(actor);}sync();
  });
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const actor=actors.find(actor=>actor.observed===entry.target);
        const entering=entry.isIntersecting&&!actor.visible;actor.visible=entry.isIntersecting;
        if(entering){
          load(actor);paint(actor);
        }
      }
      sync();
    },{threshold:.12});
    actors.forEach(actor=>{actor.observed=actor.canvas;observer.observe(actor.observed);});
  }else actors.forEach(actor=>{actor.visible=true;load(actor);});
})();
