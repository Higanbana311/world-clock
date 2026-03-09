const cityDatabase = Intl.supportedValuesOf("timeZone").map((tz) => {
  let name = tz.split("/").pop().replaceAll("_", " ");
  return { name: name, tz: tz };
});

let cities = [];

const input = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");
const grid = document.getElementById("clockGrid");

input.addEventListener("input", () => {
  let value = input.value.toLowerCase();
  suggestions.innerHTML = "";

  if (value === "") return;

  let results = cityDatabase
    .filter((c) => c.name.toLowerCase().startsWith(value))
    .slice(0, 10);

  results.forEach((city) => {
    let div = document.createElement("div");
    div.innerText = city.name;
    div.onclick = () => addCity(city);

    suggestions.appendChild(div);
  });
});

function addCity(city) {
  cities.push(city);
  render();

  suggestions.innerHTML = "";
  input.value = "";
}

function removeCity(i) {
  cities.splice(i, 1);
  render();
}

function render() {
  grid.innerHTML = "";

  cities.forEach((c, i) => {
    let card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `

<div class="remove" onclick="removeCity(${i})">✖</div>
<div class="city">${c.name}</div>
<div class="time" id="time${i}"></div>
<div class="date" id="date${i}"></div>
<canvas id="clock${i}" width="120" height="120"></canvas>

`;

    grid.appendChild(card);
  });
}

function drawClock(canvas, date) {
  let ctx = canvas.getContext("2d");
  let r = canvas.height / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.translate(r, r);
  r = r * 0.9;

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.stroke();

  for (let num = 1; num <= 12; num++) {
    let ang = (num * Math.PI) / 6;

    ctx.rotate(ang);
    ctx.translate(0, -r * 0.8);
    ctx.rotate(-ang);

    ctx.fillText(num.toString(), -5, 5);

    ctx.rotate(ang);
    ctx.translate(0, r * 0.8);
    ctx.rotate(-ang);
  }

  let hour = date.getHours();
  let minute = date.getMinutes();
  let second = date.getSeconds();

  hour = hour % 12;
  hour = (hour * Math.PI) / 6 + (minute * Math.PI) / (6 * 60);
  drawHand(ctx, hour, r * 0.5, 6);

  minute = (minute * Math.PI) / 30;
  drawHand(ctx, minute, r * 0.7, 4);

  second = (second * Math.PI) / 30;
  drawHand(ctx, second, r * 0.8, 2, "red");

  ctx.translate(-r / 0.9, -r / 0.9);
}

function drawHand(ctx, pos, len, width, color = "black") {
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.moveTo(0, 0);

  ctx.rotate(pos);
  ctx.lineTo(0, -len);

  ctx.stroke();
  ctx.rotate(-pos);
}

function updateTime() {
  let mode = document.getElementById("mode").value;

  cities.forEach((c, i) => {
    let now = new Date();

    let cityTime = new Date(now.toLocaleString("en-US", { timeZone: c.tz }));

    let h = cityTime.getHours();
    let m = cityTime.getMinutes();
    let s = cityTime.getSeconds();

    let time = `${String(h).padStart(2, "0")}:
${String(m).padStart(2, "0")}:
${String(s).padStart(2, "0")}`;

    let date = cityTime.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    let timeEl = document.getElementById("time" + i);
    let dateEl = document.getElementById("date" + i);
    let canvas = document.getElementById("clock" + i);

    if (timeEl) timeEl.innerHTML = time;
    if (dateEl) dateEl.innerHTML = date;

    if (mode === "digital") {
      canvas.style.display = "none";
      timeEl.style.display = "block";
    } else if (mode === "analog") {
      canvas.style.display = "block";
      timeEl.style.display = "none";
    } else {
      canvas.style.display = "block";
      timeEl.style.display = "block";
    }

    drawClock(canvas, cityTime);
  });
}

function toggleTheme() {
  document.body.classList.toggle("dark");
}

render();
setInterval(updateTime, 1000);
