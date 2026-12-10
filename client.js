// ---------- Geometry Study client ----------
var BACKEND=/*__BACKEND__*/'';

// ---- tiny helpers ----
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function fmtDur(sec){sec=Math.max(0,Math.round(sec));if(sec<60)return sec+' sec';var m=Math.round(sec/60);if(m<60)return m+' min';var h=Math.floor(m/60);return h+'h '+(m%60)+'m';}
function fmtClock(sec){sec=Math.max(0,Math.floor(sec));var m=Math.floor(sec/60);return m+':'+('0'+(sec%60)).slice(-2);}
function etDate(){try{return new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});}catch(e){return new Date().toISOString().slice(0,10);}}
// ---- v2 helpers: answer checking + smooth-scroll following ----
// Typed answers are compared leniently: "3/2", "1.5", " 3 / 2 " all match.
function normStr(s){return String(s==null?'':s).toLowerCase().replace(/−/g,'-').replace(/\s+/g,'').replace(/°/g,'');}
function parseNum(s){
  s=normStr(s);
  if(/^-?\d+(\.\d+)?$/.test(s))return parseFloat(s);
  var m=s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if(m&&parseFloat(m[2])!==0)return parseFloat(m[1])/parseFloat(m[2]);
  return null;
}
function ansEqual(given,correct){
  var a=parseNum(given),b=parseNum(correct);
  if(a!==null&&b!==null)return Math.abs(a-b)<1e-9;
  return normStr(given)===normStr(correct);
}
// An MC answer is offered as a type-in ("exact") question only when it is
// short and purely numeric/coordinate-like — never an equation or a phrase.
function typeable(s){return typeof s==='string'&&s.length<=16&&/^[-−\d\s.,()/]+$/.test(s);}
// Smooth-scroll the nearest scrolling container so el is visible — this is
// what makes the page follow the work as it goes down.
function scrollFollow(el,block){
  if(!el)return;
  setTimeout(function(){try{el.scrollIntoView({behavior:'smooth',block:block||'end'});}catch(e){try{el.scrollIntoView();}catch(e2){}}},40);
}
// ---- worked-solution player ----
// A work step is a string, or {t:'line', op:'− 15 from both sides'} (an
// operation pill), or {t:'line', why:'Vertical Angles Theorem'} (a reason
// pill), or {note:'a side comment'}. Lines reveal one at a time on ruled
// notebook paper, and the view scrolls to follow the newest line.
var WP=null;
function workLineEl(step){
  if(typeof step==='string')step={t:step};
  var row=document.createElement('div');row.className='wline';
  if(step.note&&!step.t){row.classList.add('wnote');row.style.display='block';row.textContent=step.note;return row;}
  var l=document.createElement('span');l.className='wl hand';l.textContent=step.t||'';row.appendChild(l);
  if(step.op){var o=document.createElement('span');o.className='wop';o.textContent=step.op;row.appendChild(o);}
  else if(step.why){var w=document.createElement('span');w.className='why2';w.textContent=step.why;row.appendChild(w);}
  return row;
}
function workSetup(host,work,btn){
  workStopTimer();
  host.innerHTML='';host.classList.add('workpaper');host.style.display='';
  var title=document.createElement('div');title.className='wp-title';title.textContent='Worked solution';host.appendChild(title);
  var els=[];
  work.forEach(function(s){var el=workLineEl(s);host.appendChild(el);els.push(el);});
  WP={els:els,idx:-1,timer:null,btn:btn||null};
}
function workStopTimer(){if(WP&&WP.timer){clearInterval(WP.timer);WP.timer=null;}}
function workRevealNext(){
  if(!WP||WP.idx>=WP.els.length-1)return false;
  WP.idx++;WP.els[WP.idx].classList.add('show');
  scrollFollow(WP.els[WP.idx]);
  return WP.idx<WP.els.length-1;
}
function workBtnDone(){
  if(WP&&WP.btn){WP.btn.textContent='Work shown';WP.btn.disabled=true;}
}
function workPause(){
  workStopTimer();
  if(!WP)return;
  if(WP.idx>=WP.els.length-1){workBtnDone();}
  else if(WP.btn){WP.btn.textContent='Keep going';}
}
function workToggle(){
  if(!WP&&typeof WP_PEND!=='undefined'&&WP_PEND){workSetup($('workbox'),WP_PEND,$('showwork'));WP_PEND=null;}
  if(!WP)return;
  if(WP.timer){workPause();return;}
  if(WP.idx>=WP.els.length-1)return;
  if(WP.btn)WP.btn.textContent='Pause';
  if(!workRevealNext()){workPause();return;}
  WP.timer=setInterval(function(){if(!workRevealNext())workPause();},1000);
}
function workShowAll(){
  if(!WP&&typeof WP_PEND!=='undefined'&&WP_PEND){workSetup($('workbox'),WP_PEND,$('showwork'));WP_PEND=null;}
  if(!WP)return;
  workStopTimer();
  while(WP.idx<WP.els.length-1){WP.idx++;WP.els[WP.idx].classList.add('show');}
  if(WP.els.length)scrollFollow(WP.els[WP.els.length-1]);
  workBtnDone();
}

// ---- screens ----
function show(id){
  var els=document.querySelectorAll('.screen');
  for(var i=0;i<els.length;i++)els[i].classList.remove('on');
  $(id).classList.add('on');
}

// ---- routing ----
// Every screen is a hash route (#/concepts, #/board, ...) so each menu
// option is its own page and the browser's back button moves between
// them like a normal site. Navigation functions call nav('<route>')
// when invoked from the UI; the router sets IN_ROUTE and calls them
// back to actually render, so call sites never change.
var IN_ROUTE=false;
var ROUTE_STACK=[];
var SESSION_REQ=null; // {pool,title} for a practice session waiting on its route
var DONE_OK=false;    // s-done is only reachable right after a session ends

function nav(path){
  var h='#/'+path;
  if(location.hash===h){route();}
  else{location.hash=h;}
}
function replaceNav(path){
  var h='#/'+path;
  if(location.hash===h){route();return;}
  location.replace(h);
}
// "Up" navigation to a parent screen (All concepts, Done, finishing
// sign-up). If the parent is where we just came from, go back to it;
// otherwise swap the current history entry for it. Up navigation never
// pushes: pushing an up-target is what trapped people in two-page
// loops where the browser back button bounced between the same two
// screens forever (recap <-> All concepts, done <-> home, ...).
function goUp(path){
  var t='#/'+path;
  if(ROUTE_STACK.length>1&&ROUTE_STACK[ROUTE_STACK.length-2]===t){goBack();return;}
  if(ROUTE_STACK.length&&ROUTE_STACK[ROUTE_STACK.length-1]===t){route();return;}
  if(ROUTE_STACK.length)ROUTE_STACK[ROUTE_STACK.length-1]=t;
  location.replace(t);
}
function parseHash(){
  var h=(location.hash||'').replace(/^#\/?/,'');
  var parts=h.split('/');
  return {name:parts[0]||'',arg:parts.slice(1).join('/')||''};
}
function goBack(){
  // In-app back: walk the app's own route stack instead of the browser
  // history. history.back() is broken inside the Apps Script mirror's
  // sandboxed frame (the wrapper writes the page with document.write,
  // so history.back() unloads the app to about:blank instead of
  // stepping back through the in-app pages). Manual navigation keeps
  // every in-app back button working everywhere.
  if(ROUTE_STACK.length>1){ROUTE_STACK.pop();}
  var prev=ROUTE_STACK.length?ROUTE_STACK[ROUTE_STACK.length-1]:'#/';
  if(location.hash===prev){route();}
  else{location.replace(prev);}
}
window.addEventListener('hashchange',function(){route();});
function route(){
  var r=parseHash();
  var cur='#/'+(r.name+(r.arg?'/'+r.arg:''));
  if(ROUTE_STACK.length>1&&ROUTE_STACK[ROUTE_STACK.length-2]===cur){ROUTE_STACK.pop();}
  else if(ROUTE_STACK[ROUTE_STACK.length-1]!==cur){ROUTE_STACK.push(cur);}
  var wasPractice=$('s-practice').classList.contains('on');
  if(r.name!=='waiting')stopWaitPoll();
  IN_ROUTE=true;
  try{
    switch(r.name){
      case '': show('s-home'); break;
      case 'signup': show('s-signin'); break;
      case 'verify': if(PENDING_NAME){showVerify(PENDING_NAME);}else{replaceNav('signup');} break;
      case 'waiting':
        if(WAIT_NAME){$('waitname').textContent=WAIT_NAME;$('waitstatus').textContent='Checking…';show('s-waiting');startWaitPoll();}
        else{replaceNav('signup');}
        break;
      case 'unit': startCurrentUnit(); break;
      case 'topics': showCustom(); break;
      case 'concepts': showConcepts(); break;
      case 'concept':
        if(r.arg&&TOPICS[r.arg]){openConcept(r.arg);}
        else{replaceNav('concepts');}
        break;
      case 'recap':
        if(RC.id&&TOPICS[RC.id]&&TOPICS[RC.id].recap){renderRecapScreen();}
        else{replaceNav('concepts');}
        break;
      case 'assignments': showAssign(); break;
      case 'archive': showArchive(); break;
      case 'board': openBoard(); break;
      case 'mastery': if(masteryAllowed()){openMastery();}else{replaceNav('');} break;
      case 'practice':
        // A pending session request always wins: it means the user just
        // tapped a practice entry point, even if a stale session object
        // is still around from earlier navigation.
        if(SESSION_REQ){var q=SESSION_REQ;SESSION_REQ=null;startPractice(q.pool,q.title,q.focus);}
        else if(PR){show('s-practice');}
        else{replaceNav('');}
        break;
      // DONE_OK is consumed on arrival: the done screen can never be
      // re-entered later (back/forward) with a stale session's stats.
      case 'done': if(DONE_OK){DONE_OK=false;show('s-done');}else{replaceNav('');} break;
      default: replaceNav('');
    }
  }finally{IN_ROUTE=false;}
  // Leaving a practice session with the browser buttons ends it quietly;
  // the time already practiced still counts (it flushes below).
  if(wasPractice&&r.name!=='practice'&&r.name!=='unit'&&PR){flushTime(false);PR=null;}
  window.scrollTo(0,0);
}

// ---- backend API: JSONP (Apps Script web apps don't send CORS headers) ----
function api(action,params,cb){
  if(!BACKEND){if(cb)cb({ok:false,error:'no backend'});return;}
  var c='gscb'+Math.random().toString(36).slice(2);
  var done=false,s=document.createElement('script');
  function fin(d){if(done)return;done=true;try{delete window[c];}catch(e){}if(s.parentNode)s.parentNode.removeChild(s);if(cb)cb(d||{ok:false});}
  window[c]=fin;
  s.onerror=function(){fin({ok:false,error:'network'});};
  setTimeout(function(){fin({ok:false,error:'timeout'});},15000);
  var q='action='+encodeURIComponent(action)+'&callback='+encodeURIComponent(c);
  for(var k in params){q+='&'+encodeURIComponent(k)+'='+encodeURIComponent(params[k]==null?'':params[k]);}
  s.src=BACKEND+'?'+q;
  document.body.appendChild(s);
}

// ---- identity ----
var ME=null;
try{ME=JSON.parse(localStorage.getItem('gs_me')||'null');}catch(e){ME=null;}
function getDeviceId(){
  var d=null;try{d=localStorage.getItem('gs_dev');}catch(e){}
  if(!d){d='d'+Math.random().toString(36).slice(2)+Date.now().toString(36);try{localStorage.setItem('gs_dev',d);}catch(e){}}
  return d;
}
function saveMe(){try{localStorage.setItem('gs_me',JSON.stringify(ME));}catch(e){}}
function renderIdLine(){
  var el=$('idline');if(!el)return;
  if(ME&&ME.token){var sw=$('signinwrap');if(sw)sw.remove();
    el.innerHTML='You\'re on the leaderboard as <b>'+esc(ME.name)+'</b> — your practice time and correct answers count. Which topics you get right or wrong is saved too (just right/wrong, never what you typed).';}
  else{el.innerHTML='';var w=$('signinwrap');if(w)w.remove();
    var b=document.createElement('button');b.id='signinwrap';b.className='btn sec';b.textContent='Get on the leaderboard — no email needed';b.onclick=function(){nav('signup');};
    el.parentNode.insertBefore(b,el.nextSibling);}
  renderMasteryCard();
}

// ---- sign-up flow ----
// Display name format: "First L."  Same-name variant: "First LM." (middle initial).
function displayName(first,lastI,midI){
  return first+' '+lastI.toUpperCase()+(midI?midI.toUpperCase():'')+'.';
}
function submitSignin(){
  var f=($('fname').value||'').trim().replace(/\s+/g,' ');
  var li=($('lini').value||'').trim();
  var mi=($('midini').value||'').trim();
  var err=$('signinerr');
  if(!/^[A-Za-z][A-Za-z'\-]{0,14}$/.test(f)){err.textContent='Enter your first name.';return;}
  if(!/^[A-Za-z]$/.test(li)){err.textContent='Enter your last initial.';return;}
  if(mi&&!/^[A-Za-z]$/.test(mi)){err.textContent='Middle initial must be a single letter.';return;}
  err.textContent='';
  var name=displayName(f,li,mi);
  var btn=$('signinbtn');btn.disabled=true;
  api('checkName',{name:name},function(d){
    btn.disabled=false;
    if(!d||!d.ok){err.textContent='Could not reach the leaderboard server. Practice still works.';return;}
    if(!d.registered){doRegister(name);}
    else if(ME&&ME.name===name&&ME.token){finishSignup();}
    else{showVerify(name);}
  });
}
function doRegister(name){
  var err=$('signinerr');var btn=$('signinbtn');btn.disabled=true;
  api('register',{name:name,deviceId:getDeviceId()},function(d){
    btn.disabled=false;
    if(d&&d.ok){ME={name:name,token:d.token,deviceId:getDeviceId()};saveMe();renderIdLine();checkJoins();finishSignup();}
    else if(d&&d.error==='taken'){showVerify(name);}
    else{err.textContent='That did not go through — try again.';}
  });
}
var PENDING_NAME='';
function showVerify(name){
  PENDING_NAME=name;
  if(!IN_ROUTE){nav('verify');return;}
  $('verifyname').textContent=name;show('s-verify');
}
// Leaving the sign-up flow for home: an up move, never a push — and
// the flow's transient state is cleared, so back/forward can never
// land on a live verify/waiting screen again (the waiting screen used
// to re-approve and bounce you forward to home by itself).
function finishSignup(){
  WAIT_NAME='';PENDING_NAME='';stopWaitPoll();
  goUp('');
}
// "That's me": create a join request; the account owner's device approves.
function imOwner(){
  api('requestJoin',{name:PENDING_NAME,deviceId:getDeviceId()},function(d){
    if(d&&d.ok&&d.status==='approved'&&d.token){
      // device was already approved on this account earlier
      ME={name:PENDING_NAME,token:d.token,deviceId:getDeviceId()};saveMe();renderIdLine();checkJoins();finishSignup();return;
    }
    WAIT_NAME=PENDING_NAME;
    nav('waiting');
  });
}
function notOwner(){
  // show the middle-initial field so a different person can sign up separately
  $('midwrap').style.display='';
  $('signinerr').textContent='';
  PENDING_NAME='';
  replaceNav('signup');
}
var WAIT_NAME='', _waitPoll=null;
function startWaitPoll(){
  stopWaitPoll();
  _waitPoll=setInterval(function(){
    if(!WAIT_NAME)return;
    api('joinStatus',{name:WAIT_NAME,deviceId:getDeviceId()},function(d){
      if(!d||!d.ok)return;
      if(d.status==='approved'&&d.token){
        var nm=WAIT_NAME;
        ME={name:nm,token:d.token,deviceId:getDeviceId()};saveMe();renderIdLine();checkJoins();finishSignup();
      }else if(d.status==='denied'){
        stopWaitPoll();
        $('waitstatus').innerHTML='Request denied. If that was a mistake, ask them to approve it next time you are together, then <a href="#" onclick="imOwner();return false;" style="color:#1d4ed8">re-request</a>.';
      }
    });
  },8000);
}
function stopWaitPoll(){if(_waitPoll){clearInterval(_waitPoll);_waitPoll=null;}}
function cancelWait(){stopWaitPoll();WAIT_NAME='';PENDING_NAME='';goUp('');}

// ---- account-owner join approvals ----
// The account owner's device checks for pending join requests on open
// and every minute, and can approve/deny them.
function checkJoins(){
  if(!ME||!ME.token||!BACKEND)return;
  api('pendingJoins',{token:ME.token,deviceId:getDeviceId()},function(d){
    var box=$('joinbanner');
    if(!d||!d.ok||!d.pending||!d.pending.length){if(box)box.style.display='none';return;}
    var h='<div class="t">Join requests</div>';
    d.pending.forEach(function(r){
      h+='<div style="margin:8px 0">A new device wants to join your account <span class="bsub">(requested '+esc(r.created)+')</span><br>'
        +'<button class="btn small" onclick="resolveJoin(\''+esc(r.deviceId)+'\',\'approve\')">Approve</button> '
        +'<button class="btn small" onclick="resolveJoin(\''+esc(r.deviceId)+'\',\'deny\')">Deny</button></div>';
    });
    box.innerHTML=h;box.style.display='';
  });
}
function resolveJoin(reqDeviceId,decision){
  api('resolveJoin',{token:ME.token,deviceId:getDeviceId(),reqDeviceId:reqDeviceId,decision:decision},function(){checkJoins();});
}
setInterval(function(){checkJoins();},60000);

// ---- topic pools ----
function allSlugs(){return (MANIFEST.active||[]).concat(MANIFEST.archive||[]);}
function topicIdsForUnit(unit){return allSlugs().filter(function(s){var t=TOPICS[s];return t&&t.units&&t.units.indexOf(unit)>=0;});}
function currentPool(){return topicIdsForUnit(MANIFEST.currentUnit||'');}

// ---- modes ----
function startCurrentUnit(){
  if(!IN_ROUTE){nav('unit');return;}
  var pool=currentPool();
  if(!pool.length){
    $('nounittitle').textContent='Unit '+MANIFEST.currentUnit+' — Current Unit';
    $('nounitmsg').textContent='No Unit '+MANIFEST.currentUnit+' topics yet — new topics are added here as the unit is posted.';
    show('s-nounit');return;
  }
  startPractice(pool,'Current Unit');
}
function showCustom(){
  if(!IN_ROUTE){nav('topics');return;}
  var box=$('topicchecks');box.innerHTML='';
  allSlugs().forEach(function(s){
    var t=TOPICS[s];if(!t)return;
    var l=document.createElement('label');l.className='chk';
    var c=document.createElement('input');c.type='checkbox';c.value=s;c.checked=true;
    var sp=document.createElement('span');sp.textContent=t.name;
    l.appendChild(c);l.appendChild(sp);box.appendChild(l);
  });
  show('s-custom');
}
function startCustom(){
  var sel=[];
  var boxes=$('topicchecks').querySelectorAll('input[type=checkbox]');
  for(var i=0;i<boxes.length;i++)if(boxes[i].checked)sel.push(boxes[i].value);
  if(!sel.length){$('customerr').textContent='Pick at least one topic.';return;}
  $('customerr').textContent='';
  startPractice(sel,'Your Topics');
}
function showConcepts(){
  if(!IN_ROUTE){nav('concepts');return;}
  var box=$('conceptlist');box.innerHTML='';
  allSlugs().forEach(function(s){
    var t=TOPICS[s];if(!t)return;
    var b=document.createElement('button');b.className='listrow';
    b.innerHTML='<span class="grow"><span class="t">'+esc(t.name)+'</span><br><span class="d">step-by-step recap + practice</span></span><span class="chev">&rsaquo;</span>';
    (function(id){b.onclick=function(){openConcept(id);};})(s);
    box.appendChild(b);
  });
  show('s-concepts');
}
function showAssign(){
  if(!IN_ROUTE){nav('assignments');return;}
  var box=$('assignlist');box.innerHTML='';
  (MANIFEST.assignmentSets||[]).forEach(function(set){
    var ids=(set.topics||[]).filter(function(s){return TOPICS[s];});
    var b=document.createElement('button');b.className='listrow';
    var names=ids.map(function(s){return TOPICS[s].name;}).join(' · ');
    if(!ids.length){
      b.disabled=true;b.style.opacity='.5';b.style.cursor='default';
      b.innerHTML='<span class="grow"><span class="t">'+esc(set.name)+'</span><br><span class="d">No problems posted yet</span></span>';
    }else{
      b.innerHTML='<span class="grow"><span class="t">'+esc(set.name)+'</span><br><span class="d">'+esc(names)+'</span></span><span class="chev">&rsaquo;</span>';
      (function(pool,name){b.onclick=function(){startPractice(pool,name);};})(ids,set.name);
    }
    box.appendChild(b);
  });
  show('s-assign');
}
function showArchive(){
  if(!IN_ROUTE){nav('archive');return;}
  var box=$('archivelist');box.innerHTML='';
  var slugs=MANIFEST.archive||[];
  if(!slugs.length){box.innerHTML='<p class="sub">Nothing here yet — topics from past units will show up here.</p>';}
  slugs.forEach(function(s){
    var t=TOPICS[s];if(!t)return;
    var b=document.createElement('button');b.className='listrow';
    b.innerHTML='<span class="grow"><span class="t">'+esc(t.name)+'</span><br><span class="d">Unit '+(t.units||[]).join(', ')+'</span></span><span class="chev">&rsaquo;</span>';
    (function(id,name){b.onclick=function(){startPractice([id],name);};})(s,t.name);
    box.appendChild(b);
  });
  show('s-archive');
}

// ---- concepts + notebook recap ----
// The recap is one continuous notebook page: steps stack downward, and
// each step's worked example is written out line by line (like a person
// working down the page) while the view smooth-scrolls to follow.
var RC={id:null,chunks:[],pos:-1};
function openConcept(id){
  if(!IN_ROUTE){RC.id=id;nav('concept/'+id);return;}
  RC.id=id;
  var t=TOPICS[id];
  $('conceptname').textContent=t.name;
  $('conceptdesc').textContent=t.recap?t.recap.intro:'';
  show('s-concept');
}
function startRecap(id){
  RC.id=id;
  if(!IN_ROUTE){nav('recap');return;}
  renderRecapScreen();
}
// A recap step's example lines: 'a → b → c' chains are split so each
// stage of the work lands on its own line of the notebook.
function recapLines(step){
  var out=[];
  (step.ex||[]).forEach(function(line){
    if(line.indexOf(' → ')>-1){line.split(' → ').forEach(function(seg){out.push(seg.trim());});}
    else out.push(line);
  });
  return out;
}
function renderRecapScreen(){
  var old=$('tryone');if(old)old.remove();
  var t=TOPICS[RC.id];if(!t||!t.recap)return;
  var r=t.recap;
  $('recaptitle').textContent=r.title;
  $('recapintro').textContent=r.intro;
  var nb=$('nb');nb.innerHTML='';nb.scrollTop=0;
  RC.chunks=[];RC.pos=-1;
  r.steps.forEach(function(s,i){
    RC.chunks.push({k:'head',i:i});
    recapLines(s).forEach(function(L){RC.chunks.push({k:'line',t:L});});
  });
  var b=$('recapnext');b.style.display='';b.textContent='Start the recap →';
  show('s-recap');
}
function recapNext(){
  var t=TOPICS[RC.id];if(!t||!t.recap)return;
  var r=t.recap;
  RC.pos++;
  if(RC.pos>=RC.chunks.length){recapTryOne();return;}
  var c=RC.chunks[RC.pos],nb=$('nb');
  if(c.k==='head'){
    var s=r.steps[c.i];
    var d=document.createElement('div');d.className='wstep';
    d.innerHTML='<div class="wnum">Step '+(c.i+1)+' of '+r.steps.length+'</div><h3>'+esc(s.h)+'</h3><div class="wbody">'+esc(s.body)+'</div>';
    nb.appendChild(d);
    scrollFollow(d,'nearest');
  }else{
    var el=workLineEl(c.t);nb.appendChild(el);
    requestAnimationFrame(function(){el.classList.add('show');});
    scrollFollow(el);
  }
  var nxt=RC.chunks[RC.pos+1];
  $('recapnext').textContent=!nxt?'Try one →':(nxt.k==='head'?'Next step →':'Next line →');
}
// End of the recap: one real generated problem (multiple choice, or
// type-in when the answer is a short numeric one), answered and checked,
// with the worked solution available — then clear exits.
var TRY=null;
function recapTryOne(){
  var t=TOPICS[RC.id];
  var p=t.generate();
  $('recapnext').style.display='none';
  var old=$('tryone');if(old)old.remove();
  var tg=document.createElement('div');tg.id='tryone';tg.className='card';
  tg.innerHTML='<span class="tag">'+esc(t.tag)+'</span><div class="wp-title" style="line-height:1.4;margin-bottom:6px">Try one</div><div id="tqtext" style="font-size:18px;line-height:1.5"></div><div id="tzone"></div><div id="tfeed" style="min-height:26px;text-align:center;font-weight:600;margin:8px 0 2px"></div><div id="twork"></div><div id="tafter" style="display:none"><button class="btn big" onclick="startPractice([RC.id],TOPICS[RC.id].name)">Practice this concept</button><button class="btn sec" onclick="recapTryOne()">Try another one</button><button class="btn sec" onclick="goUp(\'concepts\')">All concepts</button></div>';
  var nb=$('nb');nb.parentNode.insertBefore(tg,nb.nextSibling);
  scrollFollow(tg,'nearest');
  TRY={p:p,answered:false};
  $('tqtext').textContent=p.q;
  var zone=$('tzone');zone.innerHTML='';
  if(typeable(p.choices[p.answer])&&Math.random()<0.35){
    TRY.kind='exact';
    var row=document.createElement('div');row.className='exactrow';
    row.innerHTML='<input type="text" id="texact" placeholder="Type your answer" autocomplete="off"><button class="btn" id="tcheck">Check</button>';
    zone.appendChild(row);
    $('tcheck').onclick=tryExact;
    $('texact').addEventListener('keydown',function(e){if(e.key==='Enter')tryExact();});
  }else{
    TRY.kind='mc';
    var box=document.createElement('div');box.className='answers';box.id='tanswers';
    p.choices.forEach(function(c,i){
      var b=document.createElement('button');b.className='btn';b.textContent=c;
      b.onclick=function(){tryMC(i);};
      box.appendChild(b);
    });
    zone.appendChild(box);
  }
}
function tryFinish(ok){
  var p=TRY.p;TRY.answered=true;
  logAttempt(RC.id,TRY.kind,ok,p.concept);
  var f=$('tfeed');
  if(ok){f.textContent='Correct.';f.style.color='#15803d';}
  else{f.textContent='Not quite — the answer is '+p.choices[p.answer]+'.';f.style.color='#b91c1c';}
  if(p.work&&p.work.length){
    var host=$('twork');
    var btn=document.createElement('button');btn.className='btn sec';btn.textContent='Show the work';
    host.appendChild(btn);
    var paper=document.createElement('div');paper.style.display='none';
    host.appendChild(paper);
    btn.onclick=function(){workSetup(paper,p.work,btn);workToggle();};
  }
  $('tafter').style.display='';
  scrollFollow($('tafter'));
}
function tryMC(i){
  if(!TRY||TRY.answered)return;
  var p=TRY.p;
  var btns=$('tanswers').querySelectorAll('.btn');
  for(var j=0;j<btns.length;j++)btns[j].disabled=true;
  btns[p.answer].classList.add('right');
  if(i!==p.answer)btns[i].classList.add('wrongpick');
  tryFinish(i===p.answer);
}
function tryExact(){
  if(!TRY||TRY.answered)return;
  var inp=$('texact');var v=(inp.value||'').trim();if(!v)return;
  inp.disabled=true;
  var ok=ansEqual(v,TRY.p.choices[TRY.p.answer]);
  inp.classList.add(ok?'rightin':'wrongin');
  tryFinish(ok);
}


// ---- practice engine: four question formats ----
// Multiple choice (the classic), exact (type the answer in), flashcards
// (vocabulary, tap to flip, self-graded), and prove (build a short proof
// by picking the reason for each step). Any format can be followed by a
// worked solution on notebook paper when the generator provides one.
var PR=null; // {pool,title,focus,answered,correct,elapsed,flushedSecs,flushedCorrect,current}
// focus (optional): [{topic,concept}] — aim only at these concepts (Weak Spots)
function startPractice(topicIds,title,focus){
  topicIds=topicIds.filter(function(s){return TOPICS[s];});
  if(!topicIds.length)return;
  if(!IN_ROUTE){SESSION_REQ={pool:topicIds,title:title,focus:focus||null};nav('practice');return;}
  PR={pool:topicIds,title:title,focus:focus||null,answered:0,correct:0,elapsed:0,flushedSecs:0,flushedCorrect:0,current:null};
  $('prtitle').innerHTML='<b>'+esc(title)+'</b>';
  show('s-practice');
  adaptStart();
  nextQ();
}
var WP_PEND=null; // worked solution waiting for the "Show the work" tap
function nextQ(){
  workStopTimer();WP=null;WP_PEND=null;
  var wb=$('workbox');wb.style.display='none';wb.innerHTML='';wb.classList.remove('workpaper');
  $('workbtns').style.display='none';
  var sw=$('showwork');sw.disabled=false;sw.textContent='Show the work';
  $('feed').textContent='';$('feed').className='';
  $('prnext').style.display='none';
  // Adaptive (see adaptAim): aim at one concept. Otherwise any topic in the
  // pool, in the usual mix of formats.
  var aim=adaptAim(),c=aim&&aim.concept;
  var tid=aim?aim.topic:PR.pool[Math.floor(Math.random()*PR.pool.length)];
  var t=TOPICS[tid];
  var tagged=!!c&&c!=='vocab'&&c!==tid; // one of the topic's declared concepts
  $('ptag').textContent=aim?t.tag+' · '+conceptLabel(tid,c):t.tag;
  if(!tagged&&c!=='vocab'&&t.generateProve&&Math.random()<0.35){
    var pv=t.generateProve();
    PR.current={kind:'prove',pv:pv,step:0,clean:true,p:null};
    renderProve(pv);
  }else if(c==='vocab'||(!c&&t.vocab&&t.vocab.length&&Math.random()<0.3)){
    var v=t.vocab[Math.floor(Math.random()*t.vocab.length)];
    PR.current={kind:'flash',v:v,p:null};
    renderFlash(t,v);
  }else{
    var p=tagged?generateFor(t,c):t.generate();
    $('qtext').textContent=p.q;
    if(typeable(p.choices[p.answer])&&Math.random()<0.35){
      PR.current={kind:'exact',p:p};
      renderExact();
    }else{
      PR.current={kind:'mc',p:p};
      renderMC(p);
    }
  }
  PR.current.topic=tid;
  updatePrStats();
  var sc=$('s-practice');if(sc)sc.scrollTo({top:0,behavior:'smooth'});
}
function completeQuestion(ok,answerText,noMsg){
  var cur=PR.current;if(!cur)return;PR.current=null;
  var concept=cur.kind==='flash'?'vocab':(cur.p||cur.pv||{}).concept;
  PR.answered++;if(ok)PR.correct++;
  logAttempt(cur.topic,cur.kind,ok,concept);
  adaptRecord(cur.topic,concept,ok);
  var f=$('feed');
  if(answerText){f.textContent=ok?'Correct.':'Not quite — the answer is '+answerText+'.';}
  else{f.textContent=ok?'Correct.':(noMsg||'Not quite.');}
  f.className=ok?'ok':'no';
  if(cur.p&&cur.p.work&&cur.p.work.length){
    WP_PEND=cur.p.work;
    $('workbtns').style.display='flex';
    var b=$('showwork');b.disabled=false;b.textContent='Show the work';
  }
  $('prnext').style.display='';
  updatePrStats();
  scrollFollow($('prnext'),'nearest');
}
// -- multiple choice --
function renderMC(p){
  var zone=$('qzone');zone.innerHTML='';
  var box=document.createElement('div');box.className='answers';box.id='answers';
  p.choices.forEach(function(c,i){
    var b=document.createElement('button');b.className='btn';b.textContent=c;
    b.onclick=function(){answerMC(i);};
    box.appendChild(b);
  });
  zone.appendChild(box);
}
function answerMC(i){
  var cur=PR.current;if(!cur||cur.kind!=='mc')return;
  var p=cur.p;
  var btns=$('answers').querySelectorAll('.btn');
  for(var j=0;j<btns.length;j++)btns[j].disabled=true;
  btns[p.answer].classList.add('right');
  if(i!==p.answer)btns[i].classList.add('wrongpick');
  completeQuestion(i===p.answer,p.choices[p.answer]);
}
// -- exact (typed) answers --
function renderExact(){
  var zone=$('qzone');zone.innerHTML='';
  var row=document.createElement('div');row.className='exactrow';
  row.innerHTML='<input type="text" id="exactin" placeholder="Type your answer" autocomplete="off"><button class="btn" id="exactbtn">Check</button>';
  zone.appendChild(row);
  $('exactbtn').onclick=answerExact;
  $('exactin').addEventListener('keydown',function(e){if(e.key==='Enter')answerExact();});
}
function answerExact(){
  var cur=PR.current;if(!cur||cur.kind!=='exact')return;
  var inp=$('exactin');var v=(inp.value||'').trim();if(!v)return;
  inp.disabled=true;
  var p=cur.p;
  var ok=ansEqual(v,p.choices[p.answer]);
  inp.classList.add(ok?'rightin':'wrongin');
  completeQuestion(ok,p.choices[p.answer]);
}
// -- flashcards --
function renderFlash(t,v){
  $('qtext').textContent='Flashcard — tap the card to flip it, then grade yourself honestly.';
  var zone=$('qzone');zone.innerHTML='';
  var wrap=document.createElement('div');wrap.className='flashwrap';
  var fl=document.createElement('div');fl.className='flash';
  fl.innerHTML='<div class="face front"><div class="flabel">'+esc(t.tag)+' · vocabulary</div><div class="ftext big"></div><div class="flabel" style="margin:10px 0 0">tap to flip</div></div><div class="face back"><div class="flabel">what it means</div><div class="ftext"></div></div>';
  fl.querySelector('.front .ftext').textContent=v.f;
  fl.querySelector('.back .ftext').textContent=v.b;
  fl.onclick=function(){
    if(fl.classList.contains('flipped'))return;
    fl.classList.add('flipped');
    var g=document.createElement('div');g.className='gradebtns';g.id='gradebtns';
    g.innerHTML='<button class="btn" id="gknow">Got it</button><button class="btn sec" id="gstill">Still learning</button>';
    zone.appendChild(g);
    $('gknow').onclick=function(){gradeFlash(true);};
    $('gstill').onclick=function(){gradeFlash(false);};
  };
  wrap.appendChild(fl);zone.appendChild(wrap);
}
function gradeFlash(know){
  var cur=PR.current;if(!cur||cur.kind!=='flash')return;
  var g=$('gradebtns');if(g)g.remove();
  completeQuestion(know,null,know?null:'No problem — that card will keep coming around.');
}
// -- prove: pick the reason for each step of a short proof --
function renderProve(pv){
  $('qtext').textContent=pv.q;
  var zone=$('qzone');zone.innerHTML='';
  var tbl=document.createElement('div');tbl.className='proof';
  pv.steps.forEach(function(s,i){
    var row=document.createElement('div');row.className='prow';
    row.innerHTML='<div class="pstmt"><span class="pno">'+(i+1)+'.</span>'+esc(s.text)+'</div><div class="preason" id="preason'+i+'">?</div>';
    tbl.appendChild(row);
  });
  zone.appendChild(tbl);
  var opts=document.createElement('div');opts.className='ropts';opts.id='ropts';
  zone.appendChild(opts);
  proveStepUI();
}
function proveStepUI(){
  var cur=PR.current;if(!cur||cur.kind!=='prove')return;
  var pv=cur.pv,i=cur.step;
  var cell=$('preason'+i);if(!cell)return;
  cell.textContent='Pick the reason →';cell.classList.add('active');
  var box=$('ropts');box.innerHTML='';
  var label=document.createElement('div');
  label.style.cssText='width:100%;font-size:13px;font-weight:700;letter-spacing:.5px;color:var(--mut);text-transform:uppercase';
  label.textContent='Why is step '+(i+1)+' true?';
  box.appendChild(label);
  pv.steps[i].options.forEach(function(o,oi){
    var b=document.createElement('button');b.className='ropt';b.textContent=o;
    b.onclick=function(){provePick(oi,b);};
    box.appendChild(b);
  });
  scrollFollow(box,'nearest');
}
function provePick(oi,btn){
  var cur=PR.current;if(!cur||cur.kind!=='prove')return;
  var pv=cur.pv,i=cur.step,s=pv.steps[i];
  var cell=$('preason'+i);
  if(oi===s.answer){
    btn.classList.add('right');
    var btns=$('ropts').querySelectorAll('.ropt');
    for(var j=0;j<btns.length;j++)btns[j].disabled=true;
    cell.textContent=s.options[s.answer];cell.classList.remove('active');cell.classList.add('done');
    cur.step++;
    if(cur.step>=pv.steps.length){
      $('ropts').innerHTML='';
      completeQuestion(cur.clean,null,cur.clean?null:'Proof finished — a couple of reasons needed a second try. The finished proof is above.');
    }else{
      setTimeout(proveStepUI,380);
    }
  }else{
    cur.clean=false;
    btn.classList.add('wrongpick');btn.disabled=true;
    cell.textContent='Not that one — try again';cell.classList.remove('active');cell.classList.add('miss');
  }
}
function updatePrStats(){
  $('prstats').textContent='Answered '+PR.answered+' · Correct '+PR.correct;
  $('prtime').textContent=fmtClock(PR.elapsed);
}
function endPractice(){
  workStopTimer();
  flushTime(false);
  flushAttempts(false);
  var pct=PR&&PR.answered?Math.round(100*PR.correct/PR.answered):0;
  $('donestats').innerHTML=
    '<div class="stat"><span>Questions answered</span><b>'+(PR?PR.answered:0)+'</b></div>'+
    '<div class="stat"><span>Correct</span><b>'+(PR?PR.correct:0)+' ('+pct+'%)</b></div>'+
    '<div class="stat"><span>Time practiced</span><b>'+fmtDur(PR?PR.elapsed:0)+'</b></div>';
  PR=null;
  DONE_OK=true;
  if(!IN_ROUTE){nav('done');return;}
  show('s-done');
}

// ---- time + correct tracking ----
// Time accrues only while a practice session is open and the tab is visible.
// Every ~20 seconds (and on session end / page hide) the delta is sent to the
// backend with the account token.
setInterval(function(){
  if(PR&&document.visibilityState==='visible'){PR.elapsed++;updatePrStats();}
},1000);
setInterval(function(){flushTime(false);},20000);
window.addEventListener('pagehide',function(){flushTime(true);});
function flushTime(beacon){
  if(!PR)return;
  var secs=PR.elapsed-PR.flushedSecs, cor=PR.correct-PR.flushedCorrect;
  PR.flushedSecs=PR.elapsed;PR.flushedCorrect=PR.correct;
  if(!ME||!ME.token||!BACKEND)return;
  if(secs<=0&&cor<=0)return;
  var params={token:ME.token,seconds:secs,correct:cor};
  if(beacon&&navigator.sendBeacon){
    var q='action=logTime&token='+encodeURIComponent(params.token)+'&seconds='+secs+'&correct='+cor;
    navigator.sendBeacon(BACKEND+'?'+q);
  }else{api('logTime',params,function(){});}
}

// ---- per-attempt log: one record per answered question ----
// Every graded question (practice, and the recap's "Try one") is recorded
// as topic, concept, question type, right/wrong and time, so a later step
// can work out which concepts each student is weak on. Like time, only
// signed-in students are logged. No question text or typed answers are
// kept, only right/wrong. This runs alongside logTime and never touches it.
// Attempts queue in localStorage, so a closed tab or a dead network loses
// nothing, and go up in small batches every ~20 seconds, at the end of a
// session, and when the page is hidden. An attempt leaves the queue only
// when the backend confirms it. Each attempt has a random id and the
// backend skips ids it already stored, so a retried batch never
// double-counts.
var AQ_KEY='gs_aq',AQ_MAX=500,AQ_BATCH=20,AQ_KINDS={mc:1,exact:1,flash:1,prove:1};
var AQ=[],AQ_BUSY=false,AQ_PAGE_START=Date.now(),AQ_BEACON_WAIT=60000;
try{AQ=JSON.parse(localStorage.getItem(AQ_KEY)||'[]');if(!Array.isArray(AQ))AQ=[];}catch(e){AQ=[];}
function saveAQ(){if(AQ.length>AQ_MAX)AQ=AQ.slice(-AQ_MAX);try{localStorage.setItem(AQ_KEY,JSON.stringify(AQ));}catch(e){}}
function slugOk(s){return typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,47}$/.test(s);}
function logAttempt(topic,kind,ok,concept){
  if(!ME||!ME.token||!BACKEND)return;
  if(!slugOk(topic)||!AQ_KINDS[kind])return;
  AQ.push({id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),tok:ME.token,
    t:topic,c:slugOk(concept)?concept:'',k:kind,ok:ok?1:0,ts:Date.now()});
  saveAQ();
}
// One request's worth: up to AQ_BATCH queued attempts for one account,
// chosen by ok(x). Wire format (keeps the JSONP URL short):
// a=id,topic,concept,kind,ok,ts;...  An empty concept means "same as the
// topic". re=1 marks a batch holding attempts already sent by beacon, so
// the backend checks every stored id for them, not just recent ones.
function aqTake(ok){
  var tok=null,items=[],re=false;
  for(var i=0;i<AQ.length&&items.length<AQ_BATCH;i++){
    var x=AQ[i];if(!ok(x))continue;
    if(tok===null)tok=x.tok;
    if(x.tok!==tok)continue;
    items.push(x);if(x.b)re=true;
  }
  if(!items.length)return null;
  return {tok:tok,items:items,re:re,a:items.map(function(x){return [x.id,x.t,x.c,x.k,x.ok,x.ts].join(',');}).join(';')};
}
function aqDrop(items){
  var gone={};items.forEach(function(x){gone[x.id]=1;});
  AQ=AQ.filter(function(x){return !gone[x.id];});saveAQ();
}
function flushAttempts(beacon){
  if(!BACKEND||!AQ.length)return;
  var now=Date.now();
  if(beacon){
    // The page is being hidden or closed: hand up to three batches to the
    // browser. A beacon can't report back, so its attempts stay queued,
    // stamped b, and the next normal send confirms them (a minute later on
    // this page, or right away on the next visit).
    if(!navigator.sendBeacon)return;
    for(var n=0;n<3;n++){
      var bb=aqTake(function(x){return !x.b;}),sent=false;
      if(!bb)break;
      try{sent=navigator.sendBeacon(BACKEND+'?action=logAttempts&token='+encodeURIComponent(bb.tok)+'&a='+encodeURIComponent(bb.a));}catch(e){}
      if(!sent)break;
      bb.items.forEach(function(x){x.b=now;});
    }
    saveAQ();
    return;
  }
  if(AQ_BUSY)return;
  var b=aqTake(function(x){return !x.b||x.b<AQ_PAGE_START||now-x.b>AQ_BEACON_WAIT;});
  if(!b)return;
  AQ_BUSY=true;
  var params={token:b.tok,a:b.a};if(b.re)params.re=1;
  api('logAttempts',params,function(d){
    AQ_BUSY=false;
    if(d&&d.ok){aqDrop(b.items);if(AQ.length)flushAttempts(false);}
    // An account the backend doesn't know can never store these; drop
    // them. Anything else (offline, timeout, a backend that doesn't have
    // logAttempts yet) keeps them queued for the next try.
    else if(d&&d.error==='unknown token'){aqDrop(b.items);}
  });
}
setInterval(function(){flushAttempts(false);},20000);
window.addEventListener('pagehide',function(){flushAttempts(true);});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flushAttempts(true);});

//__MASTERY_START__ (tests/test_mastery.js extracts everything up to __MASTERY_END__)
// ---- mastery per concept, from the attempt log ----
// Accuracy is recency-weighted: the latest answer counts 1, and each older
// answer counts MASTERY_DECAY times the one after it, so your 5th-latest
// answer counts about half as much as your latest (0.85^4 = 0.52).
// The band comes from that accuracy as a whole percent (the number shown):
//   weak      under 70%
//   shaky     70% to 85%, or over 85% without the last 3 answers right
//   mastered  over 85% and the last 3 answers right
//   new       no answers yet
var MASTERY_DECAY=0.85,MASTERY_WEAK=70,MASTERY_SOLID=85,MASTERY_STREAK=3;
function masteryBand(pct,streak){
  if(pct<MASTERY_WEAK)return 'weak';
  if(pct>MASTERY_SOLID&&streak>=MASTERY_STREAK)return 'mastered';
  return 'shaky';
}
// attempts: [{ts, correct}] in any order -> {band, pct, tries, streak}
function masteryOf(attempts){
  var a=attempts.slice().sort(function(x,y){return x.ts-y.ts;});
  if(!a.length)return {band:'new',pct:null,tries:0,streak:0};
  var num=0,den=0,w=1,streak=0,i;
  for(i=a.length-1;i>=0;i--){num+=w*(a[i].correct?1:0);den+=w;w*=MASTERY_DECAY;}
  for(i=a.length-1;i>=0&&a[i].correct;i--)streak++;
  var pct=Math.round(100*num/den);
  return {band:masteryBand(pct,streak),pct:pct,tries:a.length,streak:streak};
}
// One entry per concept of the given topics, in topic order. Attempts on
// other topics are ignored. `declared` (optional) maps a topic id to its
// concepts in display order; each of those gets a row even before any
// answers. Concepts that were answered but aren't declared (say, answers
// from before a topic's questions were tagged, recorded under the topic
// id) follow: the topic's own id first, then the rest A-Z. A topic with
// nothing declared and no answers gets one row for the topic itself.
// Concepts are per topic: 'vocab' in two topics is two rows.
function masteryConcepts(attempts,topicIds,declared){
  var by={};
  attempts.forEach(function(r){
    if(topicIds.indexOf(r.topic)<0)return;
    var c=r.concept||r.topic,k=r.topic+'|'+c;
    if(!by[k])by[k]={topic:r.topic,concept:c,list:[]};
    by[k].list.push(r);
  });
  var out=[];
  topicIds.forEach(function(t){
    var decl=(declared&&declared[t])||[];
    var extra=Object.keys(by).filter(function(k){return by[k].topic===t&&decl.indexOf(by[k].concept)<0;})
      .map(function(k){return by[k].concept;})
      .sort(function(x,y){return x===t?-1:y===t?1:x<y?-1:x>y?1:0;});
    var cs=decl.concat(extra);
    if(!cs.length)cs=[t];
    cs.forEach(function(c){var e=by[t+'|'+c];out.push({topic:t,concept:c,m:masteryOf(e?e.list:[])});});
  });
  return out;
}

// Adaptive practice. How often a concept comes up, relative to the others,
// by its band: weak ones most, shaky and not-yet-tried ones often,
// mastered ones now and then as review.
var PRACTICE_WEIGHT={weak:5,shaky:3,'new':3,mastered:1};
// The concepts a session can aim questions at: only declared ones (there's
// no way to ask for the rest), and only those in `focus` ([{topic,concept}])
// when given. Each comes with its mastery, from `attempts`.
function practiceTargets(attempts,topicIds,declared,focus){
  return masteryConcepts(attempts,topicIds,declared).filter(function(e){
    if(((declared&&declared[e.topic])||[]).indexOf(e.concept)<0)return false;
    return !focus||focus.some(function(f){return f.topic===e.topic&&f.concept===e.concept;});
  });
}
// Pick one target at random, weighted by band. rnd() returns [0,1).
// null when there is nothing to pick.
function pickWeighted(targets,rnd){
  var w=targets.map(function(e){return PRACTICE_WEIGHT[e.m.band]||0;});
  var total=w.reduce(function(a,b){return a+b;},0);
  if(!(total>0))return null;
  var x=rnd()*total,last=null;
  for(var i=0;i<targets.length;i++){
    if(!w[i])continue;
    last=targets[i];x-=w[i];
    if(x<0)return targets[i];
  }
  return last;
}
//__MASTERY_END__

// ---- mastery screen (preview: only the accounts listed here see it) ----
var MASTERY_PREVIEW=['oliver h.'];
function masteryAllowed(){
  return !!(ME&&ME.token&&BACKEND&&MASTERY_PREVIEW.indexOf(String(ME.name||'').toLowerCase())>=0);
}
function renderMasteryCard(){var c=$('masterycard');if(c)c.style.display=masteryAllowed()?'':'none';}
function openMastery(){
  if(!IN_ROUTE){nav('mastery');return;}
  $('masterytitle').textContent='My Mastery: Unit '+MANIFEST.currentUnit;
  show('s-mastery');loadMastery();
}
// Answers still waiting on this device count too, so the view is current
// right after practice. Attempts already handed to a beacon are left out:
// the server may have them, and they're confirmed within a minute.
function queuedAttempts(){
  return AQ.filter(function(x){return ME&&x.tok===ME.token&&!x.b;})
    .map(function(x){return {ts:x.ts,topic:x.t,concept:x.c||x.t,kind:x.k,correct:x.ok};});
}
var MASTERY_SEQ=0;
function loadMastery(){
  var box=$('masteryrows');if(!box||!masteryAllowed())return;
  box.innerHTML='<p class="sub">Loading…</p>';
  var seq=++MASTERY_SEQ,waited=0;
  flushAttempts(false);
  (function fetchWhenSettled(){
    // Let an upload that's already going finish first, so nothing is
    // counted twice or missed.
    if(AQ_BUSY&&waited<6000){waited+=200;setTimeout(fetchWhenSettled,200);return;}
    api('myAttempts',{token:ME.token},function(d){
      if(seq!==MASTERY_SEQ)return;
      if(!d||!d.ok||!d.rows){box.innerHTML='<p class="sub">Couldn\'t load your answers. Check your connection, then tap Refresh.</p>';return;}
      renderMastery(d.rows.concat(queuedAttempts()));
    });
  })();
}
var BAND_LABEL={weak:'Weak',shaky:'Shaky',mastered:'Mastered','new':'Not started'};
// The concepts a topic's questions can be aimed at: its declared concepts
// (an untagged topic: the topic itself), plus 'vocab' for its flashcards.
function declaredConcepts(t){
  var c=t.concepts?Object.keys(t.concepts):[t.id];
  return t.vocab&&t.vocab.length?c.concat(['vocab']):c;
}
function declaredMap(ids){var m={};ids.forEach(function(id){if(TOPICS[id])m[id]=declaredConcepts(TOPICS[id]);});return m;}
function conceptLabel(topic,concept){
  var t=TOPICS[topic];
  if(concept==='vocab')return 'Vocabulary';
  if(t&&t.concepts&&t.concepts[concept])return t.concepts[concept];
  if(concept===topic&&t)return t.concepts?'Earlier mixed practice':t.name;
  var s=String(concept).replace(/-/g,' ');return s.charAt(0).toUpperCase()+s.slice(1);
}
// A generated question for one concept: generators pick a question type at
// random, so draw until one matches (each concept is at least 1 in 9 of a
// topic's types, so 40 draws practically never miss; if they do, the last
// draw is still a fine question and is logged under its own concept).
function generateFor(t,concept){
  var p;
  for(var i=0;i<40;i++){p=t.generate();if(p.concept===concept)break;}
  return p;
}

// ---- adaptive practice (preview accounts only) ----
// When a session starts, load the student's answers like the mastery
// screen does; from then on every question aims at one concept, picked by
// pickWeighted. Until the answers arrive (or if they can't load), the
// session picks the usual way. Answers given during the session are added
// as they happen, so a concept that keeps being missed keeps coming back.
var ADAPT=null; // {rows:[...]|null, pend:[...], snap:bool}
function adaptStart(){
  ADAPT=null;
  var note=$('pradapt');if(note)note.style.display='none';
  if(!masteryAllowed())return;
  var a=ADAPT={rows:null,pend:[],snap:false},waited=0;
  flushAttempts(false);
  (function go(){
    if(a!==ADAPT)return;
    if(AQ_BUSY&&waited<6000){waited+=200;setTimeout(go,200);return;}
    var queued=queuedAttempts();a.snap=true;
    api('myAttempts',{token:ME.token},function(d){
      if(a!==ADAPT||!d||!d.ok||!d.rows)return;
      a.rows=d.rows.concat(queued,a.pend);a.pend=null;
      if(note)note.style.display='';
    });
  })();
}
function adaptRecord(topic,concept,ok){
  if(!ADAPT)return;
  var r={ts:Date.now(),topic:topic,concept:concept||topic,correct:ok?1:0};
  if(ADAPT.rows)ADAPT.rows.push(r);
  else if(ADAPT.snap)ADAPT.pend.push(r); // before the snapshot it's in the queue copy
}
function adaptAim(){
  if(!PR)return null;
  if(!ADAPT||!ADAPT.rows){
    // a Weak Spots session sticks to its concepts even before the answers load
    return PR.focus&&PR.focus.length?PR.focus[Math.floor(Math.random()*PR.focus.length)]:null;
  }
  return pickWeighted(practiceTargets(ADAPT.rows,PR.pool,declaredMap(PR.pool),PR.focus),Math.random);
}

var MASTERY_FOCUS=[];
function practiceWeakSpots(){
  if(!MASTERY_FOCUS.length)return;
  var ids=[];
  MASTERY_FOCUS.forEach(function(f){if(ids.indexOf(f.topic)<0)ids.push(f.topic);});
  startPractice(ids,'Weak Spots',MASTERY_FOCUS.slice());
}
function renderFocus(list){
  var box=$('masteryfocus');if(!box)return;
  MASTERY_FOCUS=list.filter(function(e){return e.m.band==='weak'||e.m.band==='shaky';})
    .map(function(e){return {topic:e.topic,concept:e.concept};});
  if(!MASTERY_FOCUS.length){box.innerHTML='';return;}
  var nw=list.filter(function(e){return e.m.band==='weak';}).length,ns=MASTERY_FOCUS.length-nw;
  var parts=[];if(nw)parts.push(nw+' weak');if(ns)parts.push(ns+' shaky');
  box.innerHTML='<button class="btn big" id="weakbtn" onclick="practiceWeakSpots()">Practice my weak spots</button>'
    +'<p class="sub mfocus">Only your '+parts.join(' and ')+' concept'+(MASTERY_FOCUS.length===1?'':'s')+', weakest most often.</p>';
}
function renderMastery(attempts){
  var box=$('masteryrows');if(!box)return;
  var pool=currentPool(),declared=declaredMap(pool);
  var list=masteryConcepts(attempts,pool,declared);
  renderFocus(practiceTargets(attempts,pool,declared));
  if(!list.length){box.innerHTML='<p class="sub">No topics in this unit yet.</p>';return;}
  box.innerHTML='';
  list.forEach(function(e,i){
    // a heading over each topic's rows, unless its only row is the topic itself
    if(!i||list[i-1].topic!==e.topic){
      var mine=list.filter(function(x){return x.topic===e.topic;});
      if(!(mine.length===1&&mine[0].concept===e.topic)){
        var h=document.createElement('div');h.className='mtopic';h.textContent=TOPICS[e.topic]?TOPICS[e.topic].name:e.topic;
        box.appendChild(h);
      }
    }
    var m=e.m,row=document.createElement('div');
    row.className='mrow m-'+m.band;row.setAttribute('data-concept',e.concept);row.setAttribute('data-topic',e.topic);
    var stat;
    if(m.band==='new')stat='No answers yet';
    else{
      stat=m.pct+'% · '+m.tries+(m.tries===1?' try':' tries');
      if(m.pct>MASTERY_SOLID&&m.streak<MASTERY_STREAK)stat+=' · get '+(MASTERY_STREAK-m.streak)+' more right in a row';
    }
    row.innerHTML='<div class="mhead"><span class="mname"></span><span class="mchip"></span></div>'
      +'<div class="mbar"><div class="mfill" style="width:'+(m.pct||0)+'%"></div>'
      +'<span class="mtick" style="left:'+MASTERY_WEAK+'%"></span><span class="mtick" style="left:'+MASTERY_SOLID+'%"></span></div>'
      +'<div class="mstat"></div>';
    row.querySelector('.mname').textContent=conceptLabel(e.topic,e.concept);
    row.querySelector('.mchip').textContent=BAND_LABEL[m.band];
    row.querySelector('.mstat').textContent=stat;
    box.appendChild(row);
  });
}

// ---- leaderboard: time spent and correct answers, day / week / all time ----
var BOARD={range:'day',metric:'seconds'};
function openBoard(){
  if(!IN_ROUTE){nav('board');return;}
  if(!ME||!ME.token){
    var box=$('boardrows');
    box.innerHTML='<p class="sub">The leaderboard is for people who signed up — it takes ten seconds and needs no email, just your first name and last initial.</p>';
    var b=document.createElement('button');b.className='btn sec';b.textContent='Get on the leaderboard';b.onclick=function(){nav('signup');};
    box.appendChild(b);show('s-board');return;
  }
  show('s-board');loadBoard();
}
function setBoard(r,m){if(r)BOARD.range=r;if(m)BOARD.metric=m;loadBoard();}
function loadBoard(){
  var box=$('boardrows');if(!box)return;
  box.innerHTML='<p class="sub">Loading…</p>';
  var rs=document.querySelectorAll('#s-board [data-r]');
  for(var i=0;i<rs.length;i++)rs[i].classList.toggle('on',rs[i].getAttribute('data-r')===BOARD.range);
  var ms=document.querySelectorAll('#s-board [data-m]');
  for(var j=0;j<ms.length;j++)ms[j].classList.toggle('on',ms[j].getAttribute('data-m')===BOARD.metric);
  api('board',{range:BOARD.range,metric:BOARD.metric},function(d){
    if(!d||!d.ok||!d.rows||!d.rows.length){box.innerHTML='<p class="sub">No entries yet.</p>';return;}
    var h='';
    d.rows.forEach(function(r,i){
      var medal=i===0?'1':i===1?'2':i===2?'3':(i+1);
      var val=BOARD.metric==='seconds'?fmtDur(r.value):r.value+' correct';
      var you=ME&&r.name===ME.name?' <b>(you)</b>':'';
      h+='<div class="brow"><span class="bmedal">'+medal+'</span><span class="bname">'+esc(r.name)+you+'</span><span class="bval">'+val+'</span></div>';
    });
    box.innerHTML=h;
  });
}

// ---- init ----
(function(){
  var u=$('unitlbl');if(u)u.textContent='Unit '+MANIFEST.currentUnit;
  renderIdLine();
  if(ME&&ME.token)checkJoins();
  route();
  setTimeout(function(){flushAttempts(false);},3000); // anything left from last visit
})();
