let coins = parseInt(localStorage.getItem("coins")) || 0;
document.getElementById("coinCount").textContent = coins;

let currentSlide = 0;
const track = document.querySelector(".carousel-track");
const slides = document.querySelectorAll(".shop-item");

function updateCarousel() {
  const container = document.querySelector(".carousel");
  const slide = slides[currentSlide];

  const containerCenter = container.offsetWidth / 2;
  const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;

  const scrollX = slideCenter - containerCenter;
  track.style.transform = `translateX(-${scrollX}px)`;

  updateEquipButton();
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % slides.length;
  updateCarousel();
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  updateCarousel();
}

function buyItem(item, cost) {
  if (coins >= cost) {
    coins -= cost;
    localStorage.setItem("coins", coins);
    localStorage.setItem("unlocked_" + item, "true");
    alert(item + " skin unlocked!");
    document.getElementById("coinCount").textContent = coins;
    updateEquipButton();
  } else {
    alert("Not enough coins!");
  }
}

function equipItem(item) {
  if (localStorage.getItem("unlocked_" + item) === "true" || item === "flappybird3") {
    localStorage.setItem("equippedSkin", item);
    alert(item + " skin equipped!");
    updateEquipButton();
  } else {
    alert("You need to buy this skin first!");
  }
}

function updateEquipButton() {
  slides.forEach((slide) => {
    const item = slide.getAttribute("data-item");
    let equipBtn = slide.querySelector(".equip-btn");

    if (!equipBtn) {
      equipBtn = document.createElement("button");
      equipBtn.classList.add("equip-btn");
      slide.appendChild(equipBtn);
    }

    if (localStorage.getItem("unlocked_" + item) === "true" || item === "flappybird3") {
      equipBtn.textContent = "Equip";
      equipBtn.disabled = false;
      equipBtn.onclick = () => equipItem(item);
    } else {
      equipBtn.textContent = "Locked";
      equipBtn.disabled = true;
    }
  });
}

// Center the first slide on load
window.addEventListener("load", () => {
  updateCarousel();
});

// Adjust on resize
window.addEventListener("resize", () => {
  updateCarousel();
});

let musicPlayed = false;

function playMusicOnce() {
  if (!musicPlayed) {
    document.getElementById("bgmusic").play();
    musicPlayed = true;
  }
}

window.addEventListener("click", playMusicOnce);
window.addEventListener("keydown", playMusicOnce);
