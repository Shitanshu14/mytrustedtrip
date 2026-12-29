// Fills empty photo cards with the lead image of a Wikipedia article (free-licence images only).
// Add your own photo to a card and it takes priority over this.
const MAP = {
  "Shikara ride on Dal Lake":"Dal Lake",
  "Gondola at Gulmarg":"Gulmarg",
  "Riverside walks in Pahalgam":"Pahalgam",
  "Fort Aguada":"Fort Aguada",
  "Basilica of Bom Jesus":"Basilica of Bom Jesus",
  "Quiet southern beaches":"Palolem Beach",
  "Amber Fort":"Amber Fort",
  "Mehrangarh Fort":"Mehrangarh",
  "Lake Pichola":"Lake Pichola",
  "Cellular Jail":"Cellular Jail",
  "Radhanagar Beach":"Radhanagar Beach",
  "Snorkelling at Elephant Beach":"Swaraj Dweep",
  "Hadimba Temple":"Hidimba Devi Temple",
  "Solang Valley":"Solang Valley",
  "Old Manali cafés":"Manali, Himachal Pradesh",
  "Munnar tea estates":"Munnar",
  "Periyar at Thekkady":"Periyar National Park",
  "Alleppey backwaters":"Kerala backwaters",
  "Tsomgo Lake":"Tsomgo Lake",
  "Rumtek Monastery":"Rumtek Monastery",
  "Yumthang Valley":"Yumthang Valley",
 "Kashmir":"Dal Lake","Goa":"Palolem Beach","Rajasthan":"Hawa Mahal","Andaman":"Cellular Jail","Manali":"Manali, Himachal Pradesh","Kerala":"Kerala backwaters","Sikkim":"Tsomgo Lake",
 "Srinagar, Pahalgam":"Pahalgam","Udaipur":"Lake Pichola","Port Blair, Havelock":"Swaraj Dweep","North and South Goa":"Calangute","Munnar, Thekkady, Alleppey":"Munnar",
 "Srinagar, Gulmarg, Sonmarg":"Gulmarg","Port Blair, Havelock, Neil":"Shaheed Dweep","Jaipur, Jodhpur, Udaipur":"Mehrangarh","Shimla":"Shimla","Takdah, Chatakpur":"Darjeeling",
 "Gangtok, Lachung":"Yumthang Valley","South Goa":"Palolem Beach",
 "Hanuman Garhi":"Hanuman Garhi Temple","Saryu Ghat & Ram ki Paidi":"Sarayu","Nageshwarnath Temple":"Nageshwarnath Temple","Local meals":"Thali",
 "Sankat Mochan & Kal Bhairav":"Sankat Mochan Hanuman Temple","Kashi lanes & food":"Varanasi"
};
const boxes = [...document.querySelectorAll(".ph")].map((el) => [el, MAP[el.querySelector("span")?.textContent.trim()] || (el.closest(".st-s") && el.querySelector("span")?.textContent.trim())]).filter(([, t]) => t);
if (boxes.length) {
  const titles = [...new Set(boxes.map(([, t]) => t))];
  fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=960&pilimit=50&titles=" + encodeURIComponent(titles.join("|")))
    .then((r) => r.json()).then(({ query: q }) => {
      const moved = Object.fromEntries([...(q.normalized || []), ...(q.redirects || [])].map((x) => [x.from, x.to]));
      const pages = Object.values(q.pages);
      boxes.forEach(([el, t]) => {
        let name = t; while (moved[name]) name = moved[name];
        const src = pages.find((p) => p.title === name)?.thumbnail?.source;
        if (!src) return;
        const add = () => {
          if (el.querySelector("img")) return;
          const img = new Image(); img.src = src; img.alt = name; img.title = "Photo: Wikipedia / Wikimedia Commons, " + name; img.className = "on"; img.loading = "lazy";
          el.prepend(img);
        };
        const own = el.querySelector("img");
        if (!own || (own.complete && !own.naturalWidth)) { own?.remove(); add(); }
        else own.addEventListener("error", () => { own.remove(); add(); });
      });
    }).catch(() => {});
}
