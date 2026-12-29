(()=>{
const preview=document.querySelector('#quickContact video')
const control=document.querySelector('#quickContact .motion')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let enabled=!reduce.matches && sessionStorage.getItem('pausePreview')!=='yes'
function sync(){
 if(enabled&&!document.hidden&&!dialog.open)preview.play().catch(()=>{enabled=false;label()})
 else preview.pause()
}
function label(){
 const paused=preview.paused
 control.textContent=paused?'▶':'Ⅱ'
 control.title=paused?'Play video preview':'Pause video preview'
 control.setAttribute('aria-label',control.title)
}
preview.muted=true
preview.onplay=preview.onpause=label
control.onclick=()=>{enabled=preview.paused;sessionStorage.setItem('pausePreview',enabled?'no':'yes');sync()}
document.querySelector('#quickContact .mini').onclick=()=>showFilm('fire')
new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',sync)
reduce.addEventListener('change',()=>{if(reduce.matches){enabled=false;sync()}})
label();sync()
})()
