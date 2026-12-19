/* The current Marble Tracks launch motif, with an endless spring simulation. */
(() => {
  'use strict';
  const corners = [[184,48],[222,116],[308,111],[248,165],[277,249],[198,207],[130,246],[141,169],[86,129],[164,119]];
  const mix = (a,b,t) => a.map((v,k) => v+(b[k]-v)*t);
  const points = [];
  for (let i=0;i<corners.length;i++) {
    const p=corners[i], next=corners[(i+1)%10];
    const a=mix(p,corners[(i+9)%10],.07), b=mix(p,next,.07), following=mix(next,p,.07);
    for (let j=0;j<8;j++) {const t=j/8,u=1-t;points.push([u*u*a[0]+2*u*t*p[0]+t*t*b[0],u*u*a[1]+2*u*t*p[1]+t*t*b[1]]);}
    for (let j=0;j<10;j++) points.push(mix(b,following,j/10));
  }
  let area=0,cx=0,cy=0;
  points.forEach((p,i) => {const q=points[(i+1)%points.length],a=p[0]*q[1]-q[0]*p[1];area+=a;cx+=(p[0]+q[0])*a;cy+=(p[1]+q[1])*a;});
  points.forEach(p => {p[0]+=210-cx/(3*area);p[1]+=155-cy/(3*area);});
  const radius=18, clearance=20.8, speed=80;
  function nearest(x,y,outline=points) {
    let hit={distance:Infinity};
    outline.forEach((a,i) => {
      const b=outline[(i+1)%outline.length],dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length));
      const qx=a[0]+dx*t,qy=a[1]+dy*t,d=Math.hypot(x-qx,y-qy);
      if(d<hit.distance) hit={distance:d,x:qx,y:qy,nx:(x-qx)/(d||1),ny:(y-qy)/(d||1)};
    });
    return hit;
  }
  function create() {
    const state={x:210,y:155,vx:Math.cos(5.2)*speed,vy:Math.sin(5.2)*speed,pull:0,hit:nearest(210,155),contacts:0};
    let touching=false;
    function step(seconds) {
      const steps=Math.max(1,Math.ceil(Math.min(seconds,.05)*240)),dt=Math.min(seconds,.05)/steps;
      for(let i=0;i<steps;i++) {
        const hit=nearest(state.x,state.y),pull=Math.max(0,clearance-hit.distance);
        if(pull>.01&&!touching) {touching=true;state.contacts++;}
        if(pull<=.01) {
          touching=false;
          const velocity=Math.hypot(state.vx,state.vy);
          state.vx*=speed/velocity;state.vy*=speed/velocity;
        } else {
          const force=pull*260;
          state.vx+=hit.nx*force*dt;state.vy+=hit.ny*force*dt;
        }
        state.x+=state.vx*dt;state.y+=state.vy*dt;
      }
      state.hit=nearest(state.x,state.y);state.pull=Math.max(0,clearance-state.hit.distance);
      return state;
    }
    return {state,step};
  }
  function contour(state) {
    return points.map(v => {
      const d=Math.hypot(v[0]-state.hit.x,v[1]-state.hit.y),pull=state.pull*Math.exp(-d*d/(2*19*19));
      const p=[v[0]-state.hit.nx*pull,v[1]-state.hit.ny*pull];
      // At a tight corner both adjacent edges can touch the marble. Keep the
      // complete deformed rim outside the same circle used by the simulation.
      const dx=p[0]-state.x,dy=p[1]-state.y,distance=Math.hypot(dx,dy);
      if(state.pull>0&&distance<clearance){p[0]=state.x+dx*clearance/distance;p[1]=state.y+dy*clearance/distance;}
      return p;
    });
  }
  function wallPath(state) {
    const p=contour(state);let path='M'+p[0].join(',');
    for(let i=0;i<p.length;i++){
      const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];
      path+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,...c].join(',');
    }
    return path+'Z';
  }
  function draw(ctx,state,withWall=true) {
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.save();ctx.scale(ctx.canvas.width/420,ctx.canvas.height/320);
    if(withWall){
    const p=contour(state);
    ctx.beginPath();ctx.moveTo(...p[0]);
    for(let i=0;i<p.length;i++) {
      const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];
      ctx.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,...c);
    }
    ctx.closePath();ctx.fillStyle='#b5a5d409';ctx.fill();
    const wall=ctx.createLinearGradient(130,70,280,240);
    wall.addColorStop(0,'#a18bc6');wall.addColorStop(.6,'#b3a1cf');wall.addColorStop(1,'#87a8cd');
    ctx.strokeStyle=wall;ctx.lineWidth=5.6;ctx.lineJoin='round';ctx.stroke();
    ctx.strokeStyle='#f6faff70';ctx.lineWidth=.8;ctx.stroke();
    }
    const {x,y}=state,g=ctx.createRadialGradient(x-6,y-7,1,x+3,y+4,23);
    [[0,'#effdff'],[.24,'#b8e7ef'],[.55,'#70b6c8'],[.82,'#3e879e'],[1,'#2d647d']].forEach(([stop,color]) => g.addColorStop(stop,color));
    ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fillStyle=g;
    ctx.shadowColor='#275a7330';ctx.shadowBlur=6;ctx.shadowOffsetY=4;ctx.fill();ctx.restore();
  }
  if(typeof module!=='undefined') {module.exports={create,draw,nearest,points,clearance,wallPath,contour,radius};return;}
  const svg=document.querySelector('.marble-vector');
  if(!svg) return;
  const motion=create(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,request=0,last=null;
  // One vector viewport for both the marble and the elastic wall. Separate
  // canvas/SVG layers can acquire different vertical scales from inline layout.
  svg.innerHTML='<defs><linearGradient id="studio-star-wall" gradientUnits="userSpaceOnUse" x1="130" y1="70" x2="280" y2="240"><stop stop-color="#a18bc6"/><stop offset=".6" stop-color="#b3a1cf"/><stop offset="1" stop-color="#87a8cd"/></linearGradient><radialGradient id="studio-marble" gradientUnits="userSpaceOnUse" fx="-6" fy="-7" cx="3" cy="4" r="23"><stop stop-color="#effdff"/><stop offset=".24" stop-color="#b8e7ef"/><stop offset=".55" stop-color="#70b6c8"/><stop offset=".82" stop-color="#3e879e"/><stop offset="1" stop-color="#2d647d"/></radialGradient></defs><path fill="#b5a5d409" stroke="url(#studio-star-wall)" stroke-width="5.6" stroke-linejoin="round"/><path fill="none" stroke="#f6faff70" stroke-width=".8"/><g class="marble-ball"><circle r="18" fill="url(#studio-marble)"/></g>';
  const walls=svg.querySelectorAll('path'),ball=svg.querySelector('.marble-ball');
  function paint(){
    const path=wallPath(motion.state);walls.forEach(wall=>wall.setAttribute('d',path));
    ball.setAttribute('transform','translate('+motion.state.x+','+motion.state.y+')');
  }
  paint();
  const fallback=svg.parentElement.querySelector('img');
  if(fallback) {fallback.hidden=true;fallback.style.display='none';}
  svg.removeAttribute('hidden');
  function tick(time) {
    request=0;
    motion.step(last===null?0:(time-last)/1000);last=time;paint();
    request=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);request=0;last=null;
    if(visible&&!document.hidden&&!reduced.matches) request=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  if('IntersectionObserver' in window) new IntersectionObserver(entries => {visible=entries[0].isIntersecting;sync();},{threshold:.05}).observe(svg);
  else {visible=true;sync();}
})();
