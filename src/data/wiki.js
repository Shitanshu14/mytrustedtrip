// Picks a Wikipedia photo title from the words in a day or highlight. First match wins.
const KEYS = [["Dal Lake","Dal Lake"],["shikara","Dal Lake"],["Gulmarg","Gulmarg"],["Sonmarg","Sonamarg"],["Pahalgam","Pahalgam"],["Betaab","Betaab Valley"],["Mughal","Shalimar Bagh, Srinagar"],["Srinagar","Srinagar"],
["City Palace and Jagdish","City Palace, Udaipur"],["Sajjangarh","Monsoon Palace"],["Pichola","Lake Pichola"],["Udaipur","Udaipur"],["Amber","Amber Fort"],["Mehrangarh","Mehrangarh"],["Jodhpur","Jodhpur"],["Jaipur","Hawa Mahal"],
["Cellular","Cellular Jail"],["Elephant Beach","Swaraj Dweep"],["Radhanagar","Radhanagar Beach"],["Neil","Shaheed Dweep"],["Port Blair","Port Blair"],
["Aguada","Fort Aguada"],["Old Goa","Basilica of Bom Jesus"],["Palolem","Palolem Beach"],["Colva","Colva"],["Agonda","Agonda"],
["Kochi","Fort Kochi"],["Tea gardens and view","Munnar"],["Munnar","Munnar"],["Periyar","Periyar National Park"],["Thekkady","Thekkady"],["Alleppey","Kerala backwaters"],["backwater","Kerala backwaters"],
["Hadimba","Hidimba Devi Temple"],["Solang","Solang Valley"],["Manali","Manali, Himachal Pradesh"],["Jakhu","Jakhu Temple"],["Shimla","Shimla"],["Takdah","Takdah"],["Chatakpur","Darjeeling"],
["Tsomgo","Tsomgo Lake"],["Yumthang","Yumthang Valley"],["Lachung","Lachung"],["Gangtok","Gangtok"],
["Kashi Vishwanath","Kashi Vishwanath Temple"],["Ram Mandir","Ram Mandir"],["Hanuman Garhi","Hanuman Garhi Temple"],["Varanasi","Varanasi"],["Sangam","Triveni Sangam"],["Ayodhya","Ayodhya"],["Prayagraj","Prayagraj"]];
export const wikiFor = (text, fallback = "") => KEYS.find(([k]) => text.toLowerCase().includes(k.toLowerCase()))?.[1] || fallback;
