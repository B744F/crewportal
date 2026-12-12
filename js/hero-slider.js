(function(){
  const stage=document.getElementById("heroStage");
  if(!stage)return;

  const regularSlides=[
    "images/hero.webp?v=20261212-2223",
    "images/hero-a330-300.webp?v=20261212-2223",
    "images/hero-b737-800.webp?v=20261212-2223",
    "images/hero-b777-300er.webp?v=20261212-2223",
    "images/hero-b787-10.webp?v=20261212-2223",
    "images/hero-a321neo.webp?v=20261212-2223",
    "images/hero-a350-1000.webp?v=20261212-2223"
  ];
  const christmasSlides=[
    "images/hero-b747-400-christmas.webp?v=20261210-1",
    "images/hero-a330-300-christmas.webp?v=20261210-1",
    "images/hero-b737-800-christmas.webp?v=20261210-1",
    "images/hero-b777-300er-christmas.webp?v=20261210-1",
    "images/hero-b787-10-christmas.webp?v=20261210-1",
    "images/hero-a321neo-christmas.webp?v=20261210-1",
    "images/hero-a350-1000-christmas.webp?v=20261210-1"
  ];
  const christmasHeroStarts=Date.parse("2026-12-01T00:00:00+08:00");
  const christmasHeroEnds=Date.parse("2026-12-31T00:00:00+08:00");
  let christmasActive=Boolean(window.CREW_PORTAL_CHRISTMAS_HERO_ACTIVE);
  let slides=christmasActive?christmasSlides:regularSlides;
  const intervalMs=10_000;
  const fadeMs=2_200;
  let activeIndex=0;
  let activeSlide=stage.querySelector(".hero-slide.is-active");
  let nextImage=null;
  let timer=null;
  let christmasSleigh=null;

  function mountChristmasSleigh(){
    if(christmasSleigh||!christmasActive||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const sleigh=document.createElement("div");
    const image=new Image();
    sleigh.className="christmas-sleigh";
    sleigh.setAttribute("aria-hidden","true");
    image.alt="";
    image.decoding="async";
    image.fetchPriority="low";
    image.src="images/santa-sleigh-christmas.webp?v=20261210-2";
    sleigh.appendChild(image);
    stage.appendChild(sleigh);
    christmasSleigh=sleigh;
  }

  function unmountChristmasSleigh(){
    if(!christmasSleigh)return;
    christmasSleigh.remove();
    christmasSleigh=null;
  }

  function preload(index){
    const image=new Image();
    image.decoding="async";
    image.src=slides[index];
    nextImage={index,image};
  }

  function schedule(){
    window.clearTimeout(timer);
    timer=window.setTimeout(showNext,intervalMs);
  }

  function syncSeason(){
    const now=Date.now();
    const shouldUseChristmas=now>=christmasHeroStarts&&now<christmasHeroEnds;
    if(shouldUseChristmas===christmasActive)return false;

    christmasActive=shouldUseChristmas;
    window.CREW_PORTAL_CHRISTMAS_HERO_ACTIVE=shouldUseChristmas;
    slides=shouldUseChristmas?christmasSlides:regularSlides;
    if(shouldUseChristmas)mountChristmasSleigh();
    else unmountChristmasSleigh();
    activeIndex=0;
    activeSlide.src=slides[0];
    nextImage=null;
    preload(1);
    return true;
  }

  function showNext(){
    if(syncSeason()){
      schedule();
      return;
    }

    const nextIndex=(activeIndex+1)%slides.length;
    const ready=nextImage&&nextImage.index===nextIndex&&nextImage.image.complete&&nextImage.image.naturalWidth>0;
    if(!ready){
      if(!nextImage||nextImage.index!==nextIndex)preload(nextIndex);
      window.setTimeout(showNext,250);
      return;
    }

    const nextSlide=nextImage.image;
    nextSlide.className="hero-slide";
    nextSlide.alt="";
    nextSlide.setAttribute("aria-hidden","true");
    stage.appendChild(nextSlide);
    void nextSlide.offsetWidth;
    nextSlide.classList.add("is-active");
    activeSlide.classList.remove("is-active");
    const previousSlide=activeSlide;
    activeSlide=nextSlide;
    activeIndex=nextIndex;
    window.setTimeout(()=>previousSlide.remove(),fadeMs+100);
    preload((activeIndex+1)%slides.length);
    schedule();
  }

  function scheduleSeasonSync(){
    if(!christmasActive)return;
    const remaining=christmasHeroEnds-Date.now();
    const delay=Math.min(Math.max(0,remaining)+100,2_147_000_000);
    window.setTimeout(()=>{
      if(syncSeason()){
        schedule();
        return;
      }
      scheduleSeasonSync();
    },delay);
  }

  preload(1);
  mountChristmasSleigh();
  schedule();
  scheduleSeasonSync();
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      window.clearTimeout(timer);
      return;
    }
    syncSeason();
    schedule();
  });
})();
