'use strict';

window.mountAgentStudy = function mountAgentStudy({openPair,showTask,viewFilmAt}){
  const study=window.agentStudy, seconds=t=>t.toFixed(2)+' s';
  const states=[
    {
      note:'v005 · Seed 0 · Candidate log',
      summary:'The commander asks for ammunition. Of '+study.legal+' legal options, two fit that goal. The scorer prefers collecting the sniper round and attacking in one sequence.',
      nodes:[
        ['Arena state','34 options','Simulation','Read the arena','I turn enemy positions, ammunition, cover and available routes into a list of possible tasks. At this instant the agent has 100 HP and has eliminated four enemies.'],
        ['Commander','Find ammo','Model','Choose a goal','The commander sees the current situation and proposes a broad intent. Here it asks for ammunition. The specific box and what to do next are still open.'],
        ['Controller','2 eligible','Code','Filter the list','I check task restrictions and keep only candidates that fit the intent. Both remaining options lead to the same box. One also includes the attack that follows.'],
        ['Scorer','Rank both','Model','Why take this route?',''],
        ['Executor','Fixed sequence','Code','Carry out the route','The model chooses the combined task. My code then tells the agent how to move, pick up the round, reload, aim and fire. The scorer never steers the agent frame by frame.'],
        ['Game engine','Piercing hit','Simulation','Resolve one shot','At 32.22 s the round kills the last patrol and hits a heavy behind it. The engine resolves both hits. The new state includes a wounded heavy with 75 HP.']
      ]
    },
    {
      note:'v006 · Seed 0 · Controller check',
      summary:'No ranged enemies remain. The heavy is in sight with 75 HP. My controller can assign the finish immediately, before the scorer ranks another trip for ammunition.',
      nodes:[
        ['Arena state','Heavy at 75 HP','Simulation','Read the result','The piercing shot has removed the last patrol. Two heavies remain. One is already within reach of three ordinary hits.'],
        ['Commander','Propose goal','Model','Propose a goal','The commander runs first. This v006 log records the task after my controller intervenes, so the original proposal is unknown. The earlier v005 log shows a request for more ammunition here.'],
        ['Controller','Finish now','Code','Why skip the pickup?',''],
        ['Scorer','Skipped','Bypassed','Why no scores?','When the direct finish passes all checks, the controller returns the task before the ranking function runs. There is no pair of v006 scores to compare here.'],
        ['Executor','Heavy combat','Model','Let a specialist act','The heavy-combat policy selects actions for this target. The game restricts which actions are legal as the agent reloads, aims and fires.'],
        ['Game engine','3 normal hits','Simulation','Update the world','The heavy drops from 75 to 50, then 25, then 0 HP. At 38.73 s only one heavy remains. The next task sends the agent to collect a sniper round.']
      ]
    }
  ];
  // Paths use the same node centres as the desktop and phone grids.
  function wires(narrow){
    const paths=narrow?[
      'M410 110H568','M795 220V375','M590 500H432','M205 610V765','M410 890H568',
      'M789 610V644Q789 695 738 695H256Q205 695 205 746V765'
    ]:[
      'M270 79H349','M635 79H714','M865 158V226','M730 321H650','M365 321H285',
      'M805 158V177Q805 200 782 200H523Q500 200 500 223V226','M135 242V173'
    ];
    const id=narrow?'compact':'wide';
    return `<svg class="agent-wires ${id}" viewBox="0 0 1000 ${narrow?1000:400}" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="agent-tip-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#93e7d5" d="M0 0 10 5 0 10Z"/></marker></defs>
      ${paths.map((d,i)=>`<path class="${i===5?'direct':i===2||i===3?'rank':'shared'}" d="${d}" marker-end="url(#agent-tip-${id})"/>`).join('')}
    </svg>`;
  }
  $('#brief').insertAdjacentHTML('afterend',`
    <section id="architecture" aria-labelledby="agent-heading">
      <header>
        <h2 id="agent-heading">How the agent decides</h2>
        <div class="agent-switch" role="group" aria-label="Choose a decision">
          <button type="button">26.13 s · Pick a route</button>
          <button type="button">32.22 s · Skip a pickup</button>
        </div>
      </header>
      <div class="agent-body">
        <figure class="agent-figure">
          <div class="agent-circuit" role="group" aria-label="Select an agent component">
            ${wires(false)}${wires(true)}
            ${states[0].nodes.map(([name],i)=>`<button class="agent-node" aria-controls="agent-info" type="button">
              <small></small><b>${name}</b><span></span></button>`).join('')}
          </div>
          <figcaption>Select a component to inspect it. The game feeds the outcome back into the next decision.</figcaption>
        </figure>
        <div class="agent-inspector">
          <div id="agent-info" aria-live="polite" aria-atomic="true">
            <div class="study-label"></div><h3></h3><p></p>
            <div class="agent-values"></div>
          </div>
          <div class="agent-actions">
            <button type="button" id="agent-watch">${icon('play')}<span></span></button>
            <a href="#training">Training ↓</a>
          </div>
        </div>
      </div>
      <details class="route-conditions model-notes">
        <summary>What goes into each model?</summary>
        <dl>
          <dt>Commander</dt><dd>Health, ammunition, living enemies and route progress feed an actor–critic network. The actor proposes a legal goal, such as resupply or recovery. During training the critic estimates the value of the situation.</dd>
          <dt>Candidate scorer</dt><dd>I pair that goal with the features of each candidate, such as an ammo box or a route. A shared neural network produces one score per candidate. The controller filters the choices and selects the highest eligible score, unless it assigns a task directly.</dd>
          <dt>Specialists</dt><dd>Each receives the selected task and the current game state. It picks a legal action such as moving, aiming or reloading. Some tasks instead use a sequence I wrote by hand. The engine handles movement, collisions and damage in both cases.</dd>
          <dt>Combined tasks</dt><dd>In v005 I kept two pickup-and-attack sequences available together. One targets a patrol, the other a heavy. They appear as steps 10 and 12 in the v006 trace. Between them, a trained specialist takes over at step 11.</dd>
        </dl>
      </details>
      <details class="route-conditions report-figures" id="report-figures">
        <summary>Original report figures · From training to replay</summary>
        <div class="figure-picker" role="group" aria-label="Choose a report figure"></div>
        <figure id="paper-figure">
          <a target="_blank" rel="noopener" class="report-preview"><img loading="lazy" alt=""></a>
          <figcaption aria-live="polite" aria-atomic="true">
            <div class="study-label"></div><h3></h3><p></p>
            <div class="replay-exits">
              <button class="jump" id="report-moment" type="button">Compare at 8.92 s ↑</button>
              <a class="jump" target="_blank" rel="noopener">Open full size ↗</a>
            </div>
          </figcaption>
        </figure>
      </details>
    </section>`);

  // These are the figures embedded in the two final PDFs. The working
  // artwork in the source folder uses a different numbering scheme.
  const figures=[
    ['system','System','Project report · Fig. 1','Where the two runs meet',
      'Training produces a policy. I run each policy in the arena and record a separate replay. The viewer reads both recordings and aligns their clocks. The two agents never fight each other.'],
    ['archive','Replay','Project report · Fig. 2','One recording, two uses',
      'The viewer rebuilds the scene from saved frames and events. I also read the completion time and shot count from the same archive. Seeking through the film never asks a model to decide again.'],
    ['training','Training','Project report · Fig. 3','Which models reach the arena?',
      'I test the skills separately, assemble a candidate policy and run it through the full arena. The replay generator loads the version that passed those checks.'],
    ['rules','Rule baseline','Project report · Fig. 4','How the blue agent acts',
      'I wrote rules to check threats, sight lines, ammunition and cover. The baseline scores the available actions and sends its choice to the player controller. At 8.92 s it is charging a plasma shot.'],
    ['hierarchy','Hierarchical RL','Project report · Fig. 5','How the gold agent acts',
      'The commander proposes a goal. A scorer ranks tasks unless the controller assigns one directly. A specialist or a fixed sequence sends commands through the same controls as the baseline. At 8.92 s the gold agent begins healing.'],
    ['results','Results','Research report · Fig. 1','Time, damage and ammunition',
      'In this pair of runs, the baseline finished faster and took less damage. RL fired fewer rounds. Healing restores HP without reducing the damage total. The original chart uses orange for the baseline and blue for RL.']
  ];
  const archive=$('#report-figures'), figure=$('#paper-figure');
  $('#report-moment').onclick=()=>viewFilmAt(8.9167);
  $('.figure-picker').innerHTML=figures.map(([,name])=>`<button type="button" aria-controls="paper-figure">${name}</button>`).join('');
  const figureKeys=$$('.figure-picker button');
  function showFigure(i){
    const [name,label,source,title,caption]=figures[i];
    const path='media/arena-report/'+name+'.png';
    $('#report-moment').hidden=name!=='rules' && name!=='hierarchy';
    press(figureKeys,i);
    figure.querySelector('img').alt=source+' · '+label+' · '+title;
    figure.querySelector('img').src=path;
    figure.querySelectorAll('a').forEach(a=>a.href=path);
    figure.querySelector('.study-label').textContent=source;
    figure.querySelector('h3').textContent=title;
    figure.querySelector('p').textContent=caption;
  }
  figureKeys.forEach((b,i)=>b.onclick=()=>showFigure(i));
  showFigure(4);
  $('#brief > div:last-child').insertAdjacentHTML('beforeend','<a class="jump" href="#report-figures" data-figure="4">See the original diagrams ↓</a>');
  $('#show-heal').insertAdjacentHTML('afterend','<a class="jump" href="#report-figures" data-figure="5">View the research chart ↑</a>');
  $$('[data-figure]').forEach(a=>a.onclick=()=>{
    archive.open=true;
    showFigure(Number(a.dataset.figure));
  });
  function revealReport(){
    if(location.hash==='#report-figures')archive.open=true;
  }
  revealReport();
  window.addEventListener('hashchange',revealReport);
  $('.chapters').insertAdjacentHTML('beforeend','<div class="agent-back"><a href="#architecture">Architecture ↑</a><a href="#screening">Film ↑</a></div>');
  $('#part-1 .replay-exits').insertAdjacentHTML('beforeend','<a id="return-agent" class="jump" hidden href="#architecture">Architecture ↑</a>');
  $('#task-replay').insertAdjacentHTML('afterend','<a id="task-diagram" href="#architecture"></a>');
  const tabs=$$('.agent-switch button'), nodes=$$('.agent-node');
  let mode=0;
  function inspect(i){
    const example=states[mode], [, , ,title,body]=example.nodes[i];
    press(nodes,i);
    $('#agent-info .study-label').textContent=example.note;
    $('#agent-info h3').textContent=title;
    $('#agent-info p').textContent=body||example.summary;
    $('.agent-values').innerHTML=mode===0?`
      <dl><dt>Pickup alone</dt><dd>${study.choices[0].toFixed(3)}</dd>
      <dt>Pickup + attack</dt><dd>${study.choices[1].toFixed(3)}</dd></dl>
      <div class="note">The scorer assigns each option a value (Q). The higher value wins.</div>`:`
      <dl><dt>v005 · Collect plasma</dt><dd>39.33 s</dd>
      <dt>v006 · Engage now</dt><dd>38.73 s</dd></dl>
      <div class="note">Time of the heavy’s defeat in each run. The direct route gets this kill 0.60 s earlier.</div>`;
  }
  function choose(i){
    mode=i;
    press(tabs,i);
    $('.agent-circuit').classList.toggle('is-direct',i===1);
    nodes.forEach((button,n)=>{
      const [,action,type]=states[i].nodes[n];
      button.dataset.kind=type;
      button.querySelector('small').textContent=type;
      button.querySelector('span').textContent=action;
    });
    $('#agent-watch span').textContent='Replay '+seconds(study.times[i]);
    inspect(i===0?3:2);
  }
  tabs.forEach((b,i)=>b.onclick=()=>choose(i));
  nodes.forEach((b,i)=>b.onclick=()=>inspect(i));
  $('#agent-watch').onclick=()=>{
    openPair(1,study.times[mode]);
    if(!mode)$('#part-1 > p').textContent='At 26.13 s both agents take the combined route. Press Play to follow the pickup, or select Pierce to see the shot that splits their paths.';
    $('#return-agent').hidden=false;
  };
  $('#task-diagram').onclick=()=>choose(Number($('#task-diagram').dataset.mode));
  choose(0);
  const names=['Box 0 → attack','Box 1 → attack','Move → attack'];
  const notes=[
    'I kept this route. Collecting a sniper round from box 0 and attacking the patrol beat the reference in all five runs.',
    'The other ammunition box also led to a clear in all five runs. The extra travel cost time, so I kept it out of this training example.',
    'The agent approached the patrol without picking up a round first. It cleared the map in all five runs but took the longest.'
  ];
  const fmt=n=>n.toFixed(2)+' s';
  $('#training').insertAdjacentHTML('beforeend',`
    <div class="skill-study">
      <div class="study-label">01 &nbsp; / &nbsp; Train individual skills</div>
      <h4>One task at a time</h4>
      <p>I gave each policy a task in a Gymnasium arena and used Maskable PPO to train it. An action mask removes illegal moves before the policy chooses. The reward accounts for progress, damage and whether the agent completes the task.</p>
      <details class="route-conditions"><summary>What do the ${study.experts} specialists handle?</summary>
        <ul><li><b>Combat</b> · Fight patrols, engage heavies or respond to sniper pressure.</li>
        <li><b>Movement and supplies</b> · Navigate to cover or handle ammunition and recovery.</li>
        <li><b>Patrol cleanup</b> · Break line of sight, step back into a firing lane, then finish the target.</li></ul>
      </details>
    </div>
    <div class="skill-study" id="route-study">
      <div class="study-label">02 &nbsp; / &nbsp; Test possible routes</div>
      <h4>Which sequence is worth teaching?</h4>
      <p>I studied the rule-based agent’s replays for useful sequences. Then I tried three candidate routes at the same decision point in my agent’s run. I let it finish the arena after each choice.</p>
      <figure class="route-study">
        <div class="study-label">Mean clear time &nbsp; / &nbsp; Five seeds</div>
        <div class="route-reference">Original route <b>${fmt(study.reference)}</b></div>
        <div class="route-picks" role="group" aria-label="Inspect a route trial">
          ${study.options.map((t,i)=>`<button type="button" aria-controls="trial-result">
            <span>${names[i]}</span><b>${fmt(t)}</b>
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
              <rect width="100" height="8" fill="#2a414e"/><rect width="${100*t/60}" height="8" fill="currentColor"/>
              <path d="M${100*study.reference/60} 0v8" stroke="white" stroke-width=".45"/>
            </svg></button>`).join('')}
        </div>
        <figcaption id="trial-result" aria-live="polite"></figcaption>
      </figure>
      <div class="note">Early route test · full_arena, seeds 0–4. The white marker shows the original clear time. Each bar starts at zero.</div>
    </div>
    <div class="skill-study">
      <div class="study-label">03 &nbsp; / &nbsp; Train the scorer</div>
      <h4>Teaching the scorer to prefer the combined route</h4>
      <p>The commander already wanted ammunition. I kept its weights fixed and trained only the candidate scorer to favour the combined route. I used five examples of the new choice and 14 earlier decisions to help preserve existing behaviour.</p>
      <table>
        <caption>Full-arena checks · Five seeds per setting</caption>
        <thead><tr><th>Mean clear time</th><th>Without route</th><th>With route</th></tr></thead>
        <tbody>
          <tr><th scope="row">Training check</th><td>${fmt(study.originalCheck)}</td><td>${fmt(study.originalCheck)}</td></tr>
          <tr><th scope="row">Later free choice</th><td>${fmt(study.without)}</td><td>${fmt(study.with)}</td></tr>
        </tbody>
      </table>
      <p>The first check showed no time gain. In a later evaluation the agent chose the new sequence on all five seeds and saved ${fmt(study.without-study.with)} on average. I kept that result separate from the later controller change that skipped the plasma detour.</p>
      <div class="note">Stage 6Y · Supervised tuning over 180 epochs. These checks reuse one layout. The later v005 and v006 comparison tests a different change.</div>
      <div class="replay-exits"><a class="jump" href="#architecture" id="inspect-ranking">↑ See the two scores</a>
        <a class="jump" href="#controller" id="study-task">↑ Inspect task 10</a></div>
    </div>`);
  $('.skill-study details').before($('.trial-note'));
  const trials=$$('.route-picks button');
  function trial(i){
    press(trials,i);
    const diff=study.options[i]-study.reference;
    $('#trial-result').innerHTML=`<b>${fmt(Math.abs(diff))} ${diff<0?'faster':'slower'}.</b> ${notes[i]}`;
  }
  trials.forEach((button,i)=>button.onclick=()=>trial(i));
  trial(0);
  $('#inspect-ranking').onclick=()=>choose(0);
  $('#study-task').onclick=()=>showTask(9);
};
