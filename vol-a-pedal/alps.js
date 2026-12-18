// Fixed seeds keep the ridgelines stationary as the camera moves.
function alpineScene(c) {
  let seed=42, current=-1, layers=[];
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const W=1920;
  function layer(paint) {
    const sheet=document.createElement('canvas');
    sheet.width=W; sheet.height=500;
    const g=sheet.getContext('2d');
    const poly=(pts,color)=>{
      g.fillStyle=color; g.beginPath();
      for(const [x,y] of pts)g.lineTo(x,y);
      g.fill();
    };
    paint(g,poly);
    return sheet;
  }
  function build(level){
    seed=314;
    const palettes=[
      ['#2877b4','#80d7eb','#ffedc5','#91b8cb','#467996','#205563','#103e43'],
      ['#24265e','#987fb8','#ffceb9','#9485ac','#55507f','#333866','#162544'],
      ['#a34361','#ff9371','#ffe293','#b96c67','#89475a','#532f50','#302339']
    ];
    const p=palettes[level];
    layers=[layer((g,poly)=>{
      const sky=g.createLinearGradient(0,0,0,355);
      p.slice(0,3).forEach((col,i)=>sky.addColorStop(i/2,col));
      g.fillStyle=sky;g.fillRect(0,0,W,500);
      const sun=g.createRadialGradient(690,105,31,690,105,170);
      sun.addColorStop(0,'#fffae2');sun.addColorStop(.025,'#fff1c8b0');sun.addColorStop(1,'#fff7dd00');
      g.fillStyle=sun;g.fillRect(500,0,380,300);
      for(let i=0;i<32;i++){
        const x=rand()*W,y=35+rand()*172;
        for(let k=0;k<14;k++){
          g.fillStyle='#fffbec33';g.beginPath();
          g.ellipse(x+rand()*140,y+rand()*7,10+rand()*46,2+rand()*8,0,0,7);g.fill();
        }
      }
      for(let i=0;i<650;i++){
        const y=320+rand()*180;
        g.fillStyle='#fff9da44';g.fillRect(rand()*W,y,rand()*64,1);
      }
    })];
    for(let n=0;n<3;n++)layers.push(layer((g,poly)=>{
      const ridge=Array.from({length:W/4},(_,i)=>{
        const t=i*4*Math.PI*2/W;
        return 190+n*90+58*Math.sin(4*t+2*n)+25*Math.sin(9*t+3*n)+13*Math.cos(17*t)+5*Math.sin(36*t)+rand()*6;
      });
      const y=i=>ridge[(i+ridge.length)%ridge.length];
      for(let i=0;i<ridge.length;i++){
        const x=i*4,h=y(i),light=y(i+3)>y(i-3);
        poly([[x,h],[x+5,y(i+1)],[x+5,500],[x,500]],p[3+n]);
        if(n===0 && h<202){
          const snow=(202-h)*.58+rand()*20;
          poly([[x,h],[x+5,y(i+1)],[x+5,h+snow],[x,h+snow+rand()*19]],light?'#fdf8e7':'#cedeed');
        }
      }
      for(let i=0;i<ridge.length;i++){
        const x=i*4,h=y(i),light=y(i+4)>y(i-4);
        poly([[x,h],[x+4,y(i+1)],[x+(light?-1:1)*rand()*50,h+30+rand()*99]],light?'#ffebc330':'#172a5438');
        if(n>0){
          const size=(n===1?10:29)*(.25+rand());
          for(let j=0;j<3;j++){
            const a=h-size+j*size*.27,b=size*(.12+j*.055);
            poly([[x,a],[x-b,a+size*.6],[x+b,a+size*.6]],p[3+n]);
          }
        }
      }
      const haze=g.createLinearGradient(0,130,0,450);
      haze.addColorStop(0,'#ffffef00');haze.addColorStop(1,n===2?'#ffe9c811':'#ffe9c898');
      g.globalCompositeOperation='source-atop';g.fillStyle=haze;g.fillRect(0,0,W,500);
    }));
    current=level;
  }
  return (level,cam,time)=>{
    if(current!==level)build(level);
    layers.forEach((canvas,i)=>{
      const x=-(cam*[0,.075,.19,.41][i]+W)%W;
      c.drawImage(canvas,x,0);c.drawImage(canvas,x+W,0);
      if(i===1){
        for(let k=0;k<5;k++){
          const bx=980-(time*24+cam*.18+480+k*22)%1100,by=87+Math.sin(k*2)*14;
          const wing=Math.sin(time*4+k)*4;
          c.strokeStyle='#213955';c.lineWidth=1.6;c.beginPath();c.moveTo(bx-7,by-wing);
          c.quadraticCurveTo(bx-3,by-4,bx,by);c.quadraticCurveTo(bx+3,by-4,bx+7,by-wing);c.stroke();
        }
      }
    });
  };
}
