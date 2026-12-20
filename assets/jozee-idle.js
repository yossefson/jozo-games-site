// Jozee's idle portrait. Draw the game curves directly in the display canvas.
const drawJozeeIdle = (() => {
  const clamp = x => Math.max(0, Math.min(1, x));
  const phase = (t, a, b) => clamp((t - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  function trace(pen,side,tipAngle,inner){
   const left=side<0,mid=left?-62:-60;
   const vertices=inner?
    [[0,-12,0,8,8,0],[11,-63,-Math.PI/2,24,25,127/255],[0,left?-112:-109,Math.PI,8,8,1],[-11,-63,Math.PI/2,25,24,127/255]]:
    [[0,19,0,14,14,0],[30,mid,-Math.PI/2,left?36:35,left?40:38,127/255],[0,left?-137:-131,Math.PI,20,20,1],[-29,mid,Math.PI/2,left?40:38,left?36:35,127/255]];
   const cos=Math.cos(tipAngle),sin=Math.sin(tipAngle);
   function point([vx,vy,rotation,,,weight],handle=0){
    const x=vx+Math.cos(rotation)*handle,y=vy+Math.sin(rotation)*handle;
    return [x+(x*cos-(y+52)*sin-x)*weight,y+(x*sin+(y+52)*cos-52-y)*weight];
   }
   pen.moveTo(...point(vertices[0]));
   for(let i=0;i<vertices.length;i++){
    const v=vertices[i],next=vertices[(i+1)%vertices.length];
    pen.bezierCurveTo(...point(v,v[4]),...point(next,-next[3]),...point(next));
   }
   pen.closePath();
  }
 function drawBlink(ctx,k,ex,ey,amount){
  if(amount<=0)return;
  ctx.save();ctx.translate(ex,ey);ctx.scale(k,k);
  ctx.beginPath();ctx.ellipse(0,0,37,44,0,0,Math.PI*2);ctx.clip();
  const fill=ctx.createRadialGradient(-12,-24,2,-5,-13,66);
  fill.addColorStop(0,'#cceee3');fill.addColorStop(.56,'#abded3');fill.addColorStop(1,'#85c3bd');
  const upper=-44+48*amount,lower=44-40*amount,curve=10*amount;
  for(const [y,edge] of [[lower,45],[upper,-45]]){
   ctx.beginPath();ctx.moveTo(-37,edge);ctx.lineTo(-37,y);ctx.quadraticCurveTo(0,y+curve,37,y);
   ctx.lineTo(37,edge);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  ctx.strokeStyle='#527c79';ctx.lineWidth=2.85;ctx.lineCap='round';
  ctx.globalAlpha*=ease(phase(amount,0,.28));
  ctx.beginPath();ctx.moveTo(-37,upper);ctx.quadraticCurveTo(0,upper+curve,37,upper);ctx.stroke();
  ctx.restore();
 }

  // The same three six-second beats as the original 24 fps idle sheet.
  function expression(time) {
    const beat = Math.floor(time / 6000), t = time % 6000;
    const angle = t * Math.PI / 3000, pulse = Math.sin(angle / 2) ** 2;
    const wave = Math.sin(angle) * pulse, breath = Math.sin(angle) ** 2;
    let left = -.045 * pulse, right = .035 * pulse, tipL = -.07 * wave, tipR = .06 * wave;
    let sway = 0, look = 0;
    if (beat === 1) {
      left = .035 * wave;
      right = -.025 * wave;
      tipL = .10 * Math.sin(2 * angle) * pulse;
      tipR = -.055 * wave;
      sway = .006 * wave;
    } else {
      if (beat === 2) {
        left = -.04 * wave;
        right = -.035 * wave;
        tipL = .08 * wave;
        tipR = .065 * wave;
        sway = .012 * wave;
      }
      const side = beat === 0 ? -1 : 1, ms = t - 1750 - beat * 120;
      const tilt = ease(phase(ms, 0, 620)) * (1 - ease(phase(ms, 760, 1660)));
      const follow = ease(phase(ms, 130, 810)) * (1 - ease(phase(ms, 900, 1900)));
      if (side < 0) {
        left += (.044 - left) * tilt;
        tipL += (.09 - tipL) * follow;
      } else {
        right += (-.044 - right) * tilt;
        tipR += (-.09 - tipR) * follow;
      }
      look = side * .4 * tilt;
    }
    if (t < 4400 && beat > 0) {
      const q = t * Math.PI / 4400, weight = .6 * Math.sin(q) ** 2;
      if (beat === 1) {
        look += 1.6 * Math.sin(2 * q) * weight;
        left -= .12 * weight;
        right += .1 * weight;
      } else {
        const wiggle = Math.sin(4 * q) * weight;
        left += .24 * wiggle;
        right += .18 * Math.sin(4 * q - .8) * weight;
        tipL += .7 * wiggle;
        tipR -= .5 * wiggle;
      }
    }
    const blink = ease(phase(t, 3400, 3520)) * (1 - ease(phase(t, 3570, 3760)));
    return {left, right, tipL, tipR, sway, look, breath, blink};
  }

  function gradient(g, stops) {
    for (const [offset, colour] of stops) g.addColorStop(offset, colour);
    return g;
  }
  const mint = [[0, '#d5f2e7'], [.54, '#97d1c9'], [1, '#66ada8']];
  function ear(ctx, side, pose, contour) {
    const angle = side * .13 + (side < 0 ? pose.left : pose.right);
    const tip = side * .05 + (side < 0 ? pose.tipL : pose.tipR);
    ctx.save();
    ctx.translate(side * 31, -95);
    ctx.rotate(angle);
    ctx.beginPath();
    trace(ctx, side, tip, false);
    if (contour) {
      ctx.stroke();
    } else {
      const x = -28 - side * 31, c = Math.cos(angle), s = Math.sin(angle);
      const lx = x*c + 35*s, ly = -x*s + 35*c;
      ctx.fillStyle = gradient(ctx.createRadialGradient(lx, ly, 0, lx, ly, Math.hypot(138, 155)), mint);
      ctx.fill();
      ctx.fillStyle = gradient(ctx.createLinearGradient(-25,-115,40,20),
        [[0,'#d5f2e7'],[.5,'#9fd6cd'],[.58,'#97d1c9b0'],[.66,'#8ecac330'],[.72,'#87c5be00']]);
      ctx.fill();
      ctx.strokeStyle = gradient(ctx.createLinearGradient(0,-60,0,0), [[0,'#589e9d40'],[1,'#589e9d00']]);
      ctx.lineWidth = .7;
      ctx.stroke();
      ctx.beginPath();
      trace(ctx, side, tip, true);
      ctx.fillStyle = gradient(ctx.createLinearGradient(0,-112,0,-10), [[0,'#f1cbbe'],[1,'#dcad9e']]);
      ctx.fill();
    }
    ctx.restore();
  }
  function body(ctx) {
    ctx.beginPath();
    ctx.moveTo(-5,-100);
    ctx.bezierCurveTo(55,-100,85,-37,85,3);
    ctx.bezierCurveTo(85,63,44,77,3,77);
    ctx.bezierCurveTo(-55,77,-85,52,-85,3);
    ctx.bezierCurveTo(-85,-37,-55,-100,-5,-100);
    ctx.closePath();
  }
  function oval(ctx,x,y,rx,ry,colour,rotation=0) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  function eye(ctx,side,pose,scale) {
    const look = pose.look * 166/55, x = side*39 + look;
    ctx.save();
    ctx.translate(x,-75);
    ctx.save();
    ctx.shadowColor = '#2a615f28';
    ctx.shadowBlur = 7*scale/3;
    ctx.shadowOffsetY = scale;
    oval(ctx,0,0,37,44,gradient(ctx.createLinearGradient(-20,-35,26,40),[[0,'#fffef9'],[1,'#f1f0e6']]));
    ctx.restore();
    ctx.strokeStyle = '#589e9d50';
    ctx.lineWidth = .7;
    ctx.stroke();
    oval(ctx,look,5,19.5,26.5,gradient(ctx.createLinearGradient(0,-20,0,30),[[0,'#29444e'],[1,'#48656b']]));
    oval(ctx,look-8,-9,7.5,9.5,'#fff');
    ctx.restore();
    drawBlink(ctx,1,x,-75,pose.blink);
    oval(ctx,side*53,-4,17,9,gradient(ctx.createRadialGradient(side*53,-4,0,side*53,-4,20),
      [[0,'#efbeaa70'],[1,'#efbeaa00']]));
  }

  return function draw(ctx, time) {
    const {width,height} = ctx.canvas;
    const pose = expression(time % 18000);
    const scale = Math.min(width / 310, height / 356);
    const unit = scale * 3 * 55/166;
    ctx.save();
    ctx.translate(width / 2, height - (101 - 1.14*pose.breath) * scale);
    ctx.rotate(pose.sway);
    ctx.scale(unit * (1 - .0015*pose.breath), unit * (1 + .005*pose.breath));
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#548f90cc';
    body(ctx);
    ctx.stroke();
    for (const side of [-1,1]) ear(ctx,side,pose,true);
    for (const side of [-1,1]) oval(ctx,side*29,74,19,9,'#589e9d',side*.14);
    for (const side of [-1,1]) ear(ctx,side,pose,false);
    body(ctx);
    ctx.fillStyle = gradient(ctx.createRadialGradient(-28,-60,0,-28,-60,Math.hypot(138,155)),mint);
    ctx.fill();
    ctx.strokeStyle = gradient(ctx.createLinearGradient(0,-80,0,-40),[[0,'#589e9d00'],[1,'#589e9d40']]);
    ctx.lineWidth = .7;
    ctx.stroke();
    for (const side of [-1,1]) eye(ctx,side,pose,unit);
    ctx.beginPath();
    ctx.moveTo(-29,-4);
    ctx.bezierCurveTo(-13,6.4,13,6.4,29,-4);
    ctx.strokeStyle = '#527575';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();
  };
})();
