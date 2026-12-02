// Shared comment feed + form, used on the homepage (short preview) and /comments (full, paged).
type Comment = { id: number; name: string; city: string | null; body: string; likes?: number; created_at: string };
type Opts = {
  feed: HTMLElement; form: HTMLFormElement; status: HTMLElement;
  limit: number; paged: boolean; sortEl?: HTMLElement | null; moreBtn?: HTMLButtonElement | null; countEl?: HTMLElement | null; allLink?: HTMLElement | null;
  token: () => string; resetToken: () => void; onSiteKey?: (k: string | null) => void;
  track: (e: string, p?: Record<string, unknown>) => void;
};

const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const likedKey = "jwa-liked";
const liked = new Set<number>((() => { try { return JSON.parse(localStorage.getItem(likedKey) || "[]"); } catch { return []; } })());
const saveLiked = () => { try { localStorage.setItem(likedKey, JSON.stringify([...liked].slice(-500))); } catch {} };

export function initComments(o: Opts) {
  let sort: "new" | "top" = "new";
  let offset = 0;

  const likeBtn = (c: Comment) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "like";
    let n = Math.max(c.likes ?? 0, liked.has(c.id) ? 1 : 0); // feed is cached ~15s, so never show 0 on a liked comment
    const paint = () => {
      const on = liked.has(c.id);
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
      b.textContent = `${on ? "♥" : "♡"} ${on ? "Liked" : "Like"}${n ? ` · ${n.toLocaleString()}` : ""}`;
    };
    paint();
    b.addEventListener("click", async () => {
      if (liked.has(c.id)) return;
      liked.add(c.id); n += 1; paint(); saveLiked(); b.disabled = true;
      try {
        const r = await fetch("/api/like", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: c.id }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) { n = Math.max(j.likes ?? n, 1); o.track("comment_liked"); }
        else { liked.delete(c.id); n -= 1; saveLiked(); b.title = j.error || "Couldn't save your like. Try again."; }
      } catch { liked.delete(c.id); n -= 1; saveLiked(); }
      paint(); b.disabled = false;
    });
    return b;
  };

  const item = (c: Comment) => {
    const li = document.createElement("li"); li.className = "post";
    const h = document.createElement("header");
    const who = document.createElement("span"); who.textContent = c.name + (c.city ? ` · ${c.city}` : "");
    const tm = document.createElement("time"); tm.dateTime = c.created_at; tm.textContent = fmt(c.created_at);
    h.append(who, tm);
    const p = document.createElement("p"); p.textContent = c.body;
    li.append(h, p, likeBtn(c));
    return li;
  };

  const load = async (append = false) => {
    if (!append) offset = 0;
    try {
      const r = await fetch(`/api/comments?sort=${sort}&limit=${o.limit}&offset=${offset}`);
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json() as { comments: Comment[]; more: boolean; total: number; turnstileSiteKey: string | null };
      o.onSiteKey?.(j.turnstileSiteKey);
      if (!append) o.feed.replaceChildren();
      if (!j.comments.length && !append) {
        const li = document.createElement("li"); li.className = "post";
        li.innerHTML = "<p><strong>Be the first to speak up.</strong> Tell your neighbors, and the Board, why the name matters to you.</p>";
        o.feed.append(li);
      }
      for (const c of j.comments) o.feed.append(item(c));
      offset += j.comments.length;
      if (o.countEl) o.countEl.textContent = j.total ? `${j.total.toLocaleString()} comment${j.total === 1 ? "" : "s"}` : "";
      if (o.moreBtn) o.moreBtn.hidden = !j.more;
      if (o.allLink && !append) o.allLink.hidden = !j.more;
    } catch {
      if (append) { if (o.moreBtn) o.moreBtn.textContent = "Couldn't load more. Tap to try again."; return; }
      if (o.feed.children.length && !o.feed.querySelector(".loading")) return; // keep what's already shown
      o.feed.innerHTML = '<li class="post"><p>Comments are busy loading right now. Try again in a minute.</p></li>';
    }
  };

  o.moreBtn?.addEventListener("click", async () => {
    o.moreBtn!.disabled = true; o.moreBtn!.textContent = "Loading…";
    await load(true);
    o.moreBtn!.disabled = false; if (o.moreBtn!.textContent === "Loading…") o.moreBtn!.textContent = "Show more comments";
  });
  // Load more automatically when the button scrolls into view (dedicated page only).
  if (o.paged && o.moreBtn && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { if (es[0].isIntersecting && !o.moreBtn!.hidden && !o.moreBtn!.disabled) o.moreBtn!.click(); }, { rootMargin: "300px" }).observe(o.moreBtn);
  }
  o.sortEl?.querySelectorAll<HTMLButtonElement>("[data-sort]").forEach((b) => b.addEventListener("click", () => {
    sort = b.dataset.sort === "top" ? "top" : "new";
    o.sortEl!.querySelectorAll("[data-sort]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    load();
  }));

  o.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(o.form)) as Record<string, string>;
    if (!data.name?.trim() || !data.body?.trim()) { o.status.textContent = "Please add your name and a comment."; return; }
    const btn = o.form.querySelector<HTMLButtonElement>("button[type=submit]")!; btn.disabled = true;
    try {
      const r = await fetch("/api/comments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, token: o.token() }) });
      o.resetToken();
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { o.status.textContent = j.error || (r.status >= 500 ? "The site is very busy right now. Please try again in a few minutes." : "Something went wrong. Please try again."); return; }
      (o.form.elements.namedItem("body") as HTMLTextAreaElement).value = "";
      o.track("comment_submitted");
      o.status.textContent = j.status === "approved" ? "Posted. Thank you!" : "Thanks! Your comment will appear once it's reviewed.";
      if (j.status === "approved") { sort = "new"; load(); }
    } catch { o.status.textContent = "Couldn't reach the server. Please try again."; }
    finally { btn.disabled = false; }
  });

  load();
  return { reload: () => load() };
}
