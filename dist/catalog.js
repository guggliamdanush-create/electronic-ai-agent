const products = [
 ["Sony WH-CH520","Sony","Headphones",3990,"50-hour battery","Bluetooth 5.2","On-ear","Wireless|Multi-device","music calls study everyday travel","https://www.smartprix.com/mobile_headphones/sony-wh-ch520-wireless-headphones-ppd1nz1ey6wc"],
 ["OnePlus Nord Buds 3","OnePlus","Earbuds",2799,"12.4 mm dynamic drivers","ANC up to 32 dB","Up to 43 hours with case (ANC off)","Wireless|Noise cancelling","commute travel music workout calls","https://www.oneplus.in/oneplus-nord-buds-3"],
 ["CMF Buds 2a","CMF","Earbuds",2199,"12.4 mm drivers","Active noise cancellation","Up to 35.5 hours with case","Wireless|Noise cancelling|Water resistant","commute travel music workout calls","https://in.nothing.tech/products/cmf-buds-2a"],
 ["realme Buds T310","realme","Earbuds",2399,"12.4 mm drivers","Active noise cancellation","Up to 40 hours with case","Wireless|Noise cancelling|Water resistant","commute travel music workout calls","https://buy.realme.com/in/goods/370"],
 ["JBL Go 3","JBL","Speakers",2999,"IP67 waterproof","5-hour battery","Bluetooth speaker","Wireless|Water resistant","travel outdoor party music","https://in.jbl.com/GO%2B3-.html"],
 ["Logitech K380","Logitech","Keyboards",null,"Compact layout","Multi-device pairing","Bluetooth keyboard","Wireless|Multi-device","desk work study typing office","https://www.logitech.com/en-in/products/keyboards/k380-multi-device.html"],
 ["Sony WH-CH720N","Sony","Headphones",9990,"35 hours with ANC","Over-ear","Active noise cancellation","Wireless|Noise cancelling|Multi-device","travel music study commute calls","https://shopatsc.com/products/wh-ch720n-bcin"],
 ["Logitech M185","Logitech","Mice",null,"USB nano receiver","2.4 GHz wireless","Compact optical mouse","Wireless","work office laptop productivity","https://www.logitech.com/en-in/products/mice/m185-wireless-mouse.html"]
].map(([name,brand,category,price,a,b,c,features,use,url],id)=>({id,name,brand,category,price,specs:[a,b,c],features:features.split("|"),use,url,image:category==="Earbuds"?id+5:id}));
const money=n=>n==null?"Check retailer":"₹"+n.toLocaleString("en-IN");
const aliases={Headphones:/\b(headphones?|headsets?|over.ear|on.ear)\b/i,Earbuds:/\b(earbuds?|buds|tws|earphones?)\b/i,Speakers:/\bspeakers?\b/i,Keyboards:/\bkeyboards?\b/i,Mice:/\b(mouse|mice)\b/i};
const featureWords={"Noise cancelling":/\banc\b|noise.?cancel/i,"Water resistant":/water.?proof|water.?resist|ip67|sweat.?resist/i,"Multi-device":/multi.?device|multipoint/i,"Wireless":/wireless/i};
function extract(q){
 const amount=q.match(/(?:under|below|within|up to|less than|budget(?: of)?|maximum|max|around|₹|rs\.?|inr)\s*(?:₹|inr|rs\.?)?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i);
 const budget=amount?Number(amount[1].replaceAll(",",""))*(amount[2]?1000:1):null;
 return {budget,category:Object.keys(aliases).find(k=>aliases[k].test(q)),brand:products.find(p=>q.toLowerCase().includes(p.brand.toLowerCase()))?.brand,features:Object.keys(featureWords).filter(k=>featureWords[k].test(q)),unknown:/\b(phones?|smartphones?|laptops?|tablets?|monitors?|televisions?|cameras?|smartwatches?|chargers?|gaming consoles?)\b/i.test(q)&&!Object.values(aliases).some(r=>r.test(q)),words:q.toLowerCase().match(/[a-z0-9-]+/g)||[]};
}
function matches(q,f,sort){
 const a=extract(q);
 const limits=[a.budget,Number(f.Budget)||null].filter(x=>x!=null);
 const score=p=>a.words.filter(w=>w.length>2&&(p.use+" "+p.name+" "+p.specs.join(" ")).toLowerCase().includes(w)).length;
 return products.filter(p=>!a.unknown&&(!limits.length||(p.price!=null&&p.price<=Math.min(...limits)))&&[a.category,f.Category].every(x=>!x||x===p.category)&&[a.brand,f.Brand].every(x=>!x||x===p.brand)&&[...a.features,f.Features].every(x=>!x||p.features.includes(x))).sort((p,b)=>sort==="Best match"&&a.category==="Earbuds"?p.price-b.price:sort==="Best match"?score(b)-score(p):p.price==null?1:b.price==null?-1:(p.price-b.price)*(sort.includes("high to low")?-1:1));
}
