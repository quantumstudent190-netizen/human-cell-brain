// THE EYE. Before a picture reaches the thinking cells, the first area of seeing turns it into short lines: which way does an edge run, and where (Hubel & Wiesel 1962). 28 x 28 points in, 8 directions x 7 x 7 places out
const EDGE=8,PLACE=7;
const edges=x=>{const N=28,o=F32(EDGE*PLACE*PLACE),at=(r,c)=>r<0||c<0||r>=N||c>=N?0:x[r*N+c];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const gx=at(r-1,c+1)+2*at(r,c+1)+at(r+1,c+1)-at(r-1,c-1)-2*at(r,c-1)-at(r+1,c-1),gy=at(r+1,c-1)+2*at(r+1,c)+at(r+1,c+1)-at(r-1,c-1)-2*at(r-1,c)-at(r-1,c+1),m=Math.hypot(gx,gy);if(!m)continue;
    let a=(Math.atan2(gy,gx)/(2*Math.PI)+1)%1*EDGE;const a0=a|0,fa=a-a0,y=(r+.5)/4-.5,z=(c+.5)/4-.5,y0=Math.floor(y),z0=Math.floor(z);for(const[dy,wy]of[[0,1-y+y0],[1,y-y0]])for(const[dz,wz]of[[0,1-z+z0],[1,z-z0]]){const p=y0+dy,q=z0+dz;if(p<0||q<0||p>=PLACE||q>=PLACE)continue;o[(p*PLACE+q)*EDGE+a0%EDGE]+=m*wy*wz*(1-fa);o[(p*PLACE+q)*EDGE+(a0+1)%EDGE]+=m*wy*wz*fa}}
  // neighbours calm each other down: what counts is the shape, not how bright it is
  const e=F32(PLACE*PLACE);for(let k=0;k<e.length;k++)for(let d=0;d<EDGE;d++)e[k]+=o[k*EDGE+d]**2;let s=0;for(let p=0;p<PLACE;p++)for(let q=0;q<PLACE;q++){let v=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(p+i>=0&&q+j>=0&&p+i<PLACE&&q+j<PLACE)v+=e[(p+i)*PLACE+q+j];const g=1/Math.sqrt(v/9+1);for(let d=0;d<EDGE;d++){const k=(p*PLACE+q)*EDGE+d;o[k]=Math.sqrt(o[k]*g);s+=o[k]**2}}s=Math.sqrt(s)||1;for(let i=0;i<o.length;i++)o[i]/=s;return o};
if(typeof module!=="undefined")module.exports.edges=edges;
