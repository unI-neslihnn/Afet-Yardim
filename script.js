const API_URL = "https://api.npoint.io/433d2b54b3c3bb324e23";

let allData = [];

const listingDiv = document.getElementById("listing");
const categoriesDiv = document.getElementById("categories");
const myTasksDiv = document.getElementById("myTasks");
const offlineBanner = document.getElementById("offlineBanner");

// 🔹 Güvenli veri alma fonksiyonu
function getValue(obj, possibleKeys, defaultValue = "") {
  for (let key of possibleKeys) {
    if (obj[key] !== undefined) return obj[key];
  }
  return defaultValue;
}

// 🔹 Veri Çek
async function fetchData() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    console.log("API DATA:", data); // önemli

    // API array değilse düzelt
    allData = Array.isArray(data)
      ? data
      : data.data || data.items || Object.values(data);

    localStorage.setItem("cachedData", JSON.stringify(allData));

  } catch (error) {
    offlineBanner.classList.remove("hidden");

    const cached = localStorage.getItem("cachedData");
    if (cached) {
      allData = JSON.parse(cached);
    }
  }

  renderCategories();
  renderListings(allData);
}

// 🔹 Kategoriler
function renderCategories() {
  categoriesDiv.innerHTML = "";

  const categories = [
    ...new Set(
      allData.map(item =>
        getValue(item, ["category", "type", "kategori"], "Genel")
      )
    )
  ];

  const allBtn = document.createElement("button");
  allBtn.textContent = "Tümü";
  allBtn.onclick = () => renderListings(allData);
  categoriesDiv.appendChild(allBtn);

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.onclick = () => {
      const filtered = allData.filter(item =>
        getValue(item, ["category", "type", "kategori"], "Genel") === cat
      );
      renderListings(filtered);
    };
    categoriesDiv.appendChild(btn);
  });
}

// 🔹 İlan Kartları
function renderListings(data) {
  listingDiv.innerHTML = "";

  data.forEach((item, index) => {
    const id = getValue(item, ["id", "_id"], index);

    const title = getValue(item,
      ["title", "name", "baslik"],
      "Yardım Talebi"
    );

    const description = getValue(item,
      ["description", "desc", "aciklama"],
      "Detay bilgisi mevcut değil."
    );

    const category = getValue(item,
      ["category", "type", "kategori"],
      "Genel"
    );

    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="card-header">
         ${title}
      </div>
      <p>${description}</p>
      <small>Kategori: ${category}</small>
      <br><br>
      <button onclick="takeTask('${id}')">Ben Üstleniyorum</button>
    `;

    listingDiv.appendChild(card);
  });
}

// 🔹 Görev Üstlen
function takeTask(id) {
  const task = allData.find((item, index) => {
    const itemId = getValue(item, ["id", "_id"], index);
    return itemId.toString() === id.toString();
  });

  if (!task) return;

  let myTasks = JSON.parse(localStorage.getItem("myTasks")) || [];

  if (!myTasks.find(t => JSON.stringify(t) === JSON.stringify(task))) {
    myTasks.push(task);
    localStorage.setItem("myTasks", JSON.stringify(myTasks));
    renderMyTasks();
  }
}

// 🔹 Üstlenilenler
function renderMyTasks() {
  const myTasks = JSON.parse(localStorage.getItem("myTasks")) || [];

  myTasksDiv.innerHTML = "";

  if (myTasks.length === 0) {
    myTasksDiv.innerHTML = "<p>Henüz görev üstlenmediniz.</p>";
    return;
  }

  myTasks.forEach((task, index) => {
    const title = getValue(task, ["title", "name", "baslik"], "Yardım Talebi");

    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `✅ ${title}`;

    myTasksDiv.appendChild(div);
  });
}

window.addEventListener("offline", () => {
  offlineBanner.classList.remove("hidden");
});

window.addEventListener("online", () => {
  offlineBanner.classList.add("hidden");
});

fetchData();
renderMyTasks();