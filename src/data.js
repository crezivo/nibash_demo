export const TODAY='2026-12-21'
export const PROJECTS=[
 {id:0,en:'Karnaphuli Heights',bn:'কর্ণফুলী হাইটস',area:'Agrabad, Chattogram'},
 {id:1,en:'Nasirabad Garden',bn:'নাসিরাবাদ গার্ডেন',area:'Nasirabad, Chattogram'},
 {id:2,en:'Khulshi Trade Centre',bn:'খুলশী ট্রেড সেন্টার',area:'Khulshi, Chattogram'}]
const NAMES=['Abdul Karim','Nusrat Jahan','Rafiqul Islam','Farhana Akter','Tanvir Ahmed','Shirin Sultana','Mahbub Alam','Sadia Rahman','Jamal Uddin','Rumana Haque','Imran Hossain']
const PATTERN=['sold','rented','vacant','sold','booked','rented','sold','vacant','rented','booked','sold']
let rc=1000
const line=(label,amt,due,paid)=>({id:'L'+(++rc),label,amt,due,paid:paid?{no:'MR-'+rc,date:due,method:['Bank','bKash','Cash'][rc%3]}:null})
export function seed(){
 rc=1000
 const units=[]
 PROJECTS.forEach(p=>{for(let f=6;f>=1;f--)for(let c=0;c<4;c++){
  const i=units.length, status=PATTERN[(i*3+p.id)%11]
  const u={id:i,pid:p.id,floor:f,no:f+'ABCD'[c],status,cust:'',phone:'',price:5500000+p.id*900000+f*100000,rent:22000+p.id*6000,dep:{ref:0,adj:0,non:0},history:[]}
  if(status!=='vacant'){u.since='2026-'+['06','07','08','09','10','11','12'][(i*5+p.id)%7];u.cust=NAMES[i%11];u.phone='017XX-'+(100000+i*7919%899999)}
  const late=i%4===0
  if(status==='sold')u.history=[line('Down payment',u.price*.2,'2026-06-10',1),line('Installment 1',u.price*.05,'2026-09-10',1),line('Installment 2',u.price*.05,'2026-12-10',!late),line('Installment 3',u.price*.05,'2027-03-10')]
  if(status==='booked')u.history=[line('Booking money',300000,'2026-10-05',1),line('Down payment',u.price*.15,late?'2026-12-05':'2027-01-15')]
  if(status==='rented'){u.dep={ref:50000,adj:u.rent*4,non:200000+p.id*50000};u.history=['10','11','12'].map(m=>line('Rent 2026-'+m,u.rent,`2026-${m}-07`,m!=='12'||!late))}
  units.push(u)
 }})
 const ex=(pid,title,amt,status='approved')=>({id:'E'+(++rc),pid,title,amt,status,date:'2026-12-'+(10+rc%10)})
 return{units,expenses:[ex(0,'Construction contractor',7200000),ex(0,'Rod and cement',2100000),ex(1,'Construction contractor',8400000),ex(1,'Electrical works',900000),ex(2,'Land and piling',11500000),ex(0,'Lift installation',1850000,'pending'),ex(2,'Glass facade advance',950000,'pending'),ex(1,'Security salary',120000)],
 roles:[{name:'Project Manager',perms:['view','status','expense'],projects:[0]},{name:'Accountant',perms:['view','pay'],projects:[0,1,2]}],
 staff:[{name:'Sohel Rana',role:'Project Manager'},{name:'Mitu Das',role:'Accountant'},{name:'Arif Chowdhury',role:''}]}
}
