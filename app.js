const USER="zxan", $=s=>document.querySelector(s);
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("zxan-theme",t)}catch(e){}$("#theme-label").textContent=t==="dark"?"Light mode":"Dark mode";$("#theme-toggle").setAttribute("aria-label",t==="dark"?"Switch to light theme":"Switch to dark theme");document.querySelector('meta[name="theme-color"]').content=t==="dark"?"#111310":"#f7f7f4"}
setTheme(document.documentElement.dataset.theme||"light");
$("#theme-toggle").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
const toggle=$("#menu-toggle"),nav=$("#primary-nav");toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");nav.classList.toggle("is-open",open)});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false")}));
$("#year").textContent=new Date().getFullYear();
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function card(r){return `<a class="repo-card" href="${esc(r.html_url)}" target="_blank" rel="noopener"><div class="repo-card-top"><h3>${esc(r.name)}</h3>${r.fork?'<span class="repo-badge">FORK</span>':""}</div><p>${esc(r.description||"No description added yet.")}</p><div class="repo-meta"><span>${esc(r.language||"Open source")}</span><span>★ ${Number(r.stargazers_count||0)}</span><span>⑂ ${Number(r.forks_count||0)}</span></div></a>`}
async function loadGitHub(){const status=$("#github-status"),grid=$("#repo-grid");try{const h={"Accept":"application/vnd.github+json"},[pr,rr]=await Promise.all([fetch("https://api.github.com/users/"+USER,{headers:h}),fetch("https://api.github.com/users/"+USER+"/repos?sort=updated&per_page=100",{headers:h})]);if(!pr.ok||!rr.ok)throw Error("GitHub API unavailable");const [p,repos]=await Promise.all([pr.json(),rr.json()]);$("#github-repos").textContent=p.public_repos??"—";$("#github-followers").textContent=p.followers??"—";$("#github-following").textContent=p.following??"—";const items=repos.filter(r=>r.name!==USER+".github.io").sort((a,b)=>new Date(b.pushed_at||b.updated_at)-new Date(a.pushed_at||a.updated_at)).slice(0,6);grid.innerHTML=items.length?items.map(card).join(""):'<p>No public repositories to display yet.</p>';status.textContent="Updated from GitHub · "+new Date().toLocaleDateString()}catch(e){grid.innerHTML='<div class="repo-card"><h3>GitHub projects</h3><p>Repository data is temporarily unavailable. Browse the profile directly.</p><a href="https://github.com/zxan">Open GitHub ↗</a></div>';status.textContent="Live GitHub data unavailable; try again later."}}
loadGitHub();
function initMotion(){
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  media.add({
    reduceMotion:"(prefers-reduced-motion: reduce)",
    desktop:"(min-width: 681px)"
  },context=>{
    const {reduceMotion,desktop}=context.conditions;
    if(reduceMotion)return;
    const intro=gsap.timeline({defaults:{ease:"power3.out"}});
    intro.from(".hero-copy .eyebrow",{autoAlpha:0,y:16,duration:.55})
      .from(".hero h1",{autoAlpha:0,y:34,duration:.9},"-=.25")
      .from(".hero-description",{autoAlpha:0,y:20,duration:.7},"-=.45")
      .from(".hero-actions",{autoAlpha:0,y:16,duration:.65},"-=.38")
      .from(".hero-art",{autoAlpha:0,scale:.96,duration:1},"-=.8");
    if(desktop){
      gsap.to(".orbit-one",{rotation:333,duration:90,repeat:-1,ease:"none"});
      gsap.to(".orbit-two",{rotation:-318,duration:110,repeat:-1,ease:"none"});
    }
    gsap.utils.toArray(".section-heading,.project-card,.toolkit-group,.experience-row,.contribution-list article,.highlights-grid article,.personal-quote").forEach(el=>{
      gsap.from(el,{
        autoAlpha:0,
        y:26,
        duration:.75,
        ease:"power2.out",
        scrollTrigger:{trigger:el,start:"top 88%",once:true}
      });
    });
  });
}
initMotion();
