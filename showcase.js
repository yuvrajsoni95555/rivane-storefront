const base = new URL('.', import.meta.url);
// Names, descriptions and display words can be edited here.
const products = [
  {id:'green',word:'GREEN',name:'Green Trim Polo',description:'A classic polo in deep green, finished with crisp white trim.',note:'A STUDY IN<br>CONTRAST'},
  {id:'ribbed',word:'RIBBED',name:'Black Ribbed Polo',description:'A black ribbed polo with a cream collar and contrasting sleeve detail.',note:'A STUDY IN<br>LINE'},
  {id:'brown',word:'TEXTURE',name:'Brown Textured Polo',description:'A warm brown polo defined by its textured surface and simple form.',note:'A STUDY IN<br>TEXTURE'},
  {id:'cable',word:'CABLE',name:'Black Cable-Knit Zip Polo',description:'A black cable-knit polo with a short zip and a softly structured collar.',note:'A STUDY IN<br>STRUCTURE'},
  {id:'burgundy',word:'QUARTER',name:'Burgundy Quarter-Zip',description:'A burgundy quarter-zip sweatshirt with contrasting cream sleeves.',note:'A STUDY IN<br>COLOUR'}
];
const asset = path => new URL(path, base).href;
const number = n => String(n).padStart(2,'0');
class FashionShowcase extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this.onScroll=this.onScroll.bind(this);this.onMotionChange=this.onMotionChange.bind(this);}
  connectedCallback(){
    const root=this.shadowRoot;
    root.innerHTML=`<link rel="stylesheet" href="${asset('showcase.css')}"><div class="collection" aria-label="Clothing collection"><div class="gallery-stage">${products.map((p,i)=>`<section class="scene" aria-label="${p.name}, piece ${i+1} of ${products.length}" ${i?'inert aria-hidden="true"':''} style="opacity:${i?0:1}"><div class="scene-bg" style="background-image:url('${asset(`assets/showcase-scene-${p.id}.webp`)}')"></div><div class="scene-index"><strong>${number(i+1)}</strong> <span>/ ${number(products.length)}</span></div><div class="big-type" aria-hidden="true">${p.word}</div><img class="hero-product" src="${asset(`assets/showcase-${p.id}-cutout.webp`)}" alt="Front view of ${p.name}"><div class="scene-copy"><p class="eyebrow">RIVANE / ${number(i+1)}</p><h2>${p.name}</h2><p class="description">${p.description}</p><button class="discover" type="button" data-product="${i}" aria-label="Discover ${p.name}">DISCOVER <span aria-hidden="true">↗</span></button></div><div class="scene-note" aria-hidden="true">${p.note}</div>${i===0?'<div class="scroll-hint" aria-hidden="true">SCROLL TO EXPLORE <span>↓</span></div>':''}</section>`).join('')}<nav class="progress" aria-label="Collection navigation">${products.map((item,j)=>`<button type="button" data-go="${j}" aria-label="Go to ${item.name}" ${j===0?'aria-current="true"':''}></button>`).join('')}</nav></div></div><dialog class="detail" aria-labelledby="detail-title"><div class="detail-shell"><div class="detail-top"><span>RIVANE / <span id="detail-number"></span></span><button class="close" aria-label="Close product details">CLOSE <span>×</span></button></div><div class="detail-heading"><div><p class="eyebrow">A CLOSER LOOK</p><h2 id="detail-title"></h2></div><p id="detail-description"></p></div><div id="detail-gallery" class="detail-gallery"></div><div class="detail-bottom"><span>RIVANE / 01</span><button class="close close-bottom">RETURN TO COLLECTION ↑</button></div></div></dialog>`;
    this.dialog=root.querySelector('dialog');this.track=root.querySelector('.collection');this.scenes=[...root.querySelectorAll('.scene')];this.nav=[...root.querySelectorAll('[data-go]')];this.motion=matchMedia('(prefers-reduced-motion: reduce)');
    root.addEventListener('click',e=>{
      const button=e.target.closest('button');if(!button)return;
      if(button.dataset.go!==undefined){const top=this.track.getBoundingClientRect().top+window.scrollY;const span=Math.max(1,this.track.offsetHeight-window.innerHeight);window.scrollTo({top:top+span*Number(button.dataset.go)/(products.length-1),behavior:this.motion.matches?'auto':'smooth'});return;}
      if(button.classList.contains('close')){this.dialog.close();return;}
      if(button.dataset.product===undefined)return;
      const i=Number(button.dataset.product),p=products[i];this.returnFocus=button;
      root.querySelector('#detail-number').textContent=number(i+1);root.querySelector('#detail-title').textContent=p.name;root.querySelector('#detail-description').textContent=p.description;
      root.querySelector('#detail-gallery').innerHTML=['front','back','model'].map((view,j)=>`<figure><img src="${asset(`assets/showcase-${p.id}-${view}.webp`)}" alt="${p.name}, ${view==='model'?'worn by a model':view+' view'}" ${j?'loading="lazy"':''}><figcaption><span>${view==='model'?'ON THE MODEL':view.toUpperCase()+' VIEW'}</span><span>0${j+1} / 03</span></figcaption></figure>`).join('');
      this.dialog.showModal();this.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    });
    this.dialog.addEventListener('close',()=>{document.body.style.overflow=this.previousOverflow||'';this.returnFocus?.focus({preventScroll:true});});
    window.addEventListener('scroll',this.onScroll,{passive:true});window.addEventListener('resize',this.onScroll);this.motion.addEventListener('change',this.onMotionChange);this.onScroll();
  }
  disconnectedCallback(){window.removeEventListener('scroll',this.onScroll);window.removeEventListener('resize',this.onScroll);this.motion?.removeEventListener('change',this.onMotionChange);}
  onMotionChange(){this.onScroll();}
  onScroll(){if(this.ticking)return;this.ticking=true;requestAnimationFrame(()=>{
    const rect=this.track.getBoundingClientRect();const span=Math.max(1,rect.height-innerHeight);const position=Math.max(0,Math.min(products.length-1,(-rect.top/span)*(products.length-1)));const active=Math.round(position);
    this.scenes.forEach((scene,i)=>{const opacity=this.motion.matches?(i===active?1:0):(i===0?1:Math.max(0,Math.min(1,(position-(i-.65))/.3)));scene.style.opacity=opacity;scene.style.pointerEvents=i===active?'auto':'none';const foreground=this.motion.matches?(i===active?1:0):Math.max(0,Math.min(1,(.5-Math.abs(position-i))/.15));scene.querySelectorAll('.hero-product,.big-type,.scene-copy,.scene-index,.scene-note,.scroll-hint').forEach(el=>el.style.opacity=foreground);scene.inert=i!==active;scene.setAttribute('aria-hidden',i===active?'false':'true');if(!this.motion.matches){scene.querySelector('.scene-bg').style.transform=`scale(1.04) translateY(${(position-i)*1.3}%)`;scene.querySelector('.hero-product').style.transform=`translate(-50%, calc(-50% - ${(position-i)*8}px))`;}else{scene.querySelector('.scene-bg').style.transform='';scene.querySelector('.hero-product').style.transform='';}});
    this.nav.forEach((button,i)=>{if(i===active)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');});this.ticking=false;
  });}
}
if(!customElements.get('fashion-showcase'))customElements.define('fashion-showcase',FashionShowcase);
