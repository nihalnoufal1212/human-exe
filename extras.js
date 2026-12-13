/* HUMAN.EXE add-on modules. All scoring and sharing stay client-side. */
(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DIMS_LOCAL = [['over','OVERTHINKING'],['cur','CURIOSITY'],['chaos','CHAOS'],['plan','PLANNING'],['spont','SPONTANEITY'],['social','SOCIAL BATTERY'],['imagine','IMAGINATION'],['adapt','ADAPTABILITY']];
  const extrasState = { shared:null, whatIfAnswers:Array(5).fill(null), whatIfIndex:0, whatIfDone:false };
  const whatIfQs = [
    {q:'You get an unexpected day off tomorrow. What happens first?',o:['Build a detailed plan before sleeping.','Tell everyone and see what happens.','Finally do the 14 things I postponed.','Do absolutely nothing and defend that decision.']},
    {q:'Your phone battery is at 2% and you are lost. Your move?',o:['Calmly check the route and prioritise.','Message three people immediately.','Explore. This is now a side quest.','Panic internally while looking completely normal.']},
    {q:'You receive ₹10 lakh with one condition: spend it in 24 hours.',o:['Research the best possible purchases.','Invest or plan something useful.','Book something spontaneous.','Ask if this is a scam.']},
    {q:'You accidentally become famous overnight. Biggest concern?',o:['How do I manage this properly?','What are people saying about me?','Can I use this to do something interesting?','Can I return to being unknown?']},
    {q:'A friend says: “We need to talk.” No context.',o:['Ask what happened immediately.','Review every recent interaction.','Assume it is probably fine.','Prepare for every possible scenario.']}
  ];
  function currentResult(){ return typeof result !== 'undefined' ? result : null; }
  function openScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id)?.classList.add('active'); window.scrollTo({top:0,behavior:'smooth'}); }
  function resultFromLink(raw){
    try {
      const input=String(raw).trim(); if(!input) return null;
      let hash=input.includes('#')?input.slice(input.indexOf('#')+1):input.replace(/^#/,'');
      if(hash.startsWith('compare=')) hash=hash.slice(8);
      if(!hash) return null;
      const data=decodeResult(hash);
      if(!data || !data.scores || !data.id) return null;
      return data;
    } catch(e){ return null; }
  }
  function roastFor(data){
    const s=data.scores||{}; const max=DIMS_LOCAL.map(([k,n])=>({k,n,v:s[k]||0})).sort((a,b)=>b.v-a.v);
    const lines=[];
    if((s.over||0)>65) lines.push('Your brain has 37 tabs open and one of them is playing music. Nobody knows which.');
    if((s.plan||0)>65) lines.push('You probably have a backup plan for relaxing.');
    if((s.cur||0)>65) lines.push('You went online to answer one question and came back with a minor degree.');
    if((s.chaos||0)>65) lines.push('Your life is less of a schedule and more of a surprise subscription.');
    if((s.social||0)<35) lines.push('Your social battery has entered power-saving mode before the event started.');
    if((s.imagine||0)>65) lines.push('You have mentally directed, cast and released a film that never happened.');
    if((s.spont||0)>65) lines.push('“Let’s see what happens” is not a risk-management strategy.');
    if((s.adapt||0)<35) lines.push('A minor change to the plan has triggered a full system reboot.');
    if(!lines.length) lines.push('You are suspiciously functional. We will investigate.');
    return {lead:`${data.id} has been reviewed by the Department of Unnecessary Judgement.`,lines:lines.slice(0,4),top:max[0]?.n||'HUMAN'};
  }
  function showRoast(target, data){
    const r=roastFor(data); target.innerHTML=`<div class="compat-result"><div class="eyebrow">AUTOMATED ROAST / NO REFUNDS</div><p>${esc(r.lead)}</p>${r.lines.map(x=>`<div class="report-item"><span class="bullet">&gt;</span><div>${esc(x)}</div></div>`).join('')}<p class="muted">Primary roast target: ${esc(r.top)}</p></div>`;
  }
  function compatibility(a,b){
    let dist=0; DIMS_LOCAL.forEach(([k])=>dist+=Math.abs((a.scores?.[k]||0)-(b.scores?.[k]||0)));
    const score=Math.max(0,Math.min(100,Math.round(100-dist/(DIMS_LOCAL.length*100)*100)));
    let verdict=score>=82?'SUSPICIOUSLY IN SYNC':score>=65?'CHAOTIC BUT PROMISING':score>=45?'OPPOSITES WITH POTENTIAL':'TWO DIFFERENT OPERATING SYSTEMS';
    const lines=[];
    DIMS_LOCAL.forEach(([k,n])=>{const x=a.scores?.[k]||0,y=b.scores?.[k]||0;if(Math.abs(x-y)>=45)lines.push(`${n}: one of you runs at ${x}, the other at ${y}. Compromise has left the chat.`);});
    if(!lines.length) lines.push('Your systems have similar settings. This may be peaceful or deeply enabling.');
    return {score,verdict,lines:lines.slice(0,3)};
  }
  function renderCompatibility(a,b,target,roast=false){
    const c=compatibility(a,b);
    target.innerHTML=`<div class="compat-result"><div class="eyebrow">MATCH REPORT / ENTERTAINMENT ONLY</div><div class="compat-score">${c.score}<small style="font-size:14px">/100</small></div><h3>${esc(c.verdict)}</h3><p class="muted">${esc(a.id)} × ${esc(b.id)}</p>${c.lines.map(x=>`<div class="report-item"><span class="bullet">&gt;</span><div>${esc(x)}</div></div>`).join('')}</div>`;
    if(roast){const wrap=document.createElement('div');showRoast(wrap,a);const wrap2=document.createElement('div');showRoast(wrap2,b);target.append(wrap.firstChild,wrap2.firstChild);}
  }
  function renderExtras(r){
    if(!r) return;
    const s=r.scores;
    const tasks=[['Overthinking.exe',s.over],['Research spiral.exe',s.cur],['Imaginary scenarios.exe',s.imagine],['Plan optimisation.exe',s.plan],['Spontaneous side quests.exe',s.chaos],['Social interaction.exe',s.social],['Adaptation service.exe',s.adapt]];
    $('taskManager').innerHTML=tasks.map(([name,v])=>`<div class="task-row"><span>${name}</span><span>${v>70?'HIGH LOAD':v>40?'RUNNING':'IDLE'} · ${v}%</span><div class="task-track"><i style="width:${v}%"></i></div></div>`).join('');
    const bugs=[];
    if(s.over>60)bugs.push('ERROR 404: Motivation not found. Thinking about starting instead.');
    if(s.cur>65)bugs.push('MEMORY LEAK: One quick search has become a 19-tab investigation.');
    if(s.plan>65)bugs.push('WARNING: Attempted to schedule spontaneous free time.');
    if(s.chaos>65)bugs.push('CRITICAL-ISH: New side quest detected before main mission completion.');
    if(s.imagine>65)bugs.push('BACKGROUND MOVIE: Fictional scenario rendering at full resolution.');
    if(s.social<35)bugs.push('LOW POWER: Social battery requesting an immediate recharge.');
    if(s.adapt<35)bugs.push('SYSTEM INTERRUPTED: Unexpected plan change requires reboot.');
    if(!bugs.length)bugs.push('No major bugs detected. This level of stability is unusual.');
    $('bugReport').innerHTML=bugs.slice(0,5).map(x=>`<div class="report-item"><span class="bullet">!</span><div>${esc(x)}</div></div>`).join('');
    const achievements=[];
    if(s.over>72)achievements.push('THE TAB COLLECTOR');
    if(s.cur>72)achievements.push('RABBIT HOLE LICENSE');
    if(s.plan>72)achievements.push('SCHEDULE FINAL BOSS');
    if(s.chaos>72)achievements.push('SIDE QUEST MAGNET');
    if(s.social<28)achievements.push('AIRPLANE MODE');
    if(s.imagine>72)achievements.push('CINEMATIC UNIVERSE');
    if(s.adapt>75)achievements.push('PATCHED WITHOUT RESTART');
    if(achievements.length===0)achievements.push('RARE: MOSTLY OPERATIONAL');
    $('secretAchievements').innerHTML=achievements.map(x=>`<span class="achievement">✦ ${esc(x)}</span>`).join('');
  }
  const originalRenderResult=renderResult;
  renderResult=function(r){ originalRenderResult(r); renderExtras(r); if(extrasState.shared){ setTimeout(()=>{ renderCompatibility(r,extrasState.shared,$('compatOutput')); openScreen('compare'); },650); } };
  function openWhatIf(){extrasState.whatIfAnswers=Array(whatIfQs.length).fill(null);extrasState.whatIfIndex=0;extrasState.whatIfDone=false;renderWhatIf();openScreen('whatif');}
  function renderWhatIf(){
    const i=extrasState.whatIfIndex,q=whatIfQs[i];$('whatIfProgress').textContent=`SCENARIO ${String(i+1).padStart(2,'0')} / ${whatIfQs.length}`;$('whatIfPct').textContent=`${Math.round((i+1)/whatIfQs.length*100)}%`;$('whatIfBar').style.width=`${(i+1)/whatIfQs.length*100}%`;
    $('whatIfQuestion').textContent=q.q;$('whatIfAnswers').innerHTML='';q.o.forEach((o,j)=>{const b=document.createElement('button');b.className='answer-option'+(extrasState.whatIfAnswers[i]===j?' selected':'');b.innerHTML=`<span class="answer-letter">${String.fromCharCode(65+j)}</span><span>${esc(o)}</span>`;b.onclick=()=>{extrasState.whatIfAnswers[i]=j;renderWhatIf();};$('whatIfAnswers').append(b);});
    $('whatIfPrev').style.visibility=i===0?'hidden':'visible';$('whatIfNext').disabled=extrasState.whatIfAnswers[i]===null;$('whatIfNext').textContent=i===whatIfQs.length-1?'GENERATE VERDICT ↗':'CONTINUE ↗';$('whatIfStatus').textContent=extrasState.whatIfAnswers[i]===null?'SELECT ONE':'INPUT RECEIVED';$('whatIfResult').innerHTML='';
  }
  function finishWhatIf(){
    const a=extrasState.whatIfAnswers;const plan=a.filter(x=>x===0).length,chaos=a.filter(x=>x===2).length,over=a.filter(x=>x===3).length;
    const title=over>=2?'CONTINGENCY.PLANNER':chaos>=2?'PLOT.TWIST.EXE':plan>=2?'CONTROL.CENTER':'ADAPTIVE.HUMAN';
    const line=over>=2?'You have prepared for events that have not happened, and several that cannot happen.':chaos>=2?'Your response to uncertainty is to add more uncertainty. Bold deployment.':plan>=2?'You would like the universe to submit its plans for approval.':'You can improvise without immediately summoning the emergency committee.';
    $('whatIfResult').innerHTML=`<div class="mini-result"><div class="eyebrow">SIMULATION COMPLETE</div><h2>${title}</h2><p>${line}</p><button class="btn btn-secondary" id="whatIfAgain">RUN ANOTHER SIMULATION ↻</button></div>`;$('whatIfAgain').onclick=openWhatIf;
  }
  function runExtra(type){
    const r=currentResult();if(!r){alert('Run the main HUMAN.EXE diagnostic first.');return;}
    const configs={
      social:{title:'SOCIAL BATTERY REPORT',questions:['A group plans to hang out all day. Your reaction?','After meeting new people, you usually…','Your ideal free evening is…'],options:[['Count me in.','Depends who is going.','I need the schedule.','I would rather recharge.'],['Feel energised.','Feel good but need quiet later.','Replay what I said.','Need a full recovery window.'],['A lively plan.','A small familiar group.','Solo time.','Phone on silent.']]},
      decision:{title:'DECISION.TIMEOUT',questions:['Choose a food place. How long does it take?','Two equally good options. You…','Someone says “you decide”.'],options:[['Pick one.','Check reviews first.','Ask the group.','Open 12 tabs.'],['Choose randomly.','Compare pros and cons.','Ask someone else.','Delay until one disappears.'],['Decide immediately.','Ask what everyone prefers.','Suggest three options.','Say “anything” and reject suggestions.']]},
      midnight:{title:'NIGHT.PROCESSOR',questions:['At 2 AM, your brain is most likely to…','A random memory appears.','You suddenly remember a task.'],options:[['Sleep, ideally.','Plan the next decade.','Replay a conversation.','Invent a fictional scenario.'],['Ignore it.','Reconstruct every detail.','Feel second-hand embarrassment.','Wonder why memory works.'],['Write it down.','Promise to do it tomorrow.','Start doing it now.','Create a whole new plan.']]},
      enemy:{title:'BIGGEST.ENEMY.EXE',questions:['What most often delays your plans?','When a task feels difficult, you…','Your most suspicious phrase is…'],options:[['Overthinking.','Distractions.','Perfectionism.','Low motivation.'],['Break it down.','Research more.','Avoid it briefly.','Wait for the right mood.'],['“Just five more minutes.”','“I need to plan first.”','“I will start tomorrow.”','“Let me check one thing.”']]}
    };
    const runner=$('extraRunner');runner.hidden=false;runner.innerHTML='';
    if(type==='dossier'){
      runner.innerHTML=`<div class="eyebrow">CONFIDENTIAL / SUBJECT FILE</div><h2>HUMAN SUBJECT ${esc(r.code)}</h2><p class="muted">Classification: ${esc(r.archetype.id)}</p><div class="report-item"><span class="bullet">&gt;</span><div>Known strength: ${esc(r.sorted[0].name)} module operating at ${r.sorted[0].v}%.</div></div><div class="report-item"><span class="bullet">&gt;</span><div>Potential vulnerability: ${esc(r.sorted[r.sorted.length-1].name)} module requires maintenance.</div></div><div class="report-item"><span class="bullet">&gt;</span><div>Threat level: Mildly unpredictable.</div></div><div class="report-item"><span class="bullet">&gt;</span><div>Recommended action: Hydrate, sleep, and stop opening new tabs.</div></div>`;return;
    }
    const cfg=configs[type];let idx=0,answers=[];
    function draw(){runner.innerHTML=`<div class="eyebrow">${esc(cfg.title)} / MINI SCAN</div><div class="progress-meta mono">QUESTION ${idx+1} / ${cfg.questions.length}</div><h2 class="mini-question">${esc(cfg.questions[idx])}</h2><div class="answer-grid" id="extraAnswers"></div><div class="addon-actions"><button class="btn btn-primary" id="extraNext" disabled>${idx===cfg.questions.length-1?'GENERATE RESULT':'CONTINUE'} ↗</button></div><div id="extraVerdict"></div>`;cfg.options[idx].forEach((o,j)=>{const b=document.createElement('button');b.className='answer-option';b.innerHTML=`<span class="answer-letter">${String.fromCharCode(65+j)}</span><span>${esc(o)}</span>`;b.onclick=()=>{answers[idx]=j;[...$('extraAnswers').children].forEach(x=>x.classList.remove('selected'));b.classList.add('selected');$('extraNext').disabled=false;};$('extraAnswers').append(b);});$('extraNext').onclick=()=>{if(answers[idx]===undefined)return;if(idx<cfg.questions.length-1){idx++;draw();}else{const tally=answers.reduce((a,v)=>a+v,0);const verdict=type==='enemy'?['OVERTHINKING','DISTRACTION','PERFECTIONISM','MOTIVATION.EXE'][Math.min(3,Math.round(tally/3))]:type==='decision'?(tally>=7?'DECISION.TIMEOUT':tally>=4?'COMPARISON.ENGINE':'QUICK.DECIDER'):type==='midnight'?(tally>=7?'3AM.PHILOSOPHER':'NIGHT.OWL.BETA'):(tally>=7?'SOCIAL.BATTERY: 2%':'SOCIAL.BATTERY: STABLE');$('extraVerdict').innerHTML=`<div class="mini-result"><h2>${verdict}</h2><p>${type==='enemy'?'Your biggest obstacle has been identified. It may be sitting at your keyboard.':'A highly unofficial reading of your responses. Please do not cite this in court.'}</p><button class="btn btn-secondary" id="extraAgain">RE-RUN MODULE ↻</button></div>`;$('extraAgain').onclick=()=>{idx=0;answers=[];draw();};}};}
    draw();
  }
  $('openExtras').onclick=()=>openScreen('extras');$('extrasFromResult').onclick=()=>openScreen('extras');$('extrasBack').onclick=()=>openScreen(currentResult()?'result':'home');$('whatIfBtn').onclick=openWhatIf;$('whatIfBack').onclick=()=>openScreen('result');$('whatIfPrev').onclick=()=>{if(extrasState.whatIfIndex>0){extrasState.whatIfIndex--;renderWhatIf();}};$('whatIfNext').onclick=()=>{if(extrasState.whatIfAnswers[extrasState.whatIfIndex]===null)return;if(extrasState.whatIfIndex<whatIfQs.length-1){extrasState.whatIfIndex++;renderWhatIf();}else finishWhatIf();};
  $('compatBtn').onclick=()=>{openScreen('compare');$('friendLink').focus();};$('roastBtn').onclick=()=>{const panel=document.createElement('div');showRoast(panel,currentResult());$('bugReport').parentElement.append(panel.firstChild);};
  $('checkFriend').onclick=()=>{const friend=resultFromLink($('friendLink').value);const own=currentResult();if(!friend){$('compatOutput').textContent='That link does not contain a valid HUMAN.EXE shared result. Ask your friend to use COPY RESULT LINK.';return;}if(!own){$('compatOutput').textContent='Run your own diagnostic first.';return;}extrasState.shared=friend;renderCompatibility(own,friend,$('compatOutput'));};
  $('roastFriend').onclick=()=>{const friend=resultFromLink($('friendLink').value);if(!friend){$('compatOutput').textContent='Paste a valid friend result link first.';return;}if(!currentResult()){showRoast($('compatOutput'),friend);return;}renderCompatibility(currentResult(),friend,$('compatOutput'),true);};
  $('makeGroup').onclick=()=>{
    const own=currentResult();const raw=$('groupLinks').value.split(/\n+/).map(x=>x.trim()).filter(Boolean);const members=raw.map(resultFromLink).filter(Boolean);if(own&&!members.some(x=>x.code===own.code))members.unshift({id:own.archetype.id,code:own.code,scores:own.scores});
    const out=$('groupOutput');if(members.length<2){out.textContent='Add at least two valid result links. Each friend can copy their result link after finishing the scan.';return;}if(members.length>8){out.textContent='Group.exe currently supports up to 8 humans. Remove a few links.';return;}
    const avg=Object.fromEntries(DIMS_LOCAL.map(([k])=>[k,Math.round(members.reduce((a,m)=>a+(m.scores?.[k]||0),0)/members.length)]));const top=DIMS_LOCAL.map(([k,n])=>({n,v:avg[k]})).sort((a,b)=>b.v-a.v)[0];const chaos=avg.chaos>60||avg.spont>65;const title=chaos?'THE CHAOS DEPARTMENT':avg.plan>65?'THE OPERATIONS COMMITTEE':avg.social<35?'THE SILENT GROUP CHAT':'THE QUESTIONABLE COLLECTIVE';
    out.innerHTML=`<div class="compat-result"><div class="eyebrow">GROUP DIAGNOSTIC / ${members.length} SYSTEMS</div><div class="group-verdict">${title}</div>${members.map((m,i)=>`<div class="group-member"><span>HUMAN ${String(i+1).padStart(2,'0')} · ${esc(m.id)}</span><span>${esc(m.code||'HX-????')}</span></div>`).join('')}<h3>SYSTEM ANALYSIS</h3><p>Dominant group trait: ${esc(top.n)} (${top.v}/100 average).</p><p>Group planning: ${avg.plan>60?'Over-engineered': 'Unclear but optimistic'} · Decision-making: ${avg.over>60?'Under review':'Operational-ish'} · Spontaneous adventures: ${avg.spont>60?'Highly likely':'Requires approval'}.</p><p class="muted">${chaos?'Nobody is fully in charge. This is now a feature.':'A suspiciously organised collection of humans.'}</p></div>`;
  };
  $('copyMyLink').onclick=()=>{if(!currentResult()){alert('Run the main diagnostic first.');return;}copyText(reportUrl());};
  $('compareStart').addEventListener('click',()=>{if(extrasState.shared){const shared=extrasState.shared;setTimeout(()=>{if(currentResult())renderCompatibility(currentResult(),shared,$('compatOutput'));},500);}});
  document.querySelectorAll('[data-extra]').forEach(b=>b.addEventListener('click',()=>runExtra(b.dataset.extra)));
  // If a shared result was opened directly, retain it for the compatibility workflow.
  if(location.hash.startsWith('#compare=')){extrasState.shared=decodeResult(location.hash.slice(9));}
})();
