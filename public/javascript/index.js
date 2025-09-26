
    /* =========================
       Product data — modify here
       ========================= */
    const PRODUCTS = [
      {id: 'p1', title: 'Aurora Headphones', price: 79.99, tag: 'Audio', desc: 'Wireless over-ear headphones with active noise cancellation.', img: 'https://images.unsplash.com/photo-1518444022250-2dce33f3ad3b?auto=format&fit=crop&w=800&q=60'},
      {id: 'p2', title: 'Nordic Lamp', price: 49.5, tag: 'Home', desc: 'Minimal table lamp with warm LED and dimmer.', img: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=60'},
      {id: 'p3', title: 'Flux Water Bottle', price: 24.99, tag: 'Outdoors', desc: 'Vacuum insulated bottle keeps drinks cold for 24h.', img: 'https://images.unsplash.com/photo-1526403224742-9ae0b6d0f1a5?auto=format&fit=crop&w=800&q=60'},
      {id: 'p4', title: 'Comet Sneakers', price: 109.0, tag: 'Footwear', desc: 'Lightweight sneakers for everyday comfort.', img: 'https://images.unsplash.com/photo-1519741497036-4a6b2a3b7c5e?auto=format&fit=crop&w=800&q=60'},
      {id: 'p5', title: 'Sierra Backpack', price: 69.0, tag: 'Bags', desc: 'Durable daypack with laptop sleeve.', img: 'https://images.unsplash.com/photo-1606813902879-7b1c3f1a0c90?auto=format&fit=crop&w=800&q=60'},
      {id: 'p6', title: 'Pixel Mug', price: 12.5, tag: 'Kitchen', desc: 'Ceramic mug with pixel art glaze.', img: 'https://images.unsplash.com/photo-1517685352821-92cf88aee5a5?auto=format&fit=crop&w=800&q=60'},
    ];

    /* =========================
       App state
       ========================= */
    let state = {
      products: PRODUCTS.slice(),
      cart: loadCart(),
      filter: '',
      sort: 'default'
    };

    /* =========================
       Helpers
       ========================= */
    function qs(sel){return document.querySelector(sel)}
    function qsa(sel){return Array.from(document.querySelectorAll(sel))}
    function formatMoney(n){return '$' + n.toFixed(2)}

    /* Local storage for cart */
    function loadCart(){
      try{const raw = localStorage.getItem('minishop_cart'); if(!raw) return {};
        return JSON.parse(raw);
      }catch(e){return {}}}
    function saveCart(){localStorage.setItem('minishop_cart', JSON.stringify(state.cart))}

    /* =========================
       Render products
       ========================= */
    function renderProducts(){
      const grid = qs('#productGrid');
      const search = state.filter.trim().toLowerCase();
      let list = state.products.filter(p => p.title.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search) || p.tag.toLowerCase().includes(search));

      if(state.sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
      if(state.sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
      if(state.sort === 'alpha') list.sort((a,b)=>a.title.localeCompare(b.title));

      qs('#visibleCount').textContent = list.length;
      grid.innerHTML = '';

      for(const p of list){
        const div = document.createElement('div'); div.className='card';
        div.innerHTML = `
          <div class="thumb" style="background-image:url('${p.img}')" role="img" aria-label="${p.title}"></div>
          <div style="display:flex;flex-direction:column;gap:6px;flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div class="p-title">${p.title}</div>
                <div class="p-desc">${p.tag}</div>
              </div>
              <div class="tag">${formatMoney(p.price)}</div>
            </div>
            <div style="margin-top:auto;display:flex;gap:8px;align-items:center">
              <button class="btn" data-action="add" data-id="${p.id}">Add</button>
              <button class="btn secondary" data-action="view" data-id="${p.id}">View</button>
            </div>
          </div>
        `;
        grid.appendChild(div);
      }

      // attach product buttons
      qsa('[data-action="add"]').forEach(b=>b.addEventListener('click',e=>{
        const id = e.currentTarget.dataset.id; addToCart(id,1);
      }));
      qsa('[data-action="view"]').forEach(b=>b.addEventListener('click',e=>{
        const id = e.currentTarget.dataset.id; openModal(id);
      }));
    }

    /* =========================
       Cart functions
       ========================= */
    function addToCart(id, qty=1){
      state.cart[id] = (state.cart[id]||0) + qty;
      saveCart(); renderCart();
      // small UI feedback
      qs('#viewCartBtn').animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:250});
    }
    function removeFromCart(id){ delete state.cart[id]; saveCart(); renderCart(); }
    function setQty(id,qty){ if(qty<=0){ removeFromCart(id); return;} state.cart[id]=qty; saveCart(); renderCart(); }
    function clearCart(){ state.cart = {}; saveCart(); renderCart(); }

    function cartItemsArray(){
      return Object.entries(state.cart).map(([id,qty])=>{
        const prod = PRODUCTS.find(p=>p.id===id);
        return {...prod, qty};
      });
    }

    function renderCart(){
      const el = qs('#cartItems'); el.innerHTML='';
      const items = cartItemsArray();
      let subtotal = 0;
      for(const it of items){
        subtotal += it.price * it.qty;
        const row = document.createElement('div'); row.className='cart-item';
        row.innerHTML = `
          <div class="c-thumb" style="background-image:url('${it.img}')"></div>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div style="font-weight:600">${it.title}</div>
              <div style="font-weight:700">${formatMoney(it.price)}</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
              <div style="color:var(--muted);font-size:13px">${it.tag}</div>
              <div class="qty">
                <button data-op="dec" data-id="${it.id}">-</button>
                <div style="min-width:26px;text-align:center">${it.qty}</div>
                <button data-op="inc" data-id="${it.id}">+</button>
                <button data-op="rem" data-id="${it.id}" style="margin-left:8px">Remove</button>
              </div>
            </div>
          </div>
        `;
        el.appendChild(row);
      }
      qs('#subtotal').textContent = formatMoney(subtotal);
      qs('#cartCount').textContent = items.reduce((s,i)=>s+i.qty,0);

      // attach cart item controls
      qsa('[data-op="inc"]').forEach(b=>b.addEventListener('click',e=>{
        const id=e.currentTarget.dataset.id; setQty(id, (state.cart[id]||0)+1);
      }));
      qsa('[data-op="dec"]').forEach(b=>b.addEventListener('click',e=>{
        const id=e.currentTarget.dataset.id; setQty(id, (state.cart[id]||0)-1);
      }));
      qsa('[data-op="rem"]').forEach(b=>b.addEventListener('click',e=>{
        const id=e.currentTarget.dataset.id; removeFromCart(id);
      }));
    }

    /* =========================
       Modal
       ========================= */
    function openModal(id){
      const p = PRODUCTS.find(x=>x.id===id); if(!p) return;
      qs('#modal').classList.add('open'); qs('#modal').setAttribute('aria-hidden','false');
      qs('#modalImage').style.backgroundImage = `url('${p.img}')`;
      qs('#modalTitle').textContent = p.title;
      qs('#modalDesc').textContent = p.desc;
      qs('#modalPrice').textContent = formatMoney(p.price);
      qs('#modalTag').textContent = p.tag;
      qs('#addModalBtn').dataset.id = p.id;
      qs('#modalQty').value = 1;
    }
    function closeModal(){ qs('#modal').classList.remove('open'); qs('#modal').setAttribute('aria-hidden','true'); }

    /* =========================
       Wiring events
       ========================= */
    function wire(){
      qs('#searchInput').addEventListener('input', e=>{ state.filter = e.target.value; renderProducts(); });
      qs('#sortSelect').addEventListener('change', e=>{ state.sort = e.target.value; renderProducts(); });
      qs('#viewCartBtn').addEventListener('click', ()=>{ const el = document.getElementById('cartPanel'); el.scrollIntoView({behavior:'smooth',block:'center'}); });
      qs('#clearBtn').addEventListener('click', ()=>{ if(confirm('Clear cart?')) clearCart(); });
      qs('#checkoutBtn').addEventListener('click', ()=>{ alert('Demo checkout — integrate real payment here.'); });

      qs('#addModalBtn').addEventListener('click', e=>{ const id=e.currentTarget.dataset.id; const qty = Math.max(1, parseInt(qs('#modalQty').value||1)); addToCart(id, qty); closeModal(); });
      qs('#closeModalBtn').addEventListener('click', closeModal);
      qs('#modal').addEventListener('click', (e)=>{ if(e.target===qs('#modal')) closeModal(); });

      // keyboard accessibility: Esc to close modal
      document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModal(); });

      qs('#clearBtn').addEventListener('keydown', e=>{ if(e.key==='Enter') clearCart(); });

      // initial render
      renderProducts(); renderCart();
    }

    wire();

    // Expose some functions for easy tinkering in dev console
    window.__MiniShop = {state, addToCart, removeFromCart, setQty, clearCart};
  
    