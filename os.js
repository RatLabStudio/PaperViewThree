const canvas = document.canvas;
const ctx = document.ctx;

ctx.imageSmoothingEnabled = false;
ctx.webkitImageSmoothingEnabled = false;
ctx.letterSpacing = "1.75px";

const bootButton = document.getElementById("bootButton");
const powerButton = document.getElementById("powerButton");

const GxEPD_WHITE = "#dfdbd4";
const GxEPD_BLACK = "#000000";

let color = GxEPD_BLACK;
let blankColor = GxEPD_WHITE;

const DejaVu_Sans_Condensed = new FontFace("DejaVu_Sans_Condensed", "url(src/fonts/DejaVuSansCondensed.ttf)");
document.fonts.add(DejaVu_Sans_Condensed);

const DSEG7 = new FontFace("DSEG7", "url(src/fonts/Orbitron-Regular.ttf)");
document.fonts.add(DSEG7);

const Meteocons = new FontFace("Meteocons", "url(src/fonts/meteocons.ttf)");
document.fonts.add(Meteocons);

const Segmented = new FontFace("Segmented", "url(src/fonts/dseg14-classic-mini-latin-700-normal.ttf)");
document.fonts.add(Segmented);

let fontLoaded = false;

class Display {
  constructor() {
    this.cursor = {
      x: 0,
      y: 0,
    };
  }

  drawRect(x, y, width, height, color) {
    ctx.strokeStyle = color;
    ctx.strokeRect(x, y, width, height);
  }

  fillRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  fillRoundRect(x, y, width, height, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  drawCircle(x, y, radius, color) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 360, false);
    ctx.stroke();
  }

  fillCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 360, false);
    ctx.fill();
  }

  setTextColor(color) {
    ctx.fillStyle = color;
  }

  setFont(font) {
    ctx.font = font;
  }

  setCursor(x, y) {
    this.cursor.x = x;
    this.cursor.y = y;
  }

  print(text) {
    ctx.fillText(text, this.cursor.x, this.cursor.y);
  }
}

class RTC {
  constructor() {
    this.date = new Date();
  }

  getWeekday() {
    return this.date.getDay();
  }

  getHour() {
    return this.date.getHours();
  }

  getMinute() {
    return this.date.getMinutes();
  }

  getMonth() {
    return this.date.getMonth();
  }

  getDay() {
    return this.date.getDate();
  }

  getYear() {
    return this.date.getFullYear();
  }

  /*timerSet(source_clock, value, int_enable, int_pulse) {

  }

  checkTimerFlag() {

  }*/
}

let rtc = new RTC();

function millis() {
  return Date.now();
}

let display = new Display();
let tt, ampm;
let voltageSegments = 4;
let dateString;
let days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
let tmp = 0;
let hum2 = 45;
let wTemp = "--";
let wHumidity = "--";
let wDesc = "Clear";
let wIcon = "B";
let useFahrenheit = true;
let use12hr = true;

let weatherIcons = {
  Clear: "B",
  Cloudy: "H",
  Fog: "E",
  Drizzle: "Q",
  Rain: "R",
  Snow: "W",
  Thunder: "P",
};

function getWeatherIcon(desc) {
  return weatherIcons[desc];
}

DejaVu_Sans_Condensed.load()
  .then(function (font) {
    DSEG7.load()
      .then(function (font) {
        Meteocons.load()
          .then(function (font) {
            fontLoaded = true;
            update();
          })
          .catch(function (error) {
            console.error("Error loading font:", error);
          });
      })
      .catch(function (error) {
        console.error("Error loading font:", error);
      });
  })
  .catch(function (error) {
    console.error("Error loading font:", error);
  });

let page = 4;
function drawCurrentPage() {
  pages[page - 1]();
}

function draw() {
  ctx.clearRect(0, 0, 200, 200);
  drawCurrentPage();
}

const BLACK = GxEPD_BLACK,
  WHITE = GxEPD_WHITE;

function colorSwap() {
  if (color == BLACK) {
    color = WHITE;
    blankColor = BLACK;
  } else {
    color = BLACK;
    blankColor = WHITE;
  }
}

function enableDarkMode(val) {
  if (val) {
    color = WHITE;
    blankColor = BLACK;
  } else {
    color = BLACK;
    blankColor = WHITE;
  }
}

function update() {
  if (wLat && wLon) getWeather();
  rtc.date = new Date();

  let h = rtc.getHour();
  let m = rtc.getMinute();
  let hourStr = "",
    minStr = "";
  if (h < 10) hourStr = "0" + String(h);
  else hourStr = String(h);
  if (m < 10) minStr = "0" + String(m);
  else minStr = String(m);
  let hour12;
  if (h == 0) {
    hour12 = 12;
    ampm = "AM";
  } else if (h == 12) {
    hour12 = 12;
    ampm = "PM";
  } else if (h > 12) {
    hour12 = h - 12;
    ampm = "PM";
  } else {
    hour12 = h;
    ampm = "AM";
  }
  tt = String(hour12) + ":" + minStr;

  dateString = rtc.getMonth() + 1 + "/" + rtc.getDay() + "/" + (rtc.getYear() - 2000);

  draw();
}

setInterval(function () {
  update();
}, 1000);

// Draws the basic desktop to be used for several pages
function drawDesktop() {
  // Color Setup
  display.fillRect(0, 0, 200, 200, blankColor);
  display.setTextColor(color);

  display.setFont("bold 12px DejaVu_Sans_Condensed");
  //display.setFont(&DejaVu_Sans_Condensed_Bold_12);

  // Ribbon
  display.setCursor(6, 14);
  display.print("Rat Lab Studio");
  display.fillRect(0, 20, 200, 1, color);

  // Desktop File
  display.drawRect(5, 28, 30, 18, color);
  display.drawRect(5, 25, 12, 3, color);

  // Desktop File 2
  display.drawRect(5, 59, 30, 18, color);
  display.drawRect(5, 56, 12, 3, color);

  // Desktop File 3
  display.drawRect(5, 90, 30, 18, color);
  display.drawRect(5, 87, 12, 3, color);

  // Window
  display.fillRect(12, 35, 180, 155, color);
  display.fillRect(10, 33, 180, 155, blankColor);
  display.drawRect(10, 33, 180, 155, color);
  display.fillRect(10, 48, 180, 1, color);
  display.drawCircle(20, 41, 4, color);
  display.drawCircle(33, 41, 4, color);
  display.drawCircle(46, 41, 4, color);

  otherTimeDesign();
}

let pages = [
  function setupPage() {
    drawDesktop();

    // Content
    display.setCursor(20, 70);
    display.print("To set up your device,");
    display.setCursor(20, 90);
    display.print("connect to the WiFi:");
    display.setCursor(20, 110);
    display.print("  RatLabESP");
    display.setCursor(20, 175);
    display.print("ratlabstudio.com/help");
  },

  function addressPage() {
    drawDesktop();

    // Content
    display.setCursor(20, 70);
    display.print("Device Connected!");
    display.setCursor(20, 90);
    display.print("Go to the website:");
    display.setCursor(20, 110);
    display.print("  http://" + String("192.168.1.4"));
    display.setCursor(20, 175);
    display.print("ratlabstudio.com/help");
  },

  function connectedPage() {
    drawDesktop();

    // Content
    display.setCursor(20, 70);
    display.print("Connection success!");
    display.setCursor(20, 100);
    display.print("Continue setup in ");
    display.setCursor(22, 120);
    display.print("browser.");
    display.setCursor(20, 175);
    display.print("ratlabstudio.com/help");
  },

  function mainPage() {
    // Color Setup
    display.fillRect(0, 0, 200, 200, blankColor);
    display.setTextColor(color);

    // City Name
    display.setTextColor(color);
    display.setFont("bold 14px DejaVu_Sans_Condensed");
    //display.setFont(&DejaVu_Sans_Condensed_Bold_14);
    display.setCursor(15, 25);
    //display.print(country);
    display.print("Rat Lab Studio");

    // Region
    /*display.fillRoundRect(155, 11, 30, 18, 2, color);
    display.setTextColor(blankColor);
    display.setCursor(161, 25);
    display.print(region);*/

    // Humidity Lines
    //display.fillRect(16, 160, 1, 30, color);
    //display.fillRect(183, 160, 1, 30, color);

    // Time Lines
    display.fillRect(15, 71, 170, 1, color);
    display.fillRect(15, 120, 170, 1, color);

    mainTimeDesign();
    dateDesign();
    weatherDesign();
    humidityDesign();
    batteryDesign();
    bottomWidget();

    // Color Setup
    /*display.fillRect(0, 0, 200, 200, blankColor);
    display.setTextColor(color);

    display.fillRect(125, 0, 3, 125, color); // Vertical Divider
    display.fillRect(0, 125, 200, 3, color); // Horizontal Divider

    display.fillRect(61, 21, 1, 81, color);
    display.fillRect(21, 61, 81, 1, color);
    display.fillRoundRect(53.5, 53.5, 16, 16, 4, color);
    display.fillCircle(61.5, 61.5, 5, blankColor);

    display.fillRect(128, 0, 72, 72, color); // 10s Background
    display.fillCircle(162, 36, 30, blankColor); // 10s Outer
    display.fillCircle(162, 36, 10, color); // 10s Inner

    display.setCursor(135, 100);
    display.setFont("bold 24px Segmented");
    display.print("FRI");

    display.setCursor(40, 185);
    display.setFont("bold 38px Segmented");
    display.print(tt);*/
  },

  function settingsPage() {
    drawDesktop();

    // Content
    display.setCursor(20, 70);
    display.print("To configure, go to");
    display.setCursor(20, 100);
    display.print("http://" + String("") + "");
    display.setCursor(20, 130);
    display.print("in your browser.");
    display.setCursor(20, 175);
    display.print("ratlabstudio.com/help");
  },

  function timerPage() {
    drawDesktop();

    let radius = 55;
    let thickness = 5;
    let x = 100,
      y = 118;

    for (let i = 0 - Math.floor(thickness / 2); i < 1; i++) display.drawCircle(x, y, radius - i, color);
    for (let i = 1; i < Math.ceil(thickness / 2); i++) display.drawCircle(x, y, radius - i, color);

    percent = getTimerProgress();
    for (let i = 0; i < percent; i++) {
      let cords = getCoordsFromPercentage(i + 2, radius);
      display.fillCircle(x + cords.x, y + cords.y, thickness, blankColor);
    }

    display.drawCircle(x, y, radius - Math.ceil(thickness / 2), color);
    display.drawCircle(x, y, radius + Math.floor(thickness / 2), color);
    percent++;

    // Time
    display.setTextColor(color);
    display.setFont("bold 24px DSEG7");
    //display.setFont(&Orbitron_Medium_38);

    drawCenteredText(getTimeRemainingString(), 100, 136);
  },
];

function mainTimeDesign() {
  // Time
  display.setTextColor(color);
  display.setFont("bold 38px DSEG7");
  //display.setFont(&Orbitron_Medium_38);
  display.setCursor(15, 110);
  display.print(tt);

  // AM / PM
  if (use12hr) {
    display.setFont("bold 14px DejaVu_Sans_Condensed");
    //display.setFont(&DejaVu_Sans_Condensed_Bold_14);
    display.fillRoundRect(155, 82, 30, 18, 2, color);
    display.setTextColor(blankColor);
    display.setCursor(159, 96);
    display.print(ampm);
  }
}

function otherTimeDesign() {
  display.setFont("bold 12px DejaVu_Sans_Condensed");
  //display.setFont(&DejaVu_Sans_Condensed_Bold_12);
  display.setTextColor(color);
  display.setCursor(155, 14);
  display.print(tt);
}

function dateDesign() {
  display.setFont("bold 14px DejaVu_Sans_Condensed");
  //display.setFont(&DejaVu_Sans_Condensed_Bold_14);

  // Date
  display.setTextColor(color);
  display.setCursor(15, 145);
  display.print(dateString);

  // Weekday
  display.setCursor(90, 145);
  display.print(days[rtc.getWeekday()]);
}

function weatherDesign() {
  // Temperature
  display.setFont("bold 14px DejaVu_Sans_Condensed");
  //display.setFont(&DejaVu_Sans_Condensed_Bold_14);
  display.setTextColor(color);
  display.setCursor(15, 55);
  if (useFahrenheit) display.print(String(wTemp) + "*F     " + String(hum2) + "%");
  else display.print(String(wTemp) + "*C     " + String(hum2) + "%");

  // Weather Icon
  display.setFont("bold 22px Meteocons");
  //display.setFont(&Meteocons_Regular_22);
  display.setCursor(152, 60);
  //display.print(String(wIcon));
  display.print(String(getWeatherIcon(wDesc)));
}

function humidityDesign() {
  // Humidity Icon
  for (let i = 0; i < 4; i++) display.fillCircle(71, 51 - i * 2, 4 - i, color);
  //for (int i = 0; i < 6; i++) { display.fillCircle(100, 180 - i * 3, 6 - i, color); }

  // Humidity
  /*display.setFont("bold 14px DejaVu_Sans_Condensed");
  //display.setFont(&DejaVu_Sans_Condensed_Bold_14);
  display.setTextColor(color);
  display.setCursor(30, 182);
  display.print("O: " + String(wHumidity) + "%");
  display.setCursor(140, 182);
  display.print(String(hum2) + "%");*/
}

function batteryDesign() {
  let x = 150,
    y = 12,
    w = 30,
    h = 14;
  let batteryPercent = 1;
  display.fillRoundRect(x, y, w, h, 2, color);
  display.fillRoundRect(x + 1, y + 1, w - 2, h - 2, 2, blankColor);
  for (let i = 0; i < (w / 2) * batteryPercent - 2; i++) display.fillRoundRect(x + 2 + i * 2, y + 2, 2, h - 4, 2, color);
  display.fillRoundRect(x + w - 1, y + 3, 3, 8, 2, color);
  display.fillRect(x + w - 1, y + 4, 2, 6, blankColor);
}

function bottomWidget() {
  let x = 15,
    y = 162;
  let fullness = 0.75, res = 1;
  display.fillRoundRect(x, y, 170, 20, 2, color);
  display.fillRoundRect(x + 1, y + 1, 168, 18, 2, blankColor);
  for (let i = 0; i < (170 / (res * 2)) * fullness - 1; i++) {
    for (let j = 0; j < (20 / res); j++) {
      display.fillRect(x + (i * res * 2) + (j % 2) * res + 1, y + (j * res), res, res, color);
    }
  }
}

function drawCenteredText(text, x, y) {
  let metrics = ctx.measureText(text);
  let w = metrics.width;
  let h = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  let left = Math.round((x * 2 - w) / 2);
  let top = Math.round((y * 2 - h) / 2);
  display.setCursor(left, top);
  display.print(text);
}

let percent = 0;
let timerAmount = 1800 * 1000;
let startTime = 0;

function startTimer() {
  startTime = millis();
  percent = 0;
}

function getTimeRemaining() {
  let timeRemaining = timerAmount - (millis() - startTime);
  if (timeRemaining < 0) timeRemaining = timerAmount;
  return timeRemaining;
}

function getTimeRemainingString() {
  let ms = getTimeRemaining();
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));

  let parts = [];

  if (hours > 0) {
    // If we have hours, we must show HH, MM, and SS
    parts.push(String(hours).padStart(2, "0"));
    parts.push(String(minutes).padStart(2, "0"));
    //parts.push(String(seconds).padStart(2, "0"));
  } else if (minutes > 0) {
    // If no hours but we have minutes, show MM and SS
    parts.push(String(minutes).padStart(2, "0"));
    parts.push(String(seconds).padStart(2, "0"));
  } else {
    // Only seconds left
    if (seconds > 0) parts.push(String(seconds).padStart(2, "0"));
    else parts.push(String(seconds).padStart(1, "0"));
  }

  return parts.join(":");
}

function getTimerProgress() {
  if (startTime == 0) return 0;
  return Math.round(((millis() - startTime) / timerAmount) * 100);
}

function getCoordsFromPercentage(percentage, radius) {
  const angleInRadians = (percentage / 100) * (2 * Math.PI) - Math.PI / 2;
  const x = radius * Math.cos(angleInRadians);
  const y = radius * Math.sin(angleInRadians);

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
  };
}

const colorModeButton = document.getElementById("colorModeButton");
function toggleColorMode() {
  if (colorModeButton.innerHTML == "Light Mode") {
    colorModeButton.innerHTML = "Dark Mode";
    enableDarkMode(true);
  } else {
    colorModeButton.innerHTML = "Light Mode";
    enableDarkMode(false);
  }
}
document.toggleColorMode = toggleColorMode;

let pixelation = false;
function togglePixelation() {
  if (!pixelation) {
    canvas.style.imageRendering = "pixelated";
    pixelation = true;
  } else {
    canvas.style.imageRendering = "auto";
    pixelation = false;
  }
}
document.togglePixelation = togglePixelation;

let bootPressTime = 0,
  bootPressed = false,
  longPressed = false;

function touchStart() {
  bootPressTime = Date.now();
  bootPressed = true;
}

function touchEnd() {
  bootPressed = false;
  if (!longPressed) bootShortPress();
  longPressed = false;
}

bootButton.addEventListener("touchstart", (e) => {
  touchStart();
});
bootButton.addEventListener("mousedown", (e) => {
  touchStart();
});

bootButton.addEventListener("mouseup", (e) => {
  touchEnd();
});

function bootShortPress() {
  if (page == 4) page = 5;
  else if (page == 6) {
    if (startTime == 0) startTimer();
    else startTime = 0;
  } else page = 4;
}

function bootLongPress() {
  if (page != 6) page = 6;
  else page = 4;
  bootPressed = false;
  longPressed = true;
}

setInterval(function () {
  if (bootPressed && Date.now() > bootPressTime + 1000) bootLongPress();
}, 10);

let timezoneName;
let cityName = "Null Location";
let region = "--";
let wLat;
let wLon;
let country = "--";
let countryCode = "--";

async function getLocation() {
  try {
    // 1. Initialize the request (Equivalent to http.begin and http.GET)
    const response = await fetch("http://ip-api.com/json");

    // 2. Check the status code (Equivalent to if (code == 200))
    if (response.ok) {
      // 3. Parse JSON (Equivalent to deserializeJson)
      const doc = await response.json();

      // 4. Extract values (JS objects allow direct access)
      timezoneName = doc.timezone;
      cityName = doc.city;
      region = doc.region;
      wLat = doc.lat;
      wLon = doc.lon;
      country = doc.country;
      countryCode = doc.countryCode;
      console.log(wLat, wLon);

      // Return the data or use it as needed
      return { timezoneName, cityName, region, wLat, wLon, page };
    } else {
      console.log(`Error: ${response.status}`);
    }
  } catch (err) {
    // Equivalent to the DeserializationError check
    console.error("Request or JSON parse failed:", err);
    document.getElementById("locationMode").innerHTML = "Backup Location API";

    navigator.geolocation.getCurrentPosition((position) => {
      let lat = position.coords.latitude;
      let long = position.coords.longitude;

      wLat = lat.toFixed(4);
      wLon = long.toFixed(4);
      fetch("https://geolocation-db.com/json/")
        .then((response) => response.json())
        .then((data) => {
          cityName = data.city;
          country = data.country_name;
          countryCode = data.country_code;
          region = data.state.substring(0, 2).toUpperCase();
        })
        .catch((error) => {
          console.error("Error fetching IP location:", error);
          document.getElementById("locationMode").innerHTML = "Location Unknown";
        });
    });

    return "location error";
  }
}

getLocation();

async function getWeather() {
  // 1. Connection check (navigator.onLine is the browser equivalent)
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  const lastTemp = wTemp;
  const lastDesc = wDesc;

  // 2. Build the URL using Template Literals
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${wLat}&longitude=${wLon}&current_weather=true&hourly=relativehumidity_2m`;

  try {
    const response = await fetch(url);

    if (response.ok) {
      const doc = await response.json();

      // 3. Temperature calculation
      const tempC = doc.current_weather.temperature;
      const tempF = (tempC * 9.0) / 5.0 + 32.0;

      // Math.floor/round handles the int conversion
      wTemp = useFahrenheit ? Math.round(tempF).toString() : Math.round(tempC).toString();

      // 4. Humidity (using the optional chaining and nullish coalescing)
      const humidity = doc.hourly?.relativehumidity_2m?.[0] ?? 0;
      wHumidity = humidity.toString();

      // 5. Weather Code Switch (Logic remains the same)
      const weatherCode = doc.current_weather.weathercode;
      switch (weatherCode) {
        case 0:
          wDesc = "Clear";
          break;
        case 1:
        case 2:
        case 3:
          wDesc = "Cloudy";
          break;
        case 45:
        case 48:
          wDesc = "Fog";
          break;
        case 51:
        case 53:
          wDesc = "Drizzle";
          break;
        case 61:
        case 63:
        case 65:
          wDesc = "Rain";
          break;
        case 71:
        case 73:
        case 75:
          wDesc = "Snow";
          break;
        case 95:
          wDesc = "Thunder";
          break;
        default:
          wDesc = "Wx";
      }

      wIcon = getWeatherIcon(wDesc);

      // 6. Check for changes to trigger UI update
      if (lastTemp !== wTemp || lastDesc !== wDesc) {
        //drawWeather(); // Assumes this function is defined elsewhere in your JS
        console.log("Updating weather...");
      }
    } else {
      console.error(`Weather API error: ${response.status}`);
    }
  } catch (err) {
    console.error("Failed to fetch weather:", err);
  }
}
