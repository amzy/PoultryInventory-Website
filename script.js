const $=(s,c=document)=>c.querySelector(s);const $$=(s,c=document)=>[...c.querySelectorAll(s)];const menu=$(".menu-toggle"),links=$(".nav-links");if(menu){menu.addEventListener("click",()=>{const open=links.classList.toggle("open");menu.setAttribute("aria-expanded",open)})}$$('.nav-links a').forEach(a=>a.addEventListener('click',()=>links?.classList.remove('open')));document.documentElement.classList.add('js-reveal');const revealElements=$$('.reveal');if('IntersectionObserver' in window){const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target)}}),{threshold:.12});revealElements.forEach(el=>revealObserver.observe(el))}else{revealElements.forEach(el=>el.classList.add('visible'))}const sections=$$('section[id]'),navAnchors=$$('.nav-links a');const navObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-35% 0px -55%'});sections.forEach(s=>navObserver.observe(s));const tabs=$$('.tour-tab'),title=$('#tour-title'),copy=$('#tour-copy'),metric=$('#tour-metric'),chart=$('#tour-chart');const tourData=[{title:'See your flock at a glance',copy:'Track birds, weight, daily activity and key farm numbers without digging through notebooks.',metric:'12,540 birds',type:'dashboard'},{title:'Keep daily records simple',copy:'Capture feed, mortality, weight and lifting records quickly while the details are fresh.',metric:'Daily log ready',type:'records'},{title:'Know where money goes',copy:'Record expenses and sales in one place so farm decisions are based on real numbers.',metric:'₹1,59,160 profit',type:'finance'},{title:'Turn records into insight',copy:'Use reports and trend views to understand performance across your farm.',metric:'+12% trend',type:'reports'}];function renderTour(i){const d=tourData[i];if(title)title.textContent=d.title;if(copy)copy.textContent=d.copy;if(metric)metric.textContent=d.metric;if(chart){chart.innerHTML='';const heights=d.type==='reports'?[35,55,44,70,62,82,92]:d.type==='finance'?[42,48,63,58,74,68,86]:d.type==='records'?[65,52,78,45,68,59,72]:[38,57,49,69,61,83,76];heights.forEach((h,n)=>{const bar=document.createElement('i');bar.style.height=h+'%';bar.style.animationDelay=n*90+'ms';chart.appendChild(bar)})}}tabs.forEach((t,i)=>t.addEventListener('click',()=>{tabs.forEach(x=>x.classList.remove('active'));t.classList.add('active');renderTour(i)}));let tourIndex=0;setInterval(()=>{if(document.hidden)return;tourIndex=(tourIndex+1)%tabs.length;tabs.forEach(x=>x.classList.remove('active'));tabs[tourIndex]?.classList.add('active');renderTour(tourIndex)},5500);renderTour(0);const apk='https://github.com/amzy/PoultryInventory-App/releases/download/latest/poultry-inventory.apk';$$('[data-apk]').forEach(a=>a.href=apk);const versionEl=$('#app-version');fetch('https://api.github.com/repos/amzy/PoultryInventory-App/releases/latest',{headers:{Accept:'application/vnd.github+json'}}).then(r=>r.ok?r.json():Promise.reject()).then(r=>{const bodyVersion=r.body?.match(/(?:^|\n)Version:\s*([^\s]+)/i)?.[1];const nameVersion=r.name?.match(/Poultry Inventory\s+(.+)$/i)?.[1];if(versionEl)versionEl.textContent=bodyVersion||nameVersion||'Latest'}).catch(()=>{});const demo=$('.demo-button'),modal=$('#demo-modal'),close=$('.demo-close');function setModal(open){modal?.classList.toggle('show',open);document.body.style.overflow=open?'hidden':''}demo?.addEventListener('click',()=>setModal(true));close?.addEventListener('click',()=>setModal(false));modal?.addEventListener('click',e=>{if(e.target===modal)setModal(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')setModal(false)});


// Read market and forecast independently. A missing forecast must never hide a valid market price.
(()=> {
  const endpoint='https://asia-south1-poultryinventory.cloudfunctions.net/getPublicEggPriceForecast';
  const byId=id=>document.getElementById(id);
  const validPrice=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value))&&Number(value)>=1&&Number(value)<=20;
  const forecastValue=value=>{const candidate=value&&typeof value==='object'?(value.projection??value.value??value.price):value;return validPrice(candidate)?Number(candidate):null;};
  const priceText=value=>'₹'+new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(value));
  const dateText=value=>{
    if(!value)return 'Date not supplied';
    if(/^\d{4}-\d{2}-\d{2}$/.test(String(value))){
      const [y,m,d]=String(value).split('-').map(Number);
      return new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(Date.UTC(y,m-1,d,6,30)));
    }
    const date=new Date(value);
    return Number.isNaN(date.getTime())?String(value):new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(date);
  };
  function drawChart(values){
    const host=byId('forecast-chart'); if(!host)return;
    const points=values.filter(item=>validPrice(item.value));
    if(!points.length){host.innerHTML='<div class="forecast-empty">Forecast values have not been generated yet. The market price above remains available when published.</div>';return;}
    const all=points.map(item=>Number(item.value)),min=Math.min(...all),max=Math.max(...all),range=Math.max(max-min,.08);
    const coords=points.map((item,index)=>({x:36+(index*528/Math.max(points.length-1,1)),y:150-((Number(item.value)-min)/range)*104,item}));
    const line=coords.map(p=>p.x+','+p.y).join(' '),area='36,160 '+line+' 564,160';
    const circles=coords.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="5" fill="#0c6b4f" stroke="#fff" stroke-width="3"/><text x="'+p.x+'" y="184" text-anchor="middle" fill="#71847b" font-size="11">'+p.item.label+'</text>').join('');
    const labels=coords.map(p=>'<text x="'+p.x+'" y="'+Math.max(16,p.y-13)+'" text-anchor="middle" fill="#174b37" font-size="11" font-weight="700">'+priceText(p.item.value)+'</text>').join('');
    host.innerHTML='<svg viewBox="0 0 600 205" role="img" aria-label="Ajmer egg price forecast in rupees"><defs><linearGradient id="forecastFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#28a66e" stop-opacity=".22"/><stop offset="100%" stop-color="#28a66e" stop-opacity="0"/></linearGradient></defs><path d="M36 160 H564" stroke="#e5eee8" stroke-width="1"/><polygon points="'+area+'" fill="url(#forecastFill)"/><polyline points="'+line+'" fill="none" stroke="#0c6b4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'+circles+labels+'</svg>';
  }
  async function loadForecast(){
    const marketMeta=byId('market-price-meta'),priceValue=byId('market-price-value'),priceLabel=byId('market-price-label'),change=byId('market-price-change');
    try{
      const response=await fetch(endpoint,{headers:{Accept:'application/json'},cache:'no-store'});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.error||('Forecast endpoint returned '+response.status));
      const market=payload.market||{},forecast=payload.forecast||{};
      const marketPrice=validPrice(market.todayPrice)?Number(market.todayPrice):null;
      const referencePrice=validPrice(forecast.predictionPrice)?Number(forecast.predictionPrice):(validPrice(forecast.currentPrice)?Number(forecast.currentPrice):null);
      const shownPrice=marketPrice??referencePrice;
      if(priceLabel)priceLabel.textContent=marketPrice?(market.status==='live'?'Latest Ajmer market price':'Latest available Ajmer market price'):'Latest verified NECC reference';
      if(priceValue)priceValue.textContent=shownPrice===null?'Not published':priceText(shownPrice);
      if(marketMeta)marketMeta.textContent=(market.source||forecast.predictionSource||'NECC price history')+' · '+dateText(market.dateKey||forecast.predictionPriceDate||forecast.date);
      if(change){
        const delta=validPrice(market.change)?Number(market.change):(validPrice(market.todayPrice)&&validPrice(market.yesterdayPrice)?Number(market.todayPrice)-Number(market.yesterdayPrice):null);
        change.textContent=delta===null?'Per egg · Ajmer, Rajasthan':(delta>0?'▲ ':delta<0?'▼ ':'— ')+priceText(Math.abs(delta))+' vs previous rate';
        change.dataset.direction=delta>0?'up':delta<0?'down':'flat';
      }
      const horizons=[['1','1 day'],['3','3 days'],['7','7 days'],['14','14 days'],['30','30 days']];
      const predictions=forecast.predictions&&typeof forecast.predictions==='object'?forecast.predictions:{};
      const values=horizons.map(([key])=>({label:key+'d',value:forecastValue(predictions[key])}));
      const container=byId('forecast-horizons');
      if(container){
        container.innerHTML='';
        horizons.forEach(([key,label])=>{
          const card=document.createElement('div'),caption=document.createElement('span'),amount=document.createElement('b');
          card.className='forecast-horizon';caption.textContent=label;
          const predicted=forecastValue(predictions[key]);amount.textContent=predicted!==null?priceText(predicted):'—';
          card.append(caption,amount);container.appendChild(card);
        });
      }
      drawChart(values);
      const updated=byId('forecast-updated');
      if(updated)updated.textContent=Object.keys(predictions).some(k=>validPrice(predictions[k]))?'Forecast date: '+dateText(forecast.date)+' · Model '+(forecast.impactModelVersion||forecast.modelVersion||'current'):'Forecast is waiting for the first cached model result.';
      const source=byId('forecast-source');
      if(source)source.textContent='Ajmer NECC · '+(forecast.predictionStatus==='preliminary'?'Preliminary':'Authoritative')+' forecast';
    }catch(error){
      console.warn('[OvalOasis forecast]',error);
      if(priceValue)priceValue.textContent='Temporarily unavailable';
      if(marketMeta)marketMeta.textContent='Could not connect to the market data service.';
      const chart=byId('forecast-chart');if(chart)chart.innerHTML='<div class="forecast-empty">Forecast service is temporarily unavailable. Please refresh in a moment.</div>';
      const updated=byId('forecast-updated');if(updated)updated.textContent='Forecast data could not be loaded.';
    }
  }
  loadForecast();
  window.addEventListener('focus',loadForecast);
})();
