'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const main = $('#main');
const projects = window.projects;
const profile = window.profile;
const project = projects.find(p => p.id === document.body.dataset.page);
const two = n => String(n).padStart(2, '0');
const clock = n => Math.floor(n/60) + ':' + two(Math.floor(n%60));
const url = p => p.id + '.html';
const still = c => 'media/' + c.file + '.jpg';
const film = c => 'media/' + c.file + '.mp4';
const preview = p => p.preview || p.clips[0];
const footage = p => p.showcase ? [p.showcase, ...p.clips] : p.clips;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
  copy:'M8 8h12v13H8zM15 5V3H4v13h1',
  check:'M4 12l5 5L20 6',
  arrow:'M4 12h16m-7-7 7 7-7 7', external:'M5 19 19 5M6 5h13v13',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  close:'M5 5l14 14M19 5 5 19', pause:'M8 5v14m8-14v14',
  play:'m6 4 13 8-13 8Z', grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'
};
const icon = (key, cls='') => `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24">
  <path d="${icons[key]}" fill="${['grid','play'].includes(key)?'currentColor':'none'}" stroke-width="${key==='pause'?4:1.8}"/></svg>`;
const flag = text => `<div class="eyebrow"><i></i>${text}</div>`;
const caseLabel=(p,i)=>`<span class="case-label"><b>${two(i+1)}</b>${p.field}</span>`;
const press = (buttons, i) => buttons.forEach((b,j) => b.setAttribute('aria-pressed', j === i));
const play = video => video.play().catch(() => { if(video.error) video.controls=true });
const reel = $('#reel');
const player = $('#reel video');
function pauseAll(){
  $$('video').forEach(v => v.pause());
  window.stopReplay?.();
}
document.addEventListener('visibilitychange', () => { if(document.hidden) pauseAll() });
window.addEventListener('pagehide',pauseAll);

function mountIdentity(){
  $('.brand span').textContent=profile.name;
  document.title=(project?.title || 'Game Design & AI')+' · '+profile.name;
  $('nav a[href="#contact"]').addEventListener('click',pauseAll);
  $('#contact').innerHTML=`
    <div class="wrap">
      <div class="contact-grid">
        <div>
          <h2>Get in touch<span>.</span></h2>
          <p>${profile.contact}</p>
        </div>
        <div class="contact-links">
          <div class="email-row">
            <a id="email" href="mailto:${profile.email}">${profile.email}</a>
            <button id="copy-email" type="button" aria-label="Copy email address" title="Copy email address">${icon('copy')}</button>
            <span role="status" id="copy-result"></span>
          </div>
          <div class="socials">
            ${profile.links.map(([service,account,href])=>`
              <a href="${href}" target="_blank" rel="noopener noreferrer">
                <span>${service}</span> ${account} ${icon('external')}
              </a>`).join('')}
          </div>
        </div>
      </div>
      <div class="signoff">
        <small>© ${new Date().getFullYear()} ${profile.alias}. All rights reserved.</small>
        <a href="#top">Back to top ${icon('arrow','up')}</a>
      </div>
    </div>`;
  const copy=$('#copy-email'), status=$('#copy-result');
  let clear;
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(profile.email);
      copy.innerHTML=icon('check');
      status.textContent='Email copied';
    }catch{
      const range=document.createRange();
      range.selectNodeContents($('#email'));
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent='Email selected. Copy it manually.';
    }
    clearTimeout(clear);
    clear=setTimeout(()=>{copy.innerHTML=icon('copy');status.textContent=''},2800);
  };
}
mountIdentity();

function installReel(){
  let current;
  function cue(i){
    current=(i + projects.length)%projects.length;
    const p=projects[current], c=preview(p);
    $('#clip-count').textContent=two(current+1)+' / '+two(projects.length);
    $('#player-name').innerHTML=`<span>${two(current+1)}</span>${p.title}`;
    player.setAttribute('aria-label',c.alt);
    $('#to-case').href=url(p);
    $('#to-case').textContent=p.showcase?'Full film · '+clock(p.showcase.seconds)+' ↗':'View project ↗';
    player.poster=still(c);
    player.src=film(c);
    play(player);
  }
  function open(i){
    pauseAll();
    reel.showModal();
    player.muted=false;
    cue(i);
  }
  $('#watch').innerHTML=icon('play')+' Watch reel';
  $('#watch').onclick=()=>open(0);
  $('#prev-clip').innerHTML=icon('arrow','left');
  $('#next-clip').innerHTML=icon('arrow');
  $('#prev-clip').onclick=()=>cue(current-1);
  $('#next-clip').onclick=()=>cue(current+1);
  $('#reel [data-close]').innerHTML=icon('close');
  $('#reel [data-close]').onclick=()=>reel.close();
  reel.onclick=e=>{ if(e.target===reel)reel.close() };
  reel.onclose=()=>{player.pause();player.removeAttribute('src');player.load()};
  player.onended=()=>{ if(current<projects.length-1)cue(current+1) };
  return open;
}
const openReel = installReel();

function card(p,i){
  const c=preview(p);
  return `<article class="work-item ${p.id}">
    <div class="card-top">
      ${caseLabel(p,i)}
      <button type="button" class="play-clip" aria-label="Play from ${p.title} in reel">${icon('play')} Play <span>${clock(Math.round(c.seconds))}</span></button>
    </div>
    <a class="project-link" href="${url(p)}">
      <div class="cover">
        <img src="${still(c)}" alt="${c.alt}">
        <video muted loop playsinline preload="none" aria-hidden="true"></video>
      </div>
      <div class="card-info">
        <div class="work-caption"><h3>${p.title}</h3><span class="open">${icon('external')}</span></div>
        <p>${p.summary}</p>
        <div class="metadata">${[p.team,p.tools,p.year].map(item=>`<span>${item}</span>`).join('')}</div>
      </div>
    </a>
  </article>`;
}
function home(){
  main.innerHTML=`
    <section class="mast">
      <h1>Game Design <span>&amp;</span> AI</h1>
      <p>${profile.lead}</p>
      <div class="orbit" aria-hidden="true"><img src="assets/orbit.svg" alt="" width="168" height="104"></div>
    </section>
    <section id="work">
      <div class="section-head">
        <h2>Selected work<sup id="count">${two(projects.length)}</sup></h2>
        <div id="views" role="group" aria-label="Project layout">
          <button type="button" aria-label="Grid view">${icon('grid')}</button>
          <button type="button" aria-label="List view">${icon('list')}</button>
        </div>
      </div>
      <div id="projects">${projects.map(card).join('')}</div>
    </section>
    <section id="about" aria-labelledby="about-title">
      <div>
        ${flag('About me')}
        <h2 id="about-title">${profile.name}</h2>
        <p>${profile.about}</p>
      </div>
      <section class="demos" aria-labelledby="demo-title">
        <h3 class="eyebrow" id="demo-title"><i></i>Interactive demos</h3>
        ${profile.demos.map(([action,href])=>`
          <a href="${href}">${action}${icon('arrow')}</a>`).join('')}
      </section>
    </section>`;
  $$('.work-item').forEach((card,i)=>{
    const v=card.querySelector('video'), c=preview(projects[i]);
    const cover=card.querySelector('.cover');
    card.querySelector('.play-clip').onclick=()=>openReel(i);
    v.onplaying=()=>cover.classList.add('playing');
    v.onpause=()=>cover.classList.remove('playing');
    let previewTimer;
    cover.onpointerenter=e=>{
      if(e.pointerType!=='mouse'||reduce.matches||navigator.connection?.saveData)return;
      previewTimer=setTimeout(()=>{
        if(document.hidden||reel.open||!cover.matches(':hover'))return;
        if(!v.hasAttribute('src'))v.src=film(c)+'#t='+c.peek;
        play(v);
      },350);
    };
    cover.onpointerleave=()=>{clearTimeout(previewTimer);v.pause()};
  });
  const options=$$('#views button');
  function view(i){
    $('#projects').classList.toggle('as-list',i===1);
    press(options,i);
    try{sessionStorage.setItem('review-view',i)}catch{}
  }
  let mode=0;
  try{mode=Number(sessionStorage.getItem('review-view')==='1')}catch{}
  view(mode);
  options.forEach((b,i)=>b.onclick=()=>view(i));
}

function showStudy(p){
  main.className+=' '+p.id;
  const idx=projects.indexOf(p), next=projects[(idx+1)%projects.length];
  const contents=p.sections.map(([title],i)=>p.indexItems?.[i] || ['part-'+(i+1),title]);
  $('.brand').insertAdjacentHTML('afterend',caseLabel(p,idx));
  main.innerHTML=`
    <div class="case-meta">
      ${caseLabel(p,idx)}
      <span>${p.team} · ${p.year}</span>
    </div>
    <header class="case-heading">
      <h1>${p.title}</h1>
      <p>${p.caseLead || p.summary}</p>
    </header>
    <div id="screening">
      <div class="media-header">
        ${p.id==='arena'?`<div class="film-key"><span>Hierarchical RL</span><span>Rule baseline</span></div>`:
          `<div class="tabs" role="group" aria-label="Footage">
            ${footage(p).map(c=>`<button type="button">${c.title}${c===p.showcase?'<span>· '+clock(c.seconds)+'</span>':''}</button>`).join('')}
          </div>`}
        ${flag([p.genre,p.team,p.tools,p.year].filter(Boolean).join(' · '))}
      </div>
      <div class="showcase">
        <div>
          <div class="film">
            <video id="feature" playsinline muted preload="none" tabindex="0" aria-describedby="footage-note"></video>
            <div class="transport">
              <button type="button" id="toggle"></button>
              <div class="scrubber">
                <input type="range" id="timeline" min="0" value="0" step="any" aria-label="Seek in video">
                <div class="cue-ticks" aria-hidden="true"></div>
              </div>
              <output id="counter" for="timeline"></output>
              ${p.showcase?'<button id="audio-toggle" type="button" hidden></button>':''}
              <button type="button" id="enlarge" aria-label="Full screen">${icon('expand')}</button>
            </div>
          </div>
          <p class="note" id="footage-note"></p>
        </div>
        <section class="guide" aria-labelledby="moments">
          <h2 id="moments">Key moments</h2>
          <div id="cues"></div>
          <p id="observation"></p>
          ${p.id==='arena'?'<button class="jump" id="split-film" type="button">Split this frame ↓</button>':''}
        </section>
      </div>
    </div>
    <section class="contribution" id="brief">
      <div><h2>${p.briefTitle || 'My role'}</h2>
        <ul>${[p.role, p.team, p.duration, p.tools].filter(Boolean).map(t=>'<li>'+t+'</li>').join('')}</ul>
      </div>
      <div><p>${p.intro}</p><p>${p.credits}</p></div>
    </section>
    <div class="story" id="case-index">
      <aside class="chapters"><h2>${p.indexTitle || 'Project breakdown'}</h2>
        ${contents.map(([id,title],i)=>`<a href="#${id}"><span>${two(i+1)}</span> ${title}</a>`).join('')}
      </aside>
      <div class="sections">${p.sections.map(([title,text,extra,clip,cue],i)=>`
        <section id="${contents[i][0]}" class="chapter">
          <h3><span>${two(i+1)}</span>${title}</h3><p>${text}</p>
          ${extra?'<p>'+extra+'</p>':''}
          ${clip==null?'':`<button class="jump" type="button" data-clip="${clip}" data-cue="${cue}">
            ${icon('play')} ${p.clips[clip].title} · ${p.clips[clip].cues[cue][0].toFixed(2)}s &nbsp; ${p.clips[clip].cues[cue][1]}</button>`}
        </section>`).join('')}</div>
    </div>
    <a class="next" href="${url(next)}">
      <img src="${still(preview(next))}" alt="" loading="lazy">
      <div><span>Next project</span><strong>${next.title}</strong></div>
      ${icon('arrow')}
    </a>`;

  if(p.id==='cosmic') window.mountCosmic(contents,p);
  const attachFilm=setupVideo(p);
  if(p.id==='arena') window.mountReplay(attachFilm);
  if(p.id==='cargo') window.mountCargo();
  const sections=$$('.chapter'), links=$$('.chapters > a');
  let currentSection=-1;
  function mark(){
    let active=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.34)active=i});
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)active=sections.length-1;
    if(active===currentSection)return;
    links[currentSection]?.removeAttribute('aria-current');
    links[active].setAttribute('aria-current','location');
    currentSection=active;
  }
  window.addEventListener('scroll',mark,{passive:true});
  window.addEventListener('resize',mark);
  mark();
}

// Keep the controls outside the game image, including when the two
// independent players on the same case page take turns.
function bindFilm(v,toggle,enlarge){
  v.addEventListener('loadeddata',()=>v.removeAttribute('poster'));
  v.onclick=()=>{if(!v.controls)toggle.click()};
  v.onkeydown=e=>{
    if(!v.controls&&(e.key===' '||e.key==='Enter')){e.preventDefault();toggle.click()}
  };
  enlarge.hidden=!document.fullscreenEnabled&&!v.webkitEnterFullscreen;
  enlarge.onclick=async()=>{
    try{
      if(v.requestFullscreen&&document.fullscreenEnabled)await v.requestFullscreen();
      else v.webkitEnterFullscreen();
    }catch{v.controls=true}
  };
  document.addEventListener('fullscreenchange',()=>{v.controls=document.fullscreenElement===v});
}

function setupVideo(p){
  const v=$('#feature'), toggle=$('#toggle'), timeline=$('#timeline'), counter=$('#counter');
  const tabs=$$('.tabs button'), cueList=$('#cues'), observation=$('#observation');
  const films=footage(p), sound=$('#audio-toggle');
  let clip, active=-1, muted=false;
  function soundState(){
    if(!sound || !clip?.audio)return;
    muted=v.muted;
    sound.innerHTML=icon(muted?'mute':'volume');
    sound.title=muted?'Unmute':'Mute';
    sound.setAttribute('aria-label',sound.title);
  }
  if(sound){
    sound.onclick=()=>{v.muted=!v.muted};
    v.onvolumechange=soundState;
  }
  function state(){
    const label=v.paused?'Play':'Pause';
    toggle.innerHTML=icon(label.toLowerCase());
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
  }
  function sync(){
    const now=v.currentTime;
    timeline.value=now;
    timeline.style.setProperty('--played',100*timeline.value/timeline.max+'%');
    counter.textContent=clock(v.ended?Math.round(clip.seconds):now)+' / '+clock(Math.round(clip.seconds));
    timeline.setAttribute('aria-valuetext',counter.textContent);
    const index=Math.max(0,clip.cues.findLastIndex(([at])=>at<=now+0.001));
    if(index!==active){
      active=index;
      Array.from(cueList.children).forEach((button,i)=>{
        if(i===index)button.setAttribute('aria-current','true');
        else button.removeAttribute('aria-current');
      });
      observation.textContent=clip.cues[index][2];
    }
  }
  function bringIntoView(){
    const filmBox=$('.film').getBoundingClientRect();
    if(filmBox.top<0||filmBox.bottom>innerHeight){
      $('#screening').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  // Load on demand, including paused scrubbing before the first play.
  function attach(){
    v.preload='auto';
    if(!v.hasAttribute('src'))v.src=film(clip);
  }
  function seekCue(i){
    bringIntoView();
    attach();
    v.currentTime=clip.cues[i][0];
    sync();
    play(v);
  }
  function load(i, start){
    v.pause();
    clip=films[i];
    press(tabs,i);
    const mainFilm=clip===p.showcase;
    $('#screening').classList.toggle('wide-film',mainFilm);
    v.preload=start==null?'none':'auto';
    if(mainFilm)v.poster=still(clip);
    else if(start==null)v.poster='media/'+clip.file+'-start.jpg';
    else v.removeAttribute('poster');
    v.muted=clip.audio?muted:true;
    if(sound)sound.hidden=!clip.audio;
    soundState();
    v.setAttribute('aria-label',clip.alt);
    if(start!=null){
      v.src=film(clip);
      v.load();
    }
    timeline.max=clip.seconds;
    $('#footage-note').textContent=clip.note;
    $('.cue-ticks').replaceChildren(...clip.cues.slice(1).map(([at])=>{
      const mark=document.createElement('i');
      mark.style.left=100*at/clip.seconds+'%';
      return mark;
    }));
    cueList.innerHTML=clip.cues.map(([at,title])=>
      `<button type="button"><span>${mainFilm?clock(at):at.toFixed(2)+'s'}</span>${title}${icon('play')}</button>`).join('');
    Array.from(cueList.children).forEach((b,j)=>b.onclick=()=>seekCue(j));
    active=-1;
    sync();
    state();
    if(start!=null)seekCue(start);
  }
  tabs.forEach((b,i)=>b.onclick=()=>{
    const back=$('#screening .case-back');
    if(back)back.hidden=true;
    load(i,0);
  });
  v.ontimeupdate=v.onseeked=sync;
  v.onplay=()=>{window.stopReplay?.();state()};
  v.onpause=state;
  v.onended=state;
  v.onerror=()=>{$('#footage-note').textContent='Unable to load this clip. Check that the media folder is next to this page.'};
  toggle.onclick=()=>{attach();if(v.paused)play(v);else v.pause()};
  $('#enlarge').addEventListener('click',attach);
  bindFilm(v,toggle,$('#enlarge'));
  timeline.oninput=()=>{attach();v.currentTime=Number(timeline.value);sync()};
  $$('[data-clip]').forEach(b=>b.onclick=()=>{
    // Chapter references stay relative to their original evidence clips.
    load(films.indexOf(p.clips[Number(b.dataset.clip)]),Number(b.dataset.cue));
    $('#screening').scrollIntoView({block:'start',behavior:'instant'});
    toggle.focus({preventScroll:true});
  });
  load(0);
  return attach;
}

if(project)showStudy(project);
else home();
