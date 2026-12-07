const one = selector => document.querySelector(selector);
const hero = one('.exterior'), studies = one('.studies'), lounge = one('.closing');
const night = one('.night'), foreground = one('.silhouette'), title = one('h1');
const viewing = one('.viewing');
const interior = one('.interior-tour');
const heroOverlay = one('.hero-overlay');
const wipe = one('#lounge-wipe path');
const figures = [...document.querySelectorAll('.portfolio figure')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.min(1, Math.max(0,n));
const ramp = (n,a,b) => { const t=clamp((n-a)/(b-a)); return t*t*(3-2*t); };
function progress(rect, stageHeight) {
  return clamp(-rect.top / Math.max(1, rect.height-stageHeight));
}
const livingWord = one('.living-word b'), functionWord = one('.function-word b');
const ampersand = one('.arrival i'), roomPhoto = one('.arrival .scene');
const studyTitle = one('.workflow-heading');
const studyDots = [...document.querySelectorAll('.study-dots button')];
const studyModels = [...document.querySelectorAll('.models img')];
const studyCaptions = [...document.querySelectorAll('[data-study-caption]')];
const studyStops = [.08,.50,.92];
let staticStudy = 0;
studyDots.forEach((dot,index) => dot.addEventListener('click', () => {
  staticStudy = index;
  if (!reduced.matches) {
    const travel = studies.offsetHeight - studies.firstElementChild.offsetHeight;
    window.scrollTo({top:scrollY + studies.getBoundingClientRect().top + travel*studyStops[index], behavior:'smooth'});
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
// Fill the space between adjacent words on the same line without changing wrapping.
function fitMissionBands() {
  const boxes = words.map(word => word.getBoundingClientRect());
  words.forEach((word,index) => {
    const current = boxes[index], next = boxes[index+1];
    const gap = next && Math.abs(next.top-current.top)<1
      ? Math.max(0,next.left-current.right)
      : 0;
    word.style.setProperty('--word-gap', gap+'px');
  });
}
new ResizeObserver(fitMissionBands).observe(missionCopy);
document.fonts.ready.then(fitMissionBands);
const loungePhoto = one('.lounge-stage .scene');
function entry(top, viewportHeight) {
  return clamp(1-top/viewportHeight);
}
function revealWord(element, amount) {
  element.style.transform = 'translateY('+(105*(1-amount))+'%)';
}
// Horizontal positions of “The Form of”, “Interior” and “Design”.
const headingTrack = [
  [-460,-36,510,680],[-285,-12,319,410],[-219,-9,256,328],
  [-168,-5,208,266],[-129,-2,168,216],[-97,-1,135,173],
  [-64,0,97,130],[-24,0,48,65],[0,0,13,26],[15,0,4,13],[48,0,0,4],[100,0,0,0]
];
// Pixel measurements from the latest 1096px recording. Use the heading
// as the scroll reference so the measured card motion responds to scrolling.
const galleryReferenceStart = 16;
const galleryCardOffsets = [
  // Heading travel, followed by each card's extra vertical travel.
  [0,0,0,15,-5],
  [10,-2,-3,0,-7],
  [38,-7,-9,-14,-9],
  [82,-15,-19,-24,-14],
  [138,-25,-33,-36,-20],
  [203,-39,-49,-51,-27],
  [270,-52,-66,-66,-35],
  [289,-56,-71,-71,-37],
  [375,-73,-92,-90,-47],
  [472,-92,-117,-112,-58],
  [555,-108,-138,-121,-58],
  [670,-130,-166,-152,-62],
  [825,-160,-204,-181,-76]
];
function interpolateTrack(track, position) {
  const next = track.findIndex(row => row[0] >= position);
  if (next < 0) return track[track.length-1];
  if (next === 0) return track[0];
  const from = track[next-1], to = track[next];
  const fraction = (position-from[0])/(to[0]-from[0]);
  return from.map((value,i) => value+(to[i]-value)*fraction);
}
function paintGallery({top,width}, viewportHeight, cardTops) {
  const unit = width/1098;
  const scroll = -top/unit;
  // Give lower cards room to enter on shallow desktop displays.
  const shortfall = Math.max(0,910-viewportHeight/unit);
  const [ ,form,interiorShift,design] = interpolateTrack(headingTrack,scroll-shortfall*.38);
  portfolio.style.setProperty('--form-shift', form*unit+'px');
  portfolio.style.setProperty('--design-shift', interiorShift*unit+'px');
  portfolio.style.setProperty('--line-shift', (design-interiorShift)*unit+'px');
  const referenceTravel = scroll-galleryReferenceStart;
  const offsets = interpolateTrack(galleryCardOffsets,referenceTravel);
  const distance = Math.min(width*.22, viewportHeight*.23);
  const entrance = 1-ramp(referenceTravel,-190,0);
  figures.forEach((figure,index) => {
    const cardTop = top+cardTops[index];
    const remaining = entrance*(1-ramp(1-cardTop/viewportHeight,-.12,.40));
    const rise = remaining*distance+offsets[index+1]*unit;
    figure.style.transform = 'translateY('+rise+'px) skewX('+(7*remaining)+'deg) scale('+(1+.07*remaining)+')';
  });
}
const portraitHero = matchMedia('(max-width: 650px) and (orientation: portrait)');
let roofY = 0;
function fitRoofline() {
  const width = night.clientWidth;
  const height = night.clientHeight;
  const portrait = portraitHero.matches;
  const photoWidth = portrait ? 627 : 1498;
  const photoHeight = portrait ? 1254 : 1049;
  const scale = Math.max(width/photoWidth, height/photoHeight);
  const roof = portrait
    ? [[75,586],[444,586],[627,469],[627,1254],[75,1254]]
    : [[243,437],[1017,437],[1432,195],[1498,195],[1498,1049],[243,1049]];
  roofY = height/2 + (roof[0][1]-photoHeight/2)*scale;
  const points = roof.map(([x,y]) => [
    width/2+(x-photoWidth/2)*scale+'px',
    height/2+(y-photoHeight/2)*scale+'px'
  ].join(' '));
  foreground.style.clipPath = 'polygon('+points.join(',')+')';
  schedule();
}
new ResizeObserver(fitRoofline).observe(night);
portraitHero.addEventListener('change',fitRoofline);
function paintHero(p, rise, titleHeight, motionReduced, alignedRoofY) {
  const light = ramp(p,.06,.72);
  const letters = ramp(p,.72,.87);
  const overlayOpacity = motionReduced ? 1 : 1-ramp(rise,0,.55);
  heroOverlay.style.opacity = overlayOpacity;
  heroOverlay.inert = overlayOpacity < .02;
  night.style.opacity = light;
  foreground.style.opacity = light === 1 ? 1 : 0;
  title.style.opacity = letters;
  hero.style.setProperty('--night-shade', .68*ramp(rise,0,1));
  title.style.top = (alignedRoofY + titleHeight * .075 + (1-letters)*titleHeight*.72)+'px';
  heroOverlay.style.setProperty('--mobile-title-opacity', 1-letters);
}
function paintInterior(rise, roomProgress) {
  // Let the room arrive before the masked title begins its staggered reveal.
  roomPhoto.style.transform = 'scale('+(1.035-.035*rise)+')';
  revealWord(livingWord,ramp(roomProgress,.10,.38));
  revealWord(functionWord,ramp(roomProgress,.16,.46));
  const amp = ramp(roomProgress,.33,.52);
  ampersand.style.opacity = amp;
  ampersand.style.transform = 'translateY('+(24*(1-amp))+'%) scale('+(.85+.15*amp)+')';
}
function paintMission(reading) {
  words.forEach((word,index) => {
    const fill = clamp(reading*words.length-index);
    word.style.setProperty('--clear', (fill*100)+'%');
    word.style.setProperty('--gap-opacity', fill < 1 ? '1' : '0');
  });
}
function paintStudies(studyPosition, studyEntry, motionReduced, selection) {
  const slide = motionReduced ? selection
    : ramp(studyPosition,studyStops[0],studyStops[1]) + ramp(studyPosition,studyStops[1],studyStops[2]);
  const selected = Math.round(slide);
  studyDots.forEach((dot,index) => dot.setAttribute('aria-pressed', String(index === selected)));
  for (const caption of studyCaptions) {
    const index = Number(caption.dataset.studyCaption);
    const opacity = 1-ramp(Math.abs(index-slide),.12,.5);
    caption.style.opacity = opacity;
    caption.setAttribute('aria-hidden', String(index !== selected));
  }
  studyTitle.style.transform = 'translateY('+(36*(1-studyEntry))+'px)';
  studyModels.forEach((model,index) => {
    const offset = index-slide;
    model.style.transform = 'translateX('+(145*offset)+'%) scale('+(1-.23*clamp(Math.abs(offset)))+')';
    model.style.visibility = motionReduced && index !== selected ? 'hidden' : '';
    model.style.opacity = 1;
  });
}
function paintLounge(enterLounge, end) {
  const edge = .10*(1-enterLounge);
  wipe.setAttribute('d', 'M0 '+edge+' Q.5 '+(-edge)+' 1 '+edge+' V1 H0 Z');
  loungePhoto.style.transform = 'scale('+(1.055-.055*enterLounge)+')';
  viewing.style.opacity=end;
  viewing.style.visibility=end>0?'visible':'hidden';
}
// Read geometry before writing styles, and keep settled sections out of the
// per-frame style work while the visitor is scrolling elsewhere.
const lastFrame = new Map();
function paintChanged(renderSection, ...values) {
  const previous = lastFrame.get(renderSection);
  if (previous && values.every((value,index) => value === previous[index])) return;
  lastFrame.set(renderSection,values);
  renderSection(...values);
}

function paint() {
  queued = false;
  const height = innerHeight;
  const motionReduced = reduced.matches;
  const heroProgress = progress(hero.getBoundingClientRect(),hero.firstElementChild.offsetHeight);
  const titleHeight = title.offsetHeight;
  const roomRect = interior.getBoundingClientRect();
  const rise = motionReduced ? 1 : entry(roomRect.top,height);
  const roomProgress = motionReduced ? 1 : progress(roomRect,interior.firstElementChild.offsetHeight);
  const reading = motionReduced ? 1 : ramp(entry(missionCopy.getBoundingClientRect().top,height),.08,.68);
  const gallery = portfolio.getBoundingClientRect();
  const cardTops = !motionReduced && gallery.bottom >= 0 && gallery.top <= height
    ? figures.map(figure => figure.offsetTop)
    : null;
  const studyRect = studies.getBoundingClientRect();
  const studyPosition = motionReduced ? 0 : progress(studyRect,studies.firstElementChild.offsetHeight);
  const studyEntry = motionReduced ? 1 : entry(studyRect.top,height);
  const loungeRect = lounge.getBoundingClientRect();
  const loungeEntry = motionReduced ? 1 : ramp(entry(loungeRect.top,height),0,1);
  const viewingProgress = motionReduced ? 1 : ramp(progress(loungeRect,lounge.firstElementChild.offsetHeight),.36,.86);

  paintChanged(paintHero,heroProgress,rise,titleHeight,motionReduced,roofY);
  paintChanged(paintInterior,rise,roomProgress);
  paintChanged(paintMission,reading);
  if (cardTops) paintGallery(gallery,height,cardTops);
  paintChanged(paintStudies,studyPosition,studyEntry,motionReduced,staticStudy);
  paintChanged(paintLounge,loungeEntry,viewingProgress);
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);paint();
fitRoofline();
const menu = one('.mobile-menu');
const heroLinks = one('#hero-links');
function closeHeroMenu() {
  menu.setAttribute('aria-expanded','false');
}
menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') closeHeroMenu();
  else menu.setAttribute('aria-expanded','true');
});
heroLinks.addEventListener('click', closeHeroMenu);
heroOverlay.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeHeroMenu();
    menu.focus();
  }
});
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
