'use strict';
(()=>{
 const doc=document, root=doc.documentElement, one=s=>doc.querySelector(s), all=s=>Array.from(doc.querySelectorAll(s));
 let english=root.lang==='en';
 const inline=location.protocol==='file:'||root.hasAttribute('data-preview');
 const pick=(j,e)=>english?e:j;
 const smooth=matchMedia('(prefers-reduced-motion:reduce)');
 const nav=one('#mainnav'),hamb=one('#hamb'),quick=one('.quick'),languages=one('#switch');
 const playIcon=(el,id)=>el.querySelector('use').setAttribute('href','#'+id);
 function menu(open){
  nav.classList.toggle('show',open);hamb.setAttribute('aria-expanded',String(open));playIcon(hamb,open?'cross':'bars')
 }
 hamb.onclick=()=>menu(!nav.classList.contains('show'));
 doc.addEventListener('click',e=>{if(!e.target.closest('#hamb'))menu(false)});
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){menu(false);hamb.focus()}});
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
 function tick(){
  const d=new Date(),hhmm=clock.format(d),hr=Number(hhmm.split(':')[0]);
  const m=hr<3?['こんな時間まで、お疲れさまです。','Here’s to the night owls.']:hr<18?['夜の始まりは、新宿三丁目から。','An evening in Shinjuku starts here.']:['今日も一日、お疲れさまでした。','Take a seat and unwind.'];
  one('.clock').textContent=hhmm;
  one('#farewell').textContent=pick(...m);
  one('#holidays').hidden=d<new Date('2026-12-01T00:00:00+09:00')||d>=new Date('2027-01-04T03:00:00+09:00');
 }
 tick();setInterval(tick,15000);
 function bar(){
  quick.classList.toggle('active',one('#leadlinks').getBoundingClientRect().bottom<0&&one('#access .ctas').getBoundingClientRect().top>innerHeight-55)
 }
 addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);bar();
 const filters=all('[data-type]'),items=all('[data-kind]');
 filters.forEach(b=>b.addEventListener('click',()=>{
   const key=b.dataset.type;
   filters.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
   items.forEach(t=>{t.hidden=key!=='all'&&!t.dataset.kind.split(' ').includes(key)});
 }));
 const spotlight=one('#pour'), montage=one('#signature');
 const videos=all('video[data-auto]'), panels=new Map();
 const dataSaving=Boolean(navigator.connection?.saveData);
 const labelMotion=()=>{
   for(const [v,s] of panels){
    playIcon(s.key,s.stop?'resume':'pause');
    const title=s.stop?pick('映像を再開','Resume motion'):pick('映像を一時停止','Pause motion');
    s.key.setAttribute('aria-label',title);s.key.title=title;
   }
 };
 const shots=all('.shotname'), roll=one('#roll');
 let lastShot=-1;
 function showShot(seconds){
   const k=Math.min(shots.length-1,Math.floor(seconds/5));
   if(k===lastShot)return;
   lastShot=k;
   shots.forEach((n,i)=>n.hidden=i!==k);
   roll.textContent='0'+(k+1)+'　/　03';
 }
 if(typeof montage.requestVideoFrameCallback==='function'){
   const nextFrame=(_,frame)=>{
     showShot(frame.mediaTime);
     montage.requestVideoFrameCallback(nextFrame);
   };
   montage.requestVideoFrameCallback(nextFrame);
 }else{
   montage.addEventListener('timeupdate',()=>showShot(montage.currentTime));
 }
 function reelTime(){
   const t=spotlight.currentTime;
   spotlight.classList.toggle('showing',spotlight.readyState>=2 && t>=1.6 && t<10.55);
 }
 function run(v){
    const s=panels.get(v);
    if(!s.visible||s.stop||doc.hidden||smooth.matches&&!s.user||dataSaving&&!s.user){
      v.autoplay=false;v.pause();return
    }
    if(!v.hasAttribute('src')){
      const source=matchMedia('(min-width: 1000px)').matches&&v.dataset.hd || v.dataset.sd;
      if(!source)return;
      v.src=source;
    }
    v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.autoplay=true;
    if(v.paused)v.play().catch(()=>{if(v.paused&&!s.stop&&s.visible&&v===spotlight)v.classList.remove('showing')});
 }
 const refresh=()=>videos.forEach(run);
 const observer='IntersectionObserver' in window?new IntersectionObserver(items=>{
   for(const ent of items){
     panels.get(ent.target).visible=ent.isIntersecting&&ent.intersectionRatio>=.05;
     run(ent.target);
   }
 },{threshold:[0,.05]}):null;
 for(const v of videos){
    const key=one('[aria-controls="'+v.id+'"]'),s={key,visible:!observer,stop:false,user:false};
    v.autoplay=false;panels.set(v,s);
    key.onclick=()=>{s.user=true;s.stop=!s.stop;run(v);labelMotion()};
    v.addEventListener('playing',()=>{key.hidden=false;reelTime()});
    v.addEventListener('error',()=>{key.hidden=true;v.classList.remove('showing')});
    if(v===spotlight)v.addEventListener('timeupdate',reelTime);
    if(observer)observer.observe(v);
 }
 if(!observer){
    const visibleFallback=()=>{for(const v of videos){const r=v.getBoundingClientRect();panels.get(v).visible=r.top<innerHeight&&r.bottom>0;run(v)}};
    visibleFallback();addEventListener('scroll',visibleFallback,{passive:true});
 }
 labelMotion();reelTime();
 smooth.addEventListener?.('change',()=>{for(const s of panels.values())if(!s.stop)s.user=false;refresh()});
 doc.addEventListener('visibilitychange',refresh);
 addEventListener('pageshow',refresh);

 const copyText=one('#copytext');
 one('.address-copy').onclick=async()=>{
  const a=one('address'),value=a.textContent.trim();let success=false;
  try{await navigator.clipboard.writeText(value);success=true}catch{
   const sel=getSelection(),range=doc.createRange();range.selectNodeContents(a);sel.removeAllRanges();sel.addRange(range);
   try{success=doc.execCommand('copy')}catch{}
   if(success)sel.removeAllRanges()
  }
  copyText.textContent=success?pick('住所をコピーしました。','Address copied.'):value;
 };
 // Paste the URL of the deployed Apps Script web app here, ending in /exec.
 const reservationURL = '';
 const preview=inline||['127.0.0.1','localhost'].includes(location.hostname);
 const enabled=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(reservationURL);
 const box=one('#bookBox'), form=one('#reservation'), fields=one('#book-fields'),times=form.elements.time;
 const review=one('#bookReview'),prev=one('#monthBack'),send=one('#bookSend'),edit=one('#backEdit'),state=one('#bookState');
 const dateKey=d=>new Date(d).toISOString().slice(0,10),minute=60000,day=86400000;
 const dayStamp=s=>Date.parse(s+'T00:00:00Z');
 const shift=(s,n)=>dateKey(dayStamp(s)+n*day);
 const nowDay=()=>dateKey(Date.now()+6*3600000);
 const jpClock=(d,h)=>Date.parse(d+'T'+h+':00+09:00');
 const fullDate=(d,short=false)=>new Intl.DateTimeFormat(pick('ja-JP','en-GB'),{year:short?undefined:'numeric',month:short?'short':'long',day:'numeric',weekday:'short',timeZone:'UTC'}).format(dayStamp(d));
 const pad=n=>String(n).padStart(2,'0');
 const useDay=(d,h)=>h<'03:00'?shift(d,1):d;
 const slotsFor=d=>{
   if(!d||d<'2000-01-01'||d==='2027-01-01')return [];
   const list=[];
   for(let m=18*60;m<27*60;m+=15){
    const h=pad(Math.floor(m/60)%24)+':'+pad(m%60);
    if(jpClock(useDay(d,h),h)>Date.now())list.push(h);
   }
   return list;
 };
 let chosen=nowDay(),month,payload=null,sending=false,done=false,started=Date.now();
 if(!slotsFor(chosen).length)chosen=shift(chosen,1);
 if(!slotsFor(chosen).length)chosen=shift(chosen,1);
 month=chosen.slice(0,7)+'-01';
 function drawDays(){
   const d=new Date(dayStamp(month)),yr=d.getUTCFullYear(),mo=d.getUTCMonth();
   one('#calTitle').textContent=new Intl.DateTimeFormat(pick('ja-JP','en-GB'),{month:'long',year:'numeric',timeZone:'UTC'}).format(d);
   const week=one('.week'),grid=one('.days');week.replaceChildren();grid.replaceChildren();
   pick('日 月 火 水 木 金 土','Su Mo Tu We Th Fr Sa').split(' ').forEach(label=>{const s=doc.createElement('span');s.textContent=label;week.append(s)});
   prev.disabled=month.slice(0,7)<=nowDay().slice(0,7);
   const length=new Date(Date.UTC(yr,mo+1,0)).getUTCDate();
   for(let n=1;n<=length;n++){
    const b=doc.createElement('button'),date=shift(month,n-1);b.textContent=n;b.type='button';
    if(n===1)b.style.gridColumnStart=String(d.getUTCDay()+1);
    b.disabled=date<nowDay()||date==='2027-01-01'||(date===nowDay()&&slotsFor(date).length===0);
    b.setAttribute('aria-label',fullDate(date));b.setAttribute('aria-pressed',String(date===chosen));
    b.onclick=()=>{chosen=date;state.textContent='';fillTimes();drawDays();one('.days [aria-pressed=true]').focus({preventScroll:true})};
    grid.append(b);
   }
 }
 function move(dir){
   const d=new Date(dayStamp(month));d.setUTCMonth(d.getUTCMonth()+dir);month=dateKey(d);drawDays();
 }
 prev.onclick=()=>move(-1);one('#monthNext').onclick=()=>move(1);
 function actual(){return times.value?fullDate(useDay(chosen,times.value))+'　'+times.value+' JST':fullDate(chosen)}
 function dateLabel(){one('#bookDate').textContent=pick('ご来店日　','Visit　')+actual()}
 function fillTimes(hold=false){
   const old=times.value; times.replaceChildren(new Option(pick('時刻を選択','Select time'),''));
   for(const time of slotsFor(chosen)){
     const overnight=time<'03:00';times.add(new Option((overnight?pick('翌 ','Next day '):'')+time,time));
   }
   if(hold&&[...times.options].some(o=>o.value===old))times.value=old;
   dateLabel();
 }
 times.onchange=dateLabel;
 const message=(s)=>{state.textContent=s;state.focus({preventScroll:true});state.scrollIntoView({block:'nearest',behavior:'instant'})};
 function viewReview(){
    const list=one('#bookRecap');list.replaceChildren();
    for(const [title,value] of [[pick('来店日時','Visit'),actual()],[pick('人数','Guests'),payload.guests],[pick('氏名','Name'),payload.name],[pick('住所','Home address'),payload.address],[pick('連絡先','Contact'),payload.contact]]){
     const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=title;dd.textContent=value;list.append(dt,dd)
    }
    send.textContent=preview?pick('確認を完了（送信なし）','Finish preview (no email)'):pick('予約をリクエストする','Send request');
 }
 function onLanguage(){drawDays();fillTimes(true);if(payload&&!done)viewReview();if(!done&&!sending)state.textContent=''}
 box.hidden=!(enabled||preview);one('#testBadge').hidden=!preview;one('#bookingOptions').hidden=box.hidden;
 if(!box.hidden){drawDays();fillTimes()}
 box.addEventListener('toggle',()=>{if(box.open&&!payload){drawDays();fillTimes(true)}});
 function showFields(){review.hidden=true;fields.hidden=false;fields.disabled=false;payload=null;one('#bookRecap').replaceChildren();state.textContent='';fields.scrollIntoView({block:'nearest'})}
 edit.onclick=()=>{if(!sending)showFields()};
 form.onsubmit=e=>{
   e.preventDefault();
   if(done||sending||!review.hidden)return;
   state.textContent='';
   const {fullname,address,contact,guests,homepage}=form.elements;
   for(const field of [fullname,address,contact]){field.value=field.value.trim();field.setCustomValidity('')}
   if(!slotsFor(chosen).includes(times.value)){
      fillTimes();drawDays();times.focus();message(pick('ご希望の日付と時刻を選択してください。','Select a future date and time.'));return
   }
   if(!form.reportValidity())return;
   const c=contact.value.normalize('NFKC');
   if(!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)||(/^\+?[\d ()-]+$/.test(c)&&/^\d{7,15}$/.test(c.replace(/\D/g,''))))){
     contact.setCustomValidity(pick('電話番号またはメールアドレスを入力してください。','Enter a phone number or email address.'));
     contact.oninput=()=>contact.setCustomValidity('');contact.reportValidity();return;
   }
   const id=crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
   payload={day:chosen,time:times.value,guests:guests.valueAsNumber,name:fullname.value,address:address.value,contact:c,homepage:homepage.value,id};
   viewReview();fields.hidden=true;fields.disabled=true;review.hidden=false;
   review.scrollIntoView({block:'center'});edit.focus({preventScroll:true});
 };
 send.onclick=async()=>{
   if(!payload||done||sending)return;
   if(!slotsFor(payload.day).includes(payload.time)){showFields();fillTimes();message(pick('時刻を選び直してください。','Please select another time.'));return}
   if(preview){message(pick('確認できました。プレビューのため、メール送信・予約受付は行っていません。','Preview complete. No email was sent and no booking was made.'));return}
   if(!enabled)return;
   sending=true;edit.disabled=send.disabled=true;message(pick('リクエストを送信しています…','Sending your request…'));
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),24000);
   try{
     const response=await fetch(reservationURL,{method:'POST',credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...payload,elapsed:Date.now()-started}),signal:controller.signal});
     const result=await response.json();
     if(!response.ok||result.ok!==true||result.id!==payload.id)throw new Error('no acknowledgement');
     const ref=payload.id.slice(0,8).toUpperCase(),requested=actual();
     done=true;review.hidden=true;form.reset();one('#bookRecap').replaceChildren();payload=null;
     one('#bookBox .formIntro').hidden=true;
     message(pick('予約リクエストを送信しました。お店からのご連絡をもって確定となります。','Request sent. Please wait for confirmation from the bar.')+' '+requested+pick('　受付番号 ',' · Reference ')+ref);
   }catch{
     message(pick('送信結果を確認できませんでした。重複予約を避けるため、LINEまたはお電話でお問い合わせください。','We could not verify delivery. Please contact us via LINE or phone before trying again.'));
   }finally{clearTimeout(timeout);sending=false;edit.disabled=send.disabled=false}
 };

 const text=all('[data-t]');
 function toLanguage(next){
  english=next;root.lang=pick('ja','en');doc.title=pick('BAR EORNA（バー オルナ）｜新宿三丁目の地下にある英国酒場','BAR EORNA | British Bar in Shinjuku-sanchome, Tokyo');
  text.forEach(n=>n.innerHTML=pick(...strings[n.dataset.t]));
  languages.querySelector('span').textContent=pick('EN','日本語');
  languages.hreflang=pick('en','ja');languages.href=inline?pick('#en','#ja'):pick('en.html','index.html');
  copyText.textContent='';tick();bar();labelMotion();onLanguage();
 }
 const strings=[["本文へ移動", "Skip to content"], ["お品書き", "Drinks"], ["オルナのこと", "Inside Eorna"], ["初めての方へ", "First visit"], ["ご予約", "Reserve"], ["アクセス", "Find us"], ["新宿三丁目　地下の英国酒場", "SHINJUKU-SANCHOME　/　TOKYO"], ["新宿の喧騒から、", "One flight down."], ["階段をひとつ。", "300+ whiskies."], ["300種類以上のウイスキーと、英国の樽生ビール。", "A British bar tucked beneath Shinjuku since 2007."], ["肩肘張らず、一杯から。", "Come as you are. Stay for a drink."], ["チャージなし　¥1,000〜", "No cover · From ¥1,000"], ["地図を見る", "Directions"], ["LINEで予約", "Book on LINE"], ["新宿三丁目駅 E1出口から徒歩2分　今井ビル B1", "2 min from Shinjuku-sanchome Station, Exit E1 · B1"], ["ゾンビ", "Zombie"], ["ヨロコバシカ", "Yorokobashika"], ["アイリッシュカーボム", "Irish Car Bomb"], ["今夜の一杯。", "What’ll it be?"], ["「少しスモーキーなものを」「今日はすっきりと」。銘柄が決まっていなくても、そんなひと言からどうぞ。", "“A little smoky.” “Something refreshing.” Tell us what you’re in the mood for and we’ll take it from there."], ["最初の一杯", "First picks"], ["モルト", "Malts"], ["カクテル", "Cocktails"], ["樽生・ほか", "Beer & more"], ["一覧", "All"], ["ジントニック", "Gin &amp; Tonic"], ["ジン", "Gin"], ["¥1,000〜", "<small>from </small>¥1,000"], ["タリスカー 10年", "Talisker 10 Year Old"], ["アイランズ", "Islands"], ["ロンドンプライド", "London Pride"], ["樽生・UKパイント", "Draught · UK pint"], ["マッカラン 12年", "Macallan 12 Year Old"], ["スペイサイド", "Speyside"], ["ボウモア 18年", "Bowmore 18 Year Old"], ["アイラ", "Islay"], ["ゴッドファーザー", "Godfather"], ["ウイスキー", "Whisky"], ["¥1,000〜", "<small>from </small>¥1,000"], ["マルガリータ", "Margarita"], ["テキーラ", "Tequila"], ["¥1,000〜", "<small>from </small>¥1,000"], ["ゾンビ", "Zombie"], ["ラム", "Rum"], ["ヨロコバシカ", "Yorokobashika"], ["ブランデー", "Brandy"], ["ダブリン・ドロップ", "Dublin Drop"], ["ギネス、ジェムソン、ベイリーズ", "Guinness, Jameson, Baileys"], ["お品書きは一例です。ほかの銘柄もカウンターでお尋ねください。", "A selection from our menu. Ask at the bar for more whiskies and cocktails."], ["ロンドンプライドの樽生を、<br>英国と同じパイントで。", "A copper-coloured English ale,<br>served by the imperial pint."], ["この地下で、<br>2007年から。", "Beneath Shinjuku<br>since 2007."], ["扉を開けると、目の前には木のカウンター。その向こうには、棚いっぱいのボトルが並びます。", "Open the door to a long wooden counter. Behind it, rows of bottles run the length of the bar."], ["一杯飲んで帰る日も、誰かとゆっくり語りたい夜も、気軽に寄れる場所を。初代店主の木村が2007年11月25日に開いたオルナを、2024年4月1日に永田孔一が引き継ぎました。", "Kimura opened Eorna on November 25, 2007, with a simple wish. A place to stop for one drink or linger over a long conversation. Koichi Nagata took over on April 1, 2024."], ["オルナの物語", "Our story (JP)"], ["店主のブログ", "Bar journal (JP)"], ["初めての方へ。", "Before you visit."], ["一杯だけでもいいですか？", "Can I stop by for just one drink?"], ["はい、一杯からどうぞ。席料やチャージはありません。ジントニックは1,000円からです。", "Of course. There’s no cover or table charge. A gin and tonic starts at ¥1,000."], ["ウイスキー選びに迷ったら？", "How do I choose a whisky?"], ["普段のお酒や、好きな香りを教えてください。たとえば「柑橘系が好き」「煙たい香りは苦手」でも十分です。", "Tell us what you usually drink, or just a flavour you like or dislike. “I love citrus” or “nothing smoky” is plenty to start with."], ["LINEを使っていない場合は？", "What if I don’t use LINE?"], ["お電話でもご予約を承ります。", "Please call to book. From outside Japan, use +81 3 6820 7456."], ["入口までの階段について", "What are the stairs like?"], ["地下1階への階段はやや急です。段差がご不安な方はご来店前にお電話ください。スタッフが入口までご案内します。", "There’s a fairly steep flight of stairs down to the bar. Call ahead if you’d like someone to meet you at the entrance."], ["読みやすい・音声対応ページ", "Accessible page (JP)"], ["お席のご予約", "Reserve a table"], ["カレンダーでご希望の日時をお選びください。LINE・お電話でも承ります。", "Choose a date and time below, or book by LINE or phone."], ["お急ぎの際はお電話ください。", "For a last-minute visit, please call."], ["LINEで予約", "Book on LINE"], ["ご予約時刻から15分以上遅れた場合は、お席をほかのお客様にお譲りいたします。遅れる際はお早めにご連絡ください。", "We release your seats if you are 15 minutes or more late. Please call ahead if you are delayed."], ["カレンダーから予約をリクエスト", "Request a reservation by date"], ["空席を確認し、お店からご連絡した時点でご予約が確定します。すべての項目をご入力ください。", "Your request is confirmed only when the bar contacts you. All fields are required."], ["確認版です。入力内容は送信されません。", "Preview only. This form will not send your details."], ["日本時間。深夜0時以降は、前日の営業日を選び「翌」を付けた時刻をご指定ください。", "Tokyo time. For visits after midnight, select the previous evening and a time marked “next day”."], ["ご来店時刻", "Time"], ["人数", "Guests"], ["氏名", "Full name"], ["住所", "Home address"], ["連絡先（電話番号またはメールアドレス）", "Phone number or email"], ["お預かりした個人情報は、予約の確認とご連絡にのみ使用します。", "Your details are used only to manage this request and contact you."], ["予約内容を確認する", "Review request"], ["ご予約内容の確認", "Review your request"], ["ご予約時刻から15分以上遅れた場合は、お席をほかのお客様にお譲りいたします。ご予約は店舗からの連絡をもって確定します。", "We release seats after a delay of 15 minutes or more. Your booking is confirmed only when you hear from us."], ["入力内容を修正", "Edit details"], ["予約をリクエストする", "Send request"], ["赤い紋章が目印です。", "Look for the red crest."], ["東京都新宿区新宿3-11-1 今井ビル。赤いオルナの紋章を目印に、階段を下りて地下1階へ。", "Find the Imai Building at 3-11-1 Shinjuku. Look for the red Eorna crest and take the stairs down to B1."], ["〒160-0022　東京都新宿区新宿3-11-1 今井ビル B1", "Imai Bldg. B1, 3-11-1 Shinjuku, Shinjuku-ku, Tokyo 160-0022"], ["通常営業時間", "Usual hours"], ["翌3:00", "03:00"], ["年末年始は12月31日まで通常営業。1月1日は休業、2日・3日は営業します。", "Open as usual through Dec 31. Closed Jan 1. Open Jan 2 and 3."], ["臨時休業や営業時間の変更はInstagram・LINEでご確認ください。", "Check Instagram or LINE for schedule changes."], ["LINEで予約", "Book on LINE"], ["ご予約のご案内", "Reservations"], ["今井ビル", "Imai Building"], ["新宿三丁目駅", "Shinjuku-sanchome"], ["E1出口", "Exit E1"], ["徒歩2分", "2 min walk"], ["新宿駅", "Shinjuku Station"], ["東口", "East Exit"], ["徒歩5分", "5 min walk"], ["住所をコピー", "Copy address"], ["読みやすい・音声対応", "Accessibility (JP)"], ["上へ戻る", "Back to top"], ["地図", "Map"], ["電話", "Call"], ["LINE予約", "Book on LINE"]];
 languages.addEventListener('click',e=>{
  if(!inline||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  toLanguage(!english);
 });
 if(inline&&location.hash==='#en')toLanguage(true);
 function storyRoute(){
  const reading=location.hash==='#story';
  doc.title=reading?'オルナの物語 | BAR EORNA':pick('BAR EORNA（バー オルナ）｜新宿三丁目の地下にある英国酒場','BAR EORNA | British Bar in Shinjuku-sanchome, Tokyo');
  if(reading||location.hash==='#top'){
   window.scrollTo({top:0,behavior:'instant'});
   bar();
  }
 }
 addEventListener('hashchange',storyRoute);
 storyRoute();
 if(!inline&&location.hostname==='eorna.info'){
  all('[data-track]').forEach(a=>a.addEventListener('click',()=>{
    if(typeof window.gtag==='function')window.gtag('event','eorna_'+a.dataset.track+'_click',{language:root.lang,position:a.closest('nav')?'mobile_bar':a.closest('.hero')?'hero':'visit'})
  }));
 }
})();

if(location.hostname==='eorna.info'&&location.protocol==='https:'){
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments)};
 window.gtag('js',new Date());window.gtag('config','G-F4JBQ8GK16');
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id=G-F4JBQ8GK16';document.head.appendChild(tag);
}
