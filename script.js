const dishes = [
  {id:1,name:"Garden Margherita",category:"Pizza",price:279,rating:"4.9",tag:"BESTSELLER",desc:"Classic mozzarella, basil and our signature tomato sauce.",image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80"},
  {id:2,name:"Spicy Farmhouse",category:"Pizza",price:329,rating:"4.8",tag:"CHEF'S PICK",desc:"Loaded with fresh peppers, onion, olives and a spicy kick.",image:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80"},
  {id:3,name:"Classic Smash Burger",category:"Burgers",price:229,rating:"4.9",tag:"POPULAR",desc:"Juicy patty, melted cheese, crisp lettuce and house sauce.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80"},
  {id:4,name:"Crispy Veg Burger",category:"Burgers",price:179,rating:"4.7",tag:"VEG FAVOURITE",desc:"Golden veggie patty with crunchy greens and creamy dressing.",image:"https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=700&q=80"},
  {id:5,name:"Masala Dosa",category:"South Indian",price:99,rating:"4.9",tag:"LOCAL FAVOURITE",desc:"Golden crisp dosa served with potato masala and chutneys.",image:"https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80"},
  {id:6,name:"Idli & Sambar",category:"South Indian",price:69,rating:"4.8",tag:"LIGHT & FRESH",desc:"Soft steamed idlis with warm sambar and coconut chutney.",image:"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80"},
  {id:7,name:"Mango Cooler",category:"Drinks",price:89,rating:"4.8",tag:"REFRESHING",desc:"A chilled, fruity mango drink for sunny afternoons.",image:"https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80"},
  {id:8,name:"Cold Coffee",category:"Drinks",price:109,rating:"4.9",tag:"COFFEE LOVE",desc:"Smooth chilled coffee blended with a creamy finish.",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"},
  {id:9,name:"Chocolate Brownie",category:"Desserts",price:129,rating:"5.0",tag:"SWEET TOOTH",desc:"Rich chocolate brownie with a soft, fudgy centre.",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80"}
];

let cart = [];
let activeCategory = "All";
const foodGrid = document.getElementById("foodGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
let toastTimer;

function money(amount){ return "₹" + amount.toLocaleString("en-IN"); }
function showToast(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove("show"),2400);
}
function renderMenu(){
  const query = document.getElementById("foodSearch").value.trim().toLowerCase();
  const visible = dishes.filter(d => (activeCategory==="All" || d.category===activeCategory) && (d.name.toLowerCase().includes(query) || d.desc.toLowerCase().includes(query)));
  document.getElementById("resultCount").textContent = `Showing ${visible.length} ${visible.length===1?"dish":"dishes"}`;
  foodGrid.innerHTML = visible.map(d=>`
    <article class="food-card">
      <div class="food-image"><img src="${d.image}" alt="${d.name}" loading="lazy"><span class="food-tag">${d.tag}</span></div>
      <div class="food-info">
        <div class="food-title-row"><h3>${d.name}</h3><span class="rating">★ ${d.rating}</span></div>
        <p class="food-description">${d.desc}</p>
        <div class="food-bottom"><span class="food-price">${money(d.price)}</span><button class="add-btn" data-add="${d.id}">＋ Add to cart</button></div>
      </div>
    </article>`).join("");
  document.getElementById("emptyState").hidden = visible.length!==0;
}
function addToCart(id){
  const item=cart.find(x=>x.id===id);
  if(item)item.qty++; else cart.push({id,qty:1});
  updateCart();
  showToast(`${dishes.find(d=>d.id===id).name} added to your cart`);
}
function changeQty(id,delta){
  const item=cart.find(x=>x.id===id);
  if(!item)return;
  item.qty+=delta;
  if(item.qty<=0)cart=cart.filter(x=>x.id!==id);
  updateCart();
}
function totals(){
  const subtotal=cart.reduce((sum,item)=>sum+dishes.find(d=>d.id===item.id).price*item.qty,0);
  const delivery=subtotal===0||subtotal>=499?0:30;
  return {subtotal,delivery,total:subtotal+delivery,count:cart.reduce((s,x)=>s+x.qty,0)};
}
function updateCart(){
  const t=totals();
  document.getElementById("cartCount").textContent=t.count;
  document.getElementById("drawerCount").textContent=`(${t.count})`;
  document.getElementById("subtotal").textContent=money(t.subtotal);
  document.getElementById("deliveryFee").textContent=money(t.delivery);
  document.getElementById("total").textContent=money(t.total);
  document.getElementById("modalTotal").textContent=money(t.total);
  document.getElementById("checkoutBtn").disabled=t.count===0;
  const container=document.getElementById("cartItems");
  if(!cart.length){
    container.innerHTML='<div class="cart-empty"><span>🛍️</span><h3>Your cart is waiting</h3><p>Add something delicious from our menu.</p></div>';
    return;
  }
  container.innerHTML=cart.map(item=>{
    const d=dishes.find(x=>x.id===item.id);
    return `<div class="cart-item"><img src="${d.image}" alt="${d.name}"><div><h4>${d.name}</h4><small>${money(d.price)} each</small><div class="qty-control"><button data-qty="${d.id}" data-delta="-1" aria-label="Decrease ${d.name}">−</button><span>${item.qty}</span><button data-qty="${d.id}" data-delta="1" aria-label="Increase ${d.name}">+</button></div></div><span class="cart-item-price">${money(d.price*item.qty)}</span></div>`;
  }).join("");
}
function openCart(){cartDrawer.classList.add("open");overlay.classList.add("visible");cartDrawer.setAttribute("aria-hidden","false");}
function closeCart(){cartDrawer.classList.remove("open");overlay.classList.remove("visible");cartDrawer.setAttribute("aria-hidden","true");}
function openCheckout(){if(!cart.length)return;closeCart();document.getElementById("checkoutModal").classList.add("open");}
function closeCheckout(){document.getElementById("checkoutModal").classList.remove("open");}

document.getElementById("categoryList").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]");if(!btn)return;
  activeCategory=btn.dataset.category;
  document.querySelectorAll(".category-chip").forEach(b=>b.classList.toggle("selected",b===btn));
  renderMenu();
});
document.getElementById("foodSearch").addEventListener("input",renderMenu);
foodGrid.addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(btn)addToCart(Number(btn.dataset.add));});
document.getElementById("cartItems").addEventListener("click",e=>{const btn=e.target.closest("[data-qty]");if(btn)changeQty(Number(btn.dataset.qty),Number(btn.dataset.delta));});
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("checkoutBtn").addEventListener("click",openCheckout);
document.getElementById("closeCheckout").addEventListener("click",closeCheckout);
document.getElementById("checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")closeCheckout();});
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!e.target.reportValidity())return;
  const data=new FormData(e.target);
  const orderId="QB"+Math.floor(100000+Math.random()*900000);
  const customer=data.get("customerName");
  cart=[];updateCart();closeCheckout();e.target.reset();
  showToast(`Thank you, ${customer}! Demo order ${orderId} placed.`);
});
document.getElementById("newsletterForm").addEventListener("submit",e=>{
  e.preventDefault();
  document.getElementById("newsletterMessage").textContent="Thanks for subscribing! (Demo form)";
  e.target.reset();
});
document.getElementById("searchToggle").addEventListener("click",()=>{document.getElementById("foodSearch").focus();document.getElementById("menu").scrollIntoView({behavior:"smooth"});});
document.getElementById("mobileMenuBtn").addEventListener("click",()=>document.querySelector(".desktop-nav").classList.toggle("show"));
document.querySelectorAll(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".desktop-nav").classList.remove("show")));

renderMenu();
updateCart();
