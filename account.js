/* Customer accounts via Clerk (sign in, sign up, profile). Needs catalog.js. Clerk loads only on this page. */
function loadClerk(){
 const key=site.auth?.publishableKey;if(!key)return Promise.resolve(null);
 const frontendApi=atob(key.split('_')[2]).replace(/\$$/,''); // the key encodes Clerk's frontend API host
 const add=(src,attrs={})=>new Promise((ok,bad)=>{const s=Object.assign(document.createElement('script'),{src,crossOrigin:'anonymous',onload:ok,onerror:bad});Object.entries(attrs).forEach(([k,v])=>s.setAttribute(k,v));document.head.append(s);});
 return add(`https://${frontendApi}/npm/@clerk/ui@1/dist/ui.browser.js`)
  .then(()=>add(`https://${frontendApi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`,{'data-clerk-publishable-key':key}))
  .then(()=>window.Clerk.load({ui:{ClerkUI:window.__internal_ClerkUICtor},signInUrl:'/account.html',signUpUrl:'/account.html#sign-up',signInFallbackRedirectUrl:'/account.html',signUpFallbackRedirectUrl:'/account.html',afterSignOutUrl:'/account.html'}))
  .then(()=>window.Clerk);
}
(async()=>{
 const root=document.querySelector('#account');if(!root)return;
 const intro=(t,p)=>`<div class="page-intro"><p class="eyebrow">RIVANE / ACCOUNT</p><h1>${t}</h1><p>${p}</p></div>`;
 root.innerHTML=intro('MY<br><em>ACCOUNT.</em>','Loading…');
 let clerk;try{clerk=await loadClerk();}catch{clerk=null;}
 if(!clerk){root.innerHTML=intro('MY<br><em>ACCOUNT.</em>','Sign in is not available right now. Please try again later.');return;}
 const render=()=>{
  if(clerk.isSignedIn){
   const u=clerk.user,name=u.firstName||u.primaryEmailAddress?.emailAddress||'there',order=(()=>{try{return JSON.parse(localStorage.getItem('rivane-last-order'));}catch{return null;}})();
   root.innerHTML=`${intro(`HELLO,<br><em>${escapeHtml(name).toUpperCase()}.</em>`,'Your RIVANE account.')}<div class="account-grid"><section class="contact-card"><p class="eyebrow">LATEST ORDER</p>${order?.id?`<p><strong>${escapeHtml(order.id)}</strong></p><a href="confirmation-preview.html">View details ↗</a>`:'<p>No orders yet.</p><a href="shop.html">Start shopping ↗</a>'}</section><section class="contact-card"><p class="eyebrow">WISHLIST</p><p>${wishlist.length} saved piece${wishlist.length===1?'':'s'}</p><a href="shop.html">Browse the shop ↗</a></section><section class="contact-card"><p class="eyebrow">HELP</p><p>Returns within 3 days on unused pieces.</p><a href="info.html?topic=returns">Returns policy ↗</a></section></div><div class="account-actions"><button type="button" class="button button--dark" id="sign-out">Sign out</button></div><div id="clerk-profile" class="clerk-mount"></div>`;
   clerk.mountUserProfile(root.querySelector('#clerk-profile'));
   root.querySelector('#sign-out').addEventListener('click',()=>clerk.signOut({redirectUrl:'/account.html'}));
  }else{
   const signUp=location.hash==='#sign-up';
   root.innerHTML=`${intro(signUp?'CREATE<br><em>ACCOUNT.</em>':'SIGN<br><em>IN.</em>',signUp?'Join RIVANE to save your details and follow your orders.':'Welcome back. Sign in to see your account.')}<div id="clerk-auth" class="clerk-mount"></div>`;
   const el=root.querySelector('#clerk-auth');signUp?clerk.mountSignUp(el):clerk.mountSignIn(el);
  }
 };
 render();window.addEventListener('hashchange',()=>{if(!clerk.isSignedIn)render();});
})();
