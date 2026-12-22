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
    "c": "time",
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
  {
    "n": "Image Cropper",
    "u": "image-cropper.html",
    "c": "images",
    "d": "Drag a box over the picture, or type the exact pixel edges, and save just that part. Everything happens in this tab.",
    "k": "crop cut trim square aspect ratio photo picture avatar profile header cover",
    "s": "image-cropper"
  },
  {
    "n": "Rotate & Flip Image",
    "u": "image-rotator.html",
    "c": "images",
    "d": "Turn a sideways photo the right way up, straighten a tilted scan, or mirror a picture. Pick an angle and save the copy.",
    "k": "rotate turn flip mirror straighten angle 90 180 270 sideways orientation photo scan",
    "s": "image-rotator"
  },
  {
    "n": "Image Converter",
    "u": "image-format-converter.html",
    "c": "images",
    "d": "Change a picture from one format to another: PNG for sharp edges, JPEG for a small photo, WebP for the smallest file.",
    "k": "convert png jpg jpeg webp format change heic bmp image photo transparent quality",
    "s": "image-format-converter"
  },
  {
    "n": "Image to Base64",
    "u": "image-to-base64.html",
    "c": "images",
    "d": "Encode a small picture as text so it can live inside a stylesheet or an HTML file, with no extra request.",
    "k": "base64 data uri encode embed inline css html image convert string",
    "s": "image-to-base64"
  },
  {
    "n": "Base64 to Image",
    "u": "base64-to-image.html",
    "c": "images",
    "d": "Paste the base64 string or data URI you were given and turn it back into a picture you can save.",
    "k": "base64 decode data uri image png jpg restore convert string paste",
    "s": "base64-to-image"
  },
  {
    "n": "Favicon Generator",
    "u": "favicon-generator.html",
    "c": "images",
    "d": "One square image in, a complete set of icons out: the tab icon, the Apple touch icon, the Android sizes and a real favicon.ico.",
    "k": "favicon ico icon website png apple touch android generator site logo browser tab",
    "s": "favicon-generator"
  },
  {
    "n": "Color Picker from Image",
    "u": "image-color-picker.html",
    "c": "images",
    "d": "Pick a colour straight out of a photo, screenshot or logo, and see the colours the picture is built from.",
    "k": "color picker eyedropper hex rgb hsl palette extract dominant from image screenshot logo",
    "s": "image-color-picker"
  },
  {
    "n": "Add Watermark to Image",
    "u": "image-watermark.html",
    "c": "images",
    "d": "Mark a photo as yours, or stamp a draft, with a text watermark you can place and fade exactly.",
    "k": "watermark copyright logo text mark photo protect draft preview tile stamp brand",
    "s": "image-watermark"
  },
  {
    "n": "Meme Generator",
    "u": "meme-generator.html",
    "c": "images",
    "d": "Pick a picture, add the caption, and get a finished image with the text burned in.",
    "k": "meme caption text image funny top bottom impact generator picture joke",
    "s": "meme-generator"
  },
  {
    "n": "Image Splitter",
    "u": "image-splitter.html",
    "c": "images",
    "d": "Cut one picture into a grid for an Instagram carousel, a puzzle, or a wall of tiles, with every piece the same size.",
    "k": "split cut grid tiles strips carousel instagram puzzle divide image photo slice",
    "s": "image-splitter"
  },
  {
    "n": "Barcode Generator",
    "u": "barcode-generator.html",
    "c": "generators",
    "d": "Type a product number or a line of text and get a clean, scannable barcode to download as an image or a vector.",
    "k": "barcode code 128 ean 13 ean 8 upc a product label scanner sku generate",
    "s": "barcode-generator"
  },
  {
    "n": "Password Strength Checker",
    "u": "password-strength-checker.html",
    "c": "generators",
    "d": "Type a password and see how long it would really take to break, and which habit is letting it down.",
    "k": "password strength checker secure weak entropy crack time security passphrase test",
    "s": "password-strength-checker"
  },
  {
    "n": "Passphrase Generator",
    "u": "passphrase-generator.html",
    "c": "generators",
    "d": "A password you can actually remember: random words, joined the way you like, generated in this tab.",
    "k": "passphrase password diceware random words memorable generate secure phrase",
    "s": "passphrase-generator"
  },
  {
    "n": "Dice Roller",
    "u": "dice-roller.html",
    "c": "generators",
    "d": "Roll a handful of dice for a game, a decision or a random number, and see every die face.",
    "k": "dice roll d20 d6 dnd rpg random number tabletop game modifier advantage",
    "s": "dice-roller"
  },
  {
    "n": "Coin Flip",
    "u": "coin-flip.html",
    "c": "generators",
    "d": "Settle it with a coin toss, or run a hundred tosses to see how lopsided a small sample really is.",
    "k": "coin flip toss heads tails random decide yes no bet",
    "s": "coin-flip"
  },
  {
    "n": "Random Team Picker",
    "u": "random-team-picker.html",
    "c": "generators",
    "d": "Paste the names, choose how many teams, and get a fair split with the sizes as even as they can be.",
    "k": "random team picker shuffle split names groups generator draw pairs classroom",
    "s": "random-team-picker"
  },
  {
    "n": "World Clock",
    "u": "world-clock.html",
    "c": "time",
    "d": "The time in another city, right now, next to yours, with the date and how far ahead or behind it is.",
    "k": "world clock time zone cities current time abroad meeting timezone converter",
    "s": "world-clock"
  },
  {
    "n": "Countdown to a Date",
    "u": "countdown-to-date.html",
    "c": "time",
    "d": "Pick the date and watch the days, hours and seconds count down to it, live.",
    "k": "countdown date days until timer days left deadline event birthday holiday trip weeks",
    "s": "countdown-to-date"
  },
  {
    "n": "Split the Bill",
    "u": "split-the-bill.html",
    "c": "calculators",
    "d": "Work out the tip, the total and what each person owes, without arguing over the arithmetic.",
    "k": "split bill tip restaurant share per person dinner group payment calculator",
    "s": "split-the-bill"
  },
  {
    "n": "Fuel Cost Calculator",
    "u": "fuel-cost-calculator.html",
    "c": "calculators",
    "d": "How much fuel a journey will burn and what it costs, from your own economy figure and the price at the pump.",
    "k": "fuel cost calculator petrol diesel trip mpg l/100km consumption road trip litres gallons price per person",
    "s": "fuel-cost-calculator"
  },
  {
    "n": "Acronym Generator",
    "u": "acronym-generator.html",
    "c": "text",
    "d": "Make an acronym from a phrase, choose which words to include, and get a short, pronounceable name.",
    "k": "acronym and choose from generator get include make name phrase pronounceable short which words",
    "s": "acronym-generator"
  },
  {
    "n": "Anagram Finder",
    "u": "anagram-finder.html",
    "c": "text",
    "d": "Find which words in your list are anagrams of each other, and which words can be made from a set of letters.",
    "k": "anagram anagrams and are can each find finder from letters list made other set which words your",
    "s": "anagram-finder"
  },
  {
    "n": "Base64 Encoder and Decoder",
    "u": "base64-encoder.html",
    "c": "text",
    "d": "Encode text to Base64 or decode it back, with full Unicode support and an optional URL-safe alphabet.",
    "k": "alphabet and back base decode decoder encode encoder full optional safe support text unicode url with",
    "s": "base64-encoder"
  },
  {
    "n": "Find and Replace",
    "u": "find-and-replace.html",
    "c": "text",
    "d": "Find every match in your text and replace it, with case-sensitive, whole-word and regex options and a count of what changed.",
    "k": "and case changed count every find match options regex replace sensitive text what whole with word your",
    "s": "find-and-replace"
  },
  {
    "n": "Lorem Ipsum Generator",
    "u": "lorem-ipsum-generator.html",
    "c": "text",
    "d": "Generate lorem ipsum placeholder text by paragraph, sentence or word count, with or without the classic opening.",
    "k": "classic count generate generator ipsum lorem opening paragraph placeholder sentence text the with without word",
    "s": "lorem-ipsum-generator"
  },
  {
    "n": "Morse Code Translator",
    "u": "morse-code-translator.html",
    "c": "text",
    "d": "Translate text into Morse code and Morse code back into text, with the standard ITU alphabet.",
    "k": "alphabet and back code into itu morse standard text the translate translator with",
    "s": "morse-code-translator"
  },
  {
    "n": "Numbers to Words",
    "u": "numbers-to-words.html",
    "c": "text",
    "d": "Write any number out in English words, for a cheque, an invoice or a document that spells amounts out.",
    "k": "amounts any cheque document english for invoice number numbers out spells that words write",
    "s": "numbers-to-words"
  },
  {
    "n": "Palindrome Checker",
    "u": "palindrome-checker.html",
    "c": "text",
    "d": "Check whether a word, phrase or sentence reads the same backwards, ignoring spaces, punctuation and capital letters.",
    "k": "and backwards capital check checker ignoring letters palindrome phrase punctuation reads same sentence spaces the whether word",
    "s": "palindrome-checker"
  },
  {
    "n": "Readability Checker",
    "u": "readability-checker.html",
    "c": "text",
    "d": "Score your text with Flesch Reading Ease, Flesch-Kincaid, Gunning Fog, SMOG and Coleman-Liau, plus the sentences that hurt it most.",
    "k": "and checker coleman ease flesch fog gunning hurt kincaid liau most plus readability reading score sentences smog text that the with your",
    "s": "readability-checker"
  },
  {
    "n": "Remove Duplicate Lines",
    "u": "remove-duplicate-lines.html",
    "c": "text",
    "d": "Strip repeated lines from a list, keeping the first of each, and see which values were repeated and how often.",
    "k": "and duplicate each first from how keeping lines list often remove repeated see strip the values were which",
    "s": "remove-duplicate-lines"
  },
  {
    "n": "Remove Line Breaks",
    "u": "remove-line-breaks.html",
    "c": "text",
    "d": "Join wrapped lines into one paragraph, or turn line breaks into spaces, commas or your own separator.",
    "k": "breaks commas into join line lines one own paragraph remove separator spaces turn wrapped your",
    "s": "remove-line-breaks"
  },
  {
    "n": "Reverse Text",
    "u": "reverse-text.html",
    "c": "text",
    "d": "Reverse the letters in a line, the order of the words, or the order of the lines, without breaking emoji or accents.",
    "k": "accents breaking emoji letters line lines order reverse text the without words",
    "s": "reverse-text"
  },
  {
    "n": "Slug Generator",
    "u": "slug-generator.html",
    "c": "text",
    "d": "Turn a title into a clean URL slug: lower case, hyphens, accents removed, stop words optional.",
    "k": "accents case clean generator hyphens into lower optional removed slug stop title turn url words",
    "s": "slug-generator"
  },
  {
    "n": "Social Media Character Counter",
    "u": "social-media-character-counter.html",
    "c": "text",
    "d": "Count characters against the limit for X, Instagram, LinkedIn, TikTok, SMS, YouTube and SEO titles, and see how many are left.",
    "k": "against and are character characters count counter for how instagram left limit linkedin many media see seo sms social the tiktok titles youtube",
    "s": "social-media-character-counter"
  },
  {
    "n": "Sort Lines",
    "u": "sort-lines.html",
    "c": "text",
    "d": "Sort a list alphabetically, numerically, by length or in reverse, with options to drop duplicates and trim spaces.",
    "k": "alphabetically and drop duplicates length lines list numerically options reverse sort spaces trim with",
    "s": "sort-lines"
  },
  {
    "n": "Text Compare",
    "u": "text-compare.html",
    "c": "text",
    "d": "Compare two versions of a text and see exactly which lines were added, removed or left unchanged.",
    "k": "added and compare exactly left lines removed see text two unchanged versions were which",
    "s": "text-compare"
  },
  {
    "n": "Text to List Converter",
    "u": "text-to-list.html",
    "c": "text",
    "d": "Turn lines into a comma-separated list, a quoted CSV row, a JSON array or HTML list items, and back again.",
    "k": "again and array back comma converter csv html into items json lines list quoted row separated text turn",
    "s": "text-to-list"
  },
  {
    "n": "Whitespace Cleaner",
    "u": "whitespace-cleaner.html",
    "c": "text",
    "d": "Remove double spaces, stray tabs, blank lines and invisible characters from pasted text in one click.",
    "k": "and blank characters cleaner click double from invisible lines one pasted remove spaces stray tabs text whitespace",
    "s": "whitespace-cleaner"
  },
  {
    "n": "Word Frequency Counter",
    "u": "word-frequency-counter.html",
    "c": "text",
    "d": "See which words a text uses most, with counts, percentages and an optional stop-word filter.",
    "k": "and counter counts filter frequency most optional percentages see stop text uses which with word words",
    "s": "word-frequency-counter"
  },
  {
    "n": "Words to Number",
    "u": "words-to-number.html",
    "c": "text",
    "d": "Turn written English numbers back into digits: \"one hundred and twenty-three\" becomes 123.",
    "k": "and back becomes digits english hundred into number numbers one three turn twenty words written",
    "s": "words-to-number"
  },
  {
    "n": "Recipe Scaler",
    "u": "recipe-scaler.html",
    "c": "calculators",
    "d": "Scale a recipe up or down and keep the amounts in readable fractions.",
    "k": "recipe scaler servings scale up down half double triple cooking baking ingredients fractions portions guests batch",
    "s": "recipe-scaler"
  },
  {
    "n": "Price Per Unit Calculator",
    "u": "price-per-unit-calculator.html",
    "c": "calculators",
    "d": "Compare packs by price per 100 g, per litre or per item and see the best value.",
    "k": "price per unit compare value pack size supermarket cheaper kg litre 100g bulk savings grocery shopping",
    "s": "price-per-unit-calculator"
  },
  {
    "n": "Salary Converter",
    "u": "salary-converter.html",
    "c": "calculators",
    "d": "Turn an hourly rate into a salary, or a salary into an hourly rate.",
    "k": "salary hourly rate annual yearly monthly weekly wage pay income convert job offer hours per week pro rata contractor freelance",
    "s": "salary-converter"
  },
  {
    "n": "Electricity Cost Calculator",
    "u": "electricity-cost-calculator.html",
    "c": "calculators",
    "d": "See what an appliance costs to run per day, month and year.",
    "k": "electricity cost appliance watts kwh energy bill heater air conditioner running cost power consumption units per day month year",
    "s": "electricity-cost-calculator"
  },
  {
    "n": "Download Time Calculator",
    "u": "download-time-calculator.html",
    "c": "time",
    "d": "See how long a file takes to download at your connection speed.",
    "k": "download time upload speed file size mbps mb gigabyte internet connection minutes hours estimate broadband transfer",
    "s": "download-time-calculator"
  },
  {
    "n": "Pace Calculator",
    "u": "pace-calculator.html",
    "c": "calculators",
    "d": "Work out running pace, speed and split times from distance and time.",
    "k": "pace running run marathon half 5k 10k splits speed min per km mile finish time training jogging race",
    "s": "pace-calculator"
  },
  {
    "n": "Heart Rate Zones Calculator",
    "u": "heart-rate-zones-calculator.html",
    "c": "calculators",
    "d": "Find your maximum heart rate and five training zones in bpm.",
    "k": "heart rate zones max maximum bpm training cardio fat burn running cycling exercise karvonen resting pulse fitness",
    "s": "heart-rate-zones-calculator"
  },
  {
    "n": "Body Fat Calculator",
    "u": "body-fat-calculator.html",
    "c": "calculators",
    "d": "Estimate body fat percentage from a tape measure.",
    "k": "body fat percentage navy tape measure waist neck hip lean mass composition fitness weight loss muscle",
    "s": "body-fat-calculator"
  },
  {
    "n": "Final Grade Calculator",
    "u": "final-grade-calculator.html",
    "c": "calculators",
    "d": "Work out the score you need on the final to get the grade you want.",
    "k": "final grade exam score needed weighted average course marks percentage target student university school semester results",
    "s": "final-grade-calculator"
  },
  {
    "n": "Paint Calculator",
    "u": "paint-calculator.html",
    "c": "calculators",
    "d": "Work out the wall area and how many cans of paint to buy.",
    "k": "paint calculator room walls litres gallons cans coats coverage decorating diy door window ceiling square metres",
    "s": "paint-calculator"
  },
  {
    "n": "Tile Calculator",
    "u": "tile-calculator.html",
    "c": "calculators",
    "d": "Work out how many tiles and boxes a floor or wall needs.",
    "k": "tile calculator tiles boxes floor wall bathroom kitchen square metres wastage cuts grout adhesive diy tiling",
    "s": "tile-calculator"
  },
  {
    "n": "Pet Age Calculator",
    "u": "pet-age-calculator.html",
    "c": "calculators",
    "d": "Convert a dog's or cat's age into human years, by size.",
    "k": "pet age dog cat human years puppy kitten senior lifespan how old is my dog converter size breed veterinary",
    "s": "pet-age-calculator"
  },
  {
    "n": "Arabic OCR",
    "u": "arabic-ocr.html",
    "c": "images",
    "d": "Turn Arabic pages and photos into text you can copy, right to left: a screenshot, a photo, or a PDF of up to 30 pages, read in your browser with...",
    "k": "arabic ocr",
    "s": "arabic-ocr"
  },
  {
    "n": "Currency Converter",
    "u": "currency-converter.html",
    "c": "calculators",
    "d": "Convert between 30 currencies at European Central Bank reference rates, dated on the page.",
    "k": "currency exchange rate convert money euro dollar pound sterling ecb reference rates",
    "s": "currency-converter"
  },
  {
    "n": "Arabic PDF to Text",
    "u": "arabic-pdf-to-text.html",
    "c": "documents",
    "d": "Get the Arabic text out of a PDF in your browser: exact text layers, or OCR for scans.",
    "k": "arabic pdf text extract ocr right to left scanned document copy",
    "s": "arabic-pdf-to-text"
  }
];
  /* palette.js reads this same list, so the Ctrl+K palette never fetches anything */
  window.TOOLPICK_TOOLS = TOOLS;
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

  /* the counts follow the catalogue and the grid, so pages never go stale */
  input.placeholder = "Search " + TOOLS.length + " tools";

  var homeRoot = document.getElementById("tools");
  var items = homeRoot ? [].slice.call(homeRoot.querySelectorAll("[data-tp-tool]")) : [];
  var homeMode = items.length > 0;
  var singleMeta = homeMode ? homeRoot.querySelector(".section-meta") : null;
  var metaText = singleMeta ? singleMeta.textContent : "";
  if (singleMeta && items.length) {
    metaText = items.length + " tools · all free";
    singleMeta.textContent = metaText;
  }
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
  function wordSearch(query) {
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

  /* The word search above needs the start of a word, so it cannot answer "resiz"
     or an Arabic word. search.js adds Fuse.js over every tool's name and
     description, and tops these matches up to five. Without it, or before it has
     loaded, the word search answers on its own. */
  function search(query) {
    var hits = wordSearch(query);
    return window.ToolPickFuzzy ? window.ToolPickFuzzy.rank(query, hits) : hits;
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
    matches = search(query).slice(0, 5);
    list.innerHTML = "";
    active = -1;
    if (!matches.length) {
      /* an empty panel under the field reads as a broken search: say so */
      var none = document.createElement("li");
      none.className = "search-empty";
      none.setAttribute("role", "presentation");
      none.textContent = "No tool matches \u201c" + query.trim() + "\u201d.";
      list.appendChild(none);
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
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

  /* search.js holds the fuzzy matching and is a module, so this file imports it
     instead of every page carrying a second script tag: a page added tomorrow
     gets it for free. Until it lands the word search above answers on its own,
     and once it has landed the box is re-run, so a query typed in the meantime
     picks up its fuzzy matches. A browser that cannot load it keeps the word
     search, and nothing throws. */
  import("./search.js").then(update).catch(function () {});
})();
