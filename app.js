const $=id=>document.getElementById(id);
const KEY="lacuerda2.songs.v1";
const starter=[
 {id:"demo1",title:"Mi primera canción",artist:"Canción de ejemplo",favorite:false,lines:[{chord:"G",lyric:"Aquí puedes escribir tu primera línea."},{chord:"C",lyric:"Agrega tus propias letras y acordes."},{chord:"D",lyric:"Este contenido es solo de demostración."}]}
];
let songs=JSON.parse(localStorage.getItem(KEY)||"null")||starter;
let current=null,transpose=0,mode="Guitarra",editing=null;
function save(){localStorage.setItem(KEY,JSON.stringify(songs));renderLists()}
function show(id){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(id).classList.add("active");document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("selected",b.dataset.view===id))}
function renderLists(){const q=($("search").value||"").toLowerCase();const list=songs.filter(s=>(s.title+" "+s.artist).toLowerCase().includes(q));$("songCount").textContent=list.length+" canciones";$("songList").innerHTML=list.map(s=>card(s)).join("");$("favoriteList").innerHTML=songs.filter(s=>s.favorite).map(s=>card(s)).join("")||'<p class="muted">Todavía no tienes favoritos.</p>'}
function card(s){return `<div class="song-card"><div data-open="${s.id}" style="flex:1;cursor:pointer"><div class="song-name">${esc(s.title)}</div><div class="song-artist">${esc(s.artist)}</div></div><button data-fav="${s.id}" aria-label="Favorito">${s.favorite?"♥":"♡"}</button></div>`}
function esc(x){return String(x||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openSong(id){current=songs.find(s=>s.id===id);if(!current)return;transpose=0;renderSong();show("songView")}
const notes=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
function shiftChord(ch,n){return ch.replace(/[A-G]#?/g,m=>notes[(notes.indexOf(m)+n+120)%12])}
function renderSong(){$("songTitle").textContent=current.title;$("songArtist").textContent=current.artist;$("favoriteBtn").textContent=current.favorite?"♥":"♡";$("transposeLabel").textContent="Tono: "+(transpose>0?"+":"")+transpose;$("modeBtn").textContent=mode;$("chordsArea").innerHTML=current.lines.map(l=>`<div class="lyric-line">${l.chord?`<span class="chord">${esc(shiftChord(l.chord,transpose))}</span>`:""}${esc(l.lyric)}</div>`).join("")}
function editor(song){editing=song?.id||null;$("editorHeading").textContent=song?"Editar canción":"Nueva canción";$("titleInput").value=song?.title||"";$("artistInput").value=song?.artist||"";$("linesInput").value=(song?.lines||[]).map(l=>(l.chord||"")+"|"+l.lyric).join("\n");show("editorView")}
function parseLines(t){return t.split("\n").map(line=>{const i=line.indexOf("|");return i<0?{chord:"",lyric:line}:{chord:line.slice(0,i).trim(),lyric:line.slice(i+1).trim()}}).filter(l=>l.chord||l.lyric)}
document.addEventListener("click",e=>{const o=e.target.closest("[data-open]"),f=e.target.closest("[data-fav]"),n=e.target.closest("[data-view]");if(o)openSong(o.dataset.open);if(f){const s=songs.find(x=>x.id===f.dataset.fav);s.favorite=!s.favorite;save()}if(n)show(n.dataset.view)});
$("search").addEventListener("input",renderLists);
$("addSong").onclick=()=>editor();
$("backBtn").onclick=()=>show("searchView");$("cancelEdit").onclick=()=>show(current?"songView":"searchView");
$("favoriteBtn").onclick=()=>{current.favorite=!current.favorite;save();renderSong()};
$("downBtn").onclick=()=>{transpose--;renderSong()};$("upBtn").onclick=()=>{transpose++;renderSong()};
$("modeBtn").onclick=()=>{mode=mode==="Guitarra"?"Piano":"Guitarra";renderSong()};
$("editCurrent").onclick=()=>editor(current);
$("saveSong").onclick=()=>{const title=$("titleInput").value.trim();if(!title){alert("Escribe el título de la canción.");return}const data={id:editing||("s"+Date.now()),title,artist:$("artistInput").value.trim(),favorite:editing?(songs.find(s=>s.id===editing)?.favorite||false):false,lines:parseLines($("linesInput").value)};if(editing)songs=songs.map(s=>s.id===editing?data:s);else songs.unshift(data);save();current=data;renderSong();show("songView")};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(songs,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="la-cuerda-2-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data))throw Error();songs=data;save();alert("Copia importada.");}catch{alert("No se pudo leer ese archivo.");}e.target.value=""};
renderLists();if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
