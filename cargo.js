'use strict';

window.mountCargo=function mountCargo(){
  $('.guide').insertAdjacentHTML('beforeend',`
    <div class="cargo-links">
      <a class="jump" href="#part-2">Try a delivery ↓</a>
      <a class="jump" href="https://jnulakollie.itch.io/cargo-dash" target="_blank" rel="noopener noreferrer">Play on itch.io ${icon('external')}</a>
    </div>
    <div class="note">Web prototype · Use a keyboard and play in fullscreen.</div>`);
  $('#brief > div:last-child').insertAdjacentHTML('beforeend',
    '<div class="note">University team project · UN Sustainable Development Goal 8 · Decent Work and Economic Growth</div>');
  $('#part-1').insertAdjacentHTML('beforeend',`
    <table class="input-change">
      <caption>2 Oct 2025 · Control change</caption>
      <thead><tr><th>Action</th><th>Earlier build</th><th>Revised build</th></tr></thead>
      <tbody>
        <tr><th scope="row">Pick up</th><td>Touch a box</td><td><kbd>J</kbd> Nearest box</td></tr>
        <tr><th scope="row">Deliver</th><td>Tap or hold F</td><td><kbd>K</kbd> One press</td></tr>
      </tbody>
    </table>
    <p>The earlier controller checked whether the player held F for 0.4 seconds. With separate keys, the controller can look for the nearest box or the nearest delivery bay depending on what the player wants to do.</p>
    <div class="note">2D controls · Move with A/D or the arrow keys. Space jumps. J/Z picks up, K/X delivers and L/C drops the top box.</div>`);

  $('#pressure').insertAdjacentHTML('beforeend',`
    <h4>Would you drop the top box?</h4>
    <dl class="cargo-types">
      <dt>Fragile</dt><dd>Drop it and it breaks. One slot in the backlog stays occupied for the rest of the shift.</dd>
      <dt>Elastic</dt><dd>It bounces farther when dropped. You may have to chase it to get it back.</dd>
      <dt>Mystery</dt><dd>The label disappears on the first pickup. Check the destination before you lift it.</dd>
      <dt>Universal</dt><dd>Any bay accepts it. Keep it on top and it can join the batch underneath.</dd>
    </dl>`);

  // The stills and the related recordings show separate play sessions.
  const views=[
    {label:'Factory floor', file:'cargo-2d-gameplay.jpg',
      alt:'Four labelled boxes on the left of a factory floor, with three receiving bays on the right. The backlog is four out of eight.',
      caption:'In this shift the backlog is at 4/8. All three bays are visible, so you can match the symbols on the boxes to their destinations before picking anything up.',
      clip:0, cue:0, watch:'Watch a Level 1 delivery'},
    {label:'Night Shift', file:'cargo-shift-briefing.png',
      alt:'Night Shift briefing showing 180 seconds, four cargo types and a backlog limit of eight.',
      caption:'The briefing gives you 180 seconds, four cargo types and a backlog limit of eight. Once the lights go out, the narrow beam makes you rely on your memory of the bays.',
      clip:1, cue:0, watch:'Watch Night Shift'},
    {label:'3D prototype', file:'cargo-3d-gameplay.jpg',
      alt:'The player carries a blue box towards two colour-coded receivers in the 3D prototype.',
      caption:'In 3D, turning towards the two bays can put the cargo generator behind the camera. I added three compass arrows, one pointing back to the generator and one to each bay.',
      clip:2, cue:0, watch:'Watch the 3D prototype'}
  ];
  const clipButton=$('#part-3 [data-clip]');
  clipButton.insertAdjacentHTML('beforebegin',`
    <figure id="shift-study">
      <div class="shift-choices" role="group" aria-label="Compare level layouts">
        ${views.map(v=>`<button type="button" aria-controls="shift-image shift-caption">${v.label}</button>`).join('')}
      </div>
      <a class="shift-zoom" target="_blank" rel="noopener">
        <img id="shift-image" loading="lazy" alt="">
        <span>Full size ${icon('external')}</span>
      </a>
      <figcaption id="shift-caption" aria-live="polite"></figcaption>
    </figure>`);
  const viewButtons=$$('#shift-study button');
  function selectView(i){
    const view=views[i], image=$('#shift-image');
    press(viewButtons,i);
    image.alt=view.alt;
    image.src='media/cargo/'+view.file;
    $('.shift-zoom').href=image.src;
    $('#shift-caption').textContent=view.caption;
    clipButton.dataset.clip=view.clip;
    clipButton.dataset.cue=view.cue;
    clipButton.innerHTML=icon('play')+view.watch+' ↑';
  }
  viewButtons.forEach((button,i)=>button.onclick=()=>selectView(i));
  selectView(0);

  $('#production > p:first-of-type').insertAdjacentHTML('afterend',`
    <h4>Replaying the same hazards</h4>
    <p>I used a random seed to generate a list of cargo arrivals and hazards, then sorted them by time. Reusing the seed lets a tester try a different route against the same schedule.</p>
    <p>The scheduler triggers each event in order. When a box is due, the spawner takes one from a pool and sets its starting velocity. It creates a new box only when the pool is empty.</p>
    <h4>Skipping to a test level</h4>`);

  // Three ordinary boxes, using the scoring values in the Level 1 receiver prefab.
  const loads=[['orange','green','green'],['green','orange','green'],['green','green','green']];
  const name=c=>c==='green'?'Green':'Orange';
  const mark=c=>`<svg viewBox="0 0 36 30" aria-hidden="true">${c==='green'?
    '<path d="M18 6Q13 1 9 7Q3 7 4 14Q-1 19 6 23Q8 29 16 25L18 23L20 25Q28 29 30 23Q37 19 32 14Q33 7 27 7Q23 1 18 6ZM18 6V23M4 14Q9 13 10 17M32 14Q27 13 26 17M9 7Q9 11 13 11M27 7Q27 11 23 11M6 23Q12 23 13 19M30 23Q24 23 23 19"/>':
    '<path d="M2 15Q18 -5 34 15Q18 35 2 15ZM24 15A6 6 0 1 0 12 15A6 6 0 1 0 24 15Z"/><circle cx="18" cy="15" r="2"/>'}</svg>`;
  $('#part-2 p').insertAdjacentHTML('afterend',`
    <figure id="delivery-lab">
      <div class="load-choices" role="group" aria-label="Choose a pickup order">
        <button type="button">Pair together</button><button type="button">Split pair</button><button type="button">All green</button>
      </div>
      <div class="delivery-panel">
        <div class="dispatch-status"><div>Score <b id="cargo-score"></b></div><div>Combo <b id="cargo-combo"></b></div><button id="restart-load" type="button">Reset ↺</button></div>
        <div class="dispatch-body">
          <div class="carry-demo">
            <div>Stack · <span id="load-size"></span> / 3</div>
            <ol id="box-stack" aria-label="Carried boxes, top first"></ol>
          </div>
          <div class="dispatch-buttons">
            <div>Deliver to</div>
            ${['green','orange'].map(c=>`<button type="button" data-bay="${c}">${mark(c)}<span>${name(c)} bay</span></button>`).join('')}
          </div>
        </div>
        <div id="batch-response" role="status"></div>
      </div>
      <figcaption class="note">Level 1 rule demo · Three ordinary boxes, no movement or hazards. The clip shows a different route with a third green box collected after the first delivery.</figcaption>
    </figure>
    <details class="batch-code">
      <summary>How does one press update the game?</summary>
      <ol>
        <li><b>Controller.</b> Each pickup pushes a box onto the inventory stack and its icon onto the carry display. A delivery press goes to the nearest station.</li>
        <li><b>Receiver.</b> The bay checks the top item’s cargo name. A wrong first box costs 30 points and breaks the combo. The bay closes for five seconds on its first error and three seconds longer on each repeat.</li>
        <li><b>Inventory.</b> Each match removes a box, its icon and one item from the backlog. Once a batch starts, the first mismatch simply ends it.</li>
        <li><b>Scoring.</b> Each box earns 10 points plus 2 for each additional box in the batch. The combo advances once per batch. A further combo bonus starts on the fourth delivery, beyond this example.</li>
      </ol>
    </details>`);

  const buttons=$$('#delivery-lab .load-choices button'), bays=$$('[data-bay]');
  let load=0, stack=[], score=0, combo=0, misses, until, timer;
  function availability(){
    const now=Date.now();
    let pending=false;
    for(const b of bays){
      const c=b.dataset.bay;
      const left=Math.max(0,Math.ceil((until[c]-now)/1000));
      b.disabled=left>0||!stack.length;
      b.querySelector('span').textContent=name(c)+(left&&stack.length?' · '+left+' s':' bay');
      if(left&&stack.length)pending=true;
    }
    if(!pending)clearInterval(timer);
  }
  function paint(message){
    $('#cargo-score').textContent=score;
    $('#cargo-combo').textContent='×'+combo;
    $('#load-size').textContent=stack.length;
    $('#box-stack').innerHTML=[2,1,0].map(i=>{
      const c=stack[i];
      return c?`<li data-box="${c}">${mark(c)}${name(c)}${i===stack.length-1?'<small>Top</small>':''}</li>`:
        '<li class="slot" aria-hidden="true"></li>';
    }).join('');
    $('#batch-response').innerHTML=message;
    availability();
  }
  function reset(i){
    clearInterval(timer);
    load=i;
    stack=loads[i].slice();
    combo=score=0;
    misses={green:0,orange:0};
    until={green:0,orange:0};
    press(buttons,i);
    paint('<b>Pickup order</b> '+stack.map(name).join(' → ')+'. The last box is on top.');
  }
  function deliver(c){
    if(!stack.length||until[c]>Date.now())return;
    if(stack.at(-1)!==c){
      const wait=5+3*misses[c]++;
      until[c]=Date.now()+wait*1000;
      score-=30;
      combo=0;
      paint('<b>−30 points.</b> '+name(stack.at(-1))+' is on top. The '+c+' bay closes for '+wait+' s. The stack stays intact.');
      clearInterval(timer);
      timer=setInterval(availability,250);
      return;
    }
    let count=0;
    while(stack.at(-1)===c){stack.pop();count++}
    const unit=10+2*(count-1);
    const total=count*unit;
    score+=total;
    combo++;
    const result=stack.length?name(stack.at(-1))+' is now on top.':'Stack clear. Try a different order.';
    paint(`<b>+${total} points.</b> ${count} × ${unit} points, one delivery. ${result}`);
  }
  buttons.forEach((b,i)=>b.onclick=()=>reset(i));
  bays.forEach(b=>b.onclick=()=>deliver(b.dataset.bay));
  $('#restart-load').onclick=()=>reset(load);
  reset(0);
  document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))pauseAll()});
};
