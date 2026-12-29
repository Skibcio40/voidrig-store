const RPC = "https://bsc-dataseed.binance.org/";
const USDT = "0x55d398326f99059fF775485246999027B3197955";
const $ = id => document.getElementById(id);
let running = false, timer = null, lastBlock = 0;
const seen = new Map();
const rpc = async (method, params=[]) => {
  const res = await fetch(RPC,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})});
  if(!res.ok) throw new Error("RPC HTTP "+res.status);
  const data = await res.json();
  if(data.error) throw new Error(data.error.message || "Błąd RPC");
  return data.result;
};
const short = a => a.slice(0,7)+"…"+a.slice(-5);
const fmt = n => Number(n).toLocaleString("pl-PL",{maximumFractionDigits:6});
function render(){
  $("count").textContent=seen.size;
  $("positive").textContent=[...seen.values()].filter(x=>Number(x.bnb)>0).length;
  const root=$("wallets");
  if(!seen.size){root.innerHTML='<div class="empty">Brak wykrytych adresów.</div>';return;}
  root.innerHTML=[...seen.values()].sort((a,b)=>Number(b.bnb)-Number(a.bnb)).slice(0,150).map(x=>`<div class="wallet"><span class="addr" title="${x.address}">${short(x.address)}</span><span class="bal">${fmt(x.bnb)}</span><span class="bal">${fmt(x.usdt)}</span></div>`).join("");
}
async function balance(address){
  const [b,u]=await Promise.all([
    rpc("eth_getBalance",[address,"latest"]),
    rpc("eth_call",[{to:USDT,data:"0x70a08231000000000000000000000000"+address.slice(2)},"latest"])
  ]);
  return {bnb:Number(BigInt(b))/1e18,usdt:Number(BigInt(u))/1e18};
}
async function scan(){
  try{
    $("message").textContent="Pobieranie aktualnego bloku…";
    const latest=Number(BigInt(await rpc("eth_blockNumber")));
    $("block").textContent=latest.toLocaleString("pl-PL");
    if(!lastBlock) lastBlock=latest-1;
    const from=Math.max(lastBlock+1,latest-4);
    const to=latest;
    if(from<=to){
      for(let n=from;n<=to;n++){
        const block=await rpc("eth_getBlockByNumber",["0x"+n.toString(16),true]);
        for(const tx of (block?.transactions||[])){
          for(const a of [tx.from,tx.to]){
            if(a && !seen.has(a.toLowerCase())) seen.set(a.toLowerCase(),{address:a,bnb:0,usdt:0});
          }
        }
        $("bar").style.width=Math.round(((n-from+1)/(to-from+1))*100)+"%";
      }
      lastBlock=to;
      $("message").textContent=`Sprawdzanie sald ${seen.size} zebranych adresów…`;
      let checked=0;
      for(const entry of seen.values()){
        if(entry.checked) continue;
        try{Object.assign(entry,await balance(entry.address));entry.checked=true;}
        catch(e){entry.checked=true;entry.error=true;}
        checked++;
        if(checked%5===0){render();await new Promise(r=>setTimeout(r,120));}
      }
    }
    render();
    $("message").textContent=`Skan zakończony. Ostatni blok: ${latest}. Kolejny skan za 30 sekund.`;
    $("status").textContent="POŁĄCZONY";
    $("status").style.color="var(--green)";
  }catch(e){
    $("message").textContent="Błąd połączenia: "+e.message+". Spróbuj ponownie później.";
    $("status").textContent="BŁĄD RPC";
  }
}
$("start").addEventListener("click",async()=>{
  if(running)return;
  running=true;$("start").disabled=true;$("stop").disabled=false;
  await scan();
  if(running) timer=setInterval(scan,30000);
});
$("stop").addEventListener("click",()=>{
  running=false;clearInterval(timer);$("start").disabled=false;$("stop").disabled=true;
  $("message").textContent="Skanowanie zatrzymane.";$("status").textContent="ZATRZYMANY";
});
$("clear").addEventListener("click",()=>{seen.clear();lastBlock=0;render();$("message").textContent="Lista adresów wyczyszczona.";});
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
