const one = selector => document.querySelector(selector);
const hero = one('.exterior'), studies = one('.studies'), lounge = one('.closing');
const night = one('.night'), foreground = one('.silhouette'), title = one('h1');
const arrival = one('.arrival'), render = one('.render'), viewing = one('.viewing');
const interior = one('.interior-tour');
const heroOverlay = one('.hero-overlay');
const wipe = one('#lounge-wipe path');
const figures = [...document.querySelectorAll('.portfolio figure')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.min(1, Math.max(0,n));
const ramp = (n,a,b) => { const t=clamp((n-a)/(b-a)); return t*t*(3-2*t); };
function progress(section) {
  const rect = section.getBoundingClientRect();
  return clamp(-rect.top / Math.max(1, rect.height-section.firstElementChild.offsetHeight));
}
const livingWord = one('.living-word b'), functionWord = one('.function-word b');
const ampersand = one('.arrival i'), roomPhoto = one('.arrival .scene');
const studyTitle = one('.workflow-heading');
const studyDots = [...document.querySelectorAll('.study-dots button')];
const mockupCaption = one('.mockup-caption');
let staticStudy = 0;
studyDots.forEach((dot,index) => dot.addEventListener('click', () => {
  staticStudy = index;
  if (!reduced.matches) {
    const travel = studies.offsetHeight - studies.firstElementChild.offsetHeight;
    window.scrollTo(0, scrollY + studies.getBoundingClientRect().top + travel*(index ? .86 : .08));
  }
  schedule();
}));
const portfolio = one('.portfolio'), missionCopy = one('.mission-copy');
const words = missionCopy.textContent.trim().split(/\s+/).map(word => {
  const span = document.createElement('span');
  span.textContent = word;
  return span;
});
missionCopy.replaceChildren(...words.flatMap(word => [word, ' ']));
const drawing = one('.models img'), loungePhoto = one('.lounge-stage .scene');
function entry(element) {
  return clamp(1-element.getBoundingClientRect().top/innerHeight);
}
function revealWord(element, amount) {
  element.style.transform = 'translateY('+(105*(1-amount))+'%)';
}
// Reference coordinates are relative to the gallery at 1098 × 910.
// Each row holds scroll offset, horizontal drift, extra vertical travel,
// width scale and horizontal shear. The cards straighten independently.
const cardTracks = [
  [[-425, 0, 280, 1.13, .16], [-285, 0, 130, 1.05, .085],
   [-219, 0, 73, 1.025, .055], [-168, 0, 43, 1.012, .029],
   [-129, 0, 27, 1.004, .012], [-64, 0, 12, 1, 0], [0, 0, 0, 1, 0]],
  [[-220, -70, 480, 1.15, -.18], [-168, -62, 330, 1.1, -.12],
   [-129, -39, 155, 1.06, -.06], [-97, -20, 81, 1.035, -.032],
   [-64, -6, 24, 1.01, -.015], [-46, -2, 15, 1, 0], [0, 0, 0, 1, 0]],
  [[-60, -36, 350, 1.14, -.1], [-5, -12, 76, 1.05, -.04],
   [6, -7, 40, 1.025, -.02], [15, -3, 10, 1.01, -.008],
   [30, -1, 0, 1, 0], [48, 0, -7, 1, 0]],
  [[-45, 64, 405, 1.15, .18], [-18, 29, 143, 1.05, .09],
   [-12, 20, 84, 1.025, .064], [-5, 9, 32, 1.015, .036],
   [0, 4, 15, 1.01, .023], [6, 2, 8, 1.005, .01], [15, 0, 4, 1, 0],
   [30, 0, 0, 1, 0]]
];
// Horizontal positions of “The Form of”, “Interior” and “Design”.
const headingTrack = [
  [-460,-36,510,680],[-285,-12,319,410],[-219,-9,256,328],
  [-168,-5,208,266],[-129,-2,168,216],[-97,-1,135,173],
  [-64,0,97,130],[-24,0,48,65],[0,0,13,26],[15,0,4,13],[48,0,0,4],[100,0,0,0]
];
function interpolateTrack(track, position) {
  const next = track.findIndex(row => row[0] >= position);
  if (next < 0) return track[track.length-1];
  if (next === 0) return track[0];
  const from = track[next-1], to = track[next];
  const fraction = (position-from[0])/(to[0]-from[0]);
  return from.map((value,i) => value+(to[i]-value)*fraction);
}
function paintGallery() {
  const {top, width, bottom} = portfolio.getBoundingClientRect();
  if (bottom < 0 || top > innerHeight || reduced.matches) return;
  const unit = width/1098;
  const scroll = -top/unit;
  // Give lower cards room to enter on shallow desktop displays.
  const shortfall = Math.max(0,910-innerHeight/unit);
  const [ ,form,interiorShift,design] = interpolateTrack(headingTrack,scroll-shortfall*.38);
  portfolio.style.setProperty('--form-shift', form*unit+'px');
  portfolio.style.setProperty('--design-shift', interiorShift*unit+'px');
  portfolio.style.setProperty('--line-shift', (design-interiorShift)*unit+'px');
  figures.forEach((figure,index) => {
    const position = scroll-shortfall*[.1,.37,.84,.72][index];
    const track = cardTracks[index];
    const [,x,y,scale,shear] = interpolateTrack(track,position);
    const after = Math.max(0,position-track[track.length-1][0]);
    const rise = y-after*Number(figure.dataset.parallax);
    figure.style.transform = 'matrix('+scale+',0,'+shear+','+(1+(scale-1)*.45)+','+x*unit+','+rise*unit+')';
  });
}
function fitRoofline() {
  const width = night.clientWidth;
  const height = night.clientHeight;
  const scale = Math.max(width / 1498, height / 1049);
  const outline = [[243,437],[1017,437],[1432,195],[1498,195],[1498,1049],[243,1049]];
  const points = outline.map(([x,y]) => {
    const left = width/2 + (x-749)*scale;
    const top = height/2 + (y-524.5)*scale;
    return left+'px '+top+'px';
  });
  foreground.style.clipPath = 'polygon('+points.join(',')+')';
}
new ResizeObserver(fitRoofline).observe(night);
fitRoofline();
function paint() {
  queued=false;
  const p = progress(hero);
  const light = ramp(p,.06,.72);
  const letters = ramp(p,.72,.87);
  const rise = reduced.matches ? 1 : entry(interior);
  const overlayOpacity = reduced.matches ? 1 : 1-ramp(rise,0,.55);
  heroOverlay.style.opacity = overlayOpacity;
  heroOverlay.inert = overlayOpacity < .02;
  night.style.opacity = light;
  foreground.style.opacity = light === 1 ? 1 : 0;
  title.style.opacity = letters;
  hero.style.setProperty('--night-shade', .68*ramp(rise,0,1));
  // Anchor the lettering to the fascia after object-fit crops the source.
  const stageHeight = hero.firstElementChild.clientHeight;
  const photoHeight = Math.max(stageHeight, innerWidth * 739 / 1055);
  const roofY = stageHeight / 2 - .084 * photoHeight;
  title.style.top = (roofY + title.offsetHeight * .075 + (1-letters)*title.offsetHeight*.72)+'px';
  // The heading travels with the photograph as the room rises into view.
  roomPhoto.style.transform = 'scale('+(1.035-.035*rise)+')';
  revealWord(livingWord,ramp(rise,.08,.38));
  revealWord(functionWord,ramp(rise,.19,.55));
  const amp = ramp(rise,.34,.64);
  ampersand.style.opacity = amp;
  ampersand.style.transform = 'translateY('+(24*(1-amp))+'%) scale('+(.85+.15*amp)+')';
  const reading = reduced.matches ? 1 : ramp(entry(missionCopy),.08,.68);
  words.forEach((word,index) => {
    const fill = clamp(reading*words.length-index);
    word.style.setProperty('--clear', (fill*100)+'%');
  });
  paintGallery();
  const slide = reduced.matches ? staticStudy : ramp(progress(studies),.12,.83);
  const selected = Number(slide >= .5);
  studyDots.forEach((dot,index) => dot.setAttribute('aria-pressed', String(index === selected)));
  mockupCaption.style.opacity = ramp(slide,.55,.93);
  mockupCaption.setAttribute('aria-hidden', String(slide < .55));
  if (reduced.matches) render.style.visibility = selected ? 'visible' : 'hidden';
  else render.style.visibility = '';
  studyTitle.style.transform = 'translateY('+(36*(1-entry(studies)))+'px)';
  drawing.style.transform = 'translateX('+(-133*slide)+'%) scale('+(1-.23*slide)+')';
  render.style.transform = 'translateX('+(133*(1-slide))+'%) scale('+(.77+.23*slide)+')';
  render.style.opacity = 1;
  const enterLounge = reduced.matches ? 1 : ramp(entry(lounge),0,1);
  const edge = .10*(1-enterLounge);
  wipe.setAttribute('d', 'M0 '+edge+' Q.5 '+(-edge)+' 1 '+edge+' V1 H0 Z');
  loungePhoto.style.transform = 'scale('+(1.055-.055*enterLounge)+')';
  const end=reduced.matches?1:ramp(progress(lounge),.36,.86);
  viewing.style.opacity=end;
  viewing.style.visibility=end>0?'visible':'hidden';
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);paint();
const dialog=one('dialog'),form=one('form'),status=one('[role=status]'),submit=one('.submit');
viewing.onclick=()=>dialog.showModal();
one('.footer-book').onclick=()=>dialog.showModal();
one('.hero-book').onclick=()=>dialog.showModal();
one('.consult').onclick=()=>{
  one('#form-title').textContent='Book a consultation';
  dialog.showModal();
};
dialog.addEventListener('close',()=>{one('#form-title').textContent='A private viewing';});
one('.close').onclick=()=>dialog.close();
form.onsubmit=async event=>{
  event.preventDefault(); if(submit.disabled)return;
  submit.disabled=true;status.textContent='Sending your request…';
  try {
    const response=await fetch('/api/viewing',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    if(!response.ok) throw new Error('Delivery failed');
    form.reset();status.textContent='Request received. Our sales team will contact you to confirm a time.';
  } catch {status.textContent='Your request could not be sent. Your details are still here. Please try again later.';}
  finally{submit.disabled=false;}
};



const styleChoices = [...document.querySelectorAll('.style-choice')];
function selectStyle(selected) {
  for (const choice of styleChoices) {
    choice.setAttribute('aria-pressed', String(choice === selected));
  }
}
for (const choice of styleChoices) {
  choice.addEventListener('click', () => selectStyle(choice.getAttribute('aria-pressed') === 'true' ? null : choice));
}
