/**
 * Author(s): Ayato Teratani, Enzo Tem
 * Date Created: 2026-02-05
 * Last Modified: 2026-02-27
 * Description: JS file to handle internal logic for a BTD-inspired cookie clicker game.
 */
window.addEventListener("load", () => {
  let score = 0; // MODIFY SCORE HERE IF GRADING
  let lifetime = 0;
  let bps = 0;

  // global trackers for achievements
  let firstAch = false;
  let bpsAch = false;
  let heroesAch = false;
  let towersAch = false;
  let millionAch = false;
  let bananaAch = false;
  let bananaCol = false;

  // global tracker for map level
  let level = 1;

  // variables to initialize and modify banana spawns
  const farm = towers.find((tower) => tower.name == "farm");
  let spawnsEnabled = false;

  // variables to initialize event listener for help button
  const helpButton = document.getElementById("helpButton");
  const helpMenu = document.querySelector(".help.menu");
  const middleTile = document.querySelector(".tile.middle");

  /**
   * Score calculation for manual clicking
   */
  function addScore(clicked) {
    let bpc = calculateBPC();
    score += bpc;
    lifetime += bpc;

    showText(clicked.clientX, clicked.clientY, bpc); // show bpc value where the user clicked
    spawnDart(); // spawn a dart on screen (to visualize "popping" bloons)
    updateSB(); // update the scoreboard
  }

  /**
   * Calculates bloons per click (BPC) with hero bonuses
   *
   * @returns adjusted BPC
   */
  function calculateBPC() {
    let multiplier = 1;
    let towerBonus = 0;
    let percentBonus = 0;

    for (let i = 0; i < heroes.length; i++) {
      const hero = heroes[i];
      if (hero.owned) {
        if (hero.ability == "multiply") multiplier *= hero.value;
        if (hero.ability == "towers") towerBonus += towersOwned(1) * hero.value;
        if (hero.ability == "percent") percentBonus += bps * (hero.value / 100);
      }
    }

    return (1 + towerBonus) * multiplier + percentBonus;
  }

  /**
   * Calculates the number of heroes owned
   *
   * @returns heroes owned
   */
  function heroesOwned() {
    let owned = 0;

    for (let i = 0; i < heroes.length; i++) {
      const hero = heroes[i];
      if (hero.owned) owned++;
    }

    return owned;
  }

  /**
   * Calculates the number of towers owned (toggleable between [0]-unique and [1]-total)
   *
   * @param {Number} toggle
   * @returns towers owned
   */
  function towersOwned(toggle) {
    let owned = 0;

    for (let i = 0; i < towers.length; i++) {
      const tower = towers[i];

      if (toggle) {
        owned += tower.owned;
      } else if (tower.owned > 0) owned++;
    }

    return owned;
  }

  /**
   * Determines whether the user can buy a hero and handles associated logic
   *
   * @param {Number} index
   */
  function buyHero(index) {
    const hero = heroes[index];

    if (!hero.owned && hero.cost <= score) {
      score -= hero.cost;
      hero.owned = true;

      document.querySelector(".upgrade." + hero.name + " p").textContent =
        "OWNED";

      updateSB();
    }
  }

  /**
   * Determines whether the user can buy a tower and handles associated logic
   *
   * @param {Number} index
   */
  function buyTower(index) {
    const tower = towers[index];
    if (tower.cost <= score) {
      score -= tower.cost;
      bps += tower.value;
      tower.owned++;
      tower.cost = Math.ceil(tower.baseCost * 1.15 ** tower.owned);

      showUpgrade(index); // display the upgrade in the "rewards" area
      updateUI(tower); // update the text information about that tower
      updateSB();
    }
  }

  /**
   * Updates text information about a specific upgrade
   *
   * @param {Object} upgrade
   */
  function updateUI(upgrade) {
    const showSelf = document.querySelector(".show." + upgrade.name);

    // Intl.NumberFormat allows us to format large numbers into human-readable form
    const formattedOwned = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 3,
    }).format(upgrade.owned);
    const formattedCost = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 3,
    }).format(upgrade.cost);

    showSelf.style.display = "block";
    showSelf.querySelector("p").textContent = "OWNED: " + formattedOwned;
    document.querySelector(".upgrade." + upgrade.name + " p").textContent =
      "$" + formattedCost;
  }

  /**
   * Updates the scoreboard
   */
  function updateSB() {
    const formattedScore = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 3,
    }).format(Math.floor(score));
    const formattedBPS = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(bps);

    document.title = formattedScore + " bloons - Bloons Popper";
    document.getElementById("score").textContent = formattedScore + " BLOONS";
    document.getElementById("bps").textContent = "PER SECOND: " + formattedBPS;
  }

  /**
   * Displays purchased upgrades
   *
   * @param {Number} index
   */
  function showUpgrade(index) {
    const upgrade = towers[index];
    // internal cap to limit performance loss
    if (upgrade.owned <= 8) {
      const show = document.querySelector(".show." + upgrade.name);

      // create elements only if none exist
      if (!show.querySelector("p"))
        show.appendChild(document.createElement("p"));
      if (!show.querySelector("div"))
        show.appendChild(document.createElement("div"));

      const container = show.querySelector("div");

      const img = new Image();
      img.src = "images/" + upgrade.name + ".png";
      img.classList.add("render-icon"); // attach a css class to the img (so we don't have to style manually)

      container.appendChild(img);
    }
  }

  /**
   * Displays obtained badges
   *
   * @param {string} img
   * @param {string} text
   */
  function showBadge(img, text) {
    const container = document.getElementById("badges");

    document.querySelector(".show.badges").style.display = "block";

    const badge = document.createElement("img");
    badge.classList.add("badge");
    badge.src = "images/" + img;
    badge.title = text;

    container.appendChild(badge);

    showPopup(img, text);
  }

  /**
   * Displays an interactive popup when a badge is obtained
   *
   * @param {string} img
   * @param {text} text
   */
  function showPopup(img, text) {
    const container = document.querySelector(".show.popups");

    const image = document.createElement("img");
    image.classList.add("badge");
    image.src = "images/" + img;
    image.style.display = "block";

    const message = document.createElement("p");
    message.textContent = text;
    message.style.margin = "0";

    const popup = document.createElement("div");
    popup.classList.add("popup");
    popup.appendChild(image);
    popup.appendChild(message);
    container.appendChild(popup);

    // display animation
    requestAnimationFrame(() => {
      popup.classList.add("active");
    });

    // click to remove popup
    popup.addEventListener("click", () => {
      popup.classList.remove("active");
      setTimeout(() => popup.remove(), 500);
    });

    // remove after 10 seconds
    setTimeout(() => {
      popup.classList.remove("active");
      setTimeout(() => popup.remove(), 500);
    }, 10000);
  }

  /**
   * Displays the BPC value gained
   *
   * @param {Number} x
   * @param {Number} y
   * @param {Number} bpc
   */
  function showText(x, y, bpc) {
    const amount = document.createElement("div");
    amount.classList.add("floatText");

    const formatted = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(Math.round(bpc));

    amount.textContent = "+" + formatted;
    document.body.appendChild(amount);

    let posY = y;
    let opacity = 1;
    let v = 0;
    let a = 0.075;

    /**
     * Text animation
     */
    function animate() {
      v += a;
      posY -= v;
      opacity -= 0.02;
      amount.style.left = x - 10 + "px";
      amount.style.top = posY - 10 + "px";
      amount.style.opacity = opacity;
      if (opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        amount.remove();
      }
    }

    requestAnimationFrame(animate);
  }

  /**
   * Spawns a flying dart on screen
   * Randomized between various "darts"
   */
  function spawnDart() {
    const leftTile = document.querySelector(".tile.left");
    const width = leftTile.offsetWidth;
    const height = leftTile.offsetHeight;

    // dart style and src
    const dart = document.createElement("img");
    const randomIndex = Math.floor(Math.random() * 7) + 1;
    dart.classList.add("flydart");
    dart.src = "images/dart" + randomIndex + ".png";
    leftTile.appendChild(dart);

    // dart position
    const dSize = 80;
    const bottom = height * 0.9;
    let posX = Math.random() * (width - dSize);
    let posY = bottom + Math.random() * (height * 0.1 - 1.5 * dSize);
    dart.style.left = posX + "px";
    dart.style.top = posY + "px";

    let opacity = 1;

    /**
     * Dart animation
     */
    function animate() {
      posY -= 3;
      opacity -= 0.005;

      dart.style.top = posY + "px";
      dart.style.opacity = opacity;

      if (posY > -dSize && opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        dart.remove();
      }
    }
    requestAnimationFrame(animate);
  }

  /**
   * Spawns a clickable banana on screen periodically
   * Clicking on the banana nets the player a randomized bonus
   */
  function spawnBanana() {
    const banana = document.getElementById("banana");
    const width = window.innerWidth;
    const height = window.innerHeight;
    const x = Math.random() * (width - 100);
    const y = Math.random() * (height - 100);

    banana.style.left = x + "px";
    banana.style.top = y + "px";
    banana.style.display = "block";

    setTimeout(() => {
      banana.style.transform = "scale(1)";
    }, 10);

    setTimeout(() => {
      banana.classList.add("banana-effect");
    }, 400);

    const timeout = setTimeout(() => {
      hideBanana();
    }, 5000);

    banana.onclick = function () {
      banana.onclick = null; // removes the event listener (preventing multi clicks)

      let bonus = 100;

      if (bps >= 100) bonus = bps * Math.random() * 9 + 1; // if bps >= 100 then calculate some randomized value

      score += bonus;
      lifetime += bonus;
      bananaCol = true; // banana collected (for achievement)

      showText(x + 60, y + 60, bonus);
      clearTimeout(timeout);
      hideBanana();
      updateSB();
    };

    /**
     * Hides the banana and calls a new one
     */
    function hideBanana() {
      banana.onclick = null;
      banana.classList.remove("banana-effect");
      banana.style.transform = "scale(0)";

      nextBanana();
      setTimeout(() => {
        banana.style.display = "none";
      }, 400);
    }

    /**
     * Spawns a new banana with a randomized delay
     */
    function nextBanana() {
      // scales automatically to number of farms owned (more farms = shorter delay)
      const delay = Math.max(
        Math.random() * (30000 * 0.95 ** farm.owned) + 5000,
        5000,
      ); // use max in case the randomized calculation falls below 5s
      setTimeout(spawnBanana, delay);
    }
  }

  /**
   * Check for various event triggers
   */
  function eventCheck() {
    if (!firstAch && lifetime >= 1) {
      firstAch = true;
      showBadge("dart1.png", "NEW BEGINNINGS");
      updateStatus("first");
    }
    if (!bpsAch && bps >= 1000) {
      bpsAch = true;
      showBadge("farmer.png", "IT'S OVER 1000!");
      updateStatus("bps");
    }
    if (!bananaAch && bananaCol) {
      bananaAch = true;
      showBadge("banana.png", "BANANA BONANZA");
      updateStatus("banana");
    }
    if (!millionAch && lifetime >= 1000000) {
      millionAch = true;
      showBadge("stonks.webp", "MONKEY OF WALL STREET");
      updateStatus("million");
    }
    if (!heroesAch && heroesOwned() == heroes.length) {
      heroesAch = true;
      showBadge("trueadora.png", "AVENGERS ASSEMBLE");
      updateStatus("heroes");
    }
    if (!towersAch && towersOwned(0) == towers.length) {
      towersAch = true;
      showBadge("robomonkey.png", "DESTROYER OF BLOONS");
      updateStatus("towers");
    }
    if (!spawnsEnabled && farm.owned) {
      spawnsEnabled = true;
      spawnBanana();
    }

    /**
     * Updates the status of an achievement (LOCKED/UNLOCKED) in the help menu
     *
     * @param {string} name
     */
    function updateStatus(name) {
      const status = document.querySelector(".status." + name);
      status.style.color = "lightgreen";
      status.textContent = "UNLOCKED";
    }
  }

  /**
   * Changes the track image based on lifetime bloons earned
   */
  function changeMap() {
    const left = document.querySelector(".tile.left");
    let nextLevel = 1;

    if (lifetime >= 1000000) nextLevel = 5;
    else if (lifetime >= 100000) nextLevel = 4;
    else if (lifetime >= 10000) nextLevel = 3;
    else if (lifetime >= 1000) nextLevel = 2;

    if (nextLevel != level) {
      level = nextLevel;
      left.style.backgroundImage = 'url("images/map' + level + '.jpg")';
    }
  }

  // initialize event listener for red bloon
  document.getElementById("red-bloon").addEventListener("click", (clicked) => {
    addScore(clicked);
  });

  // initialize event listener for help button
  helpButton.addEventListener("click", () => {
    if (helpMenu.style.display === "block") {
      helpMenu.style.display = "none";
      middleTile.style.overflowY = "auto";
      helpButton.classList.remove("active");
    } else {
      helpMenu.style.display = "block";
      middleTile.style.overflowY = "hidden";
      helpButton.classList.add("active");
    }
  });

  // automatically initializes event listeners for each hero
  for (let i = 0; i < heroes.length; i++) {
    const hero = heroes[i];
    const button = document.querySelector(".upgrade." + hero.name);
    button.addEventListener("click", () => buyHero(i));
  }

  // automatically initializes event listeners for each tower
  for (let i = 0; i < towers.length; i++) {
    const tower = towers[i];
    const button = document.querySelector(".upgrade." + tower.name);
    button.addEventListener("click", () => buyTower(i));
  }

  setInterval(() => {
    let increment = bps / 10; // adjusted for shorter interval

    score += increment;
    lifetime += increment;

    updateSB();
    eventCheck();
    changeMap();
  }, 100); // run every 100ms

  updateSB(); // ensure scoreboard gets loaded instantaneously
});
