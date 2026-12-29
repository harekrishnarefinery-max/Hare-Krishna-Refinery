const dialog=document.querySelector('dialog'),video=dialog.querySelector('video'),reel=document.querySelector('#reel'),toggle=document.querySelector('#toggle')
const coin=document.querySelector('#coin'),coinControl=document.querySelector('#coinControl')
let resume=[]
function showFilm(name='atelier'){
 resume=[reel,coin].filter(m=>m&&!m.paused)
 resume.forEach(m=>m.pause())
 video.src=name+'.mp4'
 video.loop=name==='atelier'
 dialog.showModal()
 video.play()
}
dialog.onclose=()=>{video.pause();resume.forEach(m=>m.play().catch(()=>{}))}
if(coin){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 let enabled=!reduce
 function label(){coinControl.textContent=coin.paused?'Play animation':'Pause animation'}
 coin.onplay=coin.onpause=label
 coinControl.onclick=()=>{enabled=coin.paused;if(enabled)coin.play();else coin.pause()}
 new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting&&enabled&&!dialog.open)coin.play().catch(label)
 else coin.pause()
 },{threshold:.12}).observe(coin)
}
if(reel){
 function update(){toggle.textContent=reel.paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',reel.paused?'Play video':'Pause video')}
 reel.onpause=reel.onplay=update
 toggle.onclick=()=>reel.paused?reel.play():reel.pause()
 reel.ontimeupdate=()=>document.querySelector('.track div').style.width=(100*reel.currentTime/reel.duration)+'%'
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){reel.autoplay=false;reel.pause()}else{reel.muted=true;reel.play().catch(update)}
 update()
 const tabs=document.querySelectorAll('.elements button')
 tabs.forEach(b=>b.onclick=()=>{tabs.forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',t===b)});document.querySelector('.material img').src=b.dataset.photo+'.webp';document.querySelector('.material p').textContent=b.dataset.copy})
 tabs[0].click()
}
const service=new URLSearchParams(location.search).get('service')
if(document.querySelector('select')&&/^[0-5]$/.test(service))document.querySelector('select').selectedIndex=Number(service)
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');reveal.unobserve(e.target)}}),{rootMargin:'0px 0px 4% 0px'})
 document.querySelectorAll('.grid a, section article,section img,.heading,blockquote,.cta h2').forEach(el=>{el.classList.add('reveal','wait');reveal.observe(el)})
 document.querySelectorAll('.elements button').forEach(el=>el.addEventListener('click',()=>{
 const pic=document.querySelector('.material img');pic.classList.remove('swap');void pic.offsetWidth;pic.classList.add('swap')
 }))
}
document.querySelectorAll('.furnace').forEach(panel=>{
 const buttons=panel.querySelectorAll('button'),photos=panel.querySelectorAll('figure img')
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach((b,j)=>{b.setAttribute('aria-expanded',String(i===j));photos[j].classList.toggle('selected',j===i)})
 })
})
const enquiry=document.querySelector('#enquiry')
if(enquiry){
 const type=new URLSearchParams(location.search).get('material')
 if(type!==null&&/^[0-3]$/.test(type))enquiry.elements.Material.selectedIndex=Number(type)+1
 const time=enquiry.elements.namedItem('Time'),day=enquiry.elements.namedItem('Date')
 day.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
 time.oninput=()=>day.required=Boolean(time.value)
 const zone=document.createElement('input')
 zone.type='hidden';zone.name='Time zone';zone.value=Intl.DateTimeFormat().resolvedOptions().timeZone||''
 enquiry.append(zone)
 const receipt=document.querySelector('#receipt'),send=enquiry.querySelector('button')
 enquiry.onsubmit=async e=>{
  e.preventDefault()
  if(enquiry.elements.Attachment.files[0]?.size>5242880){receipt.textContent='Please select a file smaller than 5 MB.';return}
  send.disabled=true;receipt.textContent='Submitting…'
  try{
   const r=await fetch('/api/enquiries',{method:'POST',body:new FormData(enquiry)})
   const data=await r.json()
   if(!r.ok||!data.id)throw Error(data.error||'Unable to confirm receipt.')
   const form=new FormData(enquiry)
   enquiry.reset()
   receipt.textContent='Request received. Save your reference '+data.id+'. A meeting is only confirmed once the team replies. No automatic email is sent.'
   const add=(label,href)=>{
    const a=document.createElement('a')
    a.className='line';a.href=href;a.textContent=label;a.target='_blank';a.rel='noopener'
    receipt.append(document.createElement('br'),a)
   }
   const msg='Please review my Hare Krishna Refinery enquiry '+data.id
   add('Notify the team on WhatsApp','https://wa.me/917738595000?text='+encodeURIComponent(msg))
   add('Email the team','mailto:info@harekrishnarefinery.com?subject='+encodeURIComponent(msg))
   if(form.get('Date')&&form.get('Time')){
    const start=new Date(form.get('Date')+'T'+form.get('Time'))
    const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
    const query=new URLSearchParams({action:'TEMPLATE',text:'Hare Krishna Refinery — pending confirmation',dates:stamp(start)+'/'+stamp(new Date(start.getTime()+1800000)),details:'Requested time only. Reference '+data.id})
    add('Hold 30 minutes in Google Calendar (tentative)','https://calendar.google.com/calendar/render?'+query)
   }
   send.textContent='Request received'
  }catch(err){receipt.textContent='Receipt unconfirmed. Check the fields and attachment or contact us directly. '+(err.message.startsWith('Please')?err.message:'');send.disabled=false}
 }
}
