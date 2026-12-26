'use strict';

window.mountIteration = function mountIteration(){
  $('#part-2 .jump').insertAdjacentHTML('beforebegin',`
    <aside class="revision" id="round-review" aria-labelledby="round-title">
      <div class="micro">Design review &nbsp; / &nbsp; 14 Oct 2026</div>
      <h4 id="round-title">I cut the last upgrade choice.</h4>
      <p>My first four-stage plan offered seven points before the final battle. Since upgrades take effect one stage later, the player would never see that choice pay off.</p>
      <table>
        <caption>Decision points before each battle</caption>
        <thead><tr><th scope="col">Plan</th>${[1,2,3,4].map(n=>`<th scope="col"><span>Stage </span>${n}</th>`).join('')}<th scope="col">Total</th></tr></thead>
        <tbody>
          <tr><th scope="row">Draft</th><td>4</td><td>5</td><td>6</td><td><s>7</s></td><td>22</td></tr>
          <tr><th scope="row">Revised</th><td>4</td><td>5</td><td>6</td><td>None</td><td>15</td></tr>
        </tbody>
      </table>
      <p>Stage four now opens with the rewards from stage three. Every decision has a battle where it matters.</p>
      <div class="note">Contract 74 · Four-stage plan, difficulty 1. All 22 Unity EditMode tests for the XP system passed on 16 Oct. The clip below shows the first handoff.</div>
      <a class="revision-link" href="#iteration">Next review · Laser targeting ↓</a>
    </aside>`);
  $('#chains .jump').insertAdjacentHTML('afterend',
    '<div><a class="revision-link" href="#iteration">See how I revised the short chain’s laser ↓</a></div>');

  const {before,corrected}=window.sweepSamples;
  // Native poses are 0.1 s apart. The second view evaluates the two Git revisions
  // for direction +1 at the same sector width, including the end of the cycle.
  const u=Array.from({length:51},(_,i)=>i/50);
  const edge=u.map(t=>-18*Math.cos(2*Math.PI*t));
  const centre=u.map(t=>-18*Math.sin(2*Math.PI*t*t*(3-2*t)));
  const comparisons=[
    {names:['First build','Corrected'],lines:[before,corrected],
     title:'36° apart at first contact',
     text:'The head kept following its travel direction while the laser swept from the wrong side. I gave the head, the visible beam and the damage check one shared target angle.',
     source:'Unity measurements · 18 Oct. The review sampled 105 points across one attack in one direction. The plot shows all 50 firing samples, from 0.0 to 4.9 s.'},
    {names:['Edge start','Centre start'],lines:[edge,centre],
     title:'A new starting point',
     text:'I later moved the opening shot to the sector centre. The beam sweeps to one side, crosses to the other and returns to the centre. The five-second attack still covers 36°.',
     source:'Calculated from the two targeting functions · Same direction and 45° sector. The first uses a cosine. The second eases time with smoothstep before applying a sine.'}
  ];
  $('#iteration').insertAdjacentHTML('beforeend',`
    <figure id="aim-review">
      <div class="frame-tabs" role="group" aria-label="Compare laser revisions">
        <button type="button">01 &nbsp; Fix the aim</button>
        <button type="button">02 &nbsp; Change the sweep</button>
      </div>
      <div class="aim-board">
        <div class="aim-readings">${[0,1].map(i=>`<div class="series-${i}"><span></span><b></b></div>`).join('')}</div>
        <div class="aim-plot">
          <div class="aim-axis" aria-hidden="true"><span>+18°</span><span>0°</span><span>−18°</span></div>
          <svg viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">
            <path class="chart-grid" d="M0 0H500M0 100H500M0 200H500M0 0V200M100 0V200M200 0V200M300 0V200M400 0V200M500 0V200"/>
            <path class="series-0" /><path class="series-1" />
          </svg>
          <div class="aim-cursor"></div><i class="series-0"></i><i class="series-1"></i>
          <div class="aim-ticks" aria-hidden="true">${[0,1,2,3,4,5].map(t=>`<span>${t}s</span>`).join('')}</div>
        </div>
        <div class="aim-time">
          <label for="aim-sample">Firing time</label>
          <input id="aim-sample" type="range" min="0" step="1" value="0">
          <output for="aim-sample"></output>
        </div>
      </div>
      <figcaption class="note">Drag to compare target angles relative to the centre of the shield sector. <span></span></figcaption>
    </figure>
    <div class="revision-brief" aria-live="polite"><h4></h4><p></p></div>
    <div class="review-record">
      <div class="micro">Review history &nbsp; / &nbsp; W015</div>
      <dl>
        <dt>18 Oct</dt><dd><b>Check against the prototype.</b> After the fix, the largest target angle error fell from 36° to under 0.000001° on the same test. All 23 EditMode and 6 PlayMode tests passed.</dd>
        <dt>25 Oct</dt><dd><b>Revise the attack.</b> I changed the starting point after reviewing the motion. The head now aims at the sector centre during its 3.5-second charge.</dd>
        <dt>26 Oct</dt><dd><b>Define the release checks.</b> Before moving the worm into the main roster, I needed to see it split naturally, survive losing its head and award points only once.</dd>
        <dt>03 Nov</dt><dd><b>Close the Unity Editor review.</b> The worm split into eight and three. A full laser attack took the shield from 500 to 450 HP. In a separate test, ten segments survived losing the head. Only the last kill awarded 1,100 points.</dd>
      </dl>
      <button class="laser-proof" type="button">
        <img loading="lazy" src="media/laser-4293.png" width="1920" height="1440" alt="A three-segment chain fires at the planet’s shield.">
        <span><b>View the Unity test frame ${icon('expand')}</b>Tick 4293 · Beam active · 98.3% shield</span>
      </button>
      <div class="note">Contract 76 · Unity Editor test, separate from the staged film. Git snapshots from 19 Oct (815315bb1) and 5 Nov (64e9c9c3e) preserve the two sweep designs.</div>
      <a class="revision-link" href="#round-review">Earlier review · The last upgrade choice ↑</a>
    </div>`);

  const tabs=$$('#aim-review button'), plot=$('.aim-plot'), slider=$('#aim-sample');
  const angle=y=>100-y*100/18;
  const format=a=>(Math.abs(a)<.05?'0':(a>0?'+':'−')+Math.abs(a).toFixed(1))+'°';
  let view;
  function inspect(){
    const index=Number(slider.value), x=index*2+'%';
    const time=(index/10).toFixed(1)+' s';
    $('.aim-time output').textContent=time;
    $('.aim-cursor').style.left=x;
    view.lines.forEach((line,i)=>{
      const dot=plot.querySelector('i.series-'+i);
      dot.style.left=x;
      dot.style.top=angle(line[index])/2+'%';
      $('.aim-readings .series-'+i+' b').textContent=format(line[index]);
    });
    slider.setAttribute('aria-valuetext',time+', '+view.names.map((s,i)=>s+' '+format(view.lines[i][index])).join(', '));
  }
  function compare(mode){
    view=comparisons[mode];
    press(tabs,mode);
    slider.max=view.lines[0].length-1;
    view.lines.forEach((line,i)=>{
      $('.aim-readings .series-'+i+' span').textContent=view.names[i];
      plot.querySelector('path.series-'+i).setAttribute('d','M'+line.map((y,j)=>j*10+' '+angle(y)).join('L'));
    });
    $('#aim-review figcaption span').textContent=view.source;
    $('.revision-brief h4').textContent=view.title;
    $('.revision-brief p').textContent=view.text;
    inspect();
  }
  slider.oninput=inspect;
  tabs.forEach((b,i)=>b.onclick=()=>compare(i));
  compare(0);
};
