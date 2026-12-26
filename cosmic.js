// Portfolio diagrams. The source recordings and their game state stay untouched.
window.mountCosmic = function mountCosmic(contents,project) {
  'use strict';
  const find = selector => document.querySelector(selector);
  const children = selector => Array.from(document.querySelectorAll(selector));
  const beforeNotes = (part, html) =>
    find('#part-' + part + ' p').insertAdjacentHTML('afterend', html);

  // The timeline links summaries to the evidence in the case. The original
  // Word documents remain in the local archive outside the portfolio.
  find('.guide').insertAdjacentHTML('beforeend', `
    <div class="case-shortcuts">
      <a href="#systems">Systems map ↓</a><a href="#chains">Split the worm ↓</a><a href="#iteration">Design review ↓</a>
    </div>`);
  find('#brief').insertAdjacentHTML('beforeend', `
    <div class="design-line" role="group" aria-label="From concept to implementation">
      <a href="#economy"><span>Game pitch ${icon('external')}</span>
        <b>Mine under fire</b><span>Mining and defence share a battlefield. The cargo has to make it home.</span></a>
      <a href="#part-2"><span>Design draft v0.1 ${icon('external')}</span>
        <b>Delay the reward</b><span>A policy chosen before one battle pays off in a later one.</span></a>
      <a href="#chains"><span>Unity implementation ${icon('external')}</span>
        <b>Keep the pieces alive</b><span>One species turns a severed tail into a second attacker.</span></a>
    </div>`);
  find('.chapters').insertAdjacentHTML('beforeend',`
    <div class="index-exits"><a href="#systems">Systems map ↑</a><a href="#brief">Original pitch ↑</a><a href="#screening">Footage ↑</a></div>`);
  mountSystemsMap(contents,project);
  window.mountIteration();
  children('.chapter').forEach(section=>section.insertAdjacentHTML('beforeend',
    '<a class="chapter-back" href="#case-index">Case index ↑</a>'));
  const back = document.createElement('a');
  back.className='case-back';
  back.hidden=true;
  find('.film').after(back);
  back.onclick=()=>{ find('#feature').pause(); back.hidden=true };
  children('.chapter .jump, #systems [data-clip]').forEach(button=>{
    const id=button.closest('.chapter, #systems').id;
    const label=id==='systems'?'systems map':contents.find(([key])=>key===id)[1];
    button.addEventListener('click',()=>{
      back.href='#'+id;
      back.textContent='↓ Back to '+label.toLowerCase();
      back.hidden=false;
    });
  });
  // Moving to a chapter should also silence a film that has left the viewport.
  document.addEventListener('click',event=>{
    if(event.target.closest('a[href^="#"]'))pauseAll();
  });

  const frames=[
    ['Python v0.1','prototype.png','Original Arcade prototype with the resource counter and eight labelled sectors.',
      'In the Python prototype, the combat log records a 150-credit delivery at 20.9 seconds. An autocannon cost 90 credits in that build. Switch to the Unity frames to follow the purchase at its current price.'],
    ['Unity · 125','balance-120.jpg','Unity balance showing 125 before the build.',
      'Unity · 4.00 s. The right panel shows 125 credits, exactly the current price of an autocannon. The northern guns are already firing.'],
    ['Unity · 0','balance-123.jpg','Balance showing zero after paying for the eastern battery.',
      'Unity · 4.10 s. The build order spends all 125 credits. Both the northern battery and the eastern site draw on the same account.'],
    ['Unity · 50','balance-136.jpg','Fifty credits on the right panel and the eastern arc visible.',
      'Unity · 4.53 s. A payment brings the balance to 50. A second purchase needs another 75 credits.']
  ];
  find('#economy p').insertAdjacentHTML('afterend',`
    <figure class="chronicle">
      <div class="frame-tabs" role="group" aria-label="Compare the archived prototype and three Unity frames">
        ${frames.map(([label])=>`<button type="button">${label}</button>`).join('')}
      </div>
      <button class="inspect" type="button" aria-label="Enlarge the full frame">
        <img alt="" width="1720" height="1040" loading="lazy">
      </button>
      <figcaption class="note" aria-live="polite"></figcaption>
      <button class="read-frame" type="button">${icon('expand')} Full frame</button>
    </figure>
    <dialog id="archive-view" aria-label="Full frame comparison">
      <div class="archive-bar"><b></b><button aria-label="Close full frame" class="round" type="button">${icon('close')}</button></div>
      <img alt="">
    </dialog>`);
  const picture=find('.inspect img'), archive=find('#archive-view');
  const frameTabs=children('.chronicle .frame-tabs button');
  function frame(i){
    const [,file,alt,caption]=frames[i];
    picture.src='media/'+file;
    picture.alt=alt;
    find('.chronicle figcaption').textContent=caption;
    frameTabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  }
  frameTabs.forEach((button,i)=>button.onclick=()=>frame(i));
  frame(0);
  function inspectImage(image){
    pauseAll();
    const full=archive.querySelector('img');
    full.src=image.src;full.alt=image.alt;
    archive.querySelector('b').textContent=image.alt;
    archive.showModal();
  }
  find('.read-frame').onclick=find('.inspect').onclick=()=>inspectImage(picture);
  find('.laser-proof').onclick=()=>inspectImage(find('.laser-proof img'));
  archive.onclick=e=>{if(e.target===archive||e.target.closest('button'))archive.close()};

  // W015. Remove exactly one part from an intact chain. This rule study
  // represents connected groups and their next behaviour, not damage or time.
  const size=11;
  const behaviour=count=>count===1?'Dive':count<=3?'Laser sweep':'Patrol';
  find('#chains p').insertAdjacentHTML('afterend', `
    <figure class="chain-study">
      <div class="chain-panel">
        <div class="chain-head">
          <span class="micro">Remove one segment</span>
          <button type="button" class="restore">Restore all ↺</button>
        </div>
        <div class="limbs" role="group" aria-label="Choose a segment to destroy">
          ${Array.from({length:size},(_,i)=>`<button type="button" id="cut-${i+1}" aria-label="Remove segment ${i+1}">${i+1}</button>`).join('')}
        </div>
        <div class="chain-outcome" role="status"></div>
      </div>
      <figcaption class="note">W015 · One break in an intact chain. Select a segment to see the behaviour of each surviving group. In play, a hit can destroy a segment and the worm can also release a joint.</figcaption>
    </figure>`);
  const limbs=children('.limbs button');
  function split(part){
    const groups=[];
    let length=0;
    for(let i=1;i<=size;i++){
      if(i!==part)length++;
      if((i===part||i===size)&&length>0){groups.push(length);length=0}
    }
    limbs.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i+1===part);
      b.classList.toggle('right-fragment',part>0&&i+1>part);
    });
    const colorSide=part===1?1:0;
    find('.chain-outcome').innerHTML=groups.map((n,i)=>
      `<div class="fragment frag-${i+colorSide}"><span>${n} segment${n===1?'':'s'}</span><strong>${behaviour(n)}</strong></div>`).join('');
  }
  limbs.forEach((b,i)=>b.onclick=()=>split(i+1));
  find('.restore').onclick=()=>split(0);
  split(4);

  // All model circles lie wholly inside the range ring. For this case the
  // angular half-width gives exact sector overlap. A tangent has zero area.
  const radians = Math.PI / 180;
  const xy = (angle, radius) => [
    +(radius * Math.sin(angle * radians)).toFixed(3),
    +(-radius * Math.cos(angle * radians)).toFixed(3)
  ];
  const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const sweep = 360 / compass.length;
  const half = sweep / 2;
  const parts = Array.from({length:11}, (_, i) => ({
    offset: i * 10, radius: 96 + 9 * Math.cos(i * .54), size: i===0 ? 10 : 10.5 - .45 * i
  }));
  const choices = ['North', 'North-east', 'East'];
  const strategy = [
    'Three guns share the same targets. The northern battery gains firepower, but its arc stays at 45°.',
    'Two neighbouring arcs give continuous coverage for 90°. A segment on the seam can be in reach of both.',
    'The guns cover two approaches. A 45° gap remains between them, just as in the recording.'
  ];
  const wedges = compass.map((name,i) => {
    const a=i*sweep;
    const [x,y]=xy(a,151);
    return `<path class="wedge" d="M0 0 L${xy(a-half,132)} A132 132 0 0 1 ${xy(a+half,132)} Z"/>
      <text x="${x}" y="${y+4}">${name}</text>`;
  }).join('');
  const tickMarks=Array.from({length:72},(_,i)=>
    `<path d="M${xy(i*5,135)}L${xy(i*5,i%9===0?142:138)}"/>`).join('');
  const worm=parts.map(({size},i)=>`<g class="body-segment">
    <circle r="${size}" stroke-width="1.7"/>
    ${i===0?'<path d="M-3 -5L4 0L-3 5" stroke-width="2.2" stroke="#181d24" fill="none"/>':'<circle r="2" fill="#121e2b" stroke="none"/>'}
    </g>`).join('');
  beforeNotes(1,`
    <figure class="exercise">
      <div class="orbit-test">
        <svg id="orbital-map" viewBox="-162 -162 324 324" role="img" aria-label="Eight 45 degree sectors around the planet. The worm moves clockwise.">
          <g class="dial">${tickMarks}</g>
          ${wedges}
          <g class="rings"><circle r="76"/><circle r="48"/></g>
          <circle r="39" class="shield"/>
          <circle r="28" class="planet"/>
          <g class="meridians"><ellipse rx="12" ry="28"/><ellipse rx="28" ry="10"/><path d="M-28 0H28 M0 -28V28"/></g>
          <g class="gun"><path d="M-4 -44V-59 M4 -44V-59"/></g>
          <g class="gun" id="third-gun"><path d="M0 -44V-59"/></g>
          <path id="spine" fill="none" stroke="#888e97" stroke-width="6"/>
          ${worm}
        </svg>
        <div class="placement">
          <div class="micro">Place the third gun</div>
          <div class="sectors" role="group" aria-label="Third autocannon position">
            ${choices.map(name=>`<button type="button">${name}</button>`).join('')}
          </div>
          <div class="measured"><strong id="reachable"></strong> / 11 segments in reach</div>
          <div id="gun-count"></div>
          <div id="arc-text"></div>
          <label for="orbit-position">Move the worm <span aria-hidden="true">↻</span></label>
          <input type="range" id="orbit-position" min="-28" max="225" step="1" value="106">
        </div>
      </div>
      <figcaption class="note">Targeting diagram · Orange segments overlap a defended sector. I use circles and a short illustrative path here. The game checks the actual damageable shapes. Each segment counts once, even if two guns can target it.</figcaption>
    </figure>`);
  const sectors = children('.sectors button');
  const pieces = children('.body-segment');
  const position = find('#orbit-position');
  let placement = 2;
  function draw(){
    const facing = Number(position.value);
    const arc = placement * sweep;
    let count = 0;
    let northHasTarget=false, thirdHasTarget=false;
    const points = parts.map(({offset,radius,size},i)=>{
      const angle=facing-offset;
      const [x,y]=xy(angle,radius);
      const extent=Math.asin(size/radius)/radians;
      const overlaps=center=>Math.abs(angle-center)<half+extent;
      const inNorth=overlaps(0), inThird=overlaps(arc);
      northHasTarget ||= inNorth;
      thirdHasTarget ||= inThird;
      const available=inNorth||inThird;
      pieces[i].setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
      pieces[i].classList.toggle('in-range',available);
      if(available)count++;
      return [x,y];
    });
    find('#spine').setAttribute('d','M'+points.join('L'));
    find('#reachable').textContent=count;
    const activeGuns=(northHasTarget?2:0)+(thirdHasTarget?1:0);
    const gunText=activeGuns===1?'1 of 3 guns has a target':activeGuns+' of 3 guns have a target';
    find('#gun-count').textContent=gunText;
    const name=`${choices[placement]} placement. ${count} of 11 segments in reach. ${gunText}.`;
    position.setAttribute('aria-valuetext',`Head ${(facing+360)%360} degrees clockwise from north. ${name}`);
    find('#orbital-map').setAttribute('aria-label',`Two guns in the north. ${name}`);
  }
  function place(i){
    placement=i;
    sectors.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
    children('.wedge').forEach((el,k)=>el.classList.toggle('armed',k===0||k===i));
    find('#third-gun').setAttribute('transform',i===0?'translate(12 0)':'rotate('+i*sweep+')');
    find('#arc-text').textContent=strategy[i];
    draw();
  }
  sectors.forEach((b,i)=>b.onclick=()=>place(i));
  position.oninput=draw;
  place(2);

  // RUN-STAGES-D1, CIV-EXPERIENCE-V1. Only the opening allocation is
  // modelled here. Even all four points cannot reach the second threshold.
  const budget=4, xpPerPoint=60, levelOne=100, levelTwo=250;
  const paths=[
    {name:'Guardian', effect:'Two extra warheads per salvo, faster cannon rounds and a shorter firing interval.'},
    {name:'Knowledge', effect:'Satellites can deploy and fire farther. Harpoons hit harder. Demolition units cost less and fly faster.'},
    {name:'Expansion', effect:'Patrol craft become available. Mining ships carry 75 more units and their base mining rate rises from 15 to 18 units per second.'}
  ];
  const plans=[[4,0,0],[2,2,0],[2,0,2]];
  beforeNotes(2,`
    <figure class="exercise">
      <div class="decision">
        <div class="allocation-head">
          <div class="micro">Stage 1 · Allocate 4 points</div>
          <span id="unspent"></span>
        </div>
        <div class="presets" role="group" aria-label="Example point allocations">
          <button type="button">Recorded · 4 Guardian</button>
          <button type="button" aria-label="2 Guardian and 2 Knowledge">2 + 2 Knowledge</button>
          <button type="button" aria-label="2 Guardian and 2 Expansion">2 + 2 Expansion</button>
        </div>
        <div class="paths">
          ${paths.map(({name})=>`
            <div class="route">
              <b>${name}</b>
              <div class="gauge">
                <div class="gauge-bg"><div class="gauge-xp"></div></div>
                <div class="progress-label"></div>
              </div>
              <div class="adjust">
                <button type="button" aria-label="Remove one point from ${name}">−</button>
                <output aria-label="${name} points"></output>
                <button type="button" aria-label="Add one point to ${name}">+</button>
              </div>
            </div>`).join('')}
        </div>
        <div class="forecast" role="status">
          <div class="micro">Stage 2 · Projected rewards</div>
          <div id="perks"></div>
          <div id="next-level"></div>
        </div>
      </div>
      <figcaption class="note">Difficulty 1 · Each point grants 60 XP. Level one costs 100 XP and level two costs another 150. Remove a point with − to spend it elsewhere. Only the four-point Guardian choice appears in the recording.</figcaption>
    </figure>`);
  const presets=children('.presets button');
  const rows=children('.route');
  let points=[...plans[0]];
  const left=()=>budget-points.reduce((a,b)=>a+b,0);
  function preview(){
    const remaining=left();
    find('#unspent').textContent=remaining+' left';
    presets.forEach((button,i)=>button.setAttribute('aria-pressed',plans[i].every((n,k)=>n===points[k])));
    const effects=[];
    rows.forEach((row,i)=>{
      const count=points[i];
      const xp=count*xpPerPoint;
      const level=Number(xp>=levelOne);
      if(level)effects.push(`<div><b>${paths[i].name}</b> ${paths[i].effect}</div>`);
      row.querySelector('output').textContent=count;
      row.querySelector('.gauge-xp').style.width=100*xp/levelTwo+'%';
      row.querySelector('.progress-label').textContent=level
        ? `Level 1 · ${xp-levelOne} / ${levelTwo-levelOne} XP`
        : `Level 0 · ${xp} / ${levelOne} XP`;
      row.classList.toggle('unlocked',!!level);
      const [minus,plus]=row.querySelectorAll('button');
      minus.disabled=count===0;
      plus.disabled=remaining===0;
    });
    find('#perks').innerHTML=effects.join('')||'No path has reached level one yet.';
    const lead=points.indexOf(Math.max(...points));
    const deficit=levelTwo-points[lead]*xpPerPoint;
    const need=Math.ceil(deficit/xpPerPoint);
    find('#next-level').textContent=remaining
      ? 'Spend the remaining '+remaining+' '+(remaining===1?'point':'points')+' to compare the final allocation.'
      : effects.length===2
        ? 'Two paths unlock together. Each carries 20 XP forward and needs three more points to reach level two.'
        : `${paths[lead].name} is ${deficit} XP short of level two. ${need===1?'One more point in the next briefing will close the gap.':need+' more points in that path will close the gap.'}`;
  }
  rows.forEach((row,i)=>{
    const [minus,plus]=row.querySelectorAll('button');
    minus.onclick=()=>{if(points[i]>0){points[i]--;preview()}};
    plus.onclick=()=>{if(left()>0){points[i]++;preview()}};
  });
  presets.forEach((button,i)=>button.onclick=()=>{points=[...plans[i]];preview()});
  preview();

  beforeNotes(3,`
    <table class="weapon-table">
      <caption>Guardian level 1 · Weapon settings</caption>
      <thead><tr><th scope="col">Parameter</th><th scope="col">Base</th><th scope="col">Upgraded</th></tr></thead>
      <tbody>
        <tr><th scope="row">Warheads per salvo</th><td>4</td><td>6</td></tr>
        <tr><th scope="row">Cannon firing interval</th><td>0.30 s</td><td>0.20 s</td></tr>
        <tr><th scope="row">Initial speed <small>(world units/s)</small></th><td>1,200</td><td>1,500</td></tr>
        <tr><th scope="row">Base damage per round</th><td>30</td><td>30</td></tr>
      </tbody>
    </table>`);
  const tech=find('#part-3 .jump');
  tech.insertAdjacentHTML('beforebegin',`<div class="note proof">The values above come from the weapon settings. The difficulty 0 footage shows hits on a moving body with the base weapons.</div>`);

  // An independent D1 take. Use the centre of each source frame for precise seeking.
  beforeNotes(4,`
    <figure class="breach">
      <div class="pressure">
        <div class="film">
          <video id="assault" playsinline muted preload="none" poster="media/breach-start.jpg" src="media/breach.mp4" tabindex="0" aria-label="Two sectors under attack in difficulty 1, stage 2" aria-describedby="breach-caption"></video>
          <div class="transport">
            <button id="assault-play" type="button" aria-label="Play breach clip"></button>
            <input type="range" min="0" max="7" step="any" value="0" aria-label="Breach clip time in seconds" id="assault-time">
            <output for="assault-time" id="assault-counter">0:00 / 0:07</output>
            <button type="button" id="assault-full" aria-label="Full screen breach clip"></button>
          </div>
        </div>
        <div class="freeze">
          <div class="micro">Freeze a frame</div>
          <div class="frame-options" role="group" aria-label="Inspect planet health">
            <button type="button" data-frame="46"><span>1.53 s</span><b>94.0%</b>Two fronts</button>
            <button type="button" data-frame="189"><span>6.30 s</span><b>7.6%</b>At the surface</button>
          </div>
        </div>
      </div>
      <figcaption class="note" id="breach-caption">Difficulty 1 · Stage 2, separate run. Seven seconds at the in-game 2× speed. Both readings come from the same uninterrupted clip.</figcaption>
    </figure>`);
  find('.breach').insertAdjacentHTML('afterend',
    '<a class="case-back" id="breach-back" href="#systems" hidden>↑ Back to systems map</a>');
  find('#breach-back').onclick=event=>{event.currentTarget.hidden=true};
  const video=find('#assault');
  const button=find('#assault-play');
  const scrub=find('#assault-time');
  const expand=find('#assault-full');
  const options=children('.frame-options button');
  const timeOf=b=>(Number(b.dataset.frame)+.5)/30;
  const update=()=>{
    const t=video.currentTime;
    scrub.value=t;
    const timeLabel=video.paused?(Math.floor(t*30)/30).toFixed(2)+'s':clock(t);
    find('#assault-counter').textContent=timeLabel+' / 0:07';
    scrub.setAttribute('aria-valuetext',timeLabel);
    options.forEach(b=>b.setAttribute('aria-pressed',video.paused&&Math.abs(t-timeOf(b))<1/60));
  };
  const playState=()=>{
    button.setAttribute('aria-label',(video.paused?'Play':'Pause')+' breach clip');
    button.innerHTML=icon(video.paused?'play':'pause');
    update();
  };
  const pauseFeature=()=>find('#feature').pause();
  find('#feature').addEventListener('play',()=>video.pause());
  video.onplay=()=>{pauseFeature();playState()};
  video.onpause=video.onended=playState;
  video.ontimeupdate=video.onseeked=update;
  options.forEach(b=>b.onclick=()=>{
    pauseFeature();
    video.pause();
    video.preload='auto';
    video.currentTime=timeOf(b);
    update();
  });
  button.onclick=()=>{
    if(!video.paused){video.pause();return}
    if(video.ended)video.currentTime=0;
    video.play().catch(()=>{if(video.error)video.controls=true});
  };
  scrub.oninput=()=>{video.preload='auto';video.currentTime=Number(scrub.value);update()};
  expand.innerHTML=icon('expand');
  bindFilm(video,button,expand);
  playState();
};

// A gameplay dependency map for one encounter. Each stop points to its own
// case chapter and uses the original cut's cue table for evidence.
function mountSystemsMap(contents,project) {
  const nodes = [
    {
      id:'economy', name:'Mining', value:'Shared credits',
      glyph:'M5 13 15 4l11 6 1 13-11 6L4 23Z M5 13l11 5 10-8M16 18v11M15 4l1 14',
      title:'When can I build?',
      body:'Ore in transit buys nothing. Each deposit adds credits to one shared balance. Buying the eastern gun spends the 125 credits that could have gone north.',
      link:'Compare balances'
    },
    {
      id:'part-2', name:'Upgrades', value:'Next stage',
      glyph:'M16 28V14M8 20l8-8 8 8M8 11l8-8 8 8',
      title:'What carries over?',
      body:'Guardian changes the next battle. Its first level shortens an autocannon’s firing interval from 0.30 to 0.20 seconds. The player still has to survive this stage.',
      link:'Allocate four points'
    },
    {
      id:'part-1', name:'Sector guns', value:'Target selection',
      glyph:'M16 2v8m0 12v8M2 16h8m12 0h8M27 16a11 11 0 1 0-22 0 11 11 0 0 0 22 0M18 16a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
      title:'What can a gun hit?',
      body:'A gun checks the body segments inside its 45° sector. Guns with matching settings in the same sector share that list for one simulation step, then aim independently.',
      link:'Move the third gun'
    },
    {
      id:'part-3', name:'Collision', value:'Moving targets',
      glyph:'M3 28 18 13M3 21 10 14M10 28 17 21M24 2v5m0 7v5M15 10h5m7 0h4M21 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
      title:'Which segment was first?',
      body:'A standard round travels 40 units in one simulation step. I compare its path with each nearby segment’s motion to find the earliest contact, even if the two have moved apart by the end.',
      link:'Inspect hit detection'
    },
    {
      id:'chains', name:'Living chains', value:'New targets',
      glyph:'M3 21a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M21 9a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
      title:'What survives the hit?',
      body:'Destroying one segment of this species can leave two attackers. Guns can target the survivors again. A lone segment dives straight at the shield or the exposed planet.',
      link:'Try a split'
    },
    {
      id:'part-4', name:'Planet', value:'Shield and health',
      glyph:'M26 16a10 10 0 1 0-20 0 10 10 0 1 0 20 0M4 9A14 14 0 0 1 29 11M27 24a14 14 0 0 1-23-2M6 14Q-6 25 16 19T26 13',
      title:'When does a breach matter?',
      body:'The shield and the planet have separate health pools. Once the shield fails, the red bar tracks the damage that reaches the planet. Freeze the footage to compare two moments.',
      link:'Read the health bar'
    }
  ];

  // Desktop runs left to right, compact screens run top to bottom.
  const routes = [
    [0,2,'M260 65H357', 'M64 110V185'],
    [1,2,'M260 331H294Q315 331 315 310V125Q315 104 336 104H357',
      'M400 110V134Q400 153 381 153H164Q145 153 145 172V185'],
    [2,3,'M630 68H727', 'M200 250H290'],
    [3,4,'M870 136V251', 'M428 305V380'],
    [4,2,'M800 264V220Q800 200 780 200H520Q500 200 500 180V149',
      'M354 390V366Q354 347 335 347H119Q100 347 100 328V315'],
    [4,5,'M740 332H643', 'M300 445H210']
  ];
  function paths(compact) {
    const name=compact?'narrow':'wide';
    return `<svg class="flow-lines ${name}" viewBox="0 0 ${compact?'500 500':'1000 400'}" preserveAspectRatio="none" aria-hidden="true">
      <defs>${['plain','active'].map((kind,i)=>`<marker id="tip-${name}-${kind}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10Z" fill="${i?'#ff955e':'#7992a6'}"/></marker>`).join('')}</defs>
      ${routes.map(([from,to,wide,narrow])=>`<path class="wire" data-pair="${from} ${to}" d="${compact?narrow:wide}"/>`).join('')}
    </svg>`;
  }
  const readouts=nodes.map(node=>{
    const i=contents.findIndex(([id])=>id===node.id);
    const [,,,clip,cue]=project.sections[i];
    const source=project.clips[clip];
    return `<article hidden>
      <div class="micro">${two(i+1)} &nbsp; / &nbsp; ${contents[i][1]}</div>
      <h3>${node.title}</h3>
      <p>${node.body}</p>
      <div class="system-links">
        <a href="#${node.id}">${node.link} ↓</a>
        ${source?`<button type="button" data-clip="${clip}" data-cue="${cue}">${icon('play')}${source.title} · ${source.cues[cue][0].toFixed(2)}s</button>`:
          `<button type="button" data-breach>${icon('play')}Breach · 7s</button>`}
      </div>
    </article>`;
  });
  $('#brief').insertAdjacentHTML('afterend',`
    <section id="systems" aria-labelledby="system-heading">
      <header><h2 id="system-heading">Systems map</h2>
        <p>Follow a shot against an eleven-segment worm. Select a system to see what it changes.</p></header>
      <div class="system-body">
        <div class="flow-bg">
          <div class="flow-grid" role="group" aria-label="Gameplay systems">
            ${paths(false)}${paths(true)}
            ${nodes.map(node=>`<button type="button" class="flow-node" aria-controls="system-details">
              <svg viewBox="0 0 32 32" aria-hidden="true"><path d="${node.glyph}"/></svg>
              <b>${node.name}</b><span>${node.value}</span>
            </button>`).join('')}
          </div>
        </div>
        <div id="system-details" aria-live="polite" aria-atomic="true">${readouts.join('')}</div>
      </div>
    </section>`);
  const keys=$$('.flow-node'), articles=$$('#system-details article');
  function select(index){
    press(keys,index);
    articles.forEach((article,i)=>article.hidden=i!==index);
    $$('.wire').forEach(wire=>{
      const active=wire.dataset.pair.split(' ').includes(String(index));
      wire.classList.toggle('lit',active);
      const layout=wire.closest('.narrow')?'narrow':'wide';
      wire.setAttribute('marker-end',`url(#tip-${layout}-${active?'active':'plain'})`);
    });
  }
  keys.forEach((key,i)=>key.onclick=()=>select(i));
  select(2);
  $('[data-breach]').onclick=()=>{
    pauseAll();
    const v=$('#assault');
    $('#breach-back').hidden=false;
    v.currentTime=0;
    v.scrollIntoView({block:'center',behavior:'instant'});
    v.focus({preventScroll:true});
    play(v);
  };
}
