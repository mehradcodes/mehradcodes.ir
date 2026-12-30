"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine = window.matchMedia("(pointer: fine)").matches;

// Animated accordion
document.querySelectorAll(".acc-head").forEach(function (head) {
  head.addEventListener("click", function () {
    var body = document.getElementById(head.getAttribute("aria-controls"));
    var open = head.getAttribute("aria-expanded") === "true";
    head.setAttribute("aria-expanded", String(!open));
    if (!body) return;
    if (reduced) { body.hidden = open; return; }
    if (open) {
      body.style.height = body.scrollHeight + "px";
      requestAnimationFrame(function () {
        body.style.transition = "height .45s cubic-bezier(.16,1,.3,1),opacity .3s";
        body.style.height = "0"; body.style.opacity = "0";
      });
      setTimeout(function () { body.hidden = true; body.style.cssText = ""; }, 460);
    } else {
      body.hidden = false;
      var h = body.scrollHeight;
      body.style.height = "0"; body.style.opacity = "0"; body.style.overflow = "hidden";
      requestAnimationFrame(function () {
        body.style.transition = "height .5s cubic-bezier(.16,1,.3,1),opacity .35s";
        body.style.height = h + "px"; body.style.opacity = "1";
      });
      setTimeout(function () { body.style.cssText = ""; }, 520);
    }
  });
});

// Counters
var faNum = new Intl.NumberFormat("fa-IR");
function animateNum(el) {
  var target = Number(el.getAttribute("data-target"));
  if (!target || reduced) { el.textContent = faNum.format(target || 0); return; }
  var start = null, dur = 1800;
  function tick(ts) {
    if (!start) start = ts;
    var p = Math.min((ts - start) / dur, 1);
    el.textContent = faNum.format(Math.round(target * (1 - Math.pow(1 - p, 4))));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Staggered reveals
var io = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".stat-num").forEach(animateNum);
    io.unobserve(e.target);
  });
}, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".section,.shop,.contact,.stats,.project,.skills li,.steps li,.course").forEach(function (s, i) {
  if (!reduced) { s.classList.add("reveal"); s.style.transitionDelay = (i % 4) * 0.07 + "s"; }
  io.observe(s);
});

// Header shrink + progress + back-to-top
var header = document.querySelector(".site-header");
var progress = document.querySelector(".progress");
var toTop = document.querySelector(".to-top");
function onScroll() {
  var y = window.scrollY;
  header.classList.toggle("shrunk", y > 60);
  var max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  toTop.classList.toggle("show", y > 700);
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
toTop.addEventListener("click", function () {
  scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
});

if (fine && !reduced) {
  var glow = document.querySelector(".cursor-glow");
  addEventListener("pointermove", function (e) {
    glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px";
  }, { passive: true });

  document.querySelectorAll(".btn-primary").forEach(function (btn) {
    btn.addEventListener("pointermove", function (e) {
      var r = btn.getBoundingClientRect();
      btn.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.22 + "px," +
        (e.clientY - r.top - r.height / 2) * 0.32 + "px)";
    });
    btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
  });

  document.querySelectorAll(".project").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", px * 100 + "%");
      card.style.setProperty("--my", py * 100 + "%");
      card.style.transform = "perspective(900px) rotateX(" + (0.5 - py) * 6 + "deg) rotateY(" + (px - 0.5) * 6 + "deg) translateY(-4px)";
    });
    card.addEventListener("pointerleave", function () { card.style.transform = ""; });
  });

  var snake = document.querySelector(".hero-snake");
  if (snake) addEventListener("pointermove", function (e) {
    var dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
    snake.style.translate = dx * -22 + "px " + dy * -14 + "px";
  }, { passive: true });
}

// ===== v6 =====
// Preloader (fast, skippable)
(function(){var p=document.getElementById("preloader");if(!p)return;
  var hide=function(){p.classList.add("done");setTimeout(function(){p.remove()},600)};
  p.addEventListener("click",hide);
  if(reduced){hide();return}
  setTimeout(hide,1050);
})();

// Accent switcher -> recolors site + 3D lights
document.querySelectorAll("[data-accent-btn]").forEach(function(b){
  b.addEventListener("click",function(){
    document.body.setAttribute("data-accent",b.getAttribute("data-accent-btn"));
    document.querySelectorAll("[data-accent-btn]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});
    dispatchEvent(new CustomEvent("accent",{detail:b.getAttribute("data-accent-btn")}));
  });
});

// Hero background text scroll drift + chips parallax
var bgText=document.querySelector(".hero-bgtext");
var chips=document.querySelectorAll(".chip");
function heroScroll(){
  var y=window.scrollY;
  if(bgText&&y<1200)bgText.style.transform="translateX("+(-y*0.35)+"px)";
}
addEventListener("scroll",heroScroll,{passive:true});heroScroll();
if(fine&&!reduced)addEventListener("pointermove",function(e){
  var dx=e.clientX/innerWidth-.5,dy=e.clientY/innerHeight-.5;
  chips.forEach(function(c,i){var d=(i+1)*7;c.style.translate=(dx*-d)+"px "+(dy*-d)+"px"});
},{passive:true});

// Cursor label on portfolio cards
if(fine&&!reduced){
  var label=document.querySelector(".cursor-label");
  addEventListener("pointermove",function(e){label.style.left=e.clientX+"px";label.style.top=e.clientY+"px"},{passive:true});
  document.querySelectorAll(".project").forEach(function(card){
    card.addEventListener("pointerenter",function(){label.classList.add("show")});
    card.addEventListener("pointerleave",function(){label.classList.remove("show")});
  });
}

// Live terminal playground
(function(){
  var body=document.getElementById("term-body"),run=document.getElementById("term-run");
  if(!body||!run)return;
  var lines=[
    ['<span class="tp">$</span> python mehrad.py --idea "فروشگاه من"',''],
    ['<span class="to">→</span> designing UI ............ <span class="tg">OK</span>',''],
    ['<span class="to">→</span> building shop ........... <span class="tg">OK</span>',''],
    ['<span class="to">→</span> automating with Python .. <span class="tg">OK</span>',''],
    ['<span class="to">→</span> deploying ............... <span class="tg">LIVE ✦</span>',''],
    ['',''],
    ['<span class="tg">✓</span> idea shipped: mehradcodes.ir','']
  ];
  function render(n){body.innerHTML=lines.slice(0,n).map(function(l){return l[0]}).join("\n")+(n<lines.length?"\n":"")+'<span class="term-caret"></span>'}
  render(0);
  var playing=false;
  function play(){
    if(playing)return;playing=true;var i=0;render(0);
    if(reduced){render(lines.length);playing=false;return}
    var iv=setInterval(function(){i++;render(i);if(i>=lines.length){clearInterval(iv);playing=false}},420);
  }
  run.addEventListener("click",play);
  new IntersectionObserver(function(en,obs){if(en[0].isIntersecting){play();obs.disconnect()}},{threshold:.4}).observe(body);
})();

// ===== v7 resume =====
// Download resume -> print view (A4)
document.querySelectorAll("[data-print]").forEach(function(b){
  b.addEventListener("click",function(){window.print()});
});
// Skill bars animate on scroll
var barIO=new IntersectionObserver(function(en){
  en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");barIO.unobserve(e.target)}});
},{threshold:.25});
document.querySelectorAll(".skill-group,.bar").forEach(function(el){barIO.observe(el)});
// Side nav active section
var sideLinks=document.querySelectorAll(".side-nav a");
if(sideLinks.length){
  var secIO=new IntersectionObserver(function(en){
    en.forEach(function(e){
      if(!e.isIntersecting)return;
      sideLinks.forEach(function(a){a.classList.toggle("active",a.getAttribute("data-sec")===e.target.id)});
    });
  },{rootMargin:"-38% 0px -52% 0px"});
  ["top","summary","skills","experience","portfolio","services","courses","contact"].forEach(function(id){
    var s=document.getElementById(id);if(s)secIO.observe(s);
  });
}
// Reveal new resume blocks + service glow tracking
document.querySelectorAll(".tl-item,.service,.edu-card,.skill-group,.stats-card").forEach(function(s,i){
  if(!reduced){s.classList.add("reveal");s.style.transitionDelay=(i%3)*0.08+"s"}
  io.observe(s);
});
if(fine&&!reduced)document.querySelectorAll(".service,.edu-card").forEach(function(card){
  card.addEventListener("pointermove",function(e){
    var r=card.getBoundingClientRect();
    card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
    card.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
  });
});

// Motion: spring magnetic buttons, stagger, 3D tilt + glare (2026-12-30)
(function(){
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine=window.matchMedia("(pointer: fine)").matches;
  if(reduced)return;
  // Stagger: hero + grids
  document.querySelectorAll(".hero .line,.hero-role,.hero-sub,.cta-row,.hero-meta").forEach(function(el,i){
    el.style.animationDelay=(i*0.09)+"s";
  });
  document.querySelectorAll(".project,.stat").forEach(function(el,i){
    el.classList.add("reveal");el.style.transitionDelay=((i%6)*0.08)+"s";
    if(typeof io!=="undefined")io.observe(el);
  });
  if(!fine)return;
  // Spring magnetic buttons
  document.querySelectorAll(".btn").forEach(function(btn){
    btn.addEventListener("pointermove",function(e){
      var r=btn.getBoundingClientRect();
      var x=(e.clientX-r.left-r.width/2)*0.22, y=(e.clientY-r.top-r.height/2)*0.32;
      btn.style.transform="translate("+x+"px,"+(y-3)+"px) scale(1.04)";
    });
    btn.addEventListener("pointerleave",function(){btn.style.transform="";});
  });
  // 3D tilt + glare cards
  document.querySelectorAll(".project,.service,.edu-card").forEach(function(card){
    if(getComputedStyle(card).position==="static")card.style.position="relative";
    var glare=document.createElement("span");glare.className="tilt-glare";card.appendChild(glare);
    card.addEventListener("pointermove",function(e){
      var r=card.getBoundingClientRect();
      var px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      card.classList.add("tilting");
      card.style.transform="perspective(950px) rotateY("+((px-.5)*13)+"deg) rotateX("+((.5-py)*13)+"deg) translateY(-5px)";
      card.style.setProperty("--gx",(px*100)+"%");card.style.setProperty("--gy",(py*100)+"%");
    });
    card.addEventListener("pointerleave",function(){
      card.classList.remove("tilting");card.style.transform="";
    });
  });
})();
