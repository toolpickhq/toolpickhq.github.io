/* ToolPick — tools.js
   One search box for the whole site: it filters the tool grid on the home page
   and offers a dropdown of matches everywhere else. No framework, no network
   request: the index below is the whole catalogue. */
(function () {
  "use strict";

  var TOOLS = [
  {
    "n": "Image Compressor",
    "u": "image-compressor.html",
    "c": "images",
    "d": "Shrink JPG and PNG images in your browser, then download them.",
    "k": "compress shrink smaller reduce jpg jpeg png photo picture file size optimise optimize",
    "s": "image-compressor"
  },
  {
    "n": "Image Resizer",
    "u": "image-resizer.html",
    "c": "images",
    "d": "Set an exact width and height, or scale a picture by percent.",
    "k": "resize scale dimensions width height pixels photo crop aspect",
    "s": "image-resizer"
  },
  {
    "n": "WebP to PNG",
    "u": "webp-to-png.html",
    "c": "images",
    "d": "Convert WebP images to PNG files that open anywhere, without uploading them.",
    "k": "convert webp png format image picture",
    "s": "webp-to-png"
  },
  {
    "n": "Word & Character Counter",
    "u": "word-counter.html",
    "c": "text",
    "d": "Count words, characters, sentences, and reading time as you type.",
    "k": "count words characters letters sentences paragraphs reading time essay draft",
    "s": "word-counter"
  },
  {
    "n": "Case Converter",
    "u": "case-converter.html",
    "c": "text",
    "d": "Switch text between upper, lower, title, and sentence case.",
    "k": "uppercase lowercase title case sentence case caps capitalise capitalize change case",
    "s": "case-converter"
  },
  {
    "n": "Cursive Text Generator",
    "u": "cursive-text-generator.html",
    "c": "text",
    "d": "Turn plain text into cursive and other Unicode styles you can copy anywhere.",
    "k": "cursive script fancy stylish unicode font copy paste instagram bio",
    "s": "cursive-text-generator"
  },
  {
    "n": "QR Code Generator",
    "u": "qr-code-generator.html",
    "c": "generators",
    "d": "Turn a link or a line of text into a QR code you can download.",
    "k": "qr code link url scan barcode poster",
    "s": "qr-code-generator"
  },
  {
    "n": "Password Generator",
    "u": "password-generator.html",
    "c": "generators",
    "d": "Generate strong random passwords with the character rules you choose.",
    "k": "password random secure strong passphrase pin generator",
    "s": "password-generator"
  },
  {
    "n": "Spin the Wheel",
    "u": "spin-the-wheel.html",
    "c": "generators",
    "d": "Put your options on a wheel and let it pick one for you.",
    "k": "random picker wheel spinner choose decide raffle giveaway",
    "s": "spin-the-wheel"
  },
  {
    "n": "Percentage Calculator",
    "u": "percentage-calculator.html",
    "c": "calculators",
    "d": "Work out a percentage of a number, a change, or a discount.",
    "k": "percent percentage increase decrease discount vat tax maths math",
    "s": "percentage-calculator"
  },
  {
    "n": "Age Calculator",
    "u": "age-calculator.html",
    "c": "calculators",
    "d": "Find an exact age in years, months and days from a date of birth.",
    "k": "age birthday date of birth dob years days leap year",
    "s": "age-calculator"
  },
  {
    "n": "Invoice Generator",
    "u": "invoice-generator.html",
    "c": "documents",
    "d": "Fill in the lines, add tax, then print to PDF or copy the text.",
    "k": "invoice bill receipt tax pdf print freelance quote client",
    "s": "invoice-generator"
  },
  {
    "n": "JPG to PDF",
    "u": "jpg-to-pdf.html",
    "c": "documents",
    "d": "Put photos and scans into one PDF, in the order you choose.",
    "k": "jpg jpeg png pdf image photo scan convert document combine merge",
    "s": "jpg-to-pdf"
  },
  {
    "n": "BMI Calculator",
    "u": "bmi-calculator.html",
    "c": "calculators",
    "d": "Get your BMI, the category, and the healthy weight range for your height.",
    "k": "bmi body mass index weight height healthy obese underweight metric imperial",
    "s": "bmi-calculator"
  },
  {
    "n": "Unit Converter",
    "u": "unit-converter.html",
    "c": "calculators",
    "d": "Convert length, weight, volume, area, speed, time and temperature.",
    "k": "convert units length weight kg lbs cm inches km miles temperature celsius fahrenheit volume gallons litres",
    "s": "unit-converter"
  },
  {
    "n": "Date Calculator",
    "u": "date-calculator.html",
    "c": "calculators",
    "d": "Count the days between two dates, or add and subtract days and months.",
    "k": "date days between add subtract weeks months years deadline business days countdown",
    "s": "date-calculator"
  },
  {
    "n": "Countdown Timer",
    "u": "countdown-timer.html",
    "c": "time",
    "d": "Set a countdown in hours, minutes and seconds, with a beep at zero.",
    "k": "timer countdown alarm clock minutes seconds egg pomodoro deadline stopwatch",
    "s": "countdown-timer"
  },
  {
    "n": "Typing Test",
    "u": "typing-test.html",
    "c": "text",
    "d": "Take a 15, 30, 60 or 120 second test and see your WPM and accuracy.",
    "k": "typing test wpm words per minute speed accuracy keyboard practice touch typing",
    "s": "typing-test"
  },
  {
    "n": "Merge PDF",
    "u": "merge-pdf.html",
    "c": "documents",
    "d": "Join several PDFs into one file, in the order you choose.",
    "k": "merge combine join pdf files together append",
    "s": "merge-pdf"
  },
  {
    "n": "Compress PDF",
    "u": "compress-pdf.html",
    "c": "documents",
    "d": "Make a PDF smaller: strong compression, or a lossless clean-up that keeps the text.",
    "k": "compress shrink reduce smaller pdf file size optimise optimize email limit",
    "s": "compress-pdf"
  },
  {
    "n": "PDF to JPG",
    "u": "pdf-to-jpg.html",
    "c": "documents",
    "d": "Turn each page of a PDF into a JPG image at the size you pick.",
    "k": "pdf jpg jpeg image convert page picture export screenshot",
    "s": "pdf-to-jpg"
  },
  {
    "n": "Word to PDF",
    "u": "word-to-pdf.html",
    "c": "documents",
    "d": "Turn a .docx into a PDF, keeping headings, lists, tables, pictures and Arabic text.",
    "k": "word docx doc pdf convert document cv resume report office",
    "s": "word-to-pdf"
  },
  {
    "n": "Professional CV Builder",
    "u": "cv-builder.html",
    "c": "documents",
    "d": "Fill in your details, pick a layout, and download a professional CV as a PDF.",
    "k": "cv resume curriculum vitae job application apply employer hiring career pdf builder template arabic",
    "s": "cv-builder"
  },
  {
    "n": "cm to inches",
    "u": "cm-to-inches.html",
    "c": "calculators",
    "d": "Centimetres to inches and back, with the height in feet and inches.",
    "k": "cm centimetre centimeter inch inches height feet convert length measure",
    "s": "cm-to-inches"
  },
  {
    "n": "kg to lbs",
    "u": "kg-to-lbs.html",
    "c": "calculators",
    "d": "Kilograms to pounds and back, with stone and pounds as well.",
    "k": "kg kilogram lbs pounds stone weight mass convert oz ounce",
    "s": "kg-to-lbs"
  },
  {
    "n": "Celsius to Fahrenheit",
    "u": "celsius-to-fahrenheit.html",
    "c": "calculators",
    "d": "Convert °C to °F and back, with Kelvin as well.",
    "k": "celsius fahrenheit kelvin temperature convert degrees c f oven weather fever",
    "s": "celsius-to-fahrenheit"
  },
  {
    "n": "Miles to km",
    "u": "miles-to-km.html",
    "c": "calculators",
    "d": "Miles to kilometres and back, with nautical miles and metres.",
    "k": "miles km kilometres kilometer distance nautical mile run marathon convert",
    "s": "miles-to-km"
  },
  {
    "n": "Liters to gallons",
    "u": "liters-to-gallons.html",
    "c": "calculators",
    "d": "Litres to US and imperial gallons, plus cups, pints and quarts.",
    "k": "liters litres gallons us imperial quart pint cup fluid ounce volume convert fuel",
    "s": "liters-to-gallons"
  },
  {
    "n": "Square feet to square meters",
    "u": "square-feet-to-square-meters.html",
    "c": "calculators",
    "d": "Square feet to square metres, with acres and hectares too.",
    "k": "square feet meters metres area acre hectare property floor space convert",
    "s": "square-feet-to-square-meters"
  },
  {
    "n": "Data storage converter",
    "u": "data-storage-converter.html",
    "c": "calculators",
    "d": "Bytes, KB, MB, GB and TB, and the binary KiB, MiB, GiB and TiB.",
    "k": "data storage bytes kb mb gb tb mib gib kibibyte megabyte gigabyte drive size convert",
    "s": "data-storage-converter"
  },
  {
    "n": "Speed converter",
    "u": "speed-converter.html",
    "c": "calculators",
    "d": "km/h, mph, m/s, knots and feet per second in one place.",
    "k": "speed kmh kph mph m/s knots wind boat car convert velocity",
    "s": "speed-converter"
  },
  {
    "n": "Pressure converter",
    "u": "pressure-converter.html",
    "c": "calculators",
    "d": "psi, bar, kPa, MPa, atm, mbar, mmHg and torr.",
    "k": "pressure psi bar kpa mpa atm mmhg torr tyre tire compressor dive convert",
    "s": "pressure-converter"
  },
  {
    "n": "Energy converter",
    "u": "energy-converter.html",
    "c": "calculators",
    "d": "Joules, calories, kcal, Wh, kWh, BTU and foot-pounds.",
    "k": "energy joule calorie kcal kwh btu watt hour heating food convert",
    "s": "energy-converter"
  },
  {
    "n": "Fuel consumption converter",
    "u": "fuel-consumption-converter.html",
    "c": "calculators",
    "d": "L/100 km, US and imperial mpg, and km per litre.",
    "k": "fuel consumption mpg l/100km km/l economy petrol diesel miles gallon convert",
    "s": "fuel-consumption-converter"
  },
  {
    "n": "Time zone converter",
    "u": "time-zone-converter.html",
    "c": "calculators",
    "d": "Convert a time between 28 cities, with daylight saving for that date.",
    "k": "time zone converter world clock utc gmt daylight saving meeting call travel",
    "s": "time-zone-converter"
  },
  {
    "n": "Discount calculator",
    "u": "discount-calculator.html",
    "c": "calculators",
    "d": "Work out a sale price, or the percent off between two prices.",
    "k": "discount percent off sale price reduction saving coupon convert",
    "s": "discount-calculator"
  },
  {
    "n": "VAT calculator",
    "u": "vat-calculator.html",
    "c": "calculators",
    "d": "Add VAT to a price or take it out of a total, at any rate.",
    "k": "vat sales tax add remove net gross invoice rate percentage business",
    "s": "vat-calculator"
  },
  {
    "n": "Mortgage calculator",
    "u": "mortgage-calculator.html",
    "c": "calculators",
    "d": "Monthly payment, total interest, and a year-by-year breakdown.",
    "k": "mortgage home loan payment interest amortisation amortization house repay term",
    "s": "mortgage-calculator"
  },
  {
    "n": "Loan calculator",
    "u": "loan-calculator.html",
    "c": "calculators",
    "d": "Loan payment and interest, plus what paying extra each month saves.",
    "k": "loan emi payment interest car loan personal loan instalment extra payment borrow",
    "s": "loan-calculator"
  },
  {
    "n": "Calorie calculator",
    "u": "calorie-calculator.html",
    "c": "calculators",
    "d": "BMR and the calories you need to maintain, lose or gain weight.",
    "k": "calorie bmr tdee metabolism diet weight loss maintain bmi energy food",
    "s": "calorie-calculator"
  },
  {
    "n": "Due date calculator",
    "u": "due-date-calculator.html",
    "c": "calculators",
    "d": "Pregnancy due date from your last period, with the current week.",
    "k": "due date pregnancy baby weeks trimester lmp period conception calculator",
    "s": "due-date-calculator"
  },
  {
    "n": "GPA calculator",
    "u": "gpa-calculator.html",
    "c": "calculators",
    "d": "Weighted GPA from your courses and credits, plus a cumulative GPA.",
    "k": "gpa grade point average university college credits grades semester cumulative student",
    "s": "gpa-calculator"
  },
  {
    "n": "Hours calculator",
    "u": "hours-calculator.html",
    "c": "calculators",
    "d": "Add up hours worked from start and end times, with breaks and pay.",
    "k": "hours worked timesheet time card payroll break shift overnight overtime pay calculator",
    "s": "hours-calculator"
  },
  {
    "n": "Scientific Calculator",
    "u": "scientific-calculator.html",
    "c": "calculators",
    "d": "Brackets, powers, roots, trig, logs and factorials, with a live answer preview.",
    "k": "scientific calculator calc trigonometry sin cos tan log ln square root power factorial brackets maths math engineering student algebra",
    "s": "scientific-calculator"
  },
  {
    "n": "Random Number Generator",
    "u": "random-number-generator.html",
    "c": "generators",
    "d": "Draw random numbers in a range, with or without repeats, whole or decimal.",
    "k": "random number generator rng lottery draw raffle pick dice roll sample shuffle between range unique no repeats",
    "s": "random-number-generator"
  },
  {
    "n": "Stopwatch",
    "u": "stopwatch.html",
    "c": "time",
    "d": "Time anything to the hundredth of a second, with lap splits and fastest lap marked.",
    "k": "stopwatch timer laps split lap time interval chronometer seconds hundredths workout run track swimming",
    "s": "stopwatch"
  },
  {
    "n": "Compound Interest Calculator",
    "u": "compound-interest-calculator.html",
    "c": "calculators",
    "d": "Grow a lump sum with monthly additions and see the balance year by year.",
    "k": "compound interest savings investment growth deposit monthly contribution future value apy apr rate years retirement",
    "s": "compound-interest-calculator"
  },
  {
    "n": "Roman Numerals Converter",
    "u": "roman-numerals-converter.html",
    "c": "calculators",
    "d": "Turn numbers into Roman numerals and numerals back into numbers, 1 to 3999.",
    "k": "roman numerals converter numbers letters MCMXC IV years chapter clock tattoo latin 3999 convert",
    "s": "roman-numerals-converter"
  },
  {
    "n": "Tip Calculator",
    "u": "tip-calculator.html",
    "c": "calculators",
    "d": "Tip, total and what each person pays, with a bill split and optional rounding.",
    "k": "tip calculator gratuity bill split restaurant waiter percent share dinner table service charge",
    "s": "tip-calculator"
  },
];
  var CATS = [
  {
    "id": "images",
    "n": "Images"
  },
  {
    "id": "text",
    "n": "Text"
  },
  {
    "id": "generators",
    "n": "Generators"
  },
  {
    "id": "calculators",
    "n": "Calculators"
  },
  {
    "id": "documents",
    "n": "Documents"
  },
  {
    "id": "time",
    "n": "Time"
  }
];

  var CAT_NAME = {};
  CATS.forEach(function (c) {
    CAT_NAME[c.id] = c.n;
  });

  var input = document.getElementById("tp-search");
  var list = document.getElementById("tp-search-results");
  if (!input) return;

  var homeRoot = document.getElementById("tools");
  var items = homeRoot ? [].slice.call(homeRoot.querySelectorAll("[data-tp-tool]")) : [];
  var homeMode = items.length > 0;
  var singleMeta = homeMode ? homeRoot.querySelector(".section-meta") : null;
  var metaText = singleMeta ? singleMeta.textContent : "";
  var emptyState = document.getElementById("tp-no-results");
  var active = -1;
  var matches = [];

  var status = null;
  if (homeMode) {
    status = document.createElement("p");
    status.className = "filter-status";
    status.setAttribute("role", "status");
    status.hidden = true;
    homeRoot.insertBefore(status, homeRoot.firstChild);
  }

  function norm(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[\u2019']/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* words, not raw substrings: "age" must not match "image" */
  function words(value) {
    return norm(value).split(" ").filter(Boolean);
  }

  var HAYSTACK = TOOLS.map(function (tool) {
    return {
      tool: tool,
      name: norm(tool.n),
      nameWords: words(tool.n),
      keyWords: words(tool.k),
      descWords: words(tool.d + " " + CAT_NAME[tool.c])
    };
  });

  function startsAnywhere(listOfWords, token) {
    for (var i = 0; i < listOfWords.length; i++) {
      if (listOfWords[i].indexOf(token) === 0) return true;
    }
    return false;
  }

  /* every word typed has to match somewhere; a name hit outranks a description hit */
  function search(query) {
    var tokens = words(query);
    if (!tokens.length) return [];
    var found = [];
    HAYSTACK.forEach(function (row) {
      var score = 0;
      for (var i = 0; i < tokens.length; i++) {
        var token = tokens[i];
        if (startsAnywhere(row.nameWords, token)) score += 6;
        else if (startsAnywhere(row.keyWords, token)) score += 3;
        else if (startsAnywhere(row.descWords, token)) score += 1;
        else return;
      }
      if (row.name.indexOf(norm(query)) === 0) score += 4;
      found.push({ tool: row.tool, score: score });
    });
    found.sort(function (a, b) {
      return b.score - a.score || a.tool.n.localeCompare(b.tool.n);
    });
    return found.map(function (hit) {
      return hit.tool;
    });
  }

  /* ---- home page: filter the grid ---- */

  function filterGrid(query) {
    var hits = search(query);
    var shown = {};
    hits.forEach(function (tool) {
      shown[tool.s] = true;
    });
    var filtering = norm(query) !== "";

    items.forEach(function (item) {
      item.hidden = filtering && !shown[item.getAttribute("data-tp-tool")];
    });

    if (singleMeta) {
      singleMeta.textContent = filtering ? hits.length + " of " + items.length + " shown" : metaText;
    }
    if (emptyState) emptyState.hidden = !filtering || hits.length > 0;

    if (status) {
      if (!filtering) {
        status.hidden = true;
        status.textContent = "";
      } else {
        status.hidden = false;
        status.textContent =
          hits.length === 0
            ? "No tool matches “" + query.trim() + "”."
            : hits.length + (hits.length === 1 ? " tool matches “" : " tools match “") + query.trim() + "”.";
      }
    }
  }

  /* ---- every other page: a dropdown of matches ---- */

  function closeList() {
    if (!list) return;
    list.hidden = true;
    list.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
  }

  function openList(query) {
    matches = search(query).slice(0, 6);
    list.innerHTML = "";
    active = -1;
    if (!matches.length) {
      closeList();
      return;
    }
    matches.forEach(function (tool, i) {
      var li = document.createElement("li");
      li.setAttribute("role", "option");
      li.id = "tp-result-" + i;
      li.innerHTML = '<a href="' + tool.u + '"><span class="search-result__name"></span></a>';
      li.querySelector(".search-result__name").textContent = tool.n;
      list.appendChild(li);
    });
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function move(step) {
    if (list.hidden || !matches.length) return;
    active = (active + step + matches.length) % matches.length;
    var options = list.querySelectorAll('[role="option"]');
    for (var i = 0; i < options.length; i++) {
      options[i].classList.toggle("is-active", i === active);
    }
    input.setAttribute("aria-activedescendant", "tp-result-" + active);
  }

  function go(index) {
    var tool = matches[index];
    if (!tool) return;
    window.location.href = tool.u;
  }

  /* ---- shared wiring ---- */

  function update() {
    if (homeMode) filterGrid(input.value);
    else if (norm(input.value)) openList(input.value);
    else closeList();
  }

  input.addEventListener("input", update);

  input.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (homeMode) return;
      event.preventDefault();
      if (list.hidden && norm(input.value)) openList(input.value);
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      if (homeMode) {
        var hits = search(input.value);
        if (hits.length) {
          event.preventDefault();
          window.location.href = hits[0].u;
        }
        return;
      }
      if (!list.hidden && matches.length) {
        event.preventDefault();
        go(active > -1 ? active : 0);
      }
    } else if (event.key === "Escape") {
      if (input.value) {
        event.preventDefault();
        input.value = "";
        update();
      } else {
        closeList();
        input.blur();
      }
    }
  });

  input.addEventListener("blur", function () {
    window.setTimeout(closeList, 120);
  });

  if (list) {
    list.addEventListener("mousedown", function (event) {
      var link = event.target.closest("a");
      if (link) {
        event.preventDefault();
        window.location.href = link.getAttribute("href");
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    var el = document.activeElement;
    var tag = el ? el.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el && el.isContentEditable)) return;
    event.preventDefault();
    input.focus();
    input.select();
  });

  if (homeMode) {
    var clear = document.querySelector("[data-tp-clear]");
    if (clear) {
      clear.addEventListener("click", function () {
        input.value = "";
        filterGrid("");
        input.focus();
      });
    }
    var q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      input.value = q;
      filterGrid(q);
    }
  }
})();
