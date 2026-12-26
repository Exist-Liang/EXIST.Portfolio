// 署名和联系方式沿用 archive/2025/index.html。
window.profile = {
  name: 'Zhida “EXIST” Liang',
  alias: 'EXIST',
  lead: 'I design games in Unity and train AI agents to make decisions under pressure.',
  about: 'In 2026, I earned software engineering degrees from Swinburne University of Technology and Shandong University of Science and Technology.',
  demos: [
    ['Split a worm into two enemies', 'cosmic.html#chains'],
    ['Compare two agents on the same map', 'arena.html#part-1'],
    ['Try a delivery in Cargo Dash', 'cargo.html#part-2']
  ],
  contact: 'I’m happy to talk about these projects, collaborations or opportunities.',
  email: 'liangzhida2001@163.com',
  links: [
    ['GitHub', 'Exist-Liang', 'https://github.com/Exist-Liang'],
    ['itch.io', 'egez1st', 'https://egez1st.itch.io/']
  ]
};

// 审阅稿。所有时间点均相对于对应的完整视频，单位为秒。
// clips[].cues = [time, button title, reading note]. The arena film uses a comparative HUD.
window.projects = [
  {
    id: 'cosmic', title: 'Cosmic Indifference', year: '2026',
    field: 'Game design', genre: '2D tower defence', role: 'Systems design & programming', team: 'Solo', tools: 'Unity / C#',
    ratio: 1440 / 1080,
    summary: 'A planetary tower defence game. Spend the next shipment on a gun or send out another mining ship?',
    caseLead: 'You mine orbital debris to defend your planet. To the worms closing in from eight directions, the planet itself is a resource.',
    intro: 'In my original pitch, humanity builds a common defence in a universe indifferent to its survival. I wanted the player to feel how little time that buys. Can a mining ship get home and pay for the next gun before the worms reach the shield?',
    credits: 'I built a playable prototype in Python and Arcade to test mining and defence on one map. I then rebuilt the simulation in Unity and C#, designing the enemies, weapons, tactical interface and progression system.',
    briefTitle: 'The original pitch',
    indexTitle: 'Case index',
    preview: {
      file: 'cosmic-preview', seconds: 18.467, peek: 0, audio: true,
      alt: 'An orbital saw sweeps across the shield as the northern batteries fire into a swarm.'
    },
    showcase: {
      file: 'Cosmic-Indifference-EN', title: 'Showcase', seconds: 118.167, audio: true,
      alt: 'English gameplay showcase with the complete interface, enemy close-ups and upgrade effects.',
      note: 'English HUD · Music and effects. I staged the battles with extra resources and scheduled spawns. The four supporting clips use the original Chinese HUD.',
      cues: [
        [0,'Meet the swarm','I designed 21 worm types and 61 available upgrades. Watch how the small monitor keeps the planet in view as the camera closes in on each threat.'],
        [7.4,'Spend four points','The player weighs Expansion and Knowledge, then commits four points to Guardian. Its upgrades take effect in the next stage.'],
        [56.333,'Inspect all eight sectors','Tactical view shows which approaches are exposed. The same mining income pays for every sector.'],
        [81.233,'Follow the living chain','The eleven-segment worm can survive a break. The length of each remaining group determines its next attack.'],
        [96,'Hold the line','Watch the coral host approach behind its guards. As the camera pulls back, damage numbers show where several weapons are hitting at once.']
      ]
    },
    indexItems: [
      ['economy', 'Mining and construction'],
      ['part-1', 'Sector targeting'],
      ['part-2', 'Delayed upgrades'],
      ['part-3', 'Projectile collision'],
      ['chains', 'Living chains'],
      ['part-4', 'A breach under pressure'],
      ['iteration', 'Laser design review']
    ],
    clips: [
      {
        file: 'orbit', title: 'Defence', seconds: 28, peek: 8.6,
        alt: 'A segmented worm curves past the planetary shield, with the tactical panel on the right.',
        note: 'Difficulty 0 · Stage 3. The level test starts with the original wave and no earlier rewards. Scripted inputs, in-game speed 2×.',
        cues: [
          [0,'Cover the north','Two guns guard the north. At the start of this clip the balance is 25 credits. Watch the right panel at the cut, when it briefly shows the 125 needed for a third gun.'],
          [4.5,'Add a third gun','The third gun covers the east. The dark wedge between the two firing arcs is still open. The balance has risen from zero to 50.'],
          [8.4,'Track the worm','Watch the damage numbers on individual segments as the head passes the shield. The small monitor keeps the whole orbit in view.'],
          [13.4,'Read the orbit','The wider view shows gaps between firing arcs. The worm circles back while smaller enemies approach from other directions.'],
          [21.65,'Watch it break apart','The body separates above the planet. The next worm is already approaching from below.']
        ]
      },
      {
        file: 'growth', title: 'Upgrades', seconds: 48,
        alt: 'Four points invested in Guardian on the civilisation decision screen.',
        note: 'Difficulty 1 · Stages 1 and 2 of one run. These upgrades carry over between stages within the run.',
        cues: [
          [0,'Invest four points','All four points go to Guardian (守护). The briefing explains that the effects begin in the following stage.'],
          [7.8,'Defend stage one','The first wave plays out with the current weapons. The four points are still pending.'],
          [18.4,'Preview stage three','Stage two grants five new points. The player splits them across Guardian, Knowledge and Expansion. These previews apply to stage three.'],
          [31.38,'Check active effects','The Progress tab (进展) shows three Guardian effects. Each salvo gains two warheads, standard rounds travel faster and the cannon fires every 0.20 seconds instead of 0.30.'],
          [40.33,'Deploy a satellite','The satellite costs 175 of the 250 resources. After placement, the right panel shows 75 left and the tactical view shows its position.']
        ]
      },
      {
        file: 'arsenal', title: 'Loadouts', seconds: 37,
        alt: 'The missile launcher’s fire distribution settings in the tactical interface.',
        note: 'Staged demonstration · Difficulty 0. Starting resources set to 2,500 with equipment unlocked to show the controls in one encounter.',
        cues: [
          [0,'Browse equipment','Each entry shows its cost before placement. A radiation cannon is deployed in near orbit, then the second equipment page opens.'],
          [13.48,'Inspect a sector','The tactical view groups equipment by sector. Selecting a launcher opens its own settings on the right.'],
          [15.88,'Inspect missile targeting','Focused fire concentrates a salvo. Spread fire distributes it. Here the player opens the settings to inspect both options.'],
          [20.73,'Check resupply','The status panel shows ammunition and supply. A patrol aircraft enters the fight as the camera returns to the orbit.'],
          [32.6,'Follow the missiles','Separate groups of missiles turn towards the approaching enemies.']
        ]
      },
      {
        file: 'worms', title: 'Worms', seconds: 38.33,
        alt: 'A long orange segmented worm turning around the shield amid missile fire.',
        note: 'Staged demonstration · Two difficulty 0 takes. I scheduled enemy arrivals and directions. The simulation handles movement, targeting, damage and splitting.',
        cues: [
          [0,'Twin lights','Two luminous lures make the head easy to follow when the worm changes direction.'],
          [6.15,'Escorts','Watch the smaller units around the coral carrier as they pass through the radiation cloud.'],
          [22.8,'Crossing paths','The escorts cross in front of an eleven-segment worm. The camera follows its turn around the planet.'],
          [31.43,'Separate targets','Watch the eleven-segment worm separate. Connected groups can keep moving, charge a laser or dive at the planet, depending on their length.']
        ]
      }
    ],
    sections: [
      ['When can I afford the next gun?', 'Mining ships collect ore while the guns are firing. Cargo in transit cannot pay for a build. Once a ship docks, it unloads in three instalments, one simulation second apart. Each payment goes into a balance shared by all eight sectors.', 'In this run, the third gun costs 125 credits and leaves the account empty. For each delivery I calculate the total owed so far, round it down, then subtract earlier payments. A 100-credit load, for example, would pay 33, 33 and 34. The last credit survives rounding.', 0, 0],
      ['Where does the third gun go?', 'Two autocannons already face north. A third can concentrate fire there, cover the adjacent sector or defend the eastern approach. Move the worm to see when the same body gives several guns a target.', 'A gun can target any damageable segment that overlaps its 45° sector and lies within range. A segment can straddle two sectors even after the head has left both. I build the candidate list once per simulation step for guns with the same configuration and sector. Each gun then picks its own aim point using its firing history.', 0, 1],
      ['Why wait a stage for an upgrade?', 'In my first pitch, choosing a policy changed what humanity could build in later battles. The v0.1 design spread points across five paths with diminishing returns. For the difficulty 1 run shown here I used three paths and a flat 60 XP per point. The delay survived both revisions.', 'Four points in Guardian leave it 10 XP short of level two. Splitting the points evenly unlocks two first-level packages. Either way, I have to survive the current stage before the upgrades take effect. The next briefing shows five fresh points alongside the three Guardian effects earned earlier.', 1, 3],
      ['A hit between simulation steps', 'At 30 simulation steps per second, a standard cannon round covers 40 world units in its first full step. Guardian raises that to 50. If a worm crosses the flight path and clears it within that step, testing only the final positions can miss the hit.', 'A spatial grid narrows the search to nearby body parts. I then check the path swept by the round against each part’s motion during the same step. I sort contacts by time within the step, with fixed tie-breaking rules. That way, the first segment found by the grid does not automatically take the hit.', 0, 2],
      ['Cutting the worm can create a new threat', 'In the early design, a severed tail became debris. For one eleven-segment species I let the pieces survive. A shot through the middle can turn one patrolling body into two independent threats.', 'I scan the body from head to tail. A destroyed segment or an open joint ends the current group. Groups of four or more keep patrolling. Two or three segments can charge a sweeping laser. A single survivor dives at the shield or the exposed planet.', 3, 3],
      ['When the line breaks', 'The blue shield has failed. The planet still has its own health pool. The north-west and southern guns keep firing as a second group closes in. Freeze the two frames and read the red bar below the small monitor.', 'Could an extra gun in the north-west have bought more time? I would replay the same seed with the same build times, budget and upgrades, moving one gun from the south. I would measure time to first planetary damage and health at the end of the wave. That comparison is still untested.'],
      ['Where should the laser start?', 'When two or three segments of a worm survive, the head turns to fire. I wanted that turn to tell the player where the beam would land. The first Unity build dealt the right damage but started on the opposite side of the sector from my prototype.']
    ]
  },
  {
    id: 'arena', title: 'Adaptive Tactical Arena AI', year: '2026',
    field: 'Reinforcement learning', role: 'AI engineering & evaluation', team: 'Solo', tools: 'Python / Gymnasium',
    ratio: 1640 / 1024,
    summary: 'My trained agent gets the first kill. How does a rule-based agent finish 5.75 seconds sooner?',
    caseLead: 'My trained agent kills the sniper 1.62 seconds earlier, yet finishes 5.75 seconds later. I built a replay viewer to trace where the two routes diverge.',
    intro: 'I built a tactical arena and two ways to play it. My rule-based agent scores targets, cover and supplies using priorities I wrote by hand. My reinforcement learning (RL) agent learns which goal to pursue and how to carry out individual tasks.',
    credits: 'I used the rule agent’s replays as examples during training. In the comparison, each agent plays independently. Both send commands to the same game code, so a reload takes just as long and a shot does the same damage for either agent.',
    indexTitle: 'Inside the agent',
    indexItems: [['part-1','Compare replays'],['part-2','Speed and survival'],['part-3','The plasma detour'],['controller','Decision trace'],['training','Training and evaluation']],
    clips: [
      {
        file: 'arena-compare', title: 'RL vs rules', seconds: 48, peek: 8.92,
        alt: 'Gold and blue trails show the trained and rule-based agents on the same map. The sidebar compares their actions, health, kills, shots and damage taken.',
        note: 'Compare mode · Same map, seed 0. I added a two-agent readout to the replay viewer for this film. The clock stops after the last shot effects.',
        cues: [
          [0,'Two opening routes','Follow the arrows from the top right. The trained agent (gold) heads for sniper ammo. The rule-based agent (blue) collects plasma first. These are separate runs on one clock.'],
          [4.534,'First shot at the sniper','Gold kills the sniper at 4.53 s. Blue has already visited two ammo boxes and gets the same kill at 6.15 s.'],
          [8.917,'Heal or keep firing?','Both agents have two kills. Gold stops at 50 HP for a six-second heal. Blue has 75 HP and is charging a plasma shot.'],
          [11.55,'The baseline pulls ahead','Blue’s plasma shot takes out a patrol. Gold stays in cover until 14.92 s, then returns to combat at full health.'],
          [32.217,'One shot, two targets','Gold fires through the last patrol and hits a heavy behind it. Blue is already fighting its second heavy.'],
          [39.217,'Who finishes first?','Blue clears at 39.22 s. Gold clears at 44.97 s with three fewer shots and 25 more HP, despite taking 25 more damage.']
        ]
      }
    ],
    sections: [
      ['Two runs, one clock', ''],
      ['What did six seconds buy?', 'The learned agent took two hits before healing from 50 to 100 HP. The baseline eliminated another patrol during that pause. After a third hit, my agent still finished with 25 more HP and used three fewer rounds.', 'The baseline finished first. The routes diverged before the heal, so I can’t attribute the entire 5.75-second gap to that one decision.'],
      ['Why skip the plasma pickup?', 'At 32.22 seconds a piercing shot kills the last patrol and leaves a heavy on 75 HP. In v005 the agent detours for plasma. In v006 it stays in range and finishes the heavy with three ordinary rounds.', 'I kept the v005 commander and scorer. I changed the controller so it can override a pickup when all ranged threats are gone and a wounded heavy is safe to engage. The new route saves 2.08 seconds and costs two more rounds.'],
      ['Who makes each decision?', 'Select one of the twelve tasks in the v006 run. Steps 10 and 12 follow fixed sequences. In between, a trained specialist handles the wounded heavy.'],
      ['How I trained the agent', 'I trained short combat skills in isolation, then tested whether the agent could choose when to use them. A faster way to reach ammunition only mattered if it also helped finish the arena.']
    ]
  },
  {
    id: 'cargo', title: 'Cargo Dash', year: '2025',
    field: 'Gameplay & interaction', genre: 'Puzzle platformer', role: 'Project lead & gameplay programmer', team: 'Team of four', duration: 'About six weeks', tools: 'Unity / C#',
    ratio: 1920 / 1080,
    summary: 'A factory platformer where the last box you pick up comes off first. Can you deliver two in one stop?',
    caseLead: 'You can carry three boxes and unload only from the top. Do you deliver now or wait for a match while the factory keeps filling up?',
    intro: 'I designed a factory shift where the quickest route can also be the riskiest. A leaking pipe makes the floor slippery, but taking the long way round gives the factory time to pile up more cargo.',
    credits: 'I led our four-person team, built the first prototype and planned the level progression. I programmed the cargo rules, player states, hazards and scoring. I also built the Night Shift challenge and the 3D prototype. The footage shows our combined work.',
    indexTitle: 'Inside a shift',
    indexItems: [['part-1','Pickup controls'],['part-2','Try a delivery'],['pressure','Cargo and hazards'],['part-3','Night Shift and 3D'],['production','Team and testing']],
    clips: [
      {
        file: 'combo', title: 'Delivery', seconds: 12.9, peek: 1.15,
        alt: 'A player carrying two green boxes across the warehouse towards the matching bay.',
        note: 'Level 1 · Fixed starting seed and scripted inputs. The game resolves pickup, scoring and the combo counter.',
        cues: [
          [0,'Pick up two boxes','Two green boxes go onto the stack. The second one sits on top and is checked first.'],
          [4.87,'Deliver both at once','A single press sends both boxes to the green bay. The score rises to 24 and the combo counter advances once.'],
          [8.1,'Return for one more','The player collects one more green box. This delivery is a separate batch.'],
          [10.97,'Reach a ×2 combo','The new total is 34. The combo counts two successful deliveries across three boxes.']
        ]
      },
      {
        file: 'night', title: 'Night Shift', seconds: 10.97,
        alt: 'A narrow beam of light illuminates a small area around the warehouse player.',
        note: 'Team footage · Night Shift challenges the player to deliver by torchlight.',
        cues: [
          [0,'Read the score','A delivery flashes in the dark. The score and time stay visible even when most of the floor is hidden.'],
          [3.85,'Plan the return','The player carries the next load through a narrow pool of light. Distant bays are harder to see.']
        ]
      },
      {
        file: 'spatial', title: '3D prototype', seconds: 10.97,
        alt: 'A 3D test level with a checkerboard floor and coloured delivery markers.',
        note: 'Earlier team footage · My 3D level prototype, built to test navigation and carrying in another perspective.',
        cues: [
          [0,'Choose a direction','The player can now move in depth. Coloured markers identify the drop points.'],
          [3.8,'Find a return route','After scoring, the player turns back for another load. Watch how the stack changes the silhouette from this angle.']
        ]
      }
    ],
    sections: [
      ['A pickup is a route choice', 'An automatic pickup could bury the box I wanted to deliver next. I added a pickup button so the player could run past a box. At the bay, I replaced the hold gesture with one press. The player had already made the important decision on the way over.'],
      ['Where does a batch end?', 'Try the green bay first. Then split the pair and try the same bay again. The top box decides whether a delivery can start. Each matching box underneath joins the same batch.', 'Two adjacent greens earn 24 points in one stop. Separating them with an orange forces three stops and earns 30 points in total. Keeping the greens together earns 34 in two stops.', 0, 1],
      ['What if the backlog hits its limit?', 'Every delivery takes boxes off the factory’s backlog. Once the count hits the limit, you have ten seconds to bring it back down. Waiting for a bigger batch can cost you the shift.',
       'I gave each hazard a different effect on the route. A falling droplet slows you down. Stay in a puddle for over 0.35 seconds and you slide forward. A drone knocks you into the air, while a lockdown wall can cut off a whole lane.'],
      ['How much of the route can you see?', 'We introduced cargo rules and hazards over three 2D levels. For Night Shift and the 3D prototype, I kept the delivery rules and changed how players find their way around.', '', 0, 0],
      ['Testing a busy factory', 'I set milestones, assigned work and helped the team decide which bugs to fix first. After playtests I revised the tutorial, level guides and prompts to match the new controls.',
       'I built a developer console that could unlock all levels or jump straight to the credits. A teammate checking a Night Shift fix could go straight to that level.']
    ]
  }
];
