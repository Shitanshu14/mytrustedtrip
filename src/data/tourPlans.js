// Sample day-wise plans, one per tour in india.js. "|" separates days. Edit freely.
const raw = {
"Kashmir Honeymoon":"Arrive in Srinagar, evening shikara ride on Dal Lake|Mughal Gardens and old city|Drive to Pahalgam|Betaab and Aru valleys|Return to Srinagar, houseboat stay|Departure",
"Udaipur for Two":"Arrive in Udaipur, sunset by Lake Pichola|City Palace and Jagdish Temple|Sajjangarh Fort and Fateh Sagar Lake|Free day for cafés and old-city walks|Departure",
"Andaman Island Escape":"Arrive in Port Blair, Cellular Jail|Ferry to Havelock, Radhanagar Beach|Elephant Beach and leisure|Return to Port Blair and departure",
"Goa Family Beach Holiday":"Arrive and relax on the beach|North Goa: Aguada Fort and Calangute|Old Goa churches and Panaji|South Goa: Colva and Palolem|Free day for water activities|Departure",
"Kerala Family Trail":"Arrive in Kochi, Fort Kochi walk|Drive to Munnar|Tea gardens and viewpoints|Drive to Thekkady|Periyar and spice plantation|Drive to Alleppey, backwater stay|Leisure by the backwaters|Departure from Kochi",
"Kashmir Family Tour":"Arrive in Srinagar, shikara ride|Gulmarg day trip|Sonmarg day trip|Mughal Gardens|Free day and local shopping|Departure",
"Andaman Family Holiday":"Arrive in Port Blair, Cellular Jail|Ferry to Havelock, Radhanagar Beach|Ferry to Neil Island|Neil beaches, return to Port Blair|Departure",
"Rajasthan Family Tour":"Arrive in Jaipur|Amber Fort, City Palace, Hawa Mahal|Drive to Jodhpur|Mehrangarh Fort and Jaswant Thada|Drive to Udaipur|City Palace and Lake Pichola|Sajjangarh and free evening|Departure",
"Rajasthan Palace Stays":"Arrive in Jaipur, palace-hotel check-in|Amber Fort and City Palace|Drive to Jodhpur|Mehrangarh Fort, drive to Udaipur|Lake Pichola and City Palace|Departure",
"Manali Escape":"Arrive in Manali, Mall Road|Hadimba Temple and Old Manali|Solang Valley|Kullu or Naggar day trip|Departure",
"Shimla Weekend":"Arrive in Shimla, The Ridge and Mall Road|Jakhu Temple and departure",
"Darjeeling Offbeat":"Arrive and drive to Takdah|Tea gardens and village walk|Drive to Chatakpur|Forest walk and sunrise viewpoint|Departure",
"North Sikkim Snow":"Arrive in Gangtok|Tsomgo Lake (permit and weather dependent)|Drive to Lachung|Yumthang Valley, return to Gangtok|Departure",
"South Goa Break":"Arrive, evening at Colva|Palolem Beach|Cabo de Rama Fort and Agonda|Free beach day|Departure"
};
export const slugOf = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const TOUR_PLANS = Object.fromEntries(Object.entries(raw).map(([n, d]) => [n, d.split("|")]));
