// Official ROKR Fortune Quest (EGM01) game data + 100 expanded landmark trivia questions.

export const STARTING_CASH = 2000;

export const FLAG_COLORS = [
  { id: "red", label: "Red", hex: "#cf3f36", soft: "#fdeceb" },
  { id: "yellow", label: "Yellow", hex: "#d6a419", soft: "#fdf7e3" },
  { id: "blue", label: "Blue", hex: "#2872b8", soft: "#eaf3fc" },
  { id: "green", label: "Green", hex: "#2a8f5c", soft: "#e8f7ef" }
];

// All 16 official Title Deeds in clockwise board order starting from GO.
export const CITIES = [
  { id: "kl", name: "Kuala Lumpur", landmark: "Petronas Twin Towers", group: "Olive Green", hex: "#557a3c", price: 220, rent: [22, 44, 88, 176, 265], upgrade: 60, mortgage: 110, redemption: 121 },
  { id: "rio", name: "Rio de Janeiro", landmark: "Christ the Redeemer", group: "Olive Green", hex: "#557a3c", price: 240, rent: [24, 48, 96, 192, 288], upgrade: 70, mortgage: 120, redemption: 132 },
  { id: "delhi", name: "Delhi", landmark: "India Gate", group: "Yellow", hex: "#d4a826", price: 300, rent: [30, 60, 120, 240, 360], upgrade: 90, mortgage: 150, redemption: 165 },
  { id: "dubai", name: "Dubai", landmark: "Burj Khalifa", group: "Yellow", hex: "#d4a826", price: 340, rent: [34, 68, 136, 272, 408], upgrade: 100, mortgage: 170, redemption: 187 },
  { id: "sydney", name: "Sydney", landmark: "Sydney Tower", group: "Sky Blue", hex: "#3d91b8", price: 290, rent: [29, 58, 116, 232, 350], upgrade: 85, mortgage: 145, redemption: 160 },
  { id: "tokyo", name: "Tokyo", landmark: "Torii Gate", group: "Sky Blue", hex: "#3d91b8", price: 310, rent: [31, 62, 124, 310, 420], upgrade: 95, mortgage: 155, redemption: 171 },
  { id: "moscow", name: "Moscow", landmark: "St. Basil's Cathedral", group: "Red", hex: "#a93b32", price: 350, rent: [35, 70, 140, 350, 700], upgrade: 105, mortgage: 175, redemption: 193 },
  { id: "shanghai", name: "Shanghai", landmark: "Oriental Pearl Tower", group: "Red", hex: "#a93b32", price: 400, rent: [40, 80, 160, 400, 800], upgrade: 125, mortgage: 200, redemption: 220 },
  { id: "pisa", name: "Pisa", landmark: "Leaning Tower of Pisa", group: "Teal", hex: "#2e7c64", price: 260, rent: [26, 52, 104, 208, 320], upgrade: 80, mortgage: 130, redemption: 143 },
  { id: "zurich", name: "Zurich", landmark: "Grossmünster Cathedral", group: "Teal", hex: "#2e7c64", price: 280, rent: [28, 56, 110, 220, 335], upgrade: 85, mortgage: 140, redemption: 154 },
  { id: "paris", name: "Paris", landmark: "Eiffel Tower", group: "Purple", hex: "#7a4183", price: 300, rent: [30, 60, 120, 300, 405], upgrade: 90, mortgage: 150, redemption: 165 },
  { id: "cologne", name: "Cologne", landmark: "Cologne Cathedral", group: "Purple", hex: "#7a4183", price: 320, rent: [32, 64, 128, 320, 432], upgrade: 95, mortgage: 160, redemption: 176 },
  { id: "amsterdam", name: "Amsterdam", landmark: "Dutch Windmill", group: "Orange", hex: "#d97434", price: 330, rent: [33, 66, 132, 264, 396], upgrade: 100, mortgage: 165, redemption: 182 },
  { id: "london", name: "London", landmark: "Big Ben (Elizabeth Tower)", group: "Orange", hex: "#d97434", price: 360, rent: [36, 72, 144, 288, 432], upgrade: 100, mortgage: 180, redemption: 198 },
  { id: "toronto", name: "Toronto", landmark: "CN Tower", group: "Dark Blue", hex: "#235796", price: 380, rent: [38, 76, 152, 380, 760], upgrade: 120, mortgage: 190, redemption: 209 },
  { id: "newyork", name: "New York", landmark: "Empire State Building", group: "Dark Blue", hex: "#235796", price: 420, rent: [42, 84, 168, 420, 840], upgrade: 130, mortgage: 210, redemption: 231 }
];

export const RENT_LEVEL_LABELS = ["Base", "Color Set (×2)", "1 House", "2 Houses", "Landmark"];

// All 10 official Event Cards (face-up ongoing global effects until replaced).
export const EVENT_CARDS = [
  { id: "rent-hike", name: "Rent Hike", text: "Pay an extra $20 in rent on all properties.", rentDelta: 20 },
  { id: "rent-aid", name: "Rent Aid", text: "Pay $20 less in rent on all properties.", rentDelta: -20 },
  { id: "bad-weather", name: "Bad Weather", text: "-1 step for all players on next turn.", rentDelta: 0 },
  { id: "weekday", name: "Weekday", text: "All players move 1 extra step on next turn.", rentDelta: 0 },
  { id: "lucky-day", name: "Lucky Day", text: "All players draw 1 Chance Card.", rentDelta: 0 },
  { id: "quiz-day", name: "Quiz Day", text: "All players draw 1 Q&A Card.", rentDelta: 0 },
  { id: "travel-day", name: "Travel Day", text: "All players go to the Airport.", rentDelta: 0 },
  { id: "shopping-day", name: "Shopping Day", text: "All players go to the Shop.", rentDelta: 0 },
  { id: "earthquake", name: "Earthquake", text: "All buildings lose 1 level (Min 1).", rentDelta: 0 },
  { id: "snitch", name: "Snitch", text: "All players go to Jail.", rentDelta: 0 }
];

export const CHANCE_CARDS = [
  { name: "Aid the Poor", text: "Give $200 to the poorest player." },
  { name: "Big Buyer", text: "Pay $50 to every other player." },
  { name: "Big Spender", text: "Pay double cost ($200) for 1 Item Card (mandatory)." },
  { name: "Build Crew", text: "Upgrade one of your buildings 1 level (Max 3). Requires full unmortgaged color set." },
  { name: "Burglary", text: "Caught stealing. Go to Jail." },
  { name: "Charity Fund", text: "Spin once. Donate $10 × result to the bank." },
  { name: "Debt Crisis", text: "Bankruptcy insurance: Gain $100 instantly." },
  { name: "Demolition", text: "One of your buildings lose 1 level (Min 1)." },
  { name: "Dividend", text: "Collect $50 from each player." },
  { name: "Flight Delay", text: "Due to weather, stay in place next turn." },
  { name: "Free Flight", text: "Pick a city and fly there free." },
  { name: "Jackpot", text: "You win! Collect $100." },
  { name: "Lucky Draw", text: "Draw 1 card from Event, Q&A, or Item deck." },
  { name: "Lucky Turn", text: "Spin again and move that many steps." },
  { name: "Robin Hood", text: "Take $200 from the richest player." },
  { name: "Shopping Time", text: "Feeling lucky! Go straight to the Shop." },
  { name: "Surcharge", text: "Spin once. A target player loses $10 × result." },
  { name: "Take Back", text: "Spin once and move back that number of steps." },
  { name: "Tax Check", text: "Reported for tax evasion: pay $100 to the bank." },
  { name: "Visa Denied", text: "Return to Go. You receive no money." }
];

export const ITEM_CARDS = [
  { name: "Arrest", text: "Send a target player to Jail." },
  { name: "Back Tax", text: "A target player pays $50 for each property they own." },
  { name: "Build", text: "Choose one real estate plot, building level +2. Requires full unmortgaged color set." },
  { name: "Clearance Sale", text: "Choose two adjacent cities (same or different color). Their buildings -1 level (buildings only, down to Lvl 0; land ownership unchanged)." },
  { name: "Demolish", text: "Degrade a target player's building 1 level (buildings only, down to Lvl 0; land ownership unchanged)." },
  { name: "Freeze", text: "A target player cannot move next turn." },
  { name: "Immunity", text: "Cancel any negative effect 1 time (playable reactively anytime; does not cancel normal rent). Also releases you from Prison immediately." },
  { name: "Loot Item", text: "Take 1 random (face-down) Item Card from a target player." },
  { name: "Lucky Turn", text: "Play before spinning: your left neighbor pays your rent this turn." },
  { name: "Relocation", text: "Swap 1 of your properties with 1 of another player's (sell any buildings on those plots to Bank at half price first)." },
  { name: "Slowpoke", text: "A target player's spin results are 1 for next 2 turns." },
  { name: "Spin Control", text: "Choose the number (1–6) on the next spin." },
  { name: "Split", text: "Combine your money with a target player and split the total with them (odd $1 stays with card user)." },
  { name: "Swap", text: "Play before spinning: swap positions with another player (not in Prison), then spin from your new spot." },
  { name: "Wealth", text: "Immediately receive $500." }
];

// 16 official EGM01 Q&A cards (from physical deck + Answer Key 49.1EGM01.101).
export const OFFICIAL_QA = [
  { id: "off-01", official: true, city: "Toronto", landmark: "CN Tower", q: "How many times is the CN Tower struck by lightning annually?", a: "75 times", b: "50 times", ans: "A", fact: "Its tall metal lightning rods safely absorb roughly 75 strikes a year." },
  { id: "off-02", official: true, city: "New York", landmark: "Empire State Building", q: "How many days did it take to build the Empire State Building?", a: "590", b: "410", ans: "B", fact: "Built at breakneck speed during 1930–1931 in just 1 year and 45 days (410 days)." },
  { id: "off-03", official: true, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "What year was the Shanghai Oriental Pearl Tower completed?", a: "1992", b: "1994", ans: "B", fact: "Construction finished in October 1994 and it opened to visitors in 1995." },
  { id: "off-04", official: true, city: "Tokyo", landmark: "Torii Gate", q: "About how many torii gates are there in Japan?", a: "About 50,000", b: "Over 100,000", ans: "B", fact: "Japan has over 80,000 Shinto shrines, many with multiple torii gates—totaling well over 100,000." },
  { id: "off-05", official: true, city: "London", landmark: "Big Ben", q: "Which tower is Big Ben in?", a: "Elizabeth Tower", b: "Tower of London", ans: "A", fact: "Big Ben is the nickname for the Great Bell inside Elizabeth Tower at Westminster." },
  { id: "off-06", official: true, city: "Delhi", landmark: "India Gate", q: "Which street is home to India Gate?", a: "Aurobindo Marg", b: "Kartavya Path", ans: "B", fact: "Formerly called Rajpath, the ceremonial boulevard was renamed Kartavya Path in 2022." },
  { id: "off-07", official: true, city: "Zurich", landmark: "Zurich Cathedral", q: "Which Swiss modern artist designed Zurich Cathedral's stained glass windows?", a: "Mondrian", b: "Giacometti", ans: "B", fact: "Swiss artist Augusto Giacometti created Grossmünster's famous choir windows in 1932." },
  { id: "off-08", official: true, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "What is the highest floor reachable by elevator in the Petronas Twin Towers?", a: "88", b: "86", ans: "B", fact: "While the towers have 88 stories, elevators go up to the 86th-floor observation deck." },
  { id: "off-09", official: true, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "On which mountain is the Christ the Redeemer statue located?", a: "Sugarloaf", b: "Corcovado", ans: "B", fact: "It crowns the 700-meter peak of Mount Corcovado in Tijuca National Park." },
  { id: "off-10", official: true, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "What was the original, intended purpose of the Leaning Tower of Pisa?", a: "Campanile", b: "Church portal tower", ans: "A", fact: "It was designed as the freestanding bell tower (campanile) for Pisa Cathedral." },
  { id: "off-11", official: true, city: "Sydney", landmark: "Sydney Tower", q: "What is the official total height of the Sydney Tower?", a: "259 m", b: "309 m", ans: "B", fact: "Sydney Tower rises 309 meters above the CBD, making it Sydney's tallest freestanding structure." },
  { id: "off-12", official: true, city: "Dubai", landmark: "Burj Khalifa", q: "What is the name of Dubai's tallest tower?", a: "Burj Khalifa", b: "Eiffel Tower", ans: "A", fact: "At 828 meters, Burj Khalifa is the tallest structure in the world." },
  { id: "off-13", official: true, city: "Cologne", landmark: "Cologne Cathedral", q: "What architectural style is Cologne Cathedral?", a: "Gothic", b: "Baroque", ans: "A", fact: "Begun in 1248, Cologne Cathedral is a masterpiece of High Gothic architecture." },
  { id: "off-14", official: true, city: "Moscow", landmark: "St. Basil's Cathedral", q: "What is St. Basil's used for today?", a: "Church", b: "Museum", ans: "B", fact: "Since 1928 it has operated primarily as a branch of the State Historical Museum." },
  { id: "off-15", official: true, city: "Paris", landmark: "Eiffel Tower", q: "For which celebration did the Eiffel Tower's light show make its debut?", a: "2000 Millennium", b: "1889 Paris Exposition", ans: "A", fact: "The sparkling 20,000-bulb light show debuted on New Year's Eve for the year 2000." },
  { id: "off-16", official: true, city: "Amsterdam", landmark: "Dutch Windmill", q: "Dutch National Wind Day is held during which weekend in May?", a: "The second", b: "The third", ans: "A", fact: "National Mill Day takes place every second weekend of May when historic mills open to visitors." }
];

// 100 additional fact-checked trivia questions themed around the 16 Fortune Quest cities & landmarks.
export const EXPANDED_QA = [
  // Kuala Lumpur (6)
  { id: "exp-01", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "Which two floors are linked by the Petronas Towers' iconic Skybridge?", a: "Floors 41 and 42", b: "Floors 60 and 61", ans: "A", fact: "The double-decker Skybridge connects floors 41 and 42 at 170 meters above the street." },
  { id: "exp-02", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "Who was the lead architect behind the Petronas Twin Towers?", a: "César Pelli", b: "Norman Foster", ans: "A", fact: "Argentine-American architect César Pelli designed the towers using Islamic geometric patterns." },
  { id: "exp-03", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "What is the geometric shape of each Petronas Tower's floor plan?", a: "An 8-pointed star", b: "A regular hexagon", ans: "A", fact: "The floor plan is based on the Rub el Hizb, an eight-pointed star symbolizing unity and harmony." },
  { id: "exp-04", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "Approximately how tall are the Petronas Twin Towers to their spires?", a: "452 m", b: "320 m", ans: "A", fact: "At 451.9 meters, they remain the tallest twin skyscrapers in the world." },
  { id: "exp-05", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "Why is the Petronas Skybridge not rigidly bolted to the two towers?", a: "To let towers sway in wind", b: "So it can be lowered for maintenance", ans: "A", fact: "It rests on giant bearings so the bridge slides gently as each tower sways independently in high winds." },
  { id: "exp-06", official: false, city: "Kuala Lumpur", landmark: "Petronas Twin Towers", q: "What does the name 'Kuala Lumpur' literally mean in Malay?", a: "Muddy confluence", b: "Golden harbor", ans: "A", fact: "The city grew where the muddy Gombak and Klang rivers meet." },

  // Rio de Janeiro (6)
  { id: "exp-07", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "What architectural style is the Christ the Redeemer statue?", a: "Art Deco", b: "Neoclassical", ans: "A", fact: "It is one of the largest Art Deco sculptures in the world." },
  { id: "exp-08", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "What pale stone tiles coat the outside of Christ the Redeemer?", a: "Soapstone", b: "White marble", ans: "A", fact: "Six million tiny soapstone tiles protect the reinforced concrete core from tropical rain and lightning." },
  { id: "exp-09", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "In what year was Christ the Redeemer officially inaugurated?", a: "1931", b: "1954", ans: "A", fact: "It was inaugurated on October 12, 1931, after nine years of construction." },
  { id: "exp-10", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "How wide is Christ the Redeemer's outstretched arm span?", a: "28 m", b: "14 m", ans: "A", fact: "The statue stands 30 m tall (excluding its 8 m pedestal) with an impressive 28 m arm span." },
  { id: "exp-11", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "Which national park surrounds Mount Corcovado in Rio?", a: "Tijuca National Park", b: "Iguazu National Park", ans: "A", fact: "Tijuca is one of the world's largest urban rainforests, replanted in the 19th century." },
  { id: "exp-12", official: false, city: "Rio de Janeiro", landmark: "Christ the Redeemer", q: "What does 'Rio de Janeiro' translate to in English?", a: "River of January", b: "Bay of Sunsets", ans: "A", fact: "Portuguese explorers arrived on January 1, 1502, mistaking Guanabara Bay for a river mouth." },

  // Delhi (6)
  { id: "exp-13", official: false, city: "Delhi", landmark: "India Gate", q: "Who designed New Delhi's India Gate?", a: "Sir Edwin Lutyens", b: "Gustave Eiffel", ans: "A", fact: "British architect Sir Edwin Lutyens designed India Gate and much of central New Delhi." },
  { id: "exp-14", official: false, city: "Delhi", landmark: "India Gate", q: "India Gate was originally built to honor Indian soldiers who died in which war?", a: "World War I", b: "World War II", ans: "A", fact: "Over 13,000 names of fallen soldiers from WWI and the Third Anglo-Afghan War are inscribed on it." },
  { id: "exp-15", official: false, city: "Delhi", landmark: "India Gate", q: "How tall is India Gate?", a: "42 m", b: "75 m", ans: "A", fact: "Standing 42 meters tall, it is often compared in form to the Arc de Triomphe in Paris." },
  { id: "exp-16", official: false, city: "Delhi", landmark: "India Gate", q: "What stone gives India Gate its warm yellow-red color?", a: "Bharatpur sandstone", b: "Italian travertine", ans: "A", fact: "Its warm palette comes from yellow and red sandstone quarried in Rajasthan." },
  { id: "exp-17", official: false, city: "Delhi", landmark: "India Gate", q: "What was Kartavya Path called before it was renamed in 2022?", a: "Rajpath", b: "Janpath", ans: "A", fact: "Rajpath ('King's Way') was renamed Kartavya Path ('Path of Duty') in September 2022." },
  { id: "exp-18", official: false, city: "Delhi", landmark: "India Gate", q: "In which year was India Gate formally inaugurated?", a: "1931", b: "1947", ans: "A", fact: "The foundation stone was laid in 1921 and the arch was inaugurated ten years later in 1931." },

  // Dubai (6)
  { id: "exp-19", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "How tall is the Burj Khalifa including its spire?", a: "828 m", b: "682 m", ans: "A", fact: "At 828 meters (2,717 feet), it shattered the previous height record by over 300 meters." },
  { id: "exp-20", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "What was Burj Khalifa called during construction before opening day?", a: "Burj Dubai", b: "Al-Noor Tower", ans: "A", fact: "It was renamed Burj Khalifa at its 2010 opening to honor UAE President Sheikh Khalifa bin Zayed Al Nahyan." },
  { id: "exp-21", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "Which natural form inspired the Y-shaped footprint of Burj Khalifa?", a: "A desert spider lily", b: "A palm frond", ans: "A", fact: "Its three-lobed Y-shape mirrors the regional Hymenocallis flower and reduces wind forces." },
  { id: "exp-22", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "In what year did the Burj Khalifa officially open?", a: "2010", b: "2015", ans: "A", fact: "Burj Khalifa opened with a massive fireworks ceremony on January 4, 2010." },
  { id: "exp-23", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "How many habitable floors does the Burj Khalifa have?", a: "163", b: "118", ans: "A", fact: "It has 163 habitable stories plus dozens of maintenance levels inside the spire." },
  { id: "exp-24", official: false, city: "Dubai", landmark: "Burj Khalifa", q: "Why can people on Burj Khalifa's top floors break their Ramadan fast later than ground level?", a: "They see the sunset longer", b: "The building uses a different time zone", ans: "A", fact: "Because of its extreme height, the sun remains visible ~2–3 minutes longer from the upper floors." },

  // Sydney (6)
  { id: "exp-25", official: false, city: "Sydney", landmark: "Sydney Tower", q: "In what year did Sydney Tower open to the public?", a: "1981", b: "1999", ans: "A", fact: "Construction started in 1975 and the golden turret opened to visitors in August 1981." },
  { id: "exp-26", official: false, city: "Sydney", landmark: "Sydney Tower", q: "How is Sydney Tower's slender shaft stabilized against strong winds?", a: "56 tensioned steel cables", b: "Four concrete buttresses", ans: "A", fact: "A crisscrossing cradle of 56 giant steel cables gives the tower its distinctive hourglass silhouette." },
  { id: "exp-27", official: false, city: "Sydney", landmark: "Sydney Tower", q: "What is the outdoor open-air walkway around Sydney Tower's turret called?", a: "SKYWALK", b: "Harbour Ledge", ans: "A", fact: "SKYWALK takes harnessed visitors outdoors at 268 meters above the Sydney CBD." },
  { id: "exp-28", official: false, city: "Sydney", landmark: "Sydney Tower", q: "How does Sydney Tower counteract wind sway near the top?", a: "A giant rooftop water tank", b: "Jet thrusters", ans: "A", fact: "A 162,000-liter water tank acts as a tuned mass damper (and emergency fire reserve)." },
  { id: "exp-29", official: false, city: "Sydney", landmark: "Sydney Tower", q: "Which famous white-sailed landmark can you spot north from Sydney Tower?", a: "Sydney Opera House", b: "Melbourne Star", ans: "A", fact: "Both the Sydney Opera House and Sydney Harbour Bridge are visible from the observation deck." },
  { id: "exp-30", official: false, city: "Sydney", landmark: "Sydney Tower", q: "Is Sydney the capital city of Australia?", a: "No (Canberra is)", b: "Yes", ans: "A", fact: "Sydney is Australia's most populous city, while Canberra was built as the national capital." },

  // Tokyo (6)
  { id: "exp-31", official: false, city: "Tokyo", landmark: "Torii Gate", q: "What kind of sacred site does a traditional Japanese torii gate mark?", a: "A Shinto shrine", b: "A samurai castle", ans: "A", fact: "A torii symbolizes the transition from the mundane world into sacred Shinto ground." },
  { id: "exp-32", official: false, city: "Tokyo", landmark: "Torii Gate", q: "What traditional reddish-orange pigment is used on many torii gates?", a: "Vermilion", b: "Indigo", ans: "A", fact: "Vermilion (shu-iro) was historically believed to ward off evil spirits and preserve wood." },
  { id: "exp-33", official: false, city: "Tokyo", landmark: "Torii Gate", q: "What was Tokyo called before it was renamed in 1868?", a: "Edo", b: "Kyoto", ans: "A", fact: "When the imperial capital moved from Kyoto to Edo in 1868, Edo became Tokyo ('Eastern Capital')." },
  { id: "exp-34", official: false, city: "Tokyo", landmark: "Torii Gate", q: "Which Tokyo Shinto shrine is famous for its towering cypress torii gates inside a forested park?", a: "Meiji Jingu", b: "Senso-ji", ans: "A", fact: "Meiji Jingu sits in a tranquil 170-acre forest right next to bustling Harajuku." },
  { id: "exp-35", official: false, city: "Tokyo", landmark: "Torii Gate", q: "How tall is Tokyo Skytree, Japan's tallest structure?", a: "634 m", b: "412 m", ans: "A", fact: "Its 634 m height was chosen because '6-3-4' can be read as 'Mu-sa-shi', the historic region's name." },
  { id: "exp-36", official: false, city: "Tokyo", landmark: "Torii Gate", q: "Which district of Tokyo is home to the historic Kaminarimon ('Thunder Gate')?", a: "Asakusa", b: "Shibuya", ans: "A", fact: "The giant red paper lantern at Kaminarimon guards the entrance to Senso-ji temple in Asakusa." },

  // Moscow (6)
  { id: "exp-37", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "On which famous Moscow square does St. Basil's Cathedral stand?", a: "Red Square", b: "Palace Square", ans: "A", fact: "St. Basil's sits at the southern end of Red Square just outside the Kremlin walls." },
  { id: "exp-38", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "Which Russian ruler commissioned St. Basil's Cathedral in 1555?", a: "Ivan the Terrible", b: "Peter the Great", ans: "A", fact: "Tsar Ivan IV commissioned it to commemorate the capture of Kazan." },
  { id: "exp-39", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "What shape are the iconic colorful domes atop St. Basil's Cathedral?", a: "Onion domes", b: "Geodesic domes", ans: "A", fact: "Its vibrant onion domes were painted in their famous bright colors roughly a century after it was built." },
  { id: "exp-40", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "What is the main building material used to construct St. Basil's Cathedral?", a: "Brick", b: "Timber", ans: "A", fact: "Its nine chapels were built of brick on a white-stone foundation." },
  { id: "exp-41", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "In Russian, the word 'krasnaya' in 'Red Square' originally also meant what?", a: "Beautiful", b: "Royal", ans: "A", fact: "In Old Russian, 'krasny' meant both 'red' and 'beautiful'—long before Soviet times." },
  { id: "exp-42", official: false, city: "Moscow", landmark: "St. Basil's Cathedral", q: "Which river winds right past the Kremlin and St. Basil's Cathedral?", a: "Moskva River", b: "Volga River", ans: "A", fact: "Moscow takes its name from the Moskva River running through the city center." },

  // Shanghai (6)
  { id: "exp-43", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "Which river separates Shanghai's Oriental Pearl Tower from The Bund?", a: "Huangpu River", b: "Pearl River", ans: "A", fact: "The tower rises in Pudong's Lujiazui district directly across the Huangpu River from The Bund." },
  { id: "exp-44", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "How many spheres of different sizes are incorporated into the Oriental Pearl Tower's design?", a: "11", b: "3", ans: "A", fact: "Beyond its two largest globes, the design features 11 spheres in total inspired by a Tang Dynasty poem." },
  { id: "exp-45", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "How tall is Shanghai's Oriental Pearl Tower?", a: "468 m", b: "295 m", ans: "A", fact: "At 468 meters, it was China's tallest structure from 1994 until 2007." },
  { id: "exp-46", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "What museum is located inside the base pedestal of the Oriental Pearl Tower?", a: "Shanghai History Museum", b: "China Art Museum", ans: "A", fact: "The Shanghai Municipal History Museum occupies the ground level of the tower." },
  { id: "exp-47", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "What thrill feature sits at the 259-meter level of the Oriental Pearl Tower?", a: "A transparent glass floor", b: "A bungee jump platform", ans: "A", fact: "Visitors can walk over a 360-degree glass-bottomed sightseeing corridor 259 m above Pudong." },
  { id: "exp-48", official: false, city: "Shanghai", landmark: "Oriental Pearl Tower", q: "Which skyscraper in Shanghai's Pudong skyline is the tallest building in China?", a: "Shanghai Tower", b: "Jin Mao Tower", ans: "A", fact: "The twisting 632-meter Shanghai Tower stands just a short walk from the Oriental Pearl Tower." },

  // Pisa (6)
  { id: "exp-49", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "Why did the Leaning Tower of Pisa begin tilting during construction?", a: "Soft clay and sand soil", b: "An earthquake in 1180", ans: "A", fact: "Its 3-meter-deep foundation rested on soft clay, fine sand, and shells that compressed unevenly." },
  { id: "exp-50", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "In which century did construction on the Leaning Tower of Pisa begin?", a: "12th century (1173)", b: "15th century (1473)", ans: "A", fact: "Work began in 1173 and spanned nearly 200 years due to wars and engineering pauses." },
  { id: "exp-51", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "How many bells sit inside the belfry at the top of the Leaning Tower of Pisa?", a: "7", b: "2", ans: "A", fact: "Its seven bells are tuned to the seven notes of a musical major scale." },
  { id: "exp-52", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "What is the famous piazza around the Leaning Tower of Pisa called?", a: "Piazza dei Miracoli", b: "Piazza San Marco", ans: "A", fact: "Piazza dei Miracoli ('Square of Miracles') is a UNESCO World Heritage Site." },
  { id: "exp-53", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "Which Italian scientist born in Pisa is famously associated with a gravity legend at the tower?", a: "Galileo Galilei", b: "Leonardo da Vinci", ans: "A", fact: "Legend says Galileo dropped spheres of different masses from the tower to prove they fall at the same rate." },
  { id: "exp-54", official: false, city: "Pisa", landmark: "Leaning Tower of Pisa", q: "How did engineers stabilize the tower in the 1990s so it wouldn't topple?", a: "Removed soil from the high side", b: "Filled the hollow center with lead", ans: "A", fact: "Careful under-excavation on the north side reduced the tilt safely by about 44 cm." },

  // Zurich (6)
  { id: "exp-55", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "What is the German name of Zurich's iconic twin-towered cathedral?", a: "Grossmünster", b: "Fraumünster", ans: "A", fact: "Grossmünster ('Great Minster') stands across the river from Fraumünster." },
  { id: "exp-56", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "Which river flows right beside Grossmünster in central Zurich?", a: "Limmat", b: "Danube", ans: "A", fact: "The Limmat flows out of Lake Zurich right through the historic Old Town." },
  { id: "exp-57", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "Which Swiss Reformer preached at Grossmünster starting in 1519?", a: "Huldrych Zwingli", b: "Martin Luther", ans: "A", fact: "Huldrych Zwingli's sermons at Grossmünster sparked the Swiss-German Reformation." },
  { id: "exp-58", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "Which architectural style dominates the main structure of Grossmünster?", a: "Romanesque", b: "Art Nouveau", ans: "A", fact: "Built between ~1100 and 1220, Grossmünster is one of Switzerland's signature Romanesque churches." },
  { id: "exp-59", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "Which medieval emperor is said by legend to have founded Grossmünster?", a: "Charlemagne", b: "Julius Caesar", ans: "A", fact: "Legend claims Charlemagne's horse knelt at the tomb of Zurich's patron saints, inspiring the church." },
  { id: "exp-60", official: false, city: "Zurich", landmark: "Grossmünster Cathedral", q: "Is Zurich the capital city of Switzerland?", a: "No (Bern is the de facto capital)", b: "Yes", ans: "A", fact: "Zurich is Switzerland's largest city and financial hub, while Bern is the federal seat." },

  // Paris (6)
  { id: "exp-61", official: false, city: "Paris", landmark: "Eiffel Tower", q: "For which major event was the Eiffel Tower originally built in 1889?", a: "The World's Fair", b: "The Summer Olympics", ans: "A", fact: "It served as the grand entrance arch to the 1889 Exposition Universelle." },
  { id: "exp-62", official: false, city: "Paris", landmark: "Eiffel Tower", q: "What metal is the Eiffel Tower primarily constructed from?", a: "Wrought (puddled) iron", b: "Aluminum", ans: "A", fact: "Over 7,300 tonnes of puddled wrought iron are held together by 2.5 million rivets." },
  { id: "exp-63", official: false, city: "Paris", landmark: "Eiffel Tower", q: "What happens to the Eiffel Tower's height on hot summer days?", a: "It grows up to ~15 cm taller", b: "It shrinks slightly", ans: "A", fact: "Thermal expansion causes the iron lattice to expand noticeably in summer heat." },
  { id: "exp-64", official: false, city: "Paris", landmark: "Eiffel Tower", q: "How often is the Eiffel Tower repainted to protect it from rust?", a: "About every 7 years", b: "Every 30 years", ans: "A", fact: "Repainting uses roughly 60 tonnes of paint applied by hand." },
  { id: "exp-65", official: false, city: "Paris", landmark: "Eiffel Tower", q: "What saved the Eiffel Tower from being dismantled after its 20-year permit expired?", a: "Its value as a radio antenna", b: "A royal decree", ans: "A", fact: "Gustave Eiffel installed radio and telegraph equipment at the top, making it strategically vital." },
  { id: "exp-66", official: false, city: "Paris", landmark: "Eiffel Tower", q: "Roughly how tall is the Eiffel Tower today including its broadcast antennas?", a: "330 m", b: "210 m", ans: "A", fact: "Originally 300 m tall, a 2022 radio antenna upgrade brought its tip to 330 meters." },

  // Cologne (6)
  { id: "exp-67", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "How many centuries elapsed between Cologne Cathedral's start (1248) and completion (1880)?", a: "Over 6 centuries", b: "About 1 century", ans: "A", fact: "Work halted around 1560 and resumed in the 19th century using the original medieval plans." },
  { id: "exp-68", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "How tall are the twin spires of Cologne Cathedral?", a: "157 m", b: "95 m", ans: "A", fact: "When finished in 1880, its 157-meter spires made it the tallest building in the world for four years." },
  { id: "exp-69", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "Which major European river runs just steps from Cologne Cathedral?", a: "Rhine River", b: "Elbe River", ans: "A", fact: "Cologne (Köln) is one of the oldest and largest cities on the Rhine." },
  { id: "exp-70", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "What famous medieval golden reliquary is housed inside Cologne Cathedral?", a: "Shrine of the Three Kings", b: "Crown of Charlemagne", ans: "A", fact: "The triple sarcophagus is traditionally believed to hold the relics of the Biblical Magi." },
  { id: "exp-71", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "Which famous type of fragrance gets its name from the city of Cologne?", a: "Eau de Cologne", b: "Chanel No. 5", ans: "A", fact: "Perfumer Johann Maria Farina created Eau de Cologne ('Water of Cologne') there in 1709." },
  { id: "exp-72", official: false, city: "Cologne", landmark: "Cologne Cathedral", q: "What is the cathedral's name in German?", a: "Kölner Dom", b: "Berliner Dom", ans: "A", fact: "Kölner Dom is Germany's most visited landmark." },

  // Amsterdam (6)
  { id: "exp-73", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "Besides grinding grain, what crucial job did historic Dutch windmills do?", a: "Pumping water off low land", b: "Generating city electricity", ans: "A", fact: "Drainage mills pumped water out of low-lying polders to create dry farmland and towns." },
  { id: "exp-74", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "Which river gives Amsterdam its name?", a: "Amstel River", b: "Rhine River", ans: "A", fact: "Amsterdam began in the 12th century as a dam built across the Amstel ('Amstelredamme')." },
  { id: "exp-75", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "Which famous UNESCO Dutch village is renowned for its row of 19 historic windmills?", a: "Kinderdijk", b: "Rotterdam Port", ans: "A", fact: "Built around 1740, Kinderdijk's 19 windmills form the largest surviving concentration in the Netherlands." },
  { id: "exp-76", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "Which vehicle famously outnumbers human residents in Amsterdam?", a: "Bicycles", b: "Trams", ans: "A", fact: "Amsterdam is home to more bicycles than people, with hundreds of kilometers of dedicated bike paths." },
  { id: "exp-77", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "What historic wooden windmill in Amsterdam sits right next to a famous craft brewery?", a: "De Gooyer", b: "Moulin Rouge", ans: "A", fact: "De Gooyer is the tallest wooden windmill in the Netherlands and sits beside Brouwerij 't IJ." },
  { id: "exp-78", official: false, city: "Amsterdam", landmark: "Dutch Windmill", q: "How did Dutch millers traditionally signal joyful or sad news using a windmill's sails?", a: "By the resting angle of the sails", b: "By painting the sails", ans: "A", fact: "Stopping the sails just before vertical signaled joy (a birth/wedding); just past vertical signaled mourning." },

  // London (6)
  { id: "exp-79", official: false, city: "London", landmark: "Big Ben", q: "Strictly speaking, what does 'Big Ben' refer to?", a: "The Great Bell inside the tower", b: "The clock's hour hand", ans: "A", fact: "The bell weighs about 13.7 tonnes; the tower itself is Elizabeth Tower." },
  { id: "exp-80", official: false, city: "London", landmark: "Big Ben", q: "In what year was the clock tower renamed 'Elizabeth Tower'?", a: "2012", b: "1952", ans: "A", fact: "It was renamed in 2012 to mark Queen Elizabeth II's Diamond Jubilee." },
  { id: "exp-81", official: false, city: "London", landmark: "Big Ben", q: "How do clockmakers fine-tune the timing of Big Ben's giant pendulum?", a: "By adding or removing old pennies", b: "By adjusting a digital quartz chip", ans: "A", fact: "Placing a single pre-decimal penny on the pendulum speeds the clock up by 0.4 seconds per day." },
  { id: "exp-82", official: false, city: "London", landmark: "Big Ben", q: "In which year did the Big Ben clock first start keeping time?", a: "1859", b: "1776", ans: "A", fact: "The Great Clock started ticking on May 31, 1859." },
  { id: "exp-83", official: false, city: "London", landmark: "Big Ben", q: "How many clock faces does Elizabeth Tower have?", a: "4", b: "2", ans: "A", fact: "Each of its four iron-and-opal-glass dials measures 7 meters across." },
  { id: "exp-84", official: false, city: "London", landmark: "Big Ben", q: "Elizabeth Tower stands at the north end of which famous London building?", a: "Palace of Westminster", b: "Buckingham Palace", ans: "A", fact: "The Palace of Westminster houses the UK Parliament right on the north bank of the River Thames." },

  // Toronto (6)
  { id: "exp-85", official: false, city: "Toronto", landmark: "CN Tower", q: "What did the letters 'CN' in CN Tower originally stand for?", a: "Canadian National (Railway)", b: "Central North", ans: "A", fact: "Canadian National Railway built the tower to solve broadcast interference from downtown skyscrapers." },
  { id: "exp-86", official: false, city: "Toronto", landmark: "CN Tower", q: "How tall is Toronto's CN Tower?", a: "553.3 m", b: "380 m", ans: "A", fact: "It held the record as the world's tallest freestanding structure for 32 years (1975–2007)." },
  { id: "exp-87", official: false, city: "Toronto", landmark: "CN Tower", q: "In what year did the CN Tower officially open to the public?", a: "1976", b: "1991", ans: "A", fact: "The tower opened on June 26, 1976, and quickly became Toronto's defining symbol." },
  { id: "exp-88", official: false, city: "Toronto", landmark: "CN Tower", q: "What is the CN Tower's outdoor hands-free ledge walk at 356 meters called?", a: "EdgeWalk", b: "CloudStep", ans: "A", fact: "EdgeWalk lets tethered visitors lean right out over Toronto from the main pod's outer roof." },
  { id: "exp-89", official: false, city: "Toronto", landmark: "CN Tower", q: "Which Great Lake sits directly south of the CN Tower?", a: "Lake Ontario", b: "Lake Superior", ans: "A", fact: "On clear days, you can even see the mist of Niagara Falls across Lake Ontario." },
  { id: "exp-90", official: false, city: "Toronto", landmark: "CN Tower", q: "About how many steps are in the CN Tower's internal emergency staircase (used for charity climbs)?", a: "1,776 steps", b: "650 steps", ans: "A", fact: "Climbing all 1,776 steps to the main observation level is a beloved Toronto charity challenge." },

  // New York (6)
  { id: "exp-91", official: false, city: "New York", landmark: "Empire State Building", q: "How many stories tall is the Empire State Building?", a: "102", b: "78", ans: "A", fact: "Visitors can take elevators up to observation decks on both the 86th and 102nd floors." },
  { id: "exp-92", official: false, city: "New York", landmark: "Empire State Building", q: "What was the Empire State Building's tall rooftop spire originally envisioned for?", a: "A mooring mast for airships", b: "A lighthouse beacon", ans: "A", fact: "Developers imagined transatlantic dirigibles docking at the top, though high winds proved it impractical." },
  { id: "exp-93", official: false, city: "New York", landmark: "Empire State Building", q: "On which famous Manhattan avenue is the Empire State Building located?", a: "Fifth Avenue", b: "Wall Street", ans: "A", fact: "Its official address is 350 Fifth Avenue between 33rd and 34th Streets." },
  { id: "exp-94", official: false, city: "New York", landmark: "Empire State Building", q: "In what year did the Empire State Building open?", a: "1931", b: "1919", ans: "A", fact: "President Herbert Hoover remotely switched on the building's lights on May 1, 1931." },
  { id: "exp-95", official: false, city: "New York", landmark: "Empire State Building", q: "What is the total height of the Empire State Building to the tip of its antenna?", a: "443 m", b: "312 m", ans: "A", fact: "Its roof sits at 381 m and the iconic spire/antenna extends it to 443.2 meters." },
  { id: "exp-96", official: false, city: "New York", landmark: "Empire State Building", q: "Which classic 1933 monster movie famously featured the Empire State Building in its climax?", a: "King Kong", b: "Godzilla", ans: "A", fact: "King Kong climbed the two-year-old skyscraper in the 1933 film's legendary finale." },

  // 4 Cross-City World Trivia Bonus Questions (bringing total to 16 official + 100 expanded = 116!)
  { id: "exp-97", official: false, city: "World", landmark: "Fortune Quest Bonus", q: "Which of these two Fortune Quest cities lies in the Southern Hemisphere?", a: "Rio de Janeiro", b: "Kuala Lumpur", ans: "A", fact: "Rio de Janeiro is at 22.9° South, whereas Kuala Lumpur sits just north of the Equator at 3.1° North." },
  { id: "exp-98", official: false, city: "World", landmark: "Fortune Quest Bonus", q: "Which of these two Fortune Quest landmarks is taller?", a: "Burj Khalifa (828 m)", b: "CN Tower (553 m)", ans: "A", fact: "Dubai's Burj Khalifa towers 275 meters higher than Toronto's CN Tower." },
  { id: "exp-99", official: false, city: "World", landmark: "Fortune Quest Bonus", q: "Which of these two Fortune Quest landmarks was completed first?", a: "Leaning Tower of Pisa", b: "Eiffel Tower", ans: "A", fact: "Pisa's bell tower was completed in the 14th century—more than 500 years before the 1889 Eiffel Tower." },
  { id: "exp-100", official: false, city: "World", landmark: "Fortune Quest Bonus", q: "Which of these two Fortune Quest landmarks is a twin-tower structure?", a: "Petronas Towers", b: "Oriental Pearl Tower", ans: "A", fact: "Kuala Lumpur's Petronas Towers are twin 88-story skyscrapers linked by a skybridge." }
];

export const ALL_QA = [...OFFICIAL_QA, ...EXPANDED_QA];

// Concise official EGM01 rules reference (from 49.1EGM01.101) + Turn Example & Card FAQ
export const RULES_SECTIONS = [
  {
    title: "How a Turn Works (Example)",
    items: [
      "1. Before Spinning (Optional): You may play 1 secret Item card (max 1/turn, ONLY before spinning). Example: Minh holds his Split card for later.",
      "2. Spin & Move: Spin the 1–6 steel-ball wheel → lands on 4. Move 4 spaces clockwise. (Passing or landing on GO immediately pays +$200 + 1 Item card.)",
      "3. Resolve the Square: Unowned city (e.g. Shanghai $400) → buy at $400 OR decline for an immediate 50% open auction ($200 start). Opponent's city → pay rent (free if they forget before the next spin!). Function square → resolve Chance/Event/Item/Q&A. Special zone → Shop ($100), Airport ($150), or Prison.",
      "4. Anytime Actions (Optional): Build/sell houses or Landmarks on full unmortgaged color sets, mortgage/redeem, or trade with other players.",
      "5. End Turn: Play passes to the player on your left."
    ]
  },
  {
    title: "Setup & Starting Cash ($2,000)",
    items: [
      "Each player starts with $2,000 (5×$1, 1×$5, 2×$10, 1×$20, 3×$50, 3×$100, 3×$500) and 2 secret Item cards.",
      "Shuffle Item, Chance, Event, and Q&A piles face down on the board; place 1 steel ball in the 1–6 wheel.",
      "Spin to decide turn order: highest number goes first, then clockwise (to your left)."
    ]
  },
  {
    title: "Buying, Auctions & Rent",
    items: [
      "Land on an unowned plot: buy at listed price, OR it immediately goes to an open auction.",
      "Auction starts at 50% of selling price ($1 min increment, free bidding). No bids = stays with Bank.",
      "Own both cities of a color = rent doubles, and you may build houses & landmarks.",
      "Missed Rent Rule: if the owner doesn't claim rent before the next player spins, it is free!"
    ]
  },
  {
    title: "Special Zones & Prison (Desert Island)",
    items: [
      "Starting Point (GO): pass or land → collect $200 from Bank + draw 1 Item card.",
      "Shop: pay $100 to draw 1 card from whichever of the 4 decks you choose.",
      "Airport: pay $150 to fly directly to any plot (direct trip—no GO reward).",
      "Desert Island (Prison): turn ends immediately. You can still collect rent, bid, build, mortgage & trade.",
      "Escape Prison: (1) pay $50 at start of turn, (2) use an Immunity card, or (3) spin a 6 (highest number on the 1–6 wheel; max 3 tries, then mandatory $50 fine and move on your 3rd spin)."
    ]
  },
  {
    title: "Function Areas (4 Card Decks)",
    items: [
      "Chance: resolve immediately, then return to bottom of pile.",
      "Event: place face up; ongoing effects last until the next Event card appears.",
      "Item: keep secret; max 1 Item card per turn, ONLY before the start of your turn (except Immunity).",
      "Q&A: correct answer wins $100 from Bank; wrong answer has no penalty."
    ]
  },
  {
    title: "Building, Landmarks & Trading",
    items: [
      "Must own ALL unmortgaged properties of a color before building (Build / Build Crew cards also require this).",
      "Build evenly: both cities need Level 1 before either builds Level 2; both need Level 2 before a Level 3 Landmark.",
      "Landmark upgrade: return houses to Bank and press landmark tile. Do not press multiple buildings at once.",
      "Trading: sell all buildings of that color back to Bank first. Mortgaged plots can be traded; new owner must immediately redeem (+10%) or pay 10% mortgage value to retain."
    ]
  },
  {
    title: "Raising Funds, Mortgaging & Bankruptcy",
    items: [
      "Sell landmarks/buildings back to Bank at half cost, level by level (landmark drops to Level 2).",
      "Mortgage: sell all buildings on plot first, flip deed face down for mortgage value. Redeem for mortgage + 10%.",
      "Mortgaged plots collect no rent, but unmortgaged partner plots still keep doubled color-set rent.",
      "Bankruptcy to player: hand over mortgaged properties + Item cards (new owner redeems or pays 10%). Bankruptcy to Bank: return all plots (mortgages canceled) → immediate auction."
    ]
  },
  {
    title: "Card & Rule Clarifications (FAQ)",
    items: [
      "Immunity (Item): The ONE timing exception — playable reactively anytime to block a negative Item, Chance, or Event targeting you (or leave Prison). Does NOT block normal rent.",
      "Build (+2) & Build Crew (+1): Free upgrade (capped at Level 3 Landmark) on a full unmortgaged color set; overrides even-building on the chosen plot.",
      "Relocation (Item): Swap 1 of your plots with 1 opponent's plot (must own ≥1 plot). Any buildings on those plots are sold back to the Bank at half price by their original owner first.",
      "Clearance Sale & Demolish vs. Earthquake/Demolition: Only affect buildings (never land ownership). Clearance Sale & Demolish can drop all the way to Lvl 0 (bare land); Earthquake & Demolition stop at Min 1. Adjacent cities = any two neighboring city plots along the board (same or different color).",
      "Loot Item (Item): Blind random draw — target fans their Item cards face down and you pick 1 (cannot target a player with 0 Item cards).",
      "Swap & Lucky Turn (Item): Both played BEFORE spinning. Swap cannot target someone in Prison; you spin from your new spot without triggering it first. Lucky Turn acts as a pre-spin shield (left active neighbor pays rent if you owe any this turn).",
      "Big Spender, Robin Hood & Aid the Poor: Big Spender costs $200 (2× Shop) for 1 Item card. Robin Hood & Aid the Poor check cash balance; ties are chosen by the drawer; if you are sole richest/poorest, target the next richest/poorest player.",
      "Instant Events, Teleports & Take Back: Instant Events (Travel/Shopping/Lucky/Quiz Day, Earthquake, Snitch) fire once immediately, then stay face up replacing ongoing Events. Direct teleports & moving backwards (Take Back) never award GO."
    ]
  },
  {
    title: "Hardware & Speed-up Tips",
    items: [
      "Power on: press all 16 landmark buildings down first, then plug in USB-C (5V ≥ 1000mA).",
      "Malfunctioning light: press that building down and hold for 3 seconds, then release.",
      "Speed-up rules: no custom rules, mandatory auction when declining to buy, no lending money, no rent waivers."
    ]
  }
];
