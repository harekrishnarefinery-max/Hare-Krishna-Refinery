const sheet=document.querySelector('.qSheet')
const [weight,purity]=sheet.querySelectorAll('input')
function calculate(){
 const valid=weight.validity.valid&&purity.validity.valid&&Number.isFinite(weight.valueAsNumber*purity.valueAsNumber)
 const grams=weight.valueAsNumber*purity.valueAsNumber/100
 sheet.querySelector('output').value=valid?(grams>0&&grams<0.000001?'<0.000001':grams.toLocaleString('en-IN',{maximumFractionDigits:6}))+' g':'Check the weight and enter a purity from 0 to 100%.'
 sheet.querySelector('.qBar div').style.width=valid?purity.value+'%':'0%'
}
sheet.oninput=calculate
sheet.querySelector('button').onclick=()=>{weight.value=250;purity.value=75;calculate()}
calculate()
