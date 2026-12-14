(() => {
  const API = "https://api.github.com/repos/sudipdasin/daywrap";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const date = value => value ? new Date(value).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}) : "Date unavailable";
  const card = (label,title,body,meta,href,linkText) => `<article class="news-card"><span class="release-tag">${esc(label)}</span><h3>${esc(title)}</h3><p>${esc(body)}</p><small>${esc(meta)}</small>${href ? `<br><a href="${esc(href)}" target="_blank" rel="noreferrer">${esc(linkText || "View on GitHub")} ↗</a>` : ""}</article>`;
  async function loadCommits() {
    const host=document.getElementById("commit-list"); if(!host)return;
    try {
      const res=await fetch(API+"/commits?per_page=8",{headers:{Accept:"application/vnd.github+json"}});
      if(!res.ok)throw new Error("GitHub commit feed unavailable");
      const items=await res.json();
      if(!items.length){host.innerHTML='<div class="news-empty">No recent source updates were returned.</div>';return;}
      host.innerHTML=items.map(c=>{
        const message=(c.commit?.message||"Development update").split("\n")[0];
        const who=c.commit?.author?.name||c.author?.login||"DayWrap contributors";
        return card("SOURCE UPDATE",message,"A change to the public DayWrap codebase.",date(c.commit?.author?.date)+" · "+who,c.html_url,"Inspect change");
      }).join("");
    } catch {host.innerHTML='<div class="news-empty">The live source timeline is temporarily unavailable. <a href="https://github.com/sudipdasin/daywrap/commits/main">Open the full commit history ↗</a></div>';}
  }
  async function loadReleases() {
    const host=document.getElementById("news-release-list"); if(!host)return;
    try {
      const res=await fetch(API+"/releases?per_page=10",{headers:{Accept:"application/vnd.github+json"}});
      if(!res.ok)throw new Error("GitHub release feed unavailable");
      const items=await res.json();
      if(!items.length){host.innerHTML='<div class="news-empty">There are no tagged GitHub releases yet. The v10 package remains a candidate under review; stable downloads will appear here after a verified build is published. <a href="https://github.com/sudipdasin/daywrap/releases">Follow GitHub releases ↗</a></div>';return;}
      host.innerHTML=items.map(r=>{
        const files=(r.assets||[]).map(a=>`<a href="${esc(a.browser_download_url)}" target="_blank" rel="noreferrer">${esc(a.name)} ↓</a>`).join(" · ");
        const body=(r.body||"Release notes are available on GitHub.").replace(/[#>*_`]/g," ").slice(0,260);
        return card(r.prerelease?"PRE-RELEASE":"PUBLISHED RELEASE",r.name||r.tag_name,body,date(r.published_at||r.created_at)+" · "+(r.assets?.length||0)+" attached file(s)",r.html_url,"Release notes")+(files?`<div class="news-card release-downloads"><b>Downloads</b><p>${files}</p></div>`:"");
      }).join("");
    } catch {host.innerHTML='<div class="news-empty">Could not load the GitHub release feed. <a href="https://github.com/sudipdasin/daywrap/releases">Open the release page ↗</a></div>';}
  }
  loadCommits();loadReleases();
})();