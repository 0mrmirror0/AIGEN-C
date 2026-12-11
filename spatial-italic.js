(() => {
  const $ = (selector,root=document) => root.querySelector(selector);
  const $$ = (selector,root=document) => [...root.querySelectorAll(selector)];
  const evidence = window.AIGENC_EVIDENCE;

  const newsletterPanel=$('#newsletterPanel');
  const newsletterToggle=$('#newsletterToggle');
  const openNewsletter=()=>{newsletterPanel.hidden=false;newsletterToggle.setAttribute('aria-expanded','true');newsletterPanel.querySelector('input')?.focus();};
  const closeNewsletter=()=>{newsletterPanel.hidden=true;newsletterToggle.setAttribute('aria-expanded','false');};
  newsletterToggle?.addEventListener('click',()=>newsletterPanel.hidden?openNewsletter():closeNewsletter());
  $('#newsletterClose')?.addEventListener('click',closeNewsletter);
  $$('[data-newsletter-open]').forEach(button=>button.addEventListener('click',()=>{openNewsletter();newsletterPanel.scrollIntoView({behavior:'smooth',block:'center'});}));
  $('#newsletterForm')?.addEventListener('submit',event=>{if(location.protocol==='file:'){event.preventDefault();$('#newsletterStatus').textContent='Anteprima: modulo pronto per Kit.';}});

  const lightbox=$('#evidenceLightbox');
  const lightboxMedia=$('[data-lightbox-media]');
  const lightboxIndexes=evidence?.cards.map((card,index)=>({card,index})).filter(({card})=>!card.newsletter&&!card.plain).map(({index})=>index)||[];
  const contentCardCount=lightboxIndexes.length;
  let activeCardIndex=0;
  let touchStartX=0;
  const closeLightbox=()=>{lightbox.close();lightboxMedia.innerHTML='';};
  $('.lightboxClose')?.addEventListener('click',closeLightbox);
  lightbox?.addEventListener('click',event=>{if(event.target===lightbox)closeLightbox();});
  const showCard=index=>{
    const card=evidence?.cards[index];
    if(!card)return;
    if(card.newsletter){openNewsletter();newsletterPanel.scrollIntoView({behavior:'smooth',block:'center'});return;}
    activeCardIndex=index;
    lightboxMedia.innerHTML=card.image?`<img src="${evidence.esc(card.image)}" alt="${evidence.esc(card.alt)}">`:`<video src="${evidence.esc(card.fullVideo||card.video)}" controls autoplay playsinline></video>`;
    $('[data-lightbox-date]').textContent=card.date;
    $('[data-lightbox-title]').textContent=card.title;
    $('[data-lightbox-description]').textContent=card.description||'';
    $('[data-lightbox-credit]').textContent=card.credit||'';
    $('[data-lightbox-credit]').href=card.source||'#';
    $('[data-lightbox-counter]').textContent=`${lightboxIndexes.indexOf(index)+1} / ${contentCardCount}`;
    if(!lightbox.open)lightbox.showModal();
  };
  const navigateLightbox=direction=>{const position=lightboxIndexes.indexOf(activeCardIndex);showCard(lightboxIndexes[(position+direction+contentCardCount)%contentCardCount]);};
  $('.lightboxPrev')?.addEventListener('click',()=>navigateLightbox(-1));
  $('.lightboxNext')?.addEventListener('click',()=>navigateLightbox(1));
  lightbox?.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')navigateLightbox(-1);if(event.key==='ArrowRight')navigateLightbox(1);});
  lightbox?.addEventListener('touchstart',event=>{touchStartX=event.changedTouches[0]?.clientX||0;},{passive:true});
  lightbox?.addEventListener('touchend',event=>{const distance=(event.changedTouches[0]?.clientX||0)-touchStartX;if(Math.abs(distance)>55)navigateLightbox(distance>0?-1:1);},{passive:true});
  $$('.evidenceCard:not(.plainCard)').forEach(card=>{const open=()=>showCard(Number(card.dataset.cardIndex));card.addEventListener('click',open);card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}});});

  const waitlist=$('#waitlistModal');
  const waitlistPlan=$('#waitlistPlan');
  const waitlistTag=$('#waitlistTag');
  const confirmation=$('#waitlistConfirmation');
  $$('[data-waitlist-plan]').forEach(button=>button.addEventListener('click',()=>{const plan=button.dataset.waitlistPlan;waitlistPlan.value=plan;waitlistTag.value=plan;confirmation.hidden=true;waitlist.showModal();}));
  $('.waitlistClose')?.addEventListener('click',()=>waitlist.close());
  waitlist?.addEventListener('click',event=>{if(event.target===waitlist)waitlist.close();});
  waitlistPlan?.addEventListener('change',()=>{waitlistTag.value=waitlistPlan.value;});
  $('#waitlistForm')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;waitlistTag.value=waitlistPlan.value;const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Invio…';const data=new FormData(form);const kitData=new FormData();kitData.set('email_address',data.get('email'));kitData.set('fields[first_name]','');kitData.set('fields[waitlist]',data.get('tag_intent'));try{const capture=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'}});if(!capture.ok)throw new Error('capture failed');fetch('https://app.kit.com/forms/9207227/subscriptions',{method:'POST',body:kitData,mode:'no-cors'}).catch(()=>{});confirmation.hidden=false;button.hidden=true;}catch(error){button.disabled=false;button.textContent='Riprova →';confirmation.hidden=false;confirmation.textContent='Non siamo riusciti a registrarti. Riprova tra poco.';}});

  const offerRail=$('.offerRail');
  const offerPrev=$('.offerPrev');
  const offerNext=$('.offerNext');
  const updateOfferNav=()=>{if(!offerRail)return;const max=offerRail.scrollWidth-offerRail.clientWidth;offerPrev.disabled=offerRail.scrollLeft<8;offerNext.disabled=offerRail.scrollLeft>max-8;};
  const moveOffer=direction=>{const card=offerRail?.querySelector('.offerCard');if(!card)return;const gap=parseFloat(getComputedStyle(offerRail).columnGap)||16;offerRail.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:'smooth'});};
  offerPrev?.addEventListener('click',()=>moveOffer(-1));
  offerNext?.addEventListener('click',()=>moveOffer(1));
  offerRail?.addEventListener('scroll',updateOfferNav,{passive:true});
  addEventListener('resize',updateOfferNav);
  updateOfferNav();

  const fallback=[
    {title:'Telegram AIGEN-C',text:'Le notizie dalla frontiera AI, RSI e Singolarità.',url:'https://t.me/AIGEN_C'},
    {title:'Video e conferenze',text:'Approfondimenti, interventi e segnali da non perdere.',url:'https://www.youtube.com/@AIGEN-C_official'},
    {title:'Community',text:'Segui AIGEN-C sui canali ufficiali.',url:'https://www.instagram.com/aigen_c_official/'}
  ];
  const liveMediaUrl=url=>url?.startsWith('/')?`https://aigen-c.com${url}`:url;
  const renderNews=items=>{const grid=$('#telegramNews');if(!grid)return;grid.innerHTML=items.slice(0,3).map(item=>{const mediaUrl=liveMediaUrl(item.media?.url);const media=mediaUrl?`<span class="newsMediaWrap"><img class="newsMedia" src="${evidence.esc(mediaUrl)}" alt="" loading="lazy">${item.media?.type==='video'?'<span class="newsMediaBadge">Video</span>':''}</span>`:'';return `<a class="newsCard" href="${evidence.esc(item.url||'https://t.me/AIGEN_C')}" target="_blank" rel="noopener">${media}<b>${evidence.esc(item.title||'AIGEN-C')}</b><p>${evidence.esc(item.text||'')}</p></a>`;}).join('');};
  fetch('https://aigen-c.com/news.json?ts='+Date.now(),{cache:'no-store'}).then(response=>response.ok?response.json():Promise.reject(new Error('news unavailable'))).then(data=>{
    const items=data.items?.length?data.items:fallback;
    renderNews(items);
    const newest=items.find(item=>item.url?.includes('t.me/'))||items[0];
    const dynamicIndex=evidence?.cards.findIndex(card=>card.dynamic);
    const dynamic=dynamicIndex>=0?evidence.cards[dynamicIndex]:null;
    if(dynamic&&newest){
      dynamic.source=newest.url||dynamic.source;
      dynamic.description=newest.text||dynamic.description;
      dynamic.credit='Credits · AIGEN-C / Telegram';
      const cardElement=document.querySelector(`[data-card-index="${dynamicIndex}"]`);
      if(newest.media?.url){
        const newestMediaUrl=liveMediaUrl(newest.media.url);
        if(newest.media.type==='video'){dynamic.video=newestMediaUrl;delete dynamic.image;}
        else{dynamic.image=newestMediaUrl;delete dynamic.video;}
        const shot=cardElement?.querySelector('.evidenceShot');
        const oldMedia=shot?.querySelector('img,video');
        const newMedia=document.createElement(newest.media.type==='video'?'video':'img');
        newMedia.src=newestMediaUrl;
        if(newMedia.tagName==='VIDEO'){newMedia.muted=true;newMedia.playsInline=true;newMedia.preload='metadata';}
        else newMedia.alt=newest.title||'Ultimo aggiornamento AIGEN-C';
        oldMedia?.replaceWith(newMedia);
      }
    }
  }).catch(()=>renderNews(fallback));
})();
