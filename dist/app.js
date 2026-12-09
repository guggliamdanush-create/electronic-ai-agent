const $=id=>document.getElementById(id);
const paths={chip:"M7 6h10v12H7z M10 9h4v6h-4z M9 2v4m6-4v4M9 18v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4",compass:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 8l-3 6-5 2 3-6z",compare:"M3 5h7v14H3z M14 5h7v14h-7z",book:"M12 6Q6 2 2 5v14q5-3 10 0 5-3 10 0V5q-5-3-10 1v13",spark:"M11 3q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8z M19 2v5m-2.5-2.5h5",search:"M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",sliders:"M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10 M8 4h4v4H8z M14 10h4v4h-4z M6 16h4v4H6z",Headphones:"M4 15v-3a8 8 0 0 1 16 0v3 M4 13h4v7H4z M16 13h4v7h-4z",Earbuds:"M6 10a4 4 0 1 1 4-4v7q0 2-2 2t-2-2z M16 14a4 4 0 1 1 4-4v9q0 2-2 2t-2-2z",Speakers:"M6 2h12v20H6z M15 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M11 6h2",Keyboards:"M2 6h20v13H2z M6 10h1m3 0h1m3 0h1m3 0h1M7 15h10",Mice:"M6 10a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0z M12 5v5"};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=icon(e.dataset.icon));
let circuit="";
for(let r=0;r<4;r++){circuit+='<g transform="rotate('+r*90+')">';for(let j=0;j<6;j++){const x=-28+j*11,end=72+Math.abs(j-2)*11;circuit+='<path d="M'+x+' -42v-12l'+(j-2)*8+' -16v-'+(end-59)+'"/><circle cx="'+(x+(j-2)*8)+'" cy="'+(-end-11)+'" r="2.3" fill="#ece4fa"/>'}circuit+='</g>'}
$("traces").innerHTML=circuit+'<rect x="-44" y="-37" width="88" height="88" rx="8" fill="#bea6e4"/><rect x="-44" y="-44" width="88" height="88" rx="8" fill="#dbcbf1"/><rect x="-34" y="-34" width="68" height="68" rx="5" fill="#ad8ed4"/><rect x="-28" y="-28" width="56" height="56" rx="4" fill="#d9c7ee"/><path d="M0 -19Q2 -2 17 0Q2 3 0 19Q-2 3 -16 0Q-2 -2 0 -19Z" fill="#845cb4" stroke="none"/>';
let activeQuery="",selection=[],model=false,stream=null;
const options={Budget:[["2000","Up to ₹2,000"],["3000","Up to ₹3,000"],["5000","Up to ₹5,000"],["10000","Up to ₹10,000"]],Category:Object.keys(aliases),Brand:[...new Set(products.map(p=>p.brand))],Features:Object.keys(featureWords)};
for(const [label,items] of Object.entries(options)){
 const s=document.createElement("select");s.id=label;s.setAttribute("aria-label",label);s.add(new Option(label,""));items.forEach(v=>s.add(Array.isArray(v)?new Option(v[1],v[0]):new Option(v,v)));$("selects").append(s);s.onchange=()=>local && activeQuery ? $("search").requestSubmit() : render(true);
}
const filters=()=>Object.fromEntries(Object.keys(options).map(k=>[k,$(k).value]));
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=p=>p.photo?'<img src="'+p.photo+'" alt="'+p.name+'">':'<img src="images/'+(p.image??p.id)+'.webp" alt="'+p.name+' product illustration">';
let current=[];let live=null, requestNumber=0;
function halt(){stream?.abort();stream=null;$("insight").hidden=true}
function render(refresh=false){if(refresh)halt();current=live===null?matches(activeQuery,filters(),$("sort").value):live.slice(); if(live && $("sort").selectedIndex)current.sort((a,b)=>(a.price-b.price)*($("sort").selectedIndex===1?1:-1));if(live)current=current.slice(0,3);$("summary").textContent=current.length+" device"+(current.length===1?"":"s")+(live?" from shopping search":" found in the catalog");$("criteria").hidden=!activeQuery;$("criteria").textContent='Results for “'+activeQuery+'”';$("cards").innerHTML=current.map(p=>'<article class="card"><div class="visual">'+img(p)+'<span class="badge"><i>'+icon(p.category)+'</i>'+p.category+'</span></div><div class="content"><span class="brand">'+p.brand.toUpperCase()+'</span><h3>'+p.name+'</h3><div class="spec">'+p.specs.slice(0,2).join(" · ")+'</div><div class="price">'+money(p.price)+(p.price?' <small>reference price</small>':'')+'</div><div class="actions"><label><input type="checkbox" data-pick="'+p.id+'" '+(selection.includes(p.id)?"checked":"")+'>Compare</label><button data-info="'+p.id+'">View details</button></div></div></article>').join("")||'<div class="empty"><h3>No matching devices</h3><p>Try a different budget, category or feature.</p><button data-clear>Clear search and filters</button></div>';$("count").textContent=selection.length;compare()}
function compare(){let ps=selection.map(id=>products[id]);if(!ps.length){$("comparison").innerHTML='<h3>Your comparison is empty</h3><p>Choose Compare on a device card to add it here.</p><button data-discover>Browse devices</button>';return}const rows=[["Device",p=>img(p)+"<br><strong>"+p.name+"</strong>"],["Reference price",p=>money(p.price)],["Category",p=>p.category],["Specifications",p=>p.specs.join("<br>")],["Features",p=>p.features.join("<br>")],["Product link",p=>'<a target="_blank" rel="noopener" href="'+p.url+'">Open listing</a>'],["Selection",p=>'<button data-remove="'+p.id+'">Remove</button>']];$("comparison").innerHTML='<table>'+rows.map(([label,cell])=>'<tr><th scope="row">'+label+'</th>'+ps.map(p=>'<td>'+cell(p)+'</td>').join("")+'</tr>').join("")+'</table>'}
function route(){const id=["compare","guide"].includes(location.hash.slice(1))?location.hash.slice(1):"discover";["discover","compare","guide"].forEach(k=>$(k).hidden=k!==id);document.querySelectorAll("[data-page]").forEach(n=>n.classList.toggle("active",n.dataset.page===id))}
function reset(){requestNumber++;live=null;activeQuery="";$("query").value="";for(const k in options)$(k).value="";$("sort").selectedIndex=0;render(true)}
function dialog(html){$("dialogContent").innerHTML=html;if(!$("details").open)$("details").showModal()}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.page)location.hash=b.dataset.page;
 if(b.hasAttribute("data-info")){const p=products[b.dataset.info];dialog(img(p)+'<span class="eyebrow">'+p.category.toUpperCase()+'</span><h2>'+p.name+'</h2><p>'+money(p.price)+(p.price?" · catalog reference price":"")+'</p><ul>'+p.specs.concat(p.features).map(s=>'<li>'+s+'</li>').join("")+'</ul><a class="primary" href="'+p.url+'" target="_blank" rel="noopener">Visit product listing</a><p class="source">Check the listing for current price, colour and availability.</p>')}
 if(b.hasAttribute("data-remove")){selection=selection.filter(id=>id!==Number(b.dataset.remove));render()}
 if(b.hasAttribute("data-clear")||b.id==="reset")reset();
 if(b.hasAttribute("data-discover"))location.hash="discover";
 if(b.className==="close")$("details").close();
 if(b.parentElement.className==="examples"){$("query").value=b.textContent;$("search").requestSubmit()}
});
$("cards").onchange=e=>{const id=Number(e.target.dataset.pick);if(e.target.checked&&selection.length===3){e.target.checked=false;$("toast").textContent="Compare up to three devices. Remove one in Compare.";setTimeout(()=>$("toast").textContent="",3500);return}selection=e.target.checked?[...selection,id]:selection.filter(v=>v!==id);render()};
$("sort").onchange=()=>render(true);window.onhashchange=route;
const local=["localhost","127.0.0.1"].includes(location.hostname);
$("mode").onclick=()=>dialog('<h2>Recommendation engine</h2><p>Catalog mode filters six saved products immediately. Run the local edition to add a streamed explanation from Qwen3:4b.</p><a href="local-edition.zip" download>Download the local project</a><pre>ollama pull qwen3:4b\npython -m pip install -r requirements.txt\npython -m uvicorn backend:app</pre><p>Extract the ZIP and run these commands in its folder with Ollama running. Open <code>http://127.0.0.1:8000</code> on your laptop.</p>'+(local?'<button class="connect" id="toggle">Use '+(model?"catalog mode":"local Qwen")+'</button>':''));
document.addEventListener("click",e=>{if(e.target.id==="toggle"){model=!model;$("mode").innerHTML='<em></em>'+(model?"Local Qwen":"Catalog mode");halt();$("details").close()}});
$("search").onsubmit=async e=>{e.preventDefault();activeQuery=$("query").value.trim();const serial=++requestNumber;halt();
if(local && activeQuery){
 const f=filters();live=[];render();$("cards").textContent="Searching Indian shopping listings…";
 try{
 const query=[activeQuery,f.Brand,f.Category,f.Features,f.Budget?"under INR "+f.Budget:""].filter(Boolean).join(" ");
 const res=await fetch("/api/shop?q="+encodeURIComponent(query));const items=await res.json();
 if(serial!==requestNumber)return;
 if(!res.ok)throw Error(items.detail||"Shopping search unavailable");
 const ceiling=Math.min(extract(activeQuery).budget??Infinity,Number(f.Budget)||Infinity);
 const strict=/under|below|less than/i.test(activeQuery);
 const names=new Set();
 for(const x of items){
 if(x.price>ceiling||(strict&&x.price===extract(activeQuery).budget)||names.has(x.name.toLowerCase()))continue;
 names.add(x.name.toLowerCase()); if(f.Brand&&!x.name.toLowerCase().includes(f.Brand.toLowerCase()))continue;
 const p={id:products.length,name:escapeHTML(x.name),brand:escapeHTML(x.store),category:f.Category||"Electronics",price:x.price,photo:escapeHTML(x.photo),url:escapeHTML(x.url),specs:x.description?[escapeHTML(x.description)]:[],features:[],use:""};
 products.push(p);live.push(p);
 }
 }catch(err){if(serial===requestNumber)$("cards").textContent=err.message;return}
}else live=null;
render(true);if(!model||!current.length||!activeQuery)return;const ctrl=new AbortController();stream=ctrl;$("insight").hidden=false;$("response").textContent="Waiting for Qwen…";try{const res=await fetch("/api/recommend",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({request:activeQuery,devices:current.map(p=>({name:p.name,price:p.price,specs:p.specs}))}),signal:ctrl.signal});if(!res.ok)throw Error();const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();let output="";while(true){const {value,done}=await reader.read();if(done)break;output+=value;$("response").textContent=output}if(!output)throw Error()}catch(err){if(!ctrl.signal.aborted)$("response").textContent="Qwen could not finish. Check that Ollama is running and qwen3:4b is installed. Your catalog matches are ready."}};
const phases=[
["Connect Ollama","Start Ollama on your laptop and install qwen3:4b. The local edition serves the frontend and API at the same address. Select Catalog mode, then Use local Qwen to enable model calls."],
["Understand the request","The browser extracts a budget from phrases like “under ₹5k”, recognizes listed brands, categories and features, and keeps words such as travel or work for ranking. Edit the request and select Find devices to run it again. This edition uses a small deterministic parser. Phase 2 of your project can extend it with structured Qwen output."],
["Retrieve product data","catalog.js stores names, saved INR prices, specifications, image paths and source URLs. The browser fetches the bundled product illustrations and opens the source URL when you choose a listing. Prices are snapshots. For live results, replace this catalog adapter with your Phase 3 shopping search API on the backend and keep its key there."],
["Connect tools","The search form calls matches() to retrieve catalog candidates. In local Qwen mode the frontend sends the request and matching records to POST /api/recommend. A future tool-calling agent can reuse the catalog fields and ranking rules."],
["Filter and rank","Budget, category, brand and required features are combined. A maximum budget excludes unknown prices. Preferred-use words rank the remaining records. The sort menu can order by price, with unknown prices last."],
["Serve and stream with FastAPI","backend.py receives JSON from the browser and sends a POST request to Ollama’s /api/generate endpoint with stream enabled. Ollama sends newline-delimited JSON. FastAPI forwards each response fragment as text. The browser reads the stream and appends fragments below the cards. Changing the search cancels the old browser request."],
["Build the frontend","index.html defines the form, filters and comparison view. app.js updates the cards when inputs change. Comparison keeps up to three selections while you refine results. style.css handles the responsive layout."],
["Test and continue on GitHub","Download the local project, extract it in a new folder in your existing repository, and review the files. Try “headphones under ₹5k”, compare devices and stop Ollama to check the fallback. Commit the reviewed folder on a feature branch. Each phase has its own Markdown file in docs/ for your GitHub project."]];
$("phases").innerHTML=phases.map(([title,body],i)=>'<details><summary>Phase '+(i+1)+' · '+title+'</summary><p>'+body+'</p></details>').join('')+'<p style="margin-top:18px"><a href="local-edition.zip" download>Download source and phase notes (.zip)</a></p>';render();route();
