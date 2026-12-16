(()=>{
 const doc=document, root=doc.documentElement, one=s=>doc.querySelector(s), all=s=>Array.from(doc.querySelectorAll(s));
 const inline=location.protocol==='file:', pick=(ja,en)=>root.lang==='en'?en:ja;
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


 onLanguage();
})();