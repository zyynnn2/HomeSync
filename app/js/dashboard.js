// dashboard.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getFirestore, doc, getDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

// Firebase config (same as auth.js)
const firebaseConfig = {
  apiKey: "AIzaSyCtnRT0ftl4vJgCSRef5RuX8E5BRrW49lc",
  authDomain: "homesync-aa342.firebaseapp.com",
  projectId: "homesync-aa342",
  storageBucket: "homesync-aa342.firebasestorage.app",
  messagingSenderId: "848700134515",
  appId: "1:848700134515:web:e8def68b9862a19ebf4606"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔹 Cart in memory
let cartItems = [];

// 🔹 Fetch user data on page load
let currentUser;
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    alert("Please login first!");
    window.location.href = "login.html";
    return;
  }
  currentUser = user;

  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const data = userSnap.data();

      // Update sidebar/profile
      document.querySelector(".profile-name").textContent = data.fullname;
      document.querySelector(".profile-role").textContent = "Customer";

      // Update welcome card
      document.querySelector(".welcome-title").textContent = `Welcome back, ${data.fullname}! 👋`;

      // Update stats
      document.querySelectorAll(".stats-container .stat-card")[0].querySelector(".stat-value").textContent = data.totalOrders;
      document.querySelectorAll(".stats-container .stat-card")[1].querySelector(".stat-value").textContent = `₱${data.totalSpent}`;
      document.querySelectorAll(".stats-container .stat-card")[2].querySelector(".stat-value").textContent = data.memberSince;
    }
  } catch (err) {
    console.error("Error fetching user data:", err);
  }
});

// 🔹 Cart toggle
window.toggleCart = function () {
  const cartSidebar = document.getElementById('cartSidebar');
  cartSidebar.style.display = cartSidebar.style.display === 'none' ? 'flex' : 'none';
};

// 🔹 Add to Cart functionality
document.querySelectorAll('.add-to-cart-btn').forEach(button => {
  button.addEventListener('click', function () {
    const productCard = this.closest('.product-card');
    const name = productCard.querySelector('.product-name').textContent;
    const priceText = productCard.querySelector('.product-price').textContent;
    const price = parseInt(priceText.replace('₱',''));

    // Check if item already in cart
    let existing = cartItems.find(item => item.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cartItems.push({ name, price, qty: 1 });
    }

    renderCart();
  });
});

// 🔹 Render cart
function renderCart() {
  const cartSidebar = document.getElementById('cartSidebar');
  const cartItemsDiv = cartSidebar.querySelector('.cart-items');
  const totalBadge = document.querySelector('.cart-badge');
  cartItemsDiv.innerHTML = '';

  let totalQty = 0;
  let totalPrice = 0;

  cartItems.forEach(item => {
    totalQty += item.qty;
    totalPrice += item.price * item.qty;

    const itemDiv = document.createElement('div');
    itemDiv.classList.add('cart-item');
    itemDiv.innerHTML = `
      <span class="cart-item-name">${item.name}</span>
      <span class="cart-item-qty">x${item.qty}</span>
      <span class="cart-item-price">₱${item.price * item.qty}</span>
    `;
    cartItemsDiv.appendChild(itemDiv);
  });

  totalBadge.textContent = totalQty;

  // Update subtotal and total
  cartSidebar.querySelector('.summary-row span:nth-child(2)').textContent = `₱${totalPrice}`;
  cartSidebar.querySelector('.summary-row.total span:nth-child(2)').textContent = `₱${totalPrice}`;
}

// 🔹 Checkout button
document.querySelector('.checkout-btn').addEventListener('click', async () => {
  if (!currentUser || cartItems.length === 0) {
    alert("Cart is empty!");
    return;
  }

  const totalSpent = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalOrders = cartItems.reduce((sum, item) => sum + item.qty, 0);

  try {
    const userRef = doc(db, "users", currentUser.uid);
    await updateDoc(userRef, {
      totalSpent: increment(totalSpent),
      totalOrders: increment(totalOrders)
    });

    alert("Checkout successful!");
    cartItems = [];
    renderCart();

    // Refresh stats
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      document.querySelectorAll(".stats-container .stat-card")[0].querySelector(".stat-value").textContent = data.totalOrders;
      document.querySelectorAll(".stats-container .stat-card")[1].querySelector(".stat-value").textContent = `₱${data.totalSpent}`;
    }
  } catch (err) {
    console.error("Error during checkout:", err);
    alert("Checkout failed!");
  }
});

// Menu navigation
window.goToPage = function(url) {
  window.location.href = url;
};

// Quantity controls
document.querySelectorAll('.qty-btn').forEach(button => {
  button.addEventListener('click', function () {
    const qtyValue = this.parentElement.querySelector('.qty-value');
    let current = parseInt(qtyValue.textContent);
    if (this.textContent === '−') {
      current = Math.max(1, current - 1);
    } else {
      current += 1;
    }
    qtyValue.textContent = current;
  });
});

// Menu active state
document.querySelectorAll('.menu-item').forEach(item => {
  item.addEventListener('click', function () {
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
    this.classList.add('active');
  });
});