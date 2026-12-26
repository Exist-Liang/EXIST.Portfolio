'use strict';

// Pair 0 shares the film's clock. Pair 1 preserves the earlier controller experiment.
window.mountReplay = function mountReplay(attachFilm){
  const {runs,walls,boxes,ids,tasks,versions}=window.traces;
  const comparisons=[
    {labels:['Rule baseline','Hierarchical RL'],start:8.9167,
     question:'At 8.92 s both agents have two kills. Select Patrol down to see the baseline pull ahead, then Heal ends to compare their health.',
     markers:[[0,'Start'],[4.5333,'RL sniper'],[6.15,'Rule sniper'],[8.9167,'Heal starts'],[11.55,'Patrol down'],[14.9167,'Heal ends'],[32.2167,'Pierce'],[39.2167,'First clear'],[44.9667,'Finish']],
     detail:'The two recorded runs share the film’s clock.',
     link:'#part-2',action:'Compare the results ↓'},
    {labels:['v005 · Plasma','v006 · Direct'],start:32.2167,
     question:'One shot hits two enemies. Advance to Pickup and follow the left agent to the southern ammo box while the right agent keeps firing.',
     markers:[[32.2167,'Pierce'],[33.7333,'First hit'],[36.2333,'Pickup'],[38.7333,'Direct kill'],[39.3333,'Plasma kill'],[47.05,'Finish']],
     detail:'Controller experiment · The earlier v006 replay finishes with 100 HP. The final film uses a later run.',
     link:'#part-3',action:'Review the route change ↓'}
  ];
  const labels=comparisons[0].labels;
  $('#part-1 p').insertAdjacentHTML('beforebegin',`
    <div class="pair-switch" role="group" aria-label="Replay comparison">
      <button type="button">Rule vs RL</button><button type="button">v005 vs v006</button>
    </div>`);
  $('#part-1').insertAdjacentHTML('beforeend',`
    <div class="board">
      <div class="maps">${labels.map(()=>`<article>
        <h4></h4>
        <canvas width="960" height="720"></canvas>
        <div class="stats"></div><div class="event"></div>
      </article>`).join('')}</div>
      <div class="controls">
        <button id="play" type="button">Play</button>
        <input type="range" id="time" min="0" step="any" aria-label="Compare both simulations in seconds">
        <output id="clock" for="time"></output>
      </div>
      <div class="markers" role="group" aria-label="Jump to a replay event"></div>
      <div class="legend"><span>◉ Agent</span><span>◆ Sniper</span><span>● Patrol</span><span>■ Heavy</span><span>+ Ammo</span></div>
    </div>
    <div class="note" id="pair-note"></div>
    <div class="replay-exits"><button class="jump" id="to-film" type="button">↑ View this moment in the film</button>
      <a class="jump" id="pair-link"></a><a class="jump" id="to-trace" href="#controller" hidden>Inspect the task ↓</a></div>`);
  const maps=$$('.maps article'), slider=$('#time'), play=$('#play'), clock=$('#clock');
  let current=0, finish=0, pair=0, raf=null, base=0;

  function mapPoint(ctx, shape, color, x, y, r) {
    ctx.fillStyle=color;
    ctx.beginPath();
    if(shape==='diamond'){
      ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();
    }else if(shape==='square')ctx.rect(x-r,y-r,r*2,r*2);
    else ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function readEvent(mark) {
    if (!mark) return 'Start · Seven enemies';
    const [t, type, target]=mark;
    const names={patrol:'patrol',sniper:'sniper',brute:'heavy'};
    const action={player_damage:'Hit',recovery_started:'Healing started',recovery_completed:'Healing complete',ammo_pickup_completed:'Ammo collected',enemy_defeated:'Eliminated '+names[target]};
    return t.toFixed(2)+' s  ·  '+action[type];
  }
  function draw(run, index, time) {
    const pane=maps[index], {track,marks,hits}=run;
    const ctx=pane.querySelector('canvas').getContext('2d');
    const col=pair ? (index?'#ffb569':'#79e3c3') : (index?'#e2ba54':'#5ad8ff');
    const end=track.at(-1)[0];
    const t=Math.min(time,end);
    const i=track.findLastIndex(r=>r[0]<=t);
    const frame=track[i];
    const [,px,py,hp,ammo,mask]=frame;
    ctx.setTransform(.8,0,0,-.8,0,720);
    ctx.fillStyle='#0c171e';ctx.fillRect(0,0,1200,900);
    ctx.fillStyle='#17272e';
    for(let x=0;x<=1200;x+=60)ctx.fillRect(x,0,1.5,900);
    for(let y=0;y<=900;y+=60)ctx.fillRect(0,y,1200,1.5);
    ctx.strokeStyle='#344850';ctx.lineWidth=8;ctx.strokeRect(10,10,1180,880);
    for(const [x,y,w,h] of walls){
      ctx.fillStyle='#293d47';ctx.fillRect(x,y,w,h);
      ctx.lineWidth=2;ctx.strokeStyle='#48616d';ctx.strokeRect(x,y,w,h);
    }
    boxes.forEach(([x,y],j)=>{
      if(!(mask & 1<<j))return;
      ctx.fillStyle='#9dc9ff';ctx.fillRect(x-15,y-4,30,8);ctx.fillRect(x-4,y-15,8,30);
    });
    ctx.strokeStyle=col;ctx.lineWidth=5;ctx.lineJoin='round';ctx.globalAlpha=.65;
    ctx.beginPath();ctx.moveTo(track[0][1],track[0][2]);
    for(let j=1;j<=i;j++)ctx.lineTo(track[j][1],track[j][2]);
    ctx.stroke();ctx.globalAlpha=1;
    for(let j=0;j<ids.length;j++){
      const k=6+j*3,x=frame[k],y=frame[k+1],life=frame[k+2];
      const shape=j===0?'diamond':j<=3?'circle':'square';
      const size=j===0?27:j<=3?16:21;
      if(life>0)mapPoint(ctx,shape,'#ff9094',x,y,size);
      else {
        ctx.strokeStyle='#80494b';ctx.lineWidth=5;ctx.beginPath();
        ctx.moveTo(x-10,y-10);ctx.lineTo(x+10,y+10);ctx.moveTo(x-10,y+10);ctx.lineTo(x+10,y-10);ctx.stroke();
      }
      if(hits.some(([at,id])=>id===ids[j]&&t>=at&&t-at<.37)){
        ctx.beginPath();ctx.arc(x,y,size+17,0,2*Math.PI);ctx.lineWidth=4;ctx.strokeStyle='#ffdfbc';ctx.stroke();
      }
    }
    mapPoint(ctx,'circle',col+'33',px,py,43);
    mapPoint(ctx,'circle',col,px,py,23);
    mapPoint(ctx,'circle','#132228',px,py,9);
    const defeated=marks.filter(m=>m[0]<=t&&m[1]==='enemy_defeated').length;
    pane.querySelector('.stats').textContent='HP '+hp+'   ·   Shots '+ammo+'   ·   Kills '+defeated+'/7';
    pane.querySelector('.event').textContent=t>=end ? end.toFixed(2)+' s  ·  Arena cleared' : readEvent(marks.findLast(m=>m[0]<=t));
  }
  function seek(time) {
    current=Math.max(0,Math.min(time,finish));
    slider.value=current;
    clock.textContent=current.toFixed(2)+' s';
    slider.setAttribute('aria-valuetext',clock.textContent);
    document.querySelectorAll('.markers [data-time]').forEach(b => b.setAttribute('aria-pressed', Math.abs(current-Number(b.dataset.time)) < .0001));
    maps.forEach((_,i)=>draw(runs[2*pair+i],i,current));
  }
  const rows=runs.slice(0,2).map(({track,damage},i)=>{
    const [time,,,hp,rounds]=track.at(-1);
    return `<tr><th scope="row">${labels[i]}</th><td>${time.toFixed(2)} s</td><td>${rounds}</td><td>${damage}</td><td>${hp}</td></tr>`;
  });
  $('#part-2 p').insertAdjacentHTML('beforebegin',`
    <table><caption>Final replays · full_arena · seed 0 · 7 / 7 enemies cleared</caption>
      <thead><tr><th>Policy</th><th>Time</th><th>Shots</th><th>Damage<br>taken</th><th>Final<br>HP</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`);
  $('#part-2').insertAdjacentHTML('beforeend','<button class="jump" id="show-heal" type="button">↑ Replay the heal</button>');
  $('#part-3').insertAdjacentHTML('beforeend',`
    <table><caption>Controller check · full_arena · seeds 0–4</caption>
      <thead><tr><th>Version</th><th>Clears</th><th>Mean time</th><th>Tasks</th><th>Shots</th></tr></thead>
      <tbody>${versions.map(([v,t,n,a])=>`<tr><th scope="row">${v}</th><td>5 / 5</td><td>${t.toFixed(2)} s</td><td>${n}</td><td>${a}</td></tr>`).join('')}</tbody>
    </table>
    <div class="note">Each version took the same time on all five seeds. This checks a repeatable route on one layout. Performance on unfamiliar maps remains open.</div>
    <div class="replay-exits"><button class="jump" id="show-pierce" type="button">↑ Replay the split at 32.22 s</button>
    <a class="jump" id="task-eleven" href="#controller">Inspect task 11 ↓</a></div>`);

  function stop(){
    cancelAnimationFrame(raf);
    raf=null;
    play.textContent='Play';
  }
  function tick(now){
    seek((now-base)/1000);
    if(current<finish)raf=requestAnimationFrame(tick);
    else stop();
  }
  window.stopReplay=stop;
  play.onclick=()=>{
    if(raf!==null){stop();return}
    document.querySelectorAll('video').forEach(v=>v.pause());
    if(current>=finish)seek(0);
    base=performance.now()-current*1000;
    play.textContent='Pause';
    raf=requestAnimationFrame(tick);
  };
  function inspect(time){
    stop();
    document.querySelector('#feature').pause();
    seek(time);
  }
  slider.oninput=()=>inspect(Number(slider.value));

  function selectPair(index,at=comparisons[index].start){
    pair=index;
    $('#to-film').hidden=pair!==0;
    $('.maps').classList.toggle('film-colors',pair===0);
    const back=$('#return-agent');
    if(back) back.hidden=true;
    const cfg=comparisons[index];
    press($$('.pair-switch button'),index);
    $('#part-1 > p').textContent=cfg.question;
    maps.forEach((pane,i)=>{
      pane.querySelector('h4').textContent=cfg.labels[i];
      pane.querySelector('canvas').setAttribute('aria-label',cfg.labels[i]+' movement history');
    });
    finish=Math.max(...runs.slice(index*2,index*2+2).map(run=>run.track.at(-1)[0]));
    slider.max=finish;
    $('.markers').innerHTML=cfg.markers.map(([t,name])=>`<button type="button" data-time="${t}">${name}</button>`).join('');
    $$('.markers button').forEach(b=>b.onclick=()=>inspect(Number(b.dataset.time)));
    $('#pair-note').textContent=cfg.detail+' Both maps use full_arena, seed 0. Positions sampled at 10 Hz plus event frames. Each map stops at its own clear time.';
    $('#pair-link').href=cfg.link;
    $('#pair-link').textContent=cfg.action;
    $('#to-trace').hidden=!index;
    inspect(at);
  }
  function openPair(index,time){
    selectPair(index,time);
    $('#part-1').scrollIntoView({block:'start',behavior:'instant'});
    play.focus({preventScroll:true});
  }
  $$('.pair-switch button').forEach((b,i)=>b.onclick=()=>selectPair(i));
  $('#show-heal').onclick=()=>openPair(0);
  $('#show-pierce').onclick=()=>openPair(1);
  const film=$('#feature');
  // Keep the film's sidebar legible when the game is narrower than 680 px.
  $('.transport').insertAdjacentHTML('beforebegin',`
    <div class="film-readout" role="group" aria-label="Comparison at the current video frame">
      ${['Hierarchical RL','Rule baseline'].map(name=>`<div>
        <b>${name}</b><span></span><small></small><small></small>
      </div>`).join('')}
    </div>`);
  const columns=$$('.film-readout > div'), shown=[];
  const videoTick=()=>Math.floor(film.currentTime*60+1e-5);
  function renderReadout(frame){
    window.compareReadout.forEach((events,i)=>{
      const row=events.findLast(item=>item[0]<=frame);
      if(!row||shown[i]===row)return;
      shown[i]=row;
      const [,action,hp,kills,shots,damage]=row;
      const [,state,top,bottom]=columns[i].children;
      state.textContent=action;
      top.textContent=hp+' HP · '+kills+'/7 kills';
      bottom.textContent=shots+' shots · '+damage+' dmg in';
    });
  }
  renderReadout(0);
  if(film.requestVideoFrameCallback){
    function drawFrame(_,info){
      renderReadout(Math.round(info.mediaTime*60));
      film.requestVideoFrameCallback(drawFrame);
    }
    film.requestVideoFrameCallback(drawFrame);
  }else film.addEventListener('timeupdate',()=>renderReadout(videoTick()));
  film.addEventListener('seeked',()=>renderReadout(videoTick()));
  $('#split-film').onclick=()=>{
    film.pause();
    // Replay events use four decimals. Take the tick actually shown at 60 fps.
    const t=Number((videoTick()/60).toFixed(4));
    openPair(0,t);
    $('#part-1 > p').textContent='Follow the blue rule baseline on the left and the gold RL agent on the right. Drag the slider to move through both runs together.';
  };
  function viewFilmAt(time){
    stop();
    film.pause();
    attachFilm();
    film.currentTime=(Math.round(time*60)+.01)/60;
    $('#screening').scrollIntoView({block:'start',behavior:'instant'});
    $('#toggle').focus({preventScroll:true});
  }
  $('#to-film').onclick=()=>viewFilmAt(current);
  $('.guide').insertAdjacentHTML('beforeend','<a class="jump" href="#architecture">Architecture ↓</a><a class="jump" href="#training">Training ↓</a>');
  document.addEventListener('click',e=>{ if(e.target.closest('a[href^="#"]'))pauseAll() });
  selectPair(0);

  // Descriptions follow the recorded, resolved tasks. Raw model logits were not logged.
  const taskNotes=[
    ['Sniper ammo','The agent moves to the eastern box and picks up a sniper round.'],
    ['Enemy sniper','The sniper specialist lines up the first kill. The baseline reaches this target later in the final comparison.'],
    ['Patrol route','The agent heads towards a route point between engagements.'],
    ['West cover','The navigation specialist moves to the west face of the north-east block.'],
    ['First patrol','The agent defeats a patrol and takes two hits. It has 50 HP left.'],
    ['North cover','The utility policy moves to cover. The agent spends the last six seconds of this task healing.'],
    ['Plasma ammo','The agent collects plasma ammunition at the next box.'],
    ['Plasma attack','The agent lines up a plasma attack on a patrol. The projectile keeps travelling after the task ends.'],
    ['Patrol finish','The plasma shot takes out a heavy. The agent follows up with ordinary rounds to finish the patrol.'],
    ['Piercing shot','A fixed pickup-and-attack sequence ends with one shot through the last patrol and a heavy. The heavy survives with 75 HP.'],
    ['Wounded heavy','The controller can skip the plasma pickup. The heavy specialist lands three normal rounds before the agent moves on.'],
    ['Final heavy','A fixed sequence combines an ammo pickup with an attack on the last heavy. The arena clears at 44.97 s.']
  ];
  const intents={pick_ammo:'Pick up ammo',engage_enemy:'Engage enemy',advance_to_anchor:'Move to point',recover_at_anchor:'Recover'};
  const routes={utility:'Utility',sniper_pressure:'Sniper pressure',navigation_cover:'Navigation',patrol_reset_cleanup:'Patrol reset',
    patrol_combat:'Patrol combat',patrol_cleanup_finish:'Patrol finish',brute_combat:'Heavy combat',fallback:'Action sequence'};
  $('#controller').insertAdjacentHTML('beforeend',`
    <div class="task-lab">
      <div class="task-header"><b>v006 &nbsp; / &nbsp; Seed 0</b><span id="task-period"></span></div>
      <div class="task-keys" role="group" aria-label="Select one of twelve completed tasks">${tasks.map((_,i)=>
        `<button type="button" aria-controls="task-detail" aria-label="Task ${i+1}, ${taskNotes[i][0]}">${two(i+1)}</button>`).join('')}</div>
      <div id="task-detail" aria-live="polite">
        <div class="task-flow">
          ${['Intent','Target','Execution'].map((label,i)=>`<div><small>${label}</small><b></b><span></span></div>${i<2?icon('arrow'):''}`).join('')}
        </div>
        <p id="task-outcome"></p>
      </div>
      <button id="task-replay" type="button">${icon('play')} <span></span></button>
    </div>
    <div class="note">Stage 7.20 · Resolved tasks and execution routes from the controller log. The replay shows what the agent did. The log does not contain the model’s raw confidence scores.</div>
    <details class="route-conditions"><summary>When can the controller skip a pickup?</summary>
      <p>For task 11 I allow a direct finish only after the patrols and sniper are gone. The player needs at least 25 HP and no plasma ammunition. The heavy must be active, visible and down to 75 HP or less. I also cap estimated path cost at 3 and exposure at 1.2.</p>
    </details>
    <aside class="trial-note">
      <div>Training study &nbsp; / &nbsp; Mixed threats</div>
      <h4>Six survived. None finished.</h4>
      <p>In a separate 16-run drill, I changed the reward for a patrol specialist facing a nearby heavy after healing. Six runs ended with the agent alive. None met the task goal. I split the problem into breaking line of sight, finding a firing angle again and finishing the target.</p>
      <div class="note">Single-task training probe · Separate from the five full-arena checks above.</div>
    </aside>`);
  const keys=$$('.task-keys button');
  let selectedTask=10;
  const startOf=i=>i?tasks[i-1][0]:0;
  function showTask(i){
    selectedTask=i;
    press(keys,i);
    const [end,intent,,expert]=tasks[i], [title,description]=taskNotes[i];
    $('#task-period').textContent=startOf(i).toFixed(2)+' – '+end.toFixed(2)+' s';
    const fixed=expert==='fallback';
    const items=[
      [intents[intent],i===10?'Controller override':'Resolved goal'],
      [title,fixed?'Multi-step route':'Selected task'],
      [routes[expert],fixed?'Hand-written':expert==='patrol_reset_cleanup'?'Logged route':'Trained specialist']
    ];
    $$('.task-flow div').forEach((el,n)=>{
      el.querySelector('b').textContent=items[n][0];
      el.querySelector('span').textContent=items[n][1];
    });
    $('#task-outcome').textContent=description;
    $('#task-replay span').textContent='View task '+two(i+1)+' at '+startOf(i).toFixed(2)+' s ↑';
    const diagram=$('#task-diagram');
    diagram.hidden=i!==9 && i!==10;
    diagram.dataset.mode=i===9?'0':'1';
    diagram.textContent=i===9?'See the v005 scores ↑':'Why skip scoring? ↑';
  }
  keys.forEach((key,i)=>key.onclick=()=>showTask(i));
  $('#task-replay').onclick=()=>openPair(1,startOf(selectedTask));
  $('#task-eleven').onclick=()=>showTask(10);
  $('#to-trace').onclick=()=>{
    const i=tasks.findIndex(([end])=>current<end);
    showTask(i<0?tasks.length-1:i);
  };
  window.mountAgentStudy({openPair,showTask,viewFilmAt});
  showTask(selectedTask);
};
