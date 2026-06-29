import {
  db,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc
} from "./firebase.js";

// DOM seguro
let productsDiv;
let usersDiv;
let statsDiv;

// esperar DOM
window.addEventListener("DOMContentLoaded", () => {
  productsDiv = document.getElementById("products");
  usersDiv = document.getElementById("users");
  statsDiv = document.getElementById("stats");

  render();
});

// ================= PRODUCTOS =================
window.addProduct = async function () {
  const name = document.getElementById("pname").value;
  const price = document.getElementById("pprice").value;

  if (!name || !price) return alert("Completa producto");

  await addDoc(collection(db, "productos"), {
    name,
    price: Number(price)
  });

  render();
};

window.deleteProduct = async function (id) {
  await deleteDoc(doc(db, "productos", id));
  render();
};

// ================= USUARIOS =================
window.addUser = async function () {
  const user = document.getElementById("uname").value;
  const pass = document.getElementById("upass").value;

  if (!user || !pass) return alert("Completa usuario");

  await addDoc(collection(db, "users"), {
    user,
    pass,
    role: "mesero"
  });

  render();
};

window.deleteUser = async function (id) {
  await deleteDoc(doc(db, "users", id));
  render();
};

// ================= RENDER =================
async function render() {

  if (!productsDiv || !usersDiv || !statsDiv) return;

  // productos
  const prodSnap = await getDocs(collection(db, "productos"));

  let products = [];
  prodSnap.forEach(d => products.push({ id: d.id, ...d.data() }));

  productsDiv.innerHTML = products.map(p => `
    <div class="card">
      📦 ${p.name} - $${p.price}
      <button onclick="deleteProduct('${p.id}')">Eliminar</button>
    </div>
  `).join("");

  // usuarios
  const userSnap = await getDocs(collection(db, "users"));

  let users = [];
  userSnap.forEach(d => users.push({ id: d.id, ...d.data() }));

  usersDiv.innerHTML = users.map(u => `
    <div class="card">
      👤 ${u.user}
      <button onclick="deleteUser('${u.id}')">Eliminar</button>
    </div>
  `).join("");

  // pedidos stats
  const orderSnap = await getDocs(collection(db, "pedidos"));

  let count = {};
  orderSnap.forEach(d => {
    const o = d.data();
    count[o.mesero] = (count[o.mesero] || 0) + 1;
  });

  statsDiv.innerHTML = Object.keys(count).map(m => `
    <div class="card">🍽️ ${m}: ${count[m]} pedidos</div>
  `).join("");
}