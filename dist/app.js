'use strict';

const branches = [
  {id:'colombo', name:'Colombo', area:'Colombo 07', hours:'8:00 AM–10:00 PM'},
  {id:'kandy', name:'Kandy', area:'Kandy City Centre', hours:'8:00 AM–9:00 PM'},
  {id:'galle', name:'Galle', area:'Galle Fort', hours:'9:00 AM–9:00 PM'},
  {id:'negombo', name:'Negombo', area:'Negombo Beach Road', hours:'8:00 AM–9:00 PM'},
  {id:'kurunegala', name:'Kurunegala', area:'Kurunegala Town', hours:'8:00 AM–8:00 PM'}
];
const categories = ['Coffee','Juice','Ice cream'];
const photos = {
  Coffee:'photo-1514432324607-a09d9b4aefdd',
  Juice:'photo-1600271886742-f049cd451bba',
  'Ice cream':'photo-1563805042-7684c019e1cb'
};
const samples = [
  ['latte','Ceylon Latte','Coffee',850,'Espresso and silky steamed milk.'],
  ['cold','Iced Mocha','Coffee',950,'Chilled espresso, milk and chocolate.'],
  ['mango','Mango Juice','Juice',650,'Ripe mango served chilled.'],
  ['orange','Fresh Orange Juice','Juice',750,'Freshly squeezed oranges over ice.'],
  ['vanilla','Vanilla Bean Sundae','Ice cream',800,'Vanilla ice cream with a caramel drizzle.'],
  ['chocolate','Chocolate Scoop','Ice cream',550,'A scoop of rich chocolate ice cream.']
];
const key = 'chathuranga-cafe-v1';
const initial = {
  items:samples.map(([id,name,category,price,description], index) => ({
    id,name,category,price,description,
    stock:Object.fromEntries(branches.map((b,i) => [b.id,Math.max(2,26-index*4-i)]))
  })),
  orders:[], bag:{}, branch:branches[0].id
};
function read() {
  try { return JSON.parse(localStorage.getItem(key)) || structuredClone(initial); }
  catch { return structuredClone(initial); }
}
let state = read();
let category = 'All items';
let dashboardBranch = state.branch;
let confirmation;
let noticeTimer;
const app = document.querySelector('#app');
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[char]));
const money = value => 'LKR ' + Number(value).toLocaleString('en-LK');
const pageFiles = {home:'index.html',menu:'menu.html',prices:'price-list.html',branches:'branches.html',cart:'bag.html',dashboard:'dashboard.html'};
const button = (label,route,secondary=false) => `<a class="button ${secondary?'secondary':''}" href="${pageFiles[route]}">${label}</a>`;
const branchOptions = selected => branches.map(b => `<option value="${b.id}" ${b.id===selected?'selected':''}>${b.name}</option>`).join('');
const stock = (item,branch=state.branch) => item.stock[branch] || 0;
const entries = () => state.items.filter(i=>state.bag[i.id]>0).map(i=>({item:i,qty:state.bag[i.id]}));
const total = lines => lines.reduce((sum,{item,qty})=>sum+item.price*qty,0);
const heading = (title,description='') => `<div class="heading"><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div>`;
const section = content => `<section class="wrap section">${content}</section>`;
function save(next) {
  try { localStorage.setItem(key,JSON.stringify(next)); state=next; return true; }
  catch { notify('Changes could not be saved. Check your browser storage settings.'); return false; }
}
function notify(message) {
  document.querySelector('#notice').textContent=message;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{document.querySelector('#notice').textContent='';},3800);
}
function product(item) {
  const remaining = stock(item);
  return `<article class="card"><img class="cover" loading="lazy" src="https://images.unsplash.com/${photos[item.category]}?auto=format&amp;fit=crop&amp;w=650&amp;q=80" alt=""><div class="pad"><span class="eyebrow">${escape(item.category)}</span><h3>${escape(item.name)}</h3><p>${escape(item.description)}</p><div class="between"><span class="price">${money(item.price)}</span><button data-action="add" data-id="${item.id}" ${remaining<1?'disabled':''}>${remaining?'Add to bag':'Sold out'}</button></div></div></article>`;
}
function home() {
  return `<section class="hero"><div class="wrap"><span class="eyebrow">Chathuranga Café</span><h1>Good days start<br>with <em>great coffee.</em></h1><p class="intro">Espresso favourites, fresh fruit juices and ice cream. Order online for pickup at your nearest branch.</p><div class="actions">${button('Explore the menu','menu')}${button('Find a branch','branches',true)}</div></div></section>
  ${section(`<div class="between"><div><span class="eyebrow">Coffee · Juice · Ice cream</span><h2>Café favourites</h2></div>${button('See full menu','menu',true)}</div><div class="grid">${categories.map(c=>state.items.find(i=>i.category===c)).filter(Boolean).map(product).join('')}</div>`)}
  <section class="banner"><div class="wrap between"><div><h2>Order ahead for pickup</h2><p>Place an order any time and collect during branch hours.</p></div>${button('View price list','prices',true)}${button('Start an order','menu')}</div></section>`;
}
function menu() {
  const matches = state.items.filter(i=>category==='All items'||i.category===category);
  return section(heading('The menu','Choose your pickup branch to see what’s available.')+`
    <label>Pickup branch<select id="pickup">${branchOptions(state.branch)}</select></label>
    <div class="filters" aria-label="Menu categories">${['All items',...categories].map(c=>`<button class="secondary" data-action="category" data-category="${c}" aria-pressed="${c===category}">${c}</button>`).join('')}</div>
    ${matches.length?`<div class="grid">${matches.map(product).join('')}</div>`:'<p>No items in this category.</p>'}`);
}
function prices() {
  return section(heading('Price list','All prices are in Sri Lankan rupees.')+`<div class="table-box"><table><thead><tr><th>Item</th><th>Category</th><th>Price</th></tr></thead><tbody>${state.items.map(i=>`<tr><td>${escape(i.name)}</td><td>${escape(i.category)}</td><td class="price">${money(i.price)}</td></tr>`).join('')}</tbody></table></div><div class="spacer">${button('Order from the menu','menu')}</div>`);
}
function locations() {
  const selected = branches.find(branch => branch.id === state.branch);
  return `<section class="branch-hero"><div class="wrap branch-intro">
    <div><span class="eyebrow">Chathuranga Café · Pickup</span><h1>Find a <em>branch.</em></h1>
    <p>Choose one of five sample pickup locations in Sri Lanka.</p></div>
    <div class="pickup-summary"><span class="muted">Current pickup branch</span><strong>${selected.name}</strong><span>${selected.area}</span></div>
  </div></section>
  <section class="wrap branch-section" aria-label="Pickup locations"><div class="branch-grid">
    ${branches.map(branch => `<article class="branch-card branch-${branch.id}">
      <div class="branch-art" aria-hidden="true"><span class="branch-orbit"></span><img src="logo.svg" alt=""></div>
      <div class="branch-body">
        <div class="branch-title"><h2>${branch.name}</h2>${branch.id===selected.id?'<span class="selected-branch">Selected</span>':''}</div>
        <dl class="branch-details"><div><dt>Location</dt><dd>${branch.area}</dd></div><div><dt>Daily pickup</dt><dd>${branch.hours}</dd></div></dl>
        <button data-action="branch" data-id="${branch.id}">Order from ${branch.name}</button>
      </div>
    </article>`).join('')}
  </div></section>`;
}
function cart() {
  const lines = entries();
  if (confirmation && !lines.length) return section(heading('Order received')+`<div class="panel"><h3>Order ${confirmation.id}</h3><p>${escape(confirmation.branch)} pickup · Pay ${money(confirmation.total)} at pickup.</p><p>This demo order appears in the staff dashboard on this browser.</p>${button('Back to menu','menu')}</div>`);
  if (!lines.length) return section(heading('Your bag','Your bag is empty.')+button('Browse the menu','menu'));
  const unavailable=lines.some(({item,qty})=>qty>stock(item));
  return section(heading('Your bag')+`<div class="columns"><section class="panel"><h2>Order summary</h2>
    ${lines.map(({item,qty})=>`<div class="line-item between"><div><strong>${escape(item.name)}</strong><br><span class="muted">${money(item.price)} each</span>${qty>stock(item)?`<br><span class="warning">Only ${stock(item)} available at this branch</span>`:''}</div><div class="actions"><button class="secondary" aria-label="Remove one ${escape(item.name)}" data-action="minus" data-id="${item.id}">−</button><span>${qty}</span><button class="secondary" aria-label="Add one ${escape(item.name)}" data-action="add" data-id="${item.id}" ${qty>=stock(item)?'disabled':''}>+</button></div></div>`).join('')}
    <div class="between spacer"><strong>Total</strong><strong class="price">${money(total(lines))}</strong></div></section>
    <form class="panel" id="checkout"><h2>Pickup details</h2><p>Demo order · Pay at pickup. Use a sample name and phone number.</p><label>Pickup branch<select id="pickup">${branchOptions(state.branch)}</select></label><label>Name<input name="customer" required maxlength="80"></label><label>Phone<input name="phone" type="tel" required minlength="7" maxlength="20"></label><button ${unavailable?'disabled':''}>Place pickup order</button></form></div>`);
}
function dashboard() {
  const list=state.orders.filter(o=>o.branchId===dashboardBranch);
  const low=state.items.filter(i=>stock(i,dashboardBranch)<=5).length;
  return section(heading('Staff dashboard','Demo workspace. Changes and orders are saved in this browser.')+`
    <label>Manage branch<select id="manage-branch">${branchOptions(dashboardBranch)}</select></label>
    <div class="grid stats"><div class="stat"><strong>${state.items.length}</strong>Menu items</div><div class="stat"><strong>${low}</strong>Low-stock items</div><div class="stat"><strong>${list.filter(o=>o.status!=='Collected').length}</strong>Open orders</div></div>
    <form id="inventory"><h2>Stock and prices</h2><p>Prices apply to all branches. Stock applies to the selected branch.</p>
    <div class="table-box"><table><thead><tr><th>Item</th><th>Category</th><th>Price (LKR)</th><th>Stock</th></tr></thead><tbody>${state.items.map(i=>`<tr><td><input name="name-${i.id}" aria-label="Name for ${escape(i.name)}" maxlength="80" value="${escape(i.name)}" required></td><td>${escape(i.category)}</td><td><input name="price-${i.id}" aria-label="Price for ${escape(i.name)}" required type="number" min="1" max="1000000" value="${i.price}"></td><td><input name="stock-${i.id}" aria-label="Stock for ${escape(i.name)}" required type="number" min="0" max="100000" value="${stock(i,dashboardBranch)}"></td></tr>`).join('')}</tbody></table></div><button class="spacer">Save changes</button></form>
    <form class="panel spacer" id="new-item"><h3>Add a menu item</h3><div class="form-grid"><label>Name<input name="name" maxlength="80" required></label><label>Category<select name="category">${categories.map(c=>`<option>${c}</option>`).join('')}</select></label><label>Price (LKR)<input name="price" type="number" min="1" max="1000000" required></label><label>Starting stock at selected branch<input name="stock" type="number" min="0" max="100000" value="0" required></label></div><label>Description<input name="description" maxlength="160" required></label><button>Add item</button></form>
    <section class="spacer"><h2>Pickup orders</h2>${list.length?`<div class="table-box"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>${list.map(o=>`<tr><td>${o.id}<br><span class="muted">${new Date(o.created).toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}</span></td><td>${escape(o.customer)}<br>${escape(o.phone)}</td><td>${o.lines.map(l=>`${l.qty} × ${escape(l.name)}`).join('<br>')}</td><td>${money(o.total)}</td><td><select class="order-status" data-id="${o.id}" aria-label="Status for ${o.id}">${['Received','Preparing','Ready','Collected'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`:'<p>No orders at this branch yet.</p>'}</section>`);
}
const pages={home,menu,prices,branches:locations,cart,dashboard};
const route = document.body.dataset.page || 'home';
const legacyRoute = location.hash.slice(1);
if (route === 'home' && legacyRoute !== 'home' && Object.hasOwn(pageFiles,legacyRoute)) {
  location.replace(pageFiles[legacyRoute]);
}
function render() {
  app.innerHTML=pages[route]();
  document.querySelector('#count').textContent=entries().reduce((sum,line)=>sum+line.qty,0);
}
window.addEventListener('pageshow', event=>{
  if(event.persisted){state=read();render();}
});
window.addEventListener('storage',e=>{if(e.key===key){state=read();render();}});
app.addEventListener('click',e=>{
  const target=e.target.closest('button[data-action]');
  if(!target) return;
  const {action,id}=target.dataset;
  if(action==='category'){category=target.dataset.category;render();app.querySelector('[aria-pressed="true"]')?.focus();return;}
  const next=read();
  if(action==='branch'){
    next.branch=id;
    if(save(next)) location.assign(pageFiles.menu);
    return;
  }
  const item=next.items.find(i=>i.id===id);
  if(!item) return;
  let qty=next.bag[id]||0;
  if(action==='add'&&qty>=stock(item,next.branch)){notify('You’ve reached the available quantity at this branch.');return;}
  qty+=action==='add'?1:-1;
  if(qty>0) next.bag[id]=qty;
  else delete next.bag[id];
  if(save(next)){
    confirmation=undefined;
    render();
    app.querySelector(`button[data-action="${action}"][data-id="${id}"]:not(:disabled)`)?.focus();
    notify(action==='add'?`${item.name} added to your bag.`:'Bag updated.');
  }
});
app.addEventListener('change',e=>{
  const target=e.target;
  if(target.id==='manage-branch'){dashboardBranch=target.value;render();return;}
  const next=read();
  if(target.id==='pickup'){
    next.branch=target.value;
    const checkout=target.closest('#checkout');
    if(checkout){
      const fields=new FormData(checkout);
      if(save(next)){
        render();
        const refreshed=document.querySelector('#checkout');
        refreshed.elements.customer.value=fields.get('customer');
        refreshed.elements.phone.value=fields.get('phone');
      }
    } else if(save(next)) render();
  }
  if(target.matches('.order-status')){
    const order=next.orders.find(o=>o.id===target.dataset.id);
    if(order){order.status=target.value;if(save(next))notify('Order status updated.');}
  }
});
app.addEventListener('submit',e=>{
  e.preventDefault();
  const fields=new FormData(e.target);
  const next=read();
  if(e.target.id==='checkout'){
    const lines=next.items.filter(i=>next.bag[i.id]>0).map(item=>({item,qty:next.bag[item.id]}));
    if(!lines.length||lines.some(({item,qty})=>qty>stock(item,next.branch))){
      state=next;render();notify('Availability changed. Review your bag before ordering.');return;
    }
    const customer=fields.get('customer').trim();
    const phone=fields.get('phone').trim();
    if(!customer||phone.replace(/\D/g,'').length<7){notify('Enter a name and a valid phone number.');return;}
    const order={
      id:'CC-'+crypto.randomUUID().slice(0,8).toUpperCase(),
      branchId:next.branch,branch:branches.find(b=>b.id===next.branch).name,
      customer,phone,total:total(lines),status:'Received',created:new Date().toISOString(),
      lines:lines.map(({item,qty})=>({name:item.name,price:item.price,qty}))
    };
    lines.forEach(({item,qty})=>{item.stock[next.branch]-=qty;});
    next.orders.unshift(order);
    next.bag={};
    if(save(next)){confirmation=order;render();window.scrollTo(0,0);}
    return;
  }
  if(e.target.id==='inventory'){
    for(const item of next.items){
      if(!fields.has('name-'+item.id))continue;
      const name=fields.get('name-'+item.id).trim();
      if(!name){notify('Enter a name for every item.');return;}
      item.name=name;
      item.price=Number(fields.get('price-'+item.id));
      item.stock[dashboardBranch]=Number(fields.get('stock-'+item.id));
    }
  }
  if(e.target.id==='new-item'){
    const name=fields.get('name').trim();
    const description=fields.get('description').trim();
    if(!name||!description){notify('Enter an item name and description.');return;}
    next.items.push({
      id:crypto.randomUUID(),name,description,category:fields.get('category'),price:Number(fields.get('price')),
      stock:Object.fromEntries(branches.map(b=>[b.id,b.id===dashboardBranch?Number(fields.get('stock')):0]))
    });
  }
  if(save(next)){render();notify('Menu and stock updated.');}
});
render();
