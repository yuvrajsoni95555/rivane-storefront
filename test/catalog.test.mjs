import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const load=stored=>{
 const store=new Map(Object.entries(stored));
 const ctx={localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},document:{querySelectorAll:()=>[],dispatchEvent(){}},window:{addEventListener(){},RIVANE:{products:JSON.parse(readFileSync('data/content.json','utf8')).products,settings:{}}},CustomEvent:class{},Event:class{},Intl};
 vm.createContext(ctx);vm.runInContext(readFileSync('catalog.js','utf8')+';this.api={addItem,changeQuantity,toggleWishlist,subtotal,cartCount,get cart(){return cart},get wishlist(){return wishlist}}',ctx);
 return {api:ctx.api,store};
};

test('corrupt or stale storage is dropped instead of crashing',()=>{
 const {api}=load({'rivane-cart':'{not json','rivane-wishlist':'["rvn-001","gone","rvn-001"]'});
 assert.equal(api.cart.length,0);assert.deepEqual([...api.wishlist],['rvn-001']);
 const second=load({'rivane-cart':JSON.stringify([{id:'gone',size:'L',quantity:1},{id:'rvn-002',size:'S',quantity:1},{id:'rvn-002',size:'XL',quantity:99}])});
 assert.equal(second.api.cart.length,1);assert.equal(second.api.cart[0].quantity,10);
});

test('bag adds, caps, adjusts and totals',()=>{
 const {api,store}=load({});
 assert.equal(api.addItem('rvn-001','L',2),true);
 assert.equal(api.addItem('rvn-001','M'),false);
 assert.equal(api.addItem('rvn-001','L',20),true);
 assert.equal(api.cartCount(),10);assert.equal(api.addItem('rvn-001','L'),false);
 api.changeQuantity('rvn-001','L',-9);assert.equal(api.subtotal(),749);
 api.changeQuantity('rvn-001','L','remove');assert.equal(api.cartCount(),0);
 assert.equal(api.toggleWishlist('rvn-003'),true);assert.equal(api.toggleWishlist('rvn-003'),false);
 assert.equal(store.get('rivane-cart'),'[]');
});
