// base = reference rate per person in rupees. Website shows base + MARGIN. Change rates here.
export const MARGIN = 0.2;
export const sell = (base) => Math.round(base * (1 + MARGIN));
// [name, from-rate]
export const PLACES = [["Kashmir",17500],["Goa",5500],["Rajasthan",8999],["Andaman",9999],["Manali",3000],["Kerala",21999],["Sikkim",38999]];
// [name, type, nights, rate, route]
export const TOURS = [
 ["Kashmir Honeymoon","Honeymoon",5,21000,"Srinagar, Pahalgam"],
 ["Udaipur for Two","Honeymoon",4,23999,"Udaipur"],
 ["Andaman Island Escape","Honeymoon",3,19999,"Port Blair, Havelock"],
 ["Goa Family Beach Holiday","Family",5,23500,"North and South Goa"],
 ["Kerala Family Trail","Family",7,46900,"Munnar, Thekkady, Alleppey"],
 ["Kashmir Family Tour","Family",5,18500,"Srinagar, Gulmarg, Sonmarg"],
 ["Andaman Family Holiday","Family",4,28000,"Port Blair, Havelock, Neil"],
 ["Rajasthan Family Tour","Family",7,42000,"Jaipur, Jodhpur, Udaipur"],
 ["Rajasthan Palace Stays","Luxury",5,175000,"Jaipur, Jodhpur, Udaipur"],
 ["Manali Escape","Mountain",4,28999,"Manali"],
 ["Shimla Weekend","Mountain",1,12500,"Shimla"],
 ["Darjeeling Offbeat","Mountain",4,17999,"Takdah, Chatakpur"],
 ["North Sikkim Snow","Mountain",4,38999,"Gangtok, Lachung"],
 ["South Goa Break","Beach",4,8899,"South Goa"]
];
