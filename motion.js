// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The knob turns, the bars jump, the rings spread and the speaker starts to shake
  const ba = [...$("bars").children], wv = [...$("wv").children], tk = [...document.querySelectorAll(".tk")], hot = ["#7dffcf", "#ffe14d", "#ff3d8b"];
  function scene(p) {
    const v = part(p, 0.02, 0.92) * 11, s = v / 11;
    $("kn").setAttribute("transform", `rotate(${-135 + v * 27})`); $("nu").textContent = Math.round(v); tk.forEach((t, i) => t.setAttribute("stroke", i <= v + 0.2 ? "#ff3d8b" : "#5b4d99"));
    ba.forEach((b, i) => { const h = 14 + s * (90 + 210 * Math.abs(Math.sin(p * 34 + i * 1.7) * Math.cos(p * 13 + i * 0.6))); b.setAttribute("y", 600 - h); b.setAttribute("height", h + 20); b.setAttribute("fill", hot[h > 190 ? 2 : h > 110 ? 1 : 0]); });
    wv.forEach((c, i) => { const t = (p * 7 + i / 5) % 1; c.setAttribute("r", 90 + t * (120 + s * 260)); c.style.opacity = s * (1 - t); });
    $("sp").setAttribute("transform", `translate(${230 + Math.sin(p * 700) * s * s * 12} ${250 + Math.cos(p * 610) * s * s * 9}) rotate(${Math.sin(p * 420) * s * s * 5}) scale(${1 + s * 0.12})`);
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
