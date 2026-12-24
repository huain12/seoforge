(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
/* theme */
try{if(localStorage.getItem("seoforge-theme")==="light")document.body.classList.add("light")}catch(e){}
var tb=$("themeBtn");if(tb)tb.onclick=function(){document.body.classList.toggle("light");try{localStorage.setItem("seoforge-theme",document.body.classList.contains("light")?"light":"dark")}catch(e){}};
/* homepage search */
var search=$("toolSearch");if(search){search.oninput=function(){var q=search.value.toLowerCase();document.querySelectorAll(".card[data-name]").forEach(function(c){c.style.display=c.dataset.name.toLowerCase().indexOf(q)>-1?"":"none"})}}
function copyText(t,msg){function done(){if(msg)msg.textContent="Copied!"}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){fallback()})}else fallback();function fallback(){var ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done()}catch(e){}ta.remove()}}
function download(name,text,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}
function validUrl(u){try{var x=new URL(u);return x.protocol==="http:"||x.protocol==="https:"}catch(e){return false}}
window.SEOForge={copyText:copyText,download:download,esc:esc,validUrl:validUrl,$:$};

/* ---- Sitemap generator ---- */
if($("smGenerate")){
 var file=$("smFile");
 if(file)file.onchange=function(){var f=file.files[0];if(!f)return;f.text().then(function(t){$("smUrls").value=t;updateCount()})};
 function lines(){return $("smUrls").value.split(/\r?\n/).map(function(s){return s.trim().split(",")[0].trim()}).filter(Boolean)}
 function updateCount(){$("smCount").textContent=lines().length+" URL(s) entered"}
 $("smUrls").oninput=updateCount;updateCount();
 $("smGenerate").onclick=function(){
  var base=$("smBase").value.trim().replace(/\/?$/,"/");
  var seen={},urls=[],invalid=[];
  lines().forEach(function(u){
    var full=/^https?:\/\//i.test(u)?u:(base&&validUrl(base)?base+u.replace(/^\//,""):u);
    if(!validUrl(full)){invalid.push(u);return}
    if(!seen[full]){seen[full]=1;urls.push(full)}
  });
  var lastmod=$("smLastmod").value,freq=$("smFreq").value,prio=$("smPriority").value;
  var xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  urls.forEach(function(u){xml+="  <url>\n    <loc>"+esc(u)+"</loc>\n";if(lastmod)xml+="    <lastmod>"+lastmod+"</lastmod>\n";if(freq)xml+="    <changefreq>"+freq+"</changefreq>\n";if(prio)xml+="    <priority>"+prio+"</priority>\n";xml+="  </url>\n"});
  xml+="</urlset>\n";
  $("smOut").value=xml;
  $("smMsg").innerHTML='<span class="ok">'+urls.length+' valid unique URL(s).</span>'+(invalid.length?' <span class="err">Invalid skipped: '+esc(invalid.join(", "))+"</span>":"");
 };
 $("smCopy").onclick=function(){copyText($("smOut").value,$("smMsg"))};
 $("smDownload").onclick=function(){download("sitemap.xml",$("smOut").value,"application/xml")};
 $("smReset").onclick=function(){$("smUrls").value="";$("smOut").value="";$("smMsg").textContent="";updateCount()};
}
/* ---- Robots generator ---- */
if($("rbGenerate")){
 var groups=$("rbGroups");
 function addGroup(agent){
  var d=document.createElement("div");d.className="rb-group panel";
  d.innerHTML='<label>User-agent</label><input class="rb-agent" value="'+esc(agent||"*")+'"><label>Disallow paths (one per line)</label><textarea class="rb-dis" placeholder="/private/"></textarea><label>Allow paths (one per line)</label><textarea class="rb-allow" placeholder="/public/"></textarea><button type="button" class="btn secondary rb-remove">Remove group</button>';
  d.querySelector(".rb-remove").onclick=function(){d.remove();gen()};
  groups.appendChild(d);
 }
 function gen(){
  var out=[];
  groups.querySelectorAll(".rb-group").forEach(function(g){
    out.push("User-agent: "+(g.querySelector(".rb-agent").value.trim()||"*"));
    g.querySelector(".rb-dis").value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean).forEach(function(p){out.push("Disallow: "+p)});
    g.querySelector(".rb-allow").value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean).forEach(function(p){out.push("Allow: "+p)});
    out.push("");
  });
  var sm=$("rbSitemap").value.trim();if(sm)out.push("Sitemap: "+sm);
  $("rbOut").value=out.join("\n").trim()+"\n";
 }
 addGroup("*");gen();
 $("rbAdd").onclick=function(){addGroup("Googlebot")};
 $("rbGenerate").onclick=gen;
 $("rbAllowAll").onclick=function(){groups.innerHTML="";addGroup("*");gen();$("rbMsg").textContent="Allow-all preset applied."};
 $("rbBlockAll").onclick=function(){groups.innerHTML="";addGroup("*");groups.querySelector(".rb-dis").value="/";gen();$("rbMsg").innerHTML='<span class="err">Warning: this blocks all crawlers from the whole site.</span>'};
 $("rbCopy").onclick=function(){gen();copyText($("rbOut").value,$("rbMsg"))};
 $("rbDownload").onclick=function(){gen();download("robots.txt",$("rbOut").value)};
}
/* ---- Meta tag generator ---- */
if($("mtGenerate")){
 function genMeta(){
  var t=$("mtTitle").value,d=$("mtDesc").value,u=$("mtUrl").value.trim(),a=$("mtAuthor").value.trim(),lang=$("mtLang").value.trim()||"en";
  $("mtTitleCount").textContent=t.length+" characters (aim 50–60)";
  $("mtDescCount").textContent=d.length+" characters (aim 140–160)";
  var robots=($("mtIndex").checked?"index":"noindex")+","+($("mtFollow").checked?"follow":"nofollow");
  var out="<title>"+esc(t)+"</title>\n"+'<meta name="description" content="'+esc(d)+'">\n'+'<meta name="robots" content="'+robots+'">\n';
  if(a)out+='<meta name="author" content="'+esc(a)+'">\n';
  if(u)out+='<link rel="canonical" href="'+esc(u)+'">\n';
  out+='<meta http-equiv="content-language" content="'+esc(lang)+'">\n';
  $("mtOut").value=out;
  $("mtPreview").innerHTML='<div class="u">'+esc(u||"https://example.com/page")+'</div><div class="t">'+esc(t||"Page title")+"</div><div>"+esc(d||"Meta description preview…")+"</div>";
 }
 ["mtTitle","mtDesc","mtUrl","mtAuthor","mtLang","mtIndex","mtFollow"].forEach(function(id){$(id).addEventListener("input",genMeta);$(id).addEventListener("change",genMeta)});
 genMeta();
 $("mtGenerate").onclick=genMeta;
 $("mtCopy").onclick=function(){copyText($("mtOut").value,$("mtMsg"))};
 $("mtDownload").onclick=function(){download("meta-tags.html",$("mtOut").value,"text/html")};
}
/* ---- Open Graph generator ---- */
if($("ogGenerate")){
 function genOg(){
  var t=$("ogTitle").value,d=$("ogDesc").value,u=$("ogUrl").value.trim(),img=$("ogImage").value.trim(),type=$("ogType").value,card=$("ogCard").value;
  var missing=[];if(!t)missing.push("title");if(!d)missing.push("description");if(!validUrl(u))missing.push("valid URL");if(img&&!validUrl(img))missing.push("valid image URL");
  var out='<meta property="og:title" content="'+esc(t)+'">\n<meta property="og:description" content="'+esc(d)+'">\n<meta property="og:type" content="'+type+'">\n<meta property="og:url" content="'+esc(u)+'">\n';
  if(img)out+='<meta property="og:image" content="'+esc(img)+'">\n';
  out+='<meta name="twitter:card" content="'+card+'">\n<meta name="twitter:title" content="'+esc(t)+'">\n<meta name="twitter:description" content="'+esc(d)+'">\n';
  if(img)out+='<meta name="twitter:image" content="'+esc(img)+'">\n';
  $("ogOut").value=out;
  $("ogMsg").innerHTML=missing.length?'<span class="err">Missing/invalid: '+missing.join(", ")+"</span>":'<span class="ok">All required fields valid.</span>';
  $("ogPreview").innerHTML=(img&&validUrl(img)?'<img src="'+esc(img)+'" alt="">':"")+'<div class="sp"><strong>'+esc(t||"Title")+"</strong><br>"+esc(d||"Description")+'<br><span class="small">'+esc(u)+"</span></div>";
 }
 ["ogTitle","ogDesc","ogUrl","ogImage","ogType","ogCard"].forEach(function(id){$(id).addEventListener("input",genOg);$(id).addEventListener("change",genOg)});
 genOg();
 $("ogGenerate").onclick=genOg;
 $("ogCopy").onclick=function(){copyText($("ogOut").value,$("ogMsg"))};
 $("ogDownload").onclick=function(){download("open-graph-tags.html",$("ogOut").value,"text/html")};
}
/* ---- Canonical generator ---- */
if($("cnGenerate")){
 $("cnGenerate").onclick=function(){
  var u=$("cnUrl").value.trim();
  if(!validUrl(u)){$("cnMsg").innerHTML='<span class="err">Enter a valid absolute URL starting with https://</span>';$("cnOut").value="";return}
  $("cnOut").value='<link rel="canonical" href="'+esc(u)+'">';
  $("cnMsg").innerHTML='<span class="ok">Canonical tag ready.</span>';
 };
 $("cnCopy").onclick=function(){copyText($("cnOut").value,$("cnMsg"))};
}
/* ---- Schema generator ---- */
if($("scGenerate")){
 var fields=$("scFields");
 var defs={
  WebSite:[["name","Website name"],["url","Website URL"]],
  Organization:[["name","Organization name"],["url","Website URL"],["logo","Logo URL"]],
  Article:[["headline","Headline"],["author","Author name"],["datePublished","Date published (YYYY-MM-DD)"],["image","Image URL"]],
  BreadcrumbList:[["items","Items as Name|URL, one per line","textarea"]],
  SoftwareApplication:[["name","App name"],["applicationCategory","Category"],["operatingSystem","Operating system"]],
  FAQPage:[["faqs","Questions as Question|Answer, one per line","textarea"]]
 };
 function renderFields(){
  fields.innerHTML="";
  defs[$("scType").value].forEach(function(f){
   var l=document.createElement("label");l.textContent=f[1];fields.appendChild(l);
   var inp=document.createElement(f[2]==="textarea"?"textarea":"input");inp.id="sc_"+f[0];fields.appendChild(inp);
  });
 }
 function val(id){var e=$("sc_"+id);return e?e.value.trim():""}
 function genSchema(){
  var type=$("scType").value,obj={"@context":"https://schema.org","@type":type};
  if(type==="BreadcrumbList"){
   obj.itemListElement=val("items").split(/\r?\n/).filter(Boolean).map(function(line,i){var p=line.split("|");return{"@type":"ListItem","position":i+1,"name":(p[0]||"").trim(),"item":(p[1]||"").trim()}});
  }else if(type==="FAQPage"){
   obj.mainEntity=val("faqs").split(/\r?\n/).filter(Boolean).map(function(line){var p=line.split("|");return{"@type":"Question","name":(p[0]||"").trim(),"acceptedAnswer":{"@type":"Answer","text":(p.slice(1).join("|")||"").trim()}}});
  }else if(type==="Article"){
   obj.headline=val("headline");if(val("author"))obj.author={"@type":"Person","name":val("author")};
   if(val("datePublished"))obj.datePublished=val("datePublished");if(val("image"))obj.image=val("image");
  }else{
   defs[type].forEach(function(f){if(val(f[0]))obj[f[0]]=val(f[0])});
  }
  var json=JSON.stringify(obj,null,2);
  try{JSON.parse(json);$("scMsg").innerHTML='<span class="ok">Valid JSON-LD.</span>'}catch(e){$("scMsg").innerHTML='<span class="err">Invalid JSON.</span>'}
  $("scOut").value='<script type="application/ld+json">\n'+json+"\n<\/script>";
 }
 $("scType").onchange=function(){renderFields();genSchema()};
 renderFields();genSchema();
 $("scGenerate").onclick=genSchema;
 $("scCopy").onclick=function(){copyText($("scOut").value,$("scMsg"))};
 $("scDownload").onclick=function(){download("schema.json",$("scOut").value,"application/json")};
}
})();
