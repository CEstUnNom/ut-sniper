// ==UserScript==
// @name        UT Sniper
// @version     4.3.5
// @author      CEstUnNom & Claude (Anthropic)
// @description Autobuyer / sniping bot for the EA FC 27 Ultimate Team web app: snipe, bids, auto-listing, FUT Gallery completion. Never modifies EA screens (Paletools compatible). English, French, Spanish.
// @description:fr Autobuyer / sniper pour le web app EA FC 27 Ultimate Team : snipe, enchères, revente automatique, complétion de la Galerie FUT. Ne modifie jamais les écrans EA (compatible Paletools).
// @description:es Autobuyer / sniper para la web app de EA FC 27 Ultimate Team: snipe, pujas, reventa automática, completado de la Galería FUT. Nunca modifica las pantallas de EA (compatible con Paletools).
// @homepageURL https://github.com/CEstUnNom/ut-sniper
// @supportURL  https://github.com/CEstUnNom/ut-sniper/issues
// @updateURL   https://raw.githubusercontent.com/CEstUnNom/ut-sniper/main/ut-sniper.user.js
// @downloadURL https://raw.githubusercontent.com/CEstUnNom/ut-sniper/main/ut-sniper.user.js
// @license     MIT
// @match       https://www.ea.com/*/ea-sports-fc/ultimate-team/web-app*
// @match       https://www.ea.com/ea-sports-fc/ultimate-team/web-app*
// @match       https://www.futbin.com/*
// @match       https://signin.ea.com/*
// @namespace   ut-sniper.local
// @run-at      document-start
// @sandbox     JavaScript
// @inject-into page
// @grant       GM_xmlhttpRequest
// @grant       GM_getValue
// @grant       GM_setValue
// @grant       unsafeWindow
// @connect     ea.com
// @connect     futbin.com
// @connect     www.futbin.com
// @connect     fut.gg
// @connect     r2.fut.gg
// @connect     discord.com
// @connect     discordapp.com
// @connect     api.telegram.org
// ==/UserScript==
(() => {
  "use strict";
  // ======================================================================
  // DONNÉES DE LA GALERIE FUT : à mettre à jour à chaque nouvelle saison ou nouvelle rubrique.
  // GAL_CATS : rubriques (grands championnats) ; GAL_SETS : [id collection, nom, id club, cartes requises,
  //   type, rubrique, [[palier, score, jetons], ...]] ; GAL_TAGS : bonus de la galerie.
  // GAL_RSETS : raretés, [id, nom, cartes requises, règle, paliers] ; règle : icon, hero, totw, holo ou
  //   name:<texte contenu dans le nom de la rareté fut.gg>. Les cartes sont lues sur fut.gg puis dans le web app EA.
  // GX_LEAGUES / GX_SETS : autres ligues, [id club, nom, ligue, [scores D..S], [jetons D..S]].
  // Sources : pages fut.gg des clubs et des raretés, données Paletools 27.2.1 (relevé du 20/12/2026).
  // ======================================================================
  const UTS_DATA = {
    GAL_CATS: {"5": "Premier League / Barclays WSL", "1": "LALIGA EA SPORTS / Liga F Moeve", "4": "Bundesliga / Frauen-Bundesliga", "2": "Ligue 1 McDonald's / Arkema PL", "3": "Serie A Enilive", "8": "ROSHN Saudi League", "10": "MLS", "9": "National Women's Soccer League", "7": "Rarities", "11": "Liga Portugal", "12": "Trendyol Süper Lig", "13": "Liga BBVA MX"},
    GAL_LEAGUES: {"13": "Premier League", "2216": "Barclays WSL", "16": "Ligue 1 McDonald's", "2218": "Arkema PL", "53": "LALIGA EA SPORTS", "2222": "Liga F Moeve", "31": "Serie A Enilive", "19": "Bundesliga", "2215": "Frauen-Bundesliga", "350": "ROSHN Saudi Pro League", "39": "MLS", "2221": "NWSL", "308": "Liga Portugal", "68": "Trendyol Süper Lig", "341": "Liga BBVA MX"},
    GAL_TAGS: [["Same Nation",[["MAX_COUNT_ALL_SAME","NATION",["0"]]],[[5,1],[10,2],[20,4]]],["Different Nation",[["COUNT_DIFF","NATION",["0"]]],[[5,1],[10,2],[20,4]]],["Same Club",[["MAX_COUNT_ALL_SAME","CLUB",["0"]]],[[5,1],[10,2],[20,4]]],["Different Club",[["COUNT_DIFF","CLUB",["0"]]],[[5,1],[10,2],[20,4]]],["Same League",[["MAX_COUNT_ALL_SAME","LEAGUEID",["0"]]],[[5,1],[10,2],[20,8]]],["Different League",[["COUNT_DIFF","LEAGUEID",["0"]]],[[5,1],[10,2],[20,4]]],["Bronze",[["COUNT","LEVEL",["bronze"]]],[[5,20],[10,40],[20,80]]],["Silver",[["COUNT","LEVEL",["silver"]]],[[5,15],[10,30],[20,60]]],["Golden",[["COUNT","LEVEL",["gold"]]],[[5,1],[10,2],[20,4]]],["Holographic",[["COUNT_ANY","HYPER_COSMETIC_TYPE",["0","1"]]],[[2,8],[4,12],[6,20]]],["Iconic",[["COUNT","RARE",["12"]]],[[2,10],[4,15],[6,25]]],["Heroic",[["COUNT","RARE",["72"]]],[[2,8],[4,12],[6,20]]],["TOTW",[["COUNT","RARE",["3"]]],[[3,4],[6,8],[10,15]]],["First Owner",[["COUNT","FIRST_OWNED",["1"]]],[[5,150],[10,300],[20,500]]],["Hands Only",[["COUNT_ANY","POSSIBLE_POSITIONS",["GK"]]],[[3,3],[6,6],[10,15]]],["Multiples!",[["MAX_COUNT_ALL_SAME","BASE_DEF_ID",["0"]]],[[2,10],[3,15],[4,20]]],["Ambidextrous",[["MIN_COUNT","WEAK_FOOT",["5"]]],[[3,3],[5,6],[10,12]]],["Skilled",[["MIN_COUNT","SKILL_MOVES",["4"]]],[[3,3],[5,6],[10,12]]],["Defensive Wall",[["COUNT_ANY","POSSIBLE_POSITIONS",["RB","CB","LB"]]],[[5,3],[10,6],[15,10]]],["Midfield Control",[["COUNT_ANY","POSSIBLE_POSITIONS",["CDM","RM","CM","LM","CAM"]]],[[5,3],[10,6],[15,10]]],["All out Attack",[["COUNT_ANY","POSSIBLE_POSITIONS",["ST","LW","RW"]]],[[5,3],[10,6],[15,10]]]],
    GAL_SETS: [[30,"Arsenal",1,20,1,5,[["D",10,0],["C",110000,0],["B",700000,50],["A",1300000,70],["S",2500000,100]]],[61,"Aston Villa",2,15,1,5,[["D",10,0],["C",9000,0],["B",40000,30],["A",80000,50],["S",150000,75]]],[76,"Birmingham City",88,15,2,5,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[22,"Bournemouth",1943,15,0,5,[["D",10,0],["C",1600,0],["B",2800,8],["A",4200,10],["S",5900,20]]],[17,"Brentford",1925,15,0,5,[["D",10,0],["C",1400,0],["B",2700,8],["A",4000,10],["S",5700,20]]],[26,"Brighton & Hove Albion",1808,15,1,5,[["D",10,0],["C",4000,0],["B",13000,15],["A",23500,25],["S",42500,40]]],[14,"Charlton",89,15,2,5,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[94,"Chelsea",5,20,1,5,[["D",10,0],["C",50000,0],["B",600000,50],["A",900000,70],["S",1500000,100]]],[71,"Coventry City",1800,15,0,5,[["D",10,0],["C",400,0],["B",1100,8],["A",1700,10],["S",2400,20]]],[85,"Crystal Palace",1799,15,0,5,[["D",10,0],["C",3000,0],["B",27500,15],["A",30000,25],["S",35000,40]]],[56,"Everton",7,15,1,5,[["D",10,0],["C",3000,0],["B",15000,15],["A",22500,25],["S",36000,40]]],[54,"Fulham",144,15,0,5,[["D",10,0],["C",1500,0],["B",2700,8],["A",4000,10],["S",5700,20]]],[45,"Hull City",1952,15,0,5,[["D",10,0],["C",400,0],["B",700,8],["A",1100,10],["S",1500,20]]],[6,"Ipswich Town",94,15,0,5,[["D",10,0],["C",600,0],["B",1400,8],["A",2100,10],["S",3000,20]]],[20,"Leeds United",8,15,0,5,[["D",10,0],["C",1100,0],["B",2300,8],["A",3400,10],["S",4800,20]]],[46,"Liverpool",9,20,1,5,[["D",10,0],["C",60000,0],["B",600000,50],["A",1100000,70],["S",2000000,100]]],[25,"London City Lionesses",132176,15,2,5,[["D",10,0],["C",5000,0],["B",25000,15],["A",31500,25],["S",44000,40]]],[49,"Manchester City",10,20,1,5,[["D",10,0],["C",60000,0],["B",700000,50],["A",1300000,70],["S",2500000,100]]],[44,"Manchester United",11,20,1,5,[["D",10,0],["C",20000,0],["B",300000,50],["A",700000,70],["S",1500000,100]]],[92,"Newcastle United",13,15,0,5,[["D",10,0],["C",11500,0],["B",154000,15],["A",187500,25],["S",250000,40]]],[48,"Nottingham Forest",14,15,0,5,[["D",10,0],["C",2100,0],["B",7200,8],["A",10700,10],["S",15200,20]]],[86,"Sunderland",106,15,0,5,[["D",10,0],["C",2500,0],["B",11000,15],["A",15000,25],["S",22500,40]]],[8,"Tottenham Hotspur",18,15,1,5,[["D",10,0],["C",9000,0],["B",40000,30],["A",100000,50],["S",200000,75]]],[9,"West Ham",19,15,2,5,[["D",10,0],["C",1400,0],["B",2000,5],["A",3200,8],["S",4600,15]]],[16,"Athletic Club",448,15,1,1,[["D",10,0],["C",7000,0],["B",52500,15],["A",79000,25],["S",128000,40]]],[53,"Atlético de Madrid",240,20,1,1,[["D",10,0],["C",20000,0],["B",400000,50],["A",700000,70],["S",1300000,100]]],[12,"CA Osasuna",479,15,0,1,[["D",10,0],["C",1300,0],["B",1800,5],["A",2800,8],["S",4100,15]]],[81,"Celta de Vigo",450,15,0,1,[["D",10,0],["C",1300,0],["B",4600,8],["A",7000,10],["S",9900,20]]],[89,"Costa Adeje Tenerife",116332,15,2,1,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[62,"Deportivo Alavés",463,15,0,1,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1600,15]]],[80,"Elche CF",468,15,0,1,[["D",10,0],["C",500,0],["B",1400,8],["A",2000,10],["S",2900,20]]],[40,"FC Badalona Women",131125,15,2,1,[["D",10,0],["C",600,0],["B",800,5],["A",1200,8],["S",1800,15]]],[68,"FC Barcelona",241,20,1,1,[["D",10,0],["C",170000,0],["B",1200000,50],["A",1800000,70],["S",2800000,100]]],[13,"Getafe CF",1860,15,0,1,[["D",10,0],["C",900,0],["B",1300,5],["A",2000,8],["S",3000,15]]],[11,"Granada CF",110832,15,2,1,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[24,"Levante UD",1853,15,0,1,[["D",10,0],["C",500,0],["B",700,5],["A",1200,8],["S",1700,15]]],[97,"Logroño United",132629,15,2,1,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[35,"Madrid CFF",116334,15,2,1,[["D",10,0],["C",600,0],["B",2400,8],["A",3600,10],["S",5100,20]]],[90,"Malaga CF",573,15,0,1,[["D",10,0],["C",300,0],["B",400,5],["A",700,8],["S",900,15]]],[79,"Real Racing Club",456,15,0,1,[["D",10,0],["C",500,0],["B",600,5],["A",1000,8],["S",1500,15]]],[91,"Rayo Vallecano",480,15,0,1,[["D",10,0],["C",1400,0],["B",2200,8],["A",3300,10],["S",4700,20]]],[41,"RC Deportivo",242,15,0,1,[["D",10,0],["C",500,0],["B",3700,8],["A",5500,10],["S",7800,20]]],[2,"RCD Espanyol",452,15,1,1,[["D",10,0],["C",800,0],["B",1500,8],["A",2300,10],["S",3200,20]]],[96,"Real Betis Balompié",449,15,0,1,[["D",10,0],["C",1900,0],["B",7300,8],["A",10900,10],["S",15400,20]]],[74,"Real Madrid",243,20,1,1,[["D",10,0],["C",70000,0],["B",1000000,50],["A",1400000,70],["S",2100000,100]]],[42,"Real Sociedad",457,15,1,1,[["D",10,0],["C",3500,0],["B",22000,15],["A",37000,25],["S",65000,40]]],[84,"SD Eibar",116331,15,2,1,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[32,"Sevilla FC",481,15,1,1,[["D",10,0],["C",1500,0],["B",4500,15],["A",5500,25],["S",7000,40]]],[69,"Valencia CF",461,15,0,1,[["D",10,0],["C",1300,0],["B",1800,5],["A",2800,8],["S",4100,15]]],[5,"Villarreal CF",483,15,0,1,[["D",10,0],["C",1900,0],["B",3500,8],["A",5300,10],["S",7500,20]]],[65,"Bayer 04 Leverkusen",32,15,1,4,[["D",10,0],["C",9000,0],["B",70000,30],["A",160000,50],["S",325000,75]]],[4,"Borussia Dortmund",22,15,0,4,[["D",10,0],["C",13000,0],["B",150000,30],["A",320000,50],["S",625000,75]]],[31,"Borussia Mönchengladbach",23,15,0,4,[["D",10,0],["C",1100,0],["B",2400,8],["A",3500,10],["S",5000,20]]],[59,"Eintracht Frankfurt",1824,15,1,4,[["D",10,0],["C",9000,0],["B",40000,30],["A",80000,50],["S",150000,75]]],[10,"FC Augsburg",100409,15,0,4,[["D",10,0],["C",800,0],["B",1600,8],["A",2400,10],["S",3500,20]]],[52,"FC Bayern München",115995,20,1,4,[["D",10,0],["C",60000,0],["B",700000,50],["A",1400000,70],["S",2800000,100]]],[15,"FC Köln",31,15,1,4,[["D",10,0],["C",1000,0],["B",1700,8],["A",2500,10],["S",3600,20]]],[73,"1. FC Nürnberg",171,15,2,4,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[64,"FC Union Berlin",1831,15,1,4,[["D",10,0],["C",900,0],["B",1300,5],["A",2000,8],["S",3000,15]]],[33,"FSV Mainz 05",169,15,1,4,[["D",10,0],["C",1000,0],["B",2200,8],["A",3400,10],["S",4800,20]]],[67,"Hamburger SV",28,15,1,4,[["D",10,0],["C",500,0],["B",1000,8],["A",1400,10],["S",2000,20]]],[28,"RB Leipzig",112172,15,1,4,[["D",10,0],["C",7000,0],["B",40000,30],["A",80000,50],["S",175000,75]]],[21,"SC Freiburg",25,15,1,4,[["D",10,0],["C",2000,0],["B",11500,15],["A",18000,25],["S",30000,40]]],[47,"SC Paderborn 07",10030,15,0,4,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[57,"Schalke 04",34,15,0,4,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[38,"SV Elversberg",580,15,0,4,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[19,"TSG Hoffenheim",10029,15,1,4,[["D",10,0],["C",3000,0],["B",10000,30],["A",100000,50],["S",250000,75]]],[37,"VfB Stuttgart",36,15,1,4,[["D",10,0],["C",1500,0],["B",4700,8],["A",7000,10],["S",9900,20]]],[88,"VfL Wolfsburg",115998,15,2,4,[["D",10,0],["C",4000,0],["B",30000,15],["A",46000,25],["S",75000,40]]],[34,"Werder Bremen",38,15,1,4,[["D",10,0],["C",2000,0],["B",5500,15],["A",7500,25],["S",11000,40]]],[75,"AJ Auxerre",57,15,0,2,[["D",10,0],["C",500,0],["B",700,5],["A",1000,8],["S",1500,15]]],[87,"Angers SCO",1530,15,0,2,[["D",10,0],["C",500,0],["B",700,5],["A",1000,8],["S",1500,15]]],[98,"AS Monaco",69,15,0,2,[["D",10,0],["C",1700,0],["B",3100,8],["A",4700,10],["S",6600,20]]],[78,"ESTAC Troyes",294,15,0,2,[["D",10,0],["C",400,0],["B",600,5],["A",1000,8],["S",1400,15]]],[77,"FC Fleury 91",116036,15,2,2,[["D",10,0],["C",1300,0],["B",1900,5],["A",3000,8],["S",4300,15]]],[60,"FC Lorient",217,15,0,2,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1600,15]]],[23,"FC Nantes",116417,15,2,2,[["D",10,0],["C",500,0],["B",700,5],["A",1200,8],["S",1700,15]]],[7,"Le Havre AC",1738,15,1,2,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1600,15]]],[82,"Le Mans FC",1739,15,0,2,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[43,"LOSC Lille",65,15,0,2,[["D",10,0],["C",1300,0],["B",2500,8],["A",3700,10],["S",5200,20]]],[55,"Montpellier Hérault SC",116037,15,2,2,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[1,"OGC Nice",72,15,0,2,[["D",10,0],["C",1200,0],["B",2000,8],["A",3000,10],["S",4200,20]]],[18,"Olympique de Marseille",219,15,1,2,[["D",10,0],["C",6000,0],["B",50000,30],["A",80000,50],["S",150000,75]]],[36,"Olympique Lyonnais",66,15,1,2,[["D",10,0],["C",58000,0],["B",170000,30],["A",400000,50],["S",800000,75]]],[3,"Paris FC",111817,15,1,2,[["D",10,0],["C",5000,0],["B",20000,30],["A",60000,50],["S",125000,75]]],[95,"Paris Saint-Germain",73,20,1,2,[["D",10,0],["C",80000,0],["B",900000,50],["A",1700000,70],["S",3100000,100]]],[51,"RC Strasbourg",131724,15,1,2,[["D",10,0],["C",1500,0],["B",5000,15],["A",6500,25],["S",9500,40]]],[66,"RC Lens",64,15,0,2,[["D",10,0],["C",1000,0],["B",22500,15],["A",38000,25],["S",67000,40]]],[58,"Stade Brestois 29",378,15,0,2,[["D",10,0],["C",700,0],["B",1000,5],["A",1600,8],["S",2300,15]]],[27,"Stade Rennais FC",74,15,0,2,[["D",10,0],["C",1100,0],["B",4700,8],["A",7000,10],["S",9900,20]]],[72,"Toulouse FC",1809,15,1,2,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1600,15]]],[50,"US Saint-Malo",132861,15,2,2,[["D",10,0],["C",300,0],["B",500,5],["A",700,8],["S",1000,15]]],[83,"Bergamo Calcio",115845,15,0,3,[["D",10,0],["C",2200,0],["B",3600,8],["A",5400,10],["S",7600,20]]],[93,"Bologna",189,15,0,3,[["D",10,0],["C",1300,0],["B",2800,8],["A",4100,10],["S",5900,20]]],[39,"Cagliari",1842,15,0,3,[["D",10,0],["C",700,0],["B",1000,5],["A",1500,8],["S",2200,15]]],[63,"Como",1745,15,0,3,[["D",10,0],["C",2000,0],["B",13000,15],["A",15500,25],["S",19500,40]]],[70,"Fiorentina",110374,15,0,3,[["D",10,0],["C",1900,0],["B",5600,8],["A",8400,10],["S",11800,20]]],[123,"Frosinone",111657,15,0,3,[["D",10,0],["C",200,0],["B",320,5],["A",480,8],["S",720,15]]],[126,"Genoa",110556,15,0,3,[["D",10,0],["C",600,0],["B",900,5],["A",1400,8],["S",2000,15]]],[119,"Juventus",45,15,0,3,[["D",10,0],["C",12000,0],["B",60000,30],["A",180000,50],["S",375000,75]]],[110,"SS Lazio",115841,15,0,3,[["D",10,0],["C",2000,0],["B",3400,8],["A",5100,10],["S",7200,20]]],[124,"Lecce",347,15,0,3,[["D",10,0],["C",500,0],["B",800,5],["A",1200,8],["S",1700,15]]],[107,"Lombardia FC",131682,15,0,3,[["D",10,0],["C",41000,0],["B",220000,30],["A",440000,50],["S",825000,75]]],[29,"Milano FC",131681,15,0,3,[["D",10,0],["C",10000,0],["B",180000,30],["A",400000,50],["S",825000,75]]],[105,"Monza",111811,15,0,3,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1700,15]]],[112,"Napoli",48,15,0,3,[["D",10,0],["C",13000,0],["B",180000,30],["A",280000,50],["S",450000,75]]],[125,"Parma",50,15,0,3,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1600,15]]],[104,"Roma",52,15,0,3,[["D",10,0],["C",10000,0],["B",80000,30],["A",160000,50],["S",300000,75]]],[118,"Sassuolo",111974,15,0,3,[["D",10,0],["C",600,0],["B",5100,8],["A",7300,10],["S",9565,20]]],[117,"Torino",54,15,0,3,[["D",10,0],["C",1100,0],["B",1800,8],["A",2700,10],["S",3900,20]]],[106,"Udinese",55,15,0,3,[["D",10,0],["C",500,0],["B",700,5],["A",1200,8],["S",1700,15]]],[101,"Venezia",205,15,0,3,[["D",10,0],["C",500,0],["B",600,5],["A",1000,8],["S",1500,15]]],[192,"Abha",113058,15,0,8,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[129,"Al Ahli",112387,15,0,8,[["D",10,0],["C",1500,0],["B",3500,8],["A",5000,10],["S",7500,20]]],[146,"Al Ettifaq",112096,15,0,8,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[144,"Al Faisaly",112389,15,0,8,[["D",10,0],["C",300,0],["B",400,5],["A",600,8],["S",900,15]]],[154,"Al Fateh",112390,15,0,8,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[143,"Al Fayha",113057,15,0,8,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[160,"Al Hazem",113222,15,0,8,[["D",10,0],["C",300,0],["B",400,5],["A",600,8],["S",900,15]]],[190,"Al Hilal",605,15,0,8,[["D",10,0],["C",3000,0],["B",7500,8],["A",11000,10],["S",15500,20]]],[196,"Al Ittihad",607,15,0,8,[["D",10,0],["C",2500,0],["B",3500,8],["A",5500,10],["S",8000,20]]],[185,"Al Khaleej",112883,15,0,8,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[138,"Al Kholood",131735,15,0,8,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[153,"Al Nassr",112139,15,0,8,[["D",10,0],["C",3000,0],["B",11500,8],["A",17000,10],["S",24000,20]]],[171,"Al Qadsiah",112391,15,0,8,[["D",10,0],["C",1200,0],["B",1700,5],["A",2700,8],["S",4000,15]]],[195,"Al Riyadh",113037,15,0,8,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[149,"Al Shabab",111674,15,0,8,[["D",10,0],["C",500,0],["B",1000,5],["A",1500,8],["S",2500,15]]],[148,"Al Taawoun",112393,15,0,8,[["D",10,0],["C",600,0],["B",800,5],["A",1300,8],["S",1900,15]]],[189,"Diriyah",113224,15,0,8,[["D",10,0],["C",600,0],["B",800,5],["A",1300,8],["S",1900,15]]],[145,"Neom SC",131798,15,0,8,[["D",10,0],["C",500,0],["B",800,5],["A",1200,8],["S",1800,15]]],[179,"Atlanta United",112885,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[188,"Austin FC",114161,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[139,"CF Montréal",111139,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[150,"Charlotte FC",114640,15,0,10,[["D",11,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[191,"Chicago Fire FC",693,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[158,"Colorado Rapids",694,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[169,"Columbus Crew",687,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[167,"D.C. United",688,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[186,"FC Cincinnati",113149,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[152,"FC Dallas",695,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[133,"Houston Dynamo",698,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[162,"Inter Miami CF",112893,15,0,10,[["D",10,0],["C",2000,0],["B",4000,8],["A",5500,10],["S",8000,20]]],[137,"LA Galaxy",697,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[140,"LAFC",112996,15,0,10,[["D",10,0],["C",1000,0],["B",2000,8],["A",3000,10],["S",4000,20]]],[176,"Minnesota United",111138,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[168,"Nashville SC",114162,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[184,"New England Revolution",691,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[163,"New York City FC",112828,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[175,"Orlando City Soccer Club",112606,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[164,"Philadelphia Union",112134,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[141,"Portland Timbers",111140,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[170,"Real Salt Lake",111065,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[156,"New York Red Bulls",689,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[132,"San Diego FC",131439,15,0,10,[["D",18,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[165,"San Jose Earthquakes",111928,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[194,"Seattle Sounders FC",111144,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[166,"Sporting Kansas City",696,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[174,"St. Louis CITY SC",113018,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[135,"Toronto FC",111651,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[147,"Vancouver Whitecaps FC",101112,15,0,10,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[187,"Angel City FC",116311,15,2,9,[["D",10,0],["C",1800,0],["B",2500,5],["A",3750,8],["S",5500,15]]],[157,"Bay Football Club",131477,15,2,9,[["D",10,0],["C",1600,0],["B",2250,5],["A",3500,8],["S",5000,15]]],[177,"Boston Legacy FC",132697,15,2,9,[["D",10,0],["C",1000,0],["B",1250,5],["A",2250,8],["S",3000,15]]],[161,"Chicago Stars FC",116305,15,2,9,[["D",10,0],["C",2700,0],["B",3750,5],["A",6000,8],["S",8750,15]]],[142,"Denver Summit FC",132698,15,2,9,[["D",10,0],["C",2500,0],["B",3500,5],["A",6000,8],["S",8500,15]]],[182,"Gotham FC",116310,15,2,9,[["D",10,0],["C",4000,0],["B",24500,8],["A",37000,10],["S",52500,20]]],[151,"Houston Dash",116306,15,2,9,[["D",10,0],["C",1600,0],["B",2250,5],["A",3500,8],["S",5250,15]]],[178,"Kansas City Current",116309,15,2,9,[["D",10,0],["C",5000,0],["B",16000,8],["A",24000,10],["S",34500,20]]],[180,"North Carolina Courage",116303,15,2,9,[["D",10,0],["C",1100,0],["B",1500,5],["A",2500,8],["S",3500,15]]],[159,"Orlando Pride",116307,15,2,9,[["D",10,0],["C",2700,0],["B",3750,5],["A",6000,8],["S",8750,15]]],[136,"Portland Thorns FC",116302,15,2,9,[["D",10,0],["C",3800,0],["B",5250,5],["A",8250,8],["S",12000,15]]],[131,"Racing Louisville FC",116308,15,2,9,[["D",10,0],["C",1000,0],["B",1250,5],["A",2250,8],["S",3000,15]]],[183,"San Diego Wave FC",116312,15,2,9,[["D",10,0],["C",2200,0],["B",3000,5],["A",4750,8],["S",7000,15]]],[172,"Seattle Reign FC",116300,15,2,9,[["D",10,0],["C",1500,0],["B",2000,5],["A",3250,8],["S",4750,15]]],[130,"Utah Royals FC",131478,15,2,9,[["D",10,0],["C",1000,0],["B",1500,5],["A",2250,8],["S",3250,15]]],[134,"Washington Spirit",116304,15,2,9,[["D",10,0],["C",2500,0],["B",4000,5],["A",5500,8],["S",7500,15]]],[2000234,"SL Benfica",234,15,1,11,[["D",10,0],["C",2000,0],["B",9000,15],["A",14000,25],["S",20000,40]]],[2000236,"FC Porto",236,15,1,11,[["D",10,0],["C",1500,0],["B",5000,8],["A",8000,10],["S",11000,20]]],[2001896,"SC Braga",1896,15,1,11,[["D",10,0],["C",1000,0],["B",2000,8],["A",3500,10],["S",4500,20]]],[2000237,"Sporting CP",237,15,1,11,[["D",10,0],["C",1500,0],["B",5000,8],["A",8000,10],["S",11000,20]]],[2112587,"Académico de Viseu FC",112587,15,1,11,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[2000718,"Estrela Amadora",718,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001888,"Gil Vicente FC",1888,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001891,"Nacional da Madeira",1891,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2114510,"Casa Pia AC",114510,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2000717,"FC Alverca",717,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2112513,"FC Arouca",112513,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2112809,"FC Famalicão",112809,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2010020,"Estoril Praia",10020,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001893,"Marítimo da Madeira",1893,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2000744,"Rio Ave FC",744,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001887,"Vitória SC",1887,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001438,"Santa Clara",1438,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001900,"Moreirense FC",1900,15,1,11,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001878,"CF Cruz Azul",1878,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001032,"CF Monterrey",1032,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001879,"Club América",1879,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2111678,"Club Tijuana",111678,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001882,"Deportivo Toluca FC",1882,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101116,"Atlante FC",101116,15,1,13,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[2101114,"Atlas FC",101114,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2112678,"Atlético de San Luis",112678,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001880,"Club Deportivo Guadalajara",1880,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2110781,"Club León",110781,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101121,"Club Necaxa",101121,15,1,13,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[2110147,"Club Pachuca",110147,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2110152,"Club Puebla",110152,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2110144,"Club Santos Laguna",110144,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001970,"Club Tigres UANL",1970,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2113134,"FC Juárez",113134,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2001881,"Pumas UNAM",1881,15,1,13,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2110150,"Querétaro FC",110150,15,1,13,[["D",10,0],["C",400,0],["B",500,5],["A",800,8],["S",1200,15]]],[2000436,"Trabzonspor",436,15,1,12,[["D",10,0],["C",3000,0],["B",25000,15],["A",50000,25],["S",90000,40]]],[2000325,"Galatasaray SK",325,15,1,12,[["D",10,0],["C",4000,0],["B",35000,15],["A",60000,25],["S",100000,40]]],[2000326,"Fenerbahçe SK",326,15,1,12,[["D",10,0],["C",2000,0],["B",15000,15],["A",25000,25],["S",40000,40]]],[2000327,"Beşiktaş JK",327,15,1,12,[["D",10,0],["C",2000,0],["B",15000,15],["A",25000,25],["S",40000,40]]],[2132392,"Amed Sportif Faaliyetler",132392,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101026,"Göztepe SK",101026,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101014,"İstanbul Başakşehir FK",101014,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2111339,"Kasımpaşa SK",111339,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2132868,"Arca Çorum FK",132868,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101037,"Çaykur Rizespor",101037,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2113142,"Corendon Alanyaspor",113142,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2000749,"Erzurumspor FK",749,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2110776,"Gaziantep FK",110776,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101025,"Gençlerbirliği SK",101025,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101032,"Kocaelispor",101032,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2000748,"Samsunspor",748,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2101033,"Tümosan Konyaspor",101033,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]],[2131174,"Eyüpspor",131174,15,1,12,[["D",10,0],["C",500,0],["B",700,5],["A",1100,8],["S",1500,15]]]],
    GAL_RSETS: [[9101, "Icons", 5, "icon", [["D", 50000, 5], ["C", 75000, 15], ["B", 150000, 30], ["A", 200000, 50], ["S", 300000, 100]]], [99, "TOTW", 20, "totw", [["D", 10, 5], ["C", 125000, 15], ["B", 175000, 30], ["A", 300000, 50], ["S", 550000, 75]]], [102, "Heroes", 5, "hero", [["D", 10, 5], ["C", 50000, 15], ["B", 75000, 30], ["A", 100000, 50], ["S", 200000, 75]]], [113, "Holographics", 5, "holo", [["D", 10, 5], ["C", 75000, 15], ["B", 150000, 30], ["A", 200000, 50], ["S", 250000, 75]]], [9102, "Hall of FUT", 7, "name:Hall of FUT", [["D", 1000, 5], ["C", 15000, 10], ["B", 25000, 20], ["A", 40000, 40], ["S", 60000, 75]]], [9103, "Barclaysmen", 10, "name:Barclaysmen", [["D", 10000, 5], ["C", 125000, 10], ["B", 175000, 20], ["A", 210000, 40], ["S", 250000, 75]]], [9104, "Winter Wildcards", 10, "name:Winter Wildcards", [["D", 10000, 5], ["C", 75000, 10], ["B", 150000, 20], ["A", 250000, 40], ["S", 450000, 75]]], [9105, "Ultimate Scream", 5, "name:Ultimate Scream", [["D", 1000, 0], ["C", 25000, 5], ["B", 50000, 10], ["A", 80000, 20], ["S", 115000, 40]]]],
    GX_LEAGUES: { 308: "Liga Portugal", 341: "Liga BBVA MX", 68: "Trendyol Süper Lig" },
    GX_SETS: [[234,"SL Benfica",308,[10,2000,9000,14000,20000],[0,0,15,25,40]],[236,"FC Porto",308,[10,1500,5000,8000,11000],[0,0,8,10,20]],[1896,"SC Braga",308,[10,1000,2000,3500,4500],[0,0,8,10,20]],[237,"Sporting CP",308,[10,1500,5000,8000,11000],[0,0,8,10,20]],[112587,"Académico de Viseu FC",308,[10,400,500,800,1200],[0,0,5,8,15]],[718,"Estrela Amadora",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1888,"Gil Vicente FC",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1891,"Nacional da Madeira",308,[10,500,700,1100,1500],[0,0,5,8,15]],[114510,"Casa Pia AC",308,[10,500,700,1100,1500],[0,0,5,8,15]],[717,"FC Alverca",308,[10,500,700,1100,1500],[0,0,5,8,15]],[112513,"FC Arouca",308,[10,500,700,1100,1500],[0,0,5,8,15]],[112809,"FC Famalicão",308,[10,500,700,1100,1500],[0,0,5,8,15]],[10020,"Estoril Praia",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1893,"Marítimo da Madeira",308,[10,500,700,1100,1500],[0,0,5,8,15]],[744,"Rio Ave FC",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1887,"Vitória SC",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1438,"Santa Clara",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1900,"Moreirense FC",308,[10,500,700,1100,1500],[0,0,5,8,15]],[1878,"CF Cruz Azul",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1032,"CF Monterrey",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1879,"Club América",341,[10,500,700,1100,1500],[0,0,5,8,15]],[111678,"Club Tijuana",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1882,"Deportivo Toluca FC",341,[10,500,700,1100,1500],[0,0,5,8,15]],[101116,"Atlante FC",341,[10,400,500,800,1200],[0,0,5,8,15]],[101114,"Atlas FC",341,[10,500,700,1100,1500],[0,0,5,8,15]],[112678,"Atlético de San Luis",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1880,"Club Deportivo Guadalajara",341,[10,500,700,1100,1500],[0,0,5,8,15]],[110781,"Club León",341,[10,500,700,1100,1500],[0,0,5,8,15]],[101121,"Club Necaxa",341,[10,400,500,800,1200],[0,0,5,8,15]],[110147,"Club Pachuca",341,[10,500,700,1100,1500],[0,0,5,8,15]],[110152,"Club Puebla",341,[10,500,700,1100,1500],[0,0,5,8,15]],[110144,"Club Santos Laguna",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1970,"Club Tigres UANL",341,[10,500,700,1100,1500],[0,0,5,8,15]],[113134,"FC Juárez",341,[10,500,700,1100,1500],[0,0,5,8,15]],[1881,"Pumas UNAM",341,[10,500,700,1100,1500],[0,0,5,8,15]],[110150,"Querétaro FC",341,[10,400,500,800,1200],[0,0,5,8,15]],[436,"Trabzonspor",68,[10,3000,25000,50000,90000],[0,0,15,25,40]],[325,"Galatasaray SK",68,[10,4000,35000,60000,100000],[0,0,15,25,40]],[326,"Fenerbahçe SK",68,[10,2000,15000,25000,40000],[0,0,15,25,40]],[327,"Beşiktaş JK",68,[10,2000,15000,25000,40000],[0,0,15,25,40]],[132392,"Amed Sportif Faaliyetler",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101026,"Göztepe SK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101014,"İstanbul Başakşehir FK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[111339,"Kasımpaşa SK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[132868,"Arca Çorum FK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101037,"Çaykur Rizespor",68,[10,500,700,1100,1500],[0,0,5,8,15]],[113142,"Corendon Alanyaspor",68,[10,500,700,1100,1500],[0,0,5,8,15]],[749,"Erzurumspor FK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[110776,"Gaziantep FK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101025,"Gençlerbirliği SK",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101032,"Kocaelispor",68,[10,500,700,1100,1500],[0,0,5,8,15]],[748,"Samsunspor",68,[10,500,700,1100,1500],[0,0,5,8,15]],[101033,"Tümosan Konyaspor",68,[10,500,700,1100,1500],[0,0,5,8,15]],[131174,"Eyüpspor",68,[10,500,700,1100,1500],[0,0,5,8,15]]],
  };
  // ======================================================================
  // TRADUCTIONS (FR → EN / ES). Le script est écrit en français ; les textes affichés
  // (panneau, badge, fenêtre DCE, notifications) sont traduits à l'affichage.
  // S : textes fixes ; P : messages avec valeurs ({0}, {1}…).
  // ======================================================================
  const UTS_I18N = {"S":{"Équipe de la semaine (TOTW)":["Team of the Week (TOTW)","Equipo de la Semana (TOTW)"],"Équipe de l'année (TOTY)":["Team of the Year (TOTY)","Equipo del Año (TOTY)"],"Équipe de la saison (TOTS)":["Team of the Season (TOTS)","Equipo de la Temporada (TOTS)"],"Icône":["Icon","Icono"],"Héros":["Hero","Héroe"],"Icône TOTY":["TOTY Icon","Icono TOTY"],"Nouveau filtre":["New filter","Nuevo filtro"],"Mon filtre":["My filter","Mi filtro"],"Aucun filtre":["No filter","Ningún filtro"],"Tous les joueurs":["All players","Todos los jugadores"],"Spéciale":["Special","Especial"],"Rythme lent, pauses longues : le moins risqué pour le compte.":["Slow pace, long breaks: the safest for your account.","Ritmo lento, pausas largas: lo más seguro para la cuenta."],"Bon compromis entre réactivité et discrétion.":["Good balance between speed and discretion.","Buen equilibrio entre rapidez y discreción."],"Snipe très réactif, mais captchas et blocages EA plus fréquents.":["Very reactive sniping, but more EA captchas and blocks.","Snipe muy reactivo, pero más captchas y bloqueos de EA."],"À l'arrêt":["Stopped","Detenido"],"Démarrage…":["Starting…","Iniciando…"],"Pause de sécurité":["Safety pause","Pausa de seguridad"],"Arrêt en cours…":["Stopping…","Deteniendo…"],"Arrêté":["Stopped","Detenido"],"fut.gg : réponse illisible":["fut.gg: unreadable response","fut.gg: respuesta ilegible"],"sans réponse":["no response","sin respuesta"],"FUTBIN demande une vérification (Cloudflare) : onglet FUTBIN → « Ouvrir futbin.com »":["FUTBIN asks for a check (Cloudflare): FUTBIN tab → “Open futbin.com”","FUTBIN pide una verificación (Cloudflare): pestaña FUTBIN → «Abrir futbin.com»"],"pas de réponse d'EA (délai dépassé)":["no response from EA (timeout)","sin respuesta de EA (tiempo agotado)"],"captcha demandé par EA":["captcha requested by EA","captcha solicitado por EA"],"session EA expirée":["EA session expired","sesión de EA caducada"],"compte bloqué par EA":["account blocked by EA","cuenta bloqueada por EA"],"marché des transferts verrouillé (soft ban)":["transfer market locked (soft ban)","mercado de fichajes bloqueado (soft ban)"],"trop de requêtes":["too many requests","demasiadas solicitudes"],"EA bloque temporairement les requêtes":["EA is temporarily blocking requests","EA bloquea temporalmente las solicitudes"],"carte déjà partie (achetée ou expirée)":["card already gone (bought or expired)","carta ya no disponible (comprada o caducada)"],"pile de destination pleine (non attribués / transferts)":["destination pile full (unassigned / transfers)","pila de destino llena (no asignados / fichajes)"],"services.Item introuvable : le web app EA n'est pas prêt":["services.Item not found: the EA web app is not ready","services.Item no encontrado: la web app de EA no está lista"],"mise en vente":["listing","puesta en venta"],"déplacement":["move","traslado"],"expiré":["expired","caducado"],"marqué à recharger":["marked for reload","marcado para recargar"],"conservé":["kept","conservado"],"liste des transferts":["transfer list","lista de fichajes"],"vider les vendus":["clear sold","vaciar vendidos"],"état inconnu":["unknown state","estado desconocido"],"sans annonce":["not listed","sin anuncio"],"limites de prix":["price limits","límites de precio"],"prix fixe":["fixed price","precio fijo"],"carte introuvable sur FUTBIN":["card not found on FUTBIN","carta no encontrada en FUTBIN"],"FUTBIN ne répond pas (onglet FUTBIN → Tester)":["FUTBIN not responding (FUTBIN tab → Test)","FUTBIN no responde (pestaña FUTBIN → Probar)"],"aucun prix FUTBIN reçu en 30 min":["no FUTBIN price received in 30 min","ningún precio de FUTBIN recibido en 30 min"],"carte inconnue":["unknown card","carta desconocida"],"prix marché":["market price","precio de mercado"],"auto · à mesurer":["auto · to measure","auto · por medir"],"(plafond du filtre)":["(filter cap)","(tope del filtro)"],"max fixe (prix de la carte en lecture)":["fixed max (reading card price)","máx. fijo (leyendo precio de la carta)"],"· profit raté : en attente du prix de la carte":["· missed profit: waiting for the card price","· beneficio perdido: esperando el precio de la carta"],"Arrêt en cours (mises en vente des dernières cartes) : attends la fin ou clique sur Stop.":["Stopping (listing the last cards): wait or click Stop.","Deteniendo (poniendo en venta las últimas cartas): espera o pulsa Stop."],"Le web app EA n'est pas encore prêt : attends la page d'accueil puis réessaie.":["The EA web app is not ready yet: wait for the home page and try again.","La web app de EA aún no está lista: espera la página de inicio y vuelve a intentarlo."],"Connecte-toi au web app EA avant de démarrer.":["Log in to the EA web app before starting.","Inicia sesión en la web app de EA antes de empezar."],"Le temps entre recherches est invalide (exemple : 5-9).":["The time between searches is invalid (example: 5-9).","El tiempo entre búsquedas no es válido (ejemplo: 5-9)."],"Mode « % du prix FUTBIN » : choisis un joueur ou un ID de version exacte (le prix FUTBIN est celui de cette carte).":["“% of FUTBIN price” mode: pick a player or an exact version ID (the FUTBIN price is that card's).","Modo «% del precio FUTBIN»: elige un jugador o un ID de versión exacto (el precio FUTBIN es el de esa carta)."],"Indique un « Prix d'achat max » ou choisis le mode « % du prix FUTBIN » (avec un joueur) pour ta cible.":["Set a “Max buy price” or choose “% of FUTBIN price” mode (with a player) for your target.","Indica un «Precio de compra máx.» o elige el modo «% del precio FUTBIN» (con un jugador) para tu objetivo."],"Choisis un joueur (ou au moins un critère : qualité, rareté, note…) dans l'onglet Cible.":["Pick a player (or at least one criterion: quality, rarity, rating…) in the Target tab.","Elige un jugador (o al menos un criterio: calidad, rareza, media…) en la pestaña Objetivo."],"Collection (complétion)":["Collection (completion)","Colección (completado)"],"arrêt manuel":["manual stop","parada manual"],"Mises en vente d'après-arrêt interrompues.":["Post-stop listings interrupted.","Puestas en venta tras la parada interrumpidas."],"Reprise du bot.":["Bot resumed.","Bot reanudado."],"rechargement de la page…":["reloading the page…","recargando la página…"],"mise en vente des cartes achetées":["listing bought cards","puesta en venta de las cartas compradas"],"arrêt":["stop","parada"],"filtre supprimé":["filter deleted","filtro eliminado"],"rechargement automatique désactivé":["automatic reload disabled","recarga automática desactivada"],"erreurs internes répétées":["repeated internal errors","errores internos repetidos"],"session EA déconnectée":["EA session disconnected","sesión de EA desconectada"],"Chrome a ralenti cet onglet (onglet en arrière-plan) : garde le web app visible ou active « Garder l'onglet actif » dans Timing.":["Chrome slowed this tab down (background tab): keep the web app visible or enable “Keep the tab active” in Timing.","Chrome ralentizó esta pestaña (pestaña en segundo plano): mantén visible la web app o activa «Mantener la pestaña activa» en Ritmo."],"Fin de la pause de sécurité, reprise des recherches.":["Safety pause over, resuming searches.","Fin de la pausa de seguridad, se reanudan las búsquedas."],"durée maximale atteinte":["maximum duration reached","duración máxima alcanzada"],"liste des transferts ou non attribués pleine":["transfer list or unassigned pile full","lista de fichajes o no asignados llenos"],"Prix plancher auto : aucun filtre ne peut acheter pour l'instant (plancher introuvable ou marge trop faible). Nouvelle mesure à l'échéance.":["Auto floor price: no filter can buy for now (floor not found or margin too low). New measurement when due.","Precio suelo auto: ningún filtro puede comprar por ahora (suelo no encontrado o margen demasiado bajo). Nueva medición al vencer el plazo."],"aucun filtre exploitable (joueur/critère ou prix d'achat max manquant)":["no usable filter (player/criterion or max buy price missing)","ningún filtro utilizable (falta jugador/criterio o precio de compra máx.)"],"prix FUTBIN indisponible depuis 2 min (onglet FUTBIN pour le diagnostic)":["FUTBIN price unavailable for 2 min (FUTBIN tab for diagnosis)","precio FUTBIN no disponible desde hace 2 min (pestaña FUTBIN para el diagnóstico)"],"En attente du prix FUTBIN pour calculer le prix d'achat max…":["Waiting for the FUTBIN price to compute the max buy price…","Esperando el precio FUTBIN para calcular el precio de compra máx.…"],"(enchères)":["(auctions)","(subastas)"],"raté":["missed","perdida"],"actualisation enchères":["refreshing bids","actualización de pujas"],"abandonnée":["abandoned","abandonada"],"gagnée":["won","ganada"],"abandonnée terminée":["abandoned, ended","abandonada, terminada"],"enchère":["auction","subasta"],"enchère gagnée":["auction won","subasta ganada"],"aucune annonce sur le marché":["no listing on the market","ningún anuncio en el mercado"],"aucun prix de revente (filtre ou onglet Vente)":["no resale price (filter or Sale tab)","sin precio de reventa (filtro o pestaña Venta)"],"prix FUTBIN indisponible":["FUTBIN price unavailable","precio FUTBIN no disponible"],"perte max de la complétion":["completion max loss","pérdida máx. del completado"],"bénéfice minimum du mode Galerie":["Gallery mode minimum profit","beneficio mínimo del modo Galería"],", prix du marché":[", market price",", precio de mercado"],"prix du marché":["market price","precio de mercado"],"Liste des transferts pleine : tentative de libérer de la place (vendus encaissés)…":["Transfer list full: trying to free space (collecting sold items)…","Lista de fichajes llena: intentando liberar espacio (cobrando vendidos)…"],"Non attribués":["Unassigned","No asignados"],"non attribués indisponibles":["unassigned unavailable","no asignados no disponibles"],"non attribués":["unassigned","no asignados"],"(carte introuvable sur FUTBIN)":["(card not found on FUTBIN)","(carta no encontrada en FUTBIN)"],"recherche du prix du marché":["looking up the market price","buscando el precio de mercado"],"captcha EA : ouvre le web app, résous le captcha puis relance":["EA captcha: open the web app, solve the captcha, then restart","captcha de EA: abre la web app, resuelve el captcha y reinicia"],"session EA expirée : reconnecte-toi au web app":["EA session expired: log in to the web app again","sesión de EA caducada: vuelve a iniciar sesión en la web app"],"marché des transferts verrouillé par EA (soft ban)":["transfer market locked by EA (soft ban)","mercado de fichajes bloqueado por EA (soft ban)"],"ex. 45000 ou 45k":["e.g. 45000 or 45k","ej. 45000 o 45k"],"Diminuer d'un palier":["Decrease by one step","Bajar un escalón"],"Augmenter d'un palier":["Increase by one step","Subir un escalón"],"Activé":["On","Activado"],"Désactivé":["Off","Desactivado"],"arrêt demandé":["stop requested","parada solicitada"],"mise en vente FUTBIN":["FUTBIN listing","puesta en venta FUTBIN"],"Lecture de la liste des transferts… (réponse d'EA attendue jusqu'à 15 s)":["Reading the transfer list… (waiting up to 15 s for EA)","Leyendo la lista de fichajes… (respuesta de EA hasta 15 s)"],"Chiffres ci-dessous : dernière lecture réussie.":["Figures below: last successful read.","Cifras de abajo: última lectura correcta."],"Pas encore chargée : clique sur « Actualiser ».":["Not loaded yet: click “Refresh”.","Aún no cargada: pulsa «Actualizar»."],"En vente":["Listed","En venta"],"Valeur en vente":["Listed value","Valor en venta"],"Solde après tout vendu":["Balance once all sold","Saldo con todo vendido"],"En vente : au prix immédiat de l'annonce. Invendues : au prix de leur dernière annonce. Disponibles : au prix fut.gg / FUTBIN du moment.":["Listed: at the listing's buy now price. Unsold: at their last listing price. Available: at the current fut.gg / FUTBIN price.","En venta: al precio de compra inmediata del anuncio. Sin vender: al precio de su último anuncio. Disponibles: al precio fut.gg / FUTBIN del momento."],"Badge remis en bas à droite.":["Badge moved back to the bottom right.","Insignia devuelta abajo a la derecha."],"Indique l'e-mail (ou le téléphone) du compte EA.":["Enter the e-mail (or phone) of the EA account.","Indica el e-mail (o el teléfono) de la cuenta EA."],"Indique le mot de passe.":["Enter the password.","Indica la contraseña."],"Stockage Tampermonkey indisponible : identifiants non enregistrés.":["Tampermonkey storage unavailable: credentials not saved.","Almacenamiento de Tampermonkey no disponible: credenciales no guardadas."],"Identifiants EA effacés.":["EA credentials erased.","Credenciales de EA borradas."],"🔔 Test UT Sniper : les notifications fonctionnent.":["🔔 UT Sniper test: notifications work.","🔔 Prueba de UT Sniper: las notificaciones funcionan."],"aucun canal configuré ou envoi refusé":["no channel configured or sending refused","ningún canal configurado o envío rechazado"],"Le bot gère déjà la liste des transferts : arrête-le pour agir manuellement.":["The bot already manages the transfer list: stop it to act manually.","El bot ya gestiona la lista de fichajes: detenlo para actuar manualmente."],"Notifications du navigateur refusées par Chrome.":["Browser notifications refused by Chrome.","Notificaciones del navegador rechazadas por Chrome."],"Invendus relistés.":["Unsold items relisted.","Sin vender reanunciados."],"Cartes vendues retirées de la liste.":["Sold cards removed from the list.","Cartas vendidas retiradas de la lista."],"Lecture de la liste des transferts…":["Reading the transfer list…","Leyendo la lista de fichajes…"],"Ouvre l'équipe du défi (écran avec le terrain) avant d'importer.":["Open the challenge squad (screen with the pitch) before importing.","Abre la plantilla del desafío (pantalla con el campo) antes de importar."],"Colle un lien futbin.com (page de la solution / de l'équipe).":["Paste a futbin.com link (solution / squad page).","Pega un enlace de futbin.com (página de la solución / de la plantilla)."],"FUTBIN bloque la requête (Cloudflare) : ouvre futbin.com dans un onglet puis réessaie.":["FUTBIN is blocking the request (Cloudflare): open futbin.com in a tab, then try again.","FUTBIN bloquea la solicitud (Cloudflare): abre futbin.com en una pestaña y vuelve a intentarlo."],"Aucun joueur trouvé sur cette page FUTBIN (lien de solution ou d'équipe attendu).":["No player found on this FUTBIN page (solution or squad link expected).","Ningún jugador encontrado en esta página de FUTBIN (se espera un enlace de solución o de plantilla)."],"Les cartes de cette page FUTBIN n'ont pas pu être identifiées.":["The cards on this FUTBIN page could not be identified.","No se pudieron identificar las cartas de esta página de FUTBIN."],"captcha EA : résous-le dans le web app puis relance":["EA captcha: solve it in the web app, then restart","captcha de EA: resuélvelo en la web app y reinicia"],"session EA expirée : reconnecte-toi":["EA session expired: log in again","sesión de EA caducada: vuelve a iniciar sesión"],"marché des transferts verrouillé par EA":["transfer market locked by EA","mercado de fichajes bloqueado por EA"],"EA limite les requêtes : attends quelques minutes avant de relancer":["EA is limiting requests: wait a few minutes before restarting","EA limita las solicitudes: espera unos minutos antes de reiniciar"],"EA bloque temporairement les requêtes : attends quelques minutes":["EA is temporarily blocking requests: wait a few minutes","EA bloquea temporalmente las solicitudes: espera unos minutos"],"prix FUTBIN inconnu : indique un prix max":["FUTBIN price unknown: set a max price","precio FUTBIN desconocido: indica un precio máx."],"raté (déjà achetée), on continue…":["missed (already bought), continuing…","perdida (ya comprada), seguimos…"],"prix en cours de lecture…":["reading price…","leyendo precio…"],"FUTBIN ne répond pas":["FUTBIN not responding","FUTBIN no responde"],"Dans ton club":["In your club","En tu club"],"À acheter":["To buy","Por comprar"],"Recherche…":["Searching…","Buscando…"],"Acheté":["Bought","Comprada"],"Échec":["Failed","Fallo"],"à saisir":["to enter","por indicar"],"Formation actuelle conservée":["Current formation kept","Se mantiene la formación actual"],"page FUTBIN cachée":["hidden FUTBIN page","página FUTBIN oculta"],"requête directe":["direct request","solicitud directa"],"à acheter":["to buy","por comprar"],"Achat en cours : clique sur Stop avant de fermer.":["Purchase in progress: click Stop before closing.","Compra en curso: pulsa Stop antes de cerrar."],"Défi":["Challenge","Desafío"],"Colle le lien FUTBIN d'une solution de ce défi (page de l'équipe), puis « Charger ».":["Paste the FUTBIN link of a solution for this challenge (squad page), then “Load”.","Pega el enlace FUTBIN de una solución de este desafío (página de la plantilla) y luego «Cargar»."],"Placer dans l'équipe":["Place in the squad","Colocar en la plantilla"],"Acheter les manquants":["Buy the missing ones","Comprar los que faltan"],"Colle d'abord un lien FUTBIN.":["Paste a FUTBIN link first.","Pega primero un enlace de FUTBIN."],"Lecture de la page FUTBIN et recherche dans ton club…":["Reading the FUTBIN page and searching your club…","Leyendo la página de FUTBIN y buscando en tu club…"],"Placement des joueurs de ton club dans l'équipe…":["Placing your club's players in the squad…","Colocando los jugadores de tu club en la plantilla…"],"Équipe remplie avec tes joueurs. Vérifie les exigences puis envoie le défi toi-même.":["Squad filled with your players. Check the requirements, then submit the challenge yourself.","Plantilla rellenada con tus jugadores. Revisa los requisitos y envía el desafío tú mismo."],"Arrête d'abord le bot (panneau UT Sniper) : un seul automatisme à la fois.":["Stop the bot first (UT Sniper panel): one automation at a time.","Detén primero el bot (panel de UT Sniper): una sola automatización a la vez."],"Certains manquants n'ont pas de prix FUTBIN en direct : indique un prix max pour chacun (champ « à saisir »).":["Some missing players have no live FUTBIN price: set a max price for each (“to enter” field).","Algunos de los que faltan no tienen precio FUTBIN en directo: indica un precio máx. para cada uno (campo «por indicar»)."],"achat DCE":["SBC purchase","compra SBC"],"Achat des joueurs manquants… (tu peux arrêter à tout moment)":["Buying the missing players… (you can stop at any time)","Comprando los jugadores que faltan… (puedes detenerlo en cualquier momento)"],"aucune offre sous ton prix max":["no offer under your max price","ninguna oferta por debajo de tu precio máx."],"acheté":["bought","comprado"],"Placement des joueurs et enregistrement du défi…":["Placing players and saving the challenge…","Colocando jugadores y guardando el desafío…"],"Équipe enregistrée. Vérifie les exigences puis envoie le défi toi-même.":["Squad saved. Check the requirements, then submit the challenge yourself.","Plantilla guardada. Revisa los requisitos y envía el desafío tú mismo."],"Arrêt demandé : fin de la requête en cours…":["Stop requested: finishing the current request…","Parada solicitada: terminando la solicitud en curso…"],"Mbappé":["Mbappé","Mbappé"],"prêt":["ready","listo"],"État":["Status","Estado"],"Cartes suivies":["Tracked cards","Cartas seguidas"],"Dernier prix lu":["Last price read","Último precio leído"],"Requêtes FUTBIN":["FUTBIN requests","Solicitudes a FUTBIN"],"fut.gg : chargement des prix…":["fut.gg: loading prices…","fut.gg: cargando precios…"],"fut.gg : pas encore chargé":["fut.gg: not loaded yet","fut.gg: aún no cargado"],"Test en cours (recherche puis page joueur)…":["Test running (search, then player page)…","Prueba en curso (búsqueda y luego página del jugador)…"],"FUTBIN demande une vérification (Cloudflare). Clique sur « Ouvrir futbin.com », passe la vérification si elle s'affiche, puis reteste.":["FUTBIN asks for a check (Cloudflare). Click “Open futbin.com”, pass the check if shown, then test again.","FUTBIN pide una verificación (Cloudflare). Pulsa «Abrir futbin.com», supera la verificación si aparece y vuelve a probar."],"FUTBIN répond, mais la carte de test est introuvable : le format de la recherche FUTBIN a peut-être changé.":["FUTBIN responds, but the test card is not found: the FUTBIN search format may have changed.","FUTBIN responde, pero no se encuentra la carta de prueba: puede que el formato de búsqueda de FUTBIN haya cambiado."],"la page joueur est bloquée par Cloudflare":["the player page is blocked by Cloudflare","la página del jugador está bloqueada por Cloudflare"],"la page joueur est lue mais le prix est introuvable (format FUTBIN changé ?)":["the player page is read but the price is not found (FUTBIN format changed?)","la página del jugador se lee pero no aparece el precio (¿formato de FUTBIN cambiado?)"],"la page joueur ne répond pas":["the player page is not responding","la página del jugador no responde"],"page cachée (secours)":["hidden page (fallback)","página oculta (respaldo)"],"Vider le cache des prix et des liens FUTBIN ?":["Clear the FUTBIN price and link cache?","¿Vaciar la caché de precios y enlaces de FUTBIN?"],"Cache FUTBIN vidé.":["FUTBIN cache cleared.","Caché de FUTBIN vaciada."],"Aucun défi affiché : ouvre l'écran d'équipe d'un DCE dans EA, puis reclique.":["No challenge shown: open an SBC squad screen in EA, then click again.","Ningún desafío en pantalla: abre la pantalla de plantilla de un SBC en EA y vuelve a pulsar."],"Tous les postes":["All positions","Todas las posiciones"],"Zone : défense":["Area: defense","Zona: defensa"],"Choisis un joueur (ou un ID de version) : le prix FUTBIN est celui de cette carte.":["Pick a player (or a version ID): the FUTBIN price is that card's.","Elige un jugador (o un ID de versión): el precio FUTBIN es el de esa carta."],"Carte introuvable sur FUTBIN : indique un ID de version exacte ou passe en prix fixe.":["Card not found on FUTBIN: enter an exact version ID or switch to fixed price.","Carta no encontrada en FUTBIN: indica un ID de versión exacto o pasa a precio fijo."],"FUTBIN ne répond pas pour l'instant (onglet FUTBIN pour tester l'accès).":["FUTBIN is not responding right now (FUTBIN tab to test access).","FUTBIN no responde por ahora (pestaña FUTBIN para probar el acceso)."],"Lecture du prix FUTBIN…":["Reading the FUTBIN price…","Leyendo el precio FUTBIN…"],"Explorer · désactivé":["Explorer · off","Explorador · desactivado"],"Prix plancher dynamique : achat max calculé sur le prix le plus bas du marché":["Dynamic floor price: max buy computed from the lowest market price","Precio suelo dinámico: compra máx. calculada con el precio más bajo del mercado"],"Retirer le joueur":["Remove the player","Quitar el jugador"],"Aucun joueur : le filtre porte sur tous les joueurs correspondant aux critères.":["No player: the filter covers all players matching the criteria.","Ningún jugador: el filtro cubre todos los jugadores que cumplen los criterios."],"Ni joueur ni critère : ce filtre est ignoré par le bot (sécurité, sinon il achèterait n'importe quel joueur sous ton prix max). Choisis un joueur, ou une qualité / rareté / note.":["Neither player nor criterion: the bot ignores this filter (for safety, otherwise it would buy any player under your max price). Pick a player, or a quality / rarity / rating.","Ni jugador ni criterio: el bot ignora este filtro (por seguridad, si no compraría cualquier jugador por debajo de tu precio máx.). Elige un jugador, o una calidad / rareza / media."],"Règle ta recherche dans Transferts → Marché des transferts d'EA (rareté, poste, style, nation…), puis clique sur « Importer » pendant que l'écran est affiché.":["Set up your search in EA's Transfers → Transfer Market (rarity, position, style, nation…), then click “Import” while the screen is shown.","Configura tu búsqueda en Fichajes → Mercado de fichajes de EA (rareza, posición, estilo, nación…) y pulsa «Importar» mientras se muestra la pantalla."],"tous les joueurs":["all players","todos los jugadores"],"Tous les types":["All types","Todos los tipos"],"Aucun joueur trouvé.":["No player found.","Ningún jugador encontrado."],"recherche…":["searching…","buscando…"],"Le bot tourne déjà : regarde le journal.":["The bot is already running: check the log.","El bot ya está en marcha: mira el registro."],"Recherche en cours…":["Search in progress…","Búsqueda en curso…"],"Arrête le bot pour lancer une recherche de test.":["Stop the bot to run a test search.","Detén el bot para lanzar una búsqueda de prueba."],"Prix FUTBIN indisponible : vérifie l'accès dans l'onglet FUTBIN (bouton Tester).":["FUTBIN price unavailable: check access in the FUTBIN tab (Test button).","Precio FUTBIN no disponible: comprueba el acceso en la pestaña FUTBIN (botón Probar)."],"Achat imm.":["Buy now","Compra inm."],"Enchère":["Bid","Puja"],"Aucun écran de recherche du marché EA affiché. Ouvre Transferts → Marché des transferts, règle tes critères (sans forcément lancer la recherche), puis reclique ici.":["No EA market search screen shown. Open Transfers → Transfer Market, set your criteria (no need to search), then click here again.","Ninguna pantalla de búsqueda del mercado de EA. Abre Fichajes → Mercado de fichajes, configura tus criterios (sin necesidad de buscar) y vuelve a pulsar aquí."],"le filtre":["the filter","el filtro"],"Recherche EA":["EA search","Búsqueda EA"],"ce fichier n'est pas une sauvegarde UT Sniper / UT Sniper":["this file is not a UT Sniper backup","este archivo no es una copia de seguridad de UT Sniper"],"aucune donnée à restaurer dans ce fichier":["no data to restore in this file","ningún dato que restaurar en este archivo"],"pas assez de données":["not enough data","datos insuficientes"],"à revoir ou retirer":["to review or remove","por revisar o quitar"],"Gagnées":["Won","Ganadas"],"Prix final moy.":["Avg. final price","Precio final medio"],"Aucune enchère terminée enregistrée.":["No finished auction recorded.","Ninguna subasta terminada registrada."],"Marge = revente nette estimée à la clôture (après taxe) − prix final de l'enchère, gagnée ou non. Une enchère abandonnée reste suivie jusqu'à la fin pour connaître son prix final.":["Margin = estimated net resale at closing (after tax) − final auction price, won or not. An abandoned auction is tracked until the end to know its final price.","Margen = reventa neta estimada al cierre (tras impuestos) − precio final de la subasta, ganada o no. Una subasta abandonada se sigue hasta el final para conocer su precio final."],"Prix final":["Final price","Precio final"],"Bilan par filtre":["Results by filter","Balance por filtro"],"Ratés":["Missed","Perdidas"],"Profit raté":["Missed profit","Beneficio perdido"],"Profit réel":["Real profit","Beneficio real"],"Aucune donnée pour l'instant : les compteurs se remplissent pendant que le bot tourne.":["No data yet: the counters fill up while the bot runs.","Aún no hay datos: los contadores se llenan mientras el bot funciona."],"Ventes : profit réel vs estimé":["Sales: real vs estimated profit","Ventas: beneficio real vs estimado"],"Cartes achetées suivies":["Tracked bought cards","Cartas compradas seguidas"],"Profit réel total":["Total real profit","Beneficio real total"],"Profit réel moyen":["Average real profit","Beneficio real medio"],"Écart réel − estimé":["Real − estimated gap","Diferencia real − estimado"],"Délai de vente moyen":["Average time to sell","Tiempo medio de venta"],"Estimé":["Estimated","Estimado"],"Délai":["Time","Tiempo"],"Aucune vente enregistrée : une carte achetée par le bot apparaît ici quand elle est vendue (vue dans la liste des transferts).":["No sale recorded: a card bought by the bot shows up here once sold (seen in the transfer list).","Ninguna venta registrada: una carta comprada por el bot aparece aquí cuando se vende (vista en la lista de fichajes)."],"Enchères : rentabilité au prix final":["Auctions: profitability at final price","Subastas: rentabilidad al precio final"],"achetée le":["bought on","comprada el"],"prix d'achat":["buy price","precio de compra"],"revente nette estimée":["estimated net resale","reventa neta estimada"],"vendue le":["sold on","vendida el"],"prix de vente":["sale price","precio de venta"],"profit réel":["real profit","beneficio real"],"clôture":["closing","cierre"],"prix final":["final price","precio final"],"ta dernière enchère":["your last bid","tu última puja"],"Arrête d'abord le bot.":["Stop the bot first.","Detén primero el bot."],"Remettre toutes les stats à zéro (achats suivis, enchères, compteurs) ?":["Reset all stats (tracked purchases, auctions, counters)?","¿Poner a cero todas las estadísticas (compras seguidas, subastas, contadores)?"],"Remplacer la configuration actuelle (réglages, filtres, stats) par celle du fichier ? La page sera rechargée.":["Replace the current configuration (settings, filters, stats) with the file's? The page will reload.","¿Sustituir la configuración actual (ajustes, filtros, estadísticas) por la del archivo? La página se recargará."],"cartes spéciales":["special cards","cartas especiales"],"fut.gg refuse l'accès (403) : ouvre www.fut.gg une fois dans un onglet de ce navigateur, puis relance":["fut.gg refuses access (403): open www.fut.gg once in a tab of this browser, then restart","fut.gg rechaza el acceso (403): abre www.fut.gg una vez en una pestaña de este navegador y reinicia"],"analyse arrêtée":["analysis stopped","análisis detenido"],"fonction EA des fourchettes de prix introuvable (web app pas prêt ?)":["EA price range function not found (web app not ready?)","función de rangos de precio de EA no encontrada (¿web app no lista?)"],"fourchettes de prix":["price ranges","rangos de precio"],"Aucune analyse pour l'instant.":["No analysis yet.","Aún no hay análisis."],"Prix fut.gg":["fut.gg price","Precio fut.gg"],"Tester la recherche":["Test the search","Probar la búsqueda"],"Créer le filtre":["Create the filter","Crear el filtro"],"Aucune fenêtre sans intrus avec ces réglages. Élargis le budget, baisse le profit minimum ou ajoute des catégories.":["No intruder-free window with these settings. Widen the budget, lower the minimum profit or add categories.","Ninguna ventana sin intrusos con estos ajustes. Amplía el presupuesto, baja el beneficio mínimo o añade categorías."],"Arrête le bot avant de lancer l'analyse.":["Stop the bot before running the analysis.","Detén el bot antes de lanzar el análisis."],"Choisis au moins une catégorie de cartes.":["Pick at least one card category.","Elige al menos una categoría de cartas."],"Indique un budget (achat max) valide.":["Enter a valid budget (max buy).","Indica un presupuesto válido (compra máx.)."],"Préparation…":["Preparing…","Preparando…"],"Prix fut.gg…":["fut.gg prices…","Precios fut.gg…"],"Calcul des fenêtres…":["Computing windows…","Calculando ventanas…"],"Arrête le bot pour tester.":["Stop the bot to test.","Detén el bot para probar."],", toutes de la liste":[", all from the list",", todas de la lista"],"Filtre créé dans l'onglet Cible (prix fixe, « Auto » décoché). Coche-le pour la rotation.":["Filter created in Filters (fixed price, “Auto” unchecked). Check it for the rotation.","Filtro creado en Filtros (precio fijo, «Auto» desmarcado). Márcalo para la rotación."],"Explorer : filtres sans intrus":["Explorer: intruder-free filters","Explorador: filtros sin intrusos"],"Cherche des fenêtres [achat min → achat max] où toute carte que les fourchettes de prix EA autorisent à être vendue est rentable. Cartes et prix : fut.gg ; fourchettes : ton web app EA (gardées 24 h). À lancer bot arrêté.":["Looks for [min buy → max buy] windows where every card that EA's price ranges allow to be listed is profitable. Cards and prices: fut.gg; ranges: your EA web app (kept 24 h). Run with the bot stopped.","Busca ventanas [compra mín. → compra máx.] en las que toda carta que los rangos de precio de EA permiten vender es rentable. Cartas y precios: fut.gg; rangos: tu web app de EA (guardados 24 h). Lánzalo con el bot detenido."],"Achat max : de":["Max buy: from","Compra máx.: de"],"crédits":["coins","monedas"],"crédits, après taxe 5 %":["coins, after 5 % tax","monedas, tras el impuesto del 5 %"],"et au moins":["and at least","y al menos"],"% du prix d'achat":["% of the buy price","% del precio de compra"],"Cartes spéciales":["Special cards","Cartas especiales"],"≈ 1 000 cartes (holos compris)":["≈ 1,000 cards (incl. holos)","≈ 1.000 cartas (holos incluidas)"],"Cartes or":["Gold cards","Cartas oro"],"≈ 2 600 cartes":["≈ 2,600 cards","≈ 2.600 cartas"],"Cartes argent":["Silver cards","Cartas plata"],"≈ 9 900 cartes : analyse longue (≈ 15 min la première fois)":["≈ 9,900 cards: long analysis (≈ 15 min the first time)","≈ 9.900 cartas: análisis largo (≈ 15 min la primera vez)"],"Combinaisons avec le poste":["Combinations with position","Combinaciones con la posición"],"Accepter les cartes sans prix":["Accept cards without price","Aceptar cartas sin precio"],"cartes « extinct » : valeur de revente inconnue, désactivé par défaut":["“extinct” cards: unknown resale value, off by default","cartas «extinct»: valor de reventa desconocido, desactivado por defecto"],"Revérifier les filtres créés toutes les":["Re-check created filters every","Revisar los filtros creados cada"],"heures, pendant que le bot tourne":["hours, while the bot runs","horas, mientras el bot funciona"],"Arrêter":["Stop","Detener"],"Vider le cache des fourchettes":["Clear the range cache","Vaciar la caché de rangos"],"Résultats":["Results","Resultados"],"Arrêt demandé…":["Stop requested…","Parada solicitada…"],"Explorer : cache des fourchettes vidé.":["Explorer: range cache cleared.","Explorador: caché de rangos vaciada."],"fonction EA de la collection introuvable (web app pas prêt ?)":["EA collection function not found (web app not ready?)","función de colección de EA no encontrada (¿web app no lista?)"],"lecture arrêtée":["reading stopped","lectura detenida"],"✓ collectée":["✓ collected","✓ coleccionada"],"sans prix fut.gg":["no fut.gg price","sin precio fut.gg"],"sous le prix min. EA":["under EA min. price","por debajo del precio mín. de EA"],"trop bon marché":["too cheap","demasiado barata"],"trop chère":["too expensive","demasiado cara"],"Choisir un club…":["Pick a club…","Elige un club…"],"Galerie : chargement des prix fut.gg…":["Gallery: loading fut.gg prices…","Galería: cargando precios fut.gg…"],"galerie : aucune carte manquante rentable dans tes limites (prix max, marge, points)":["gallery: no profitable missing card within your limits (max price, margin, points)","galería: ninguna carta que falte rentable dentro de tus límites (precio máx., margen, puntos)"],"Galerie : cartes chères en attente de l'historique FUTBIN ou plus rentables pour l'instant, nouvel essai dans 30 s.":["Gallery: expensive cards waiting for FUTBIN history or not profitable for now, new attempt in 30 s.","Galería: cartas caras a la espera del historial FUTBIN o no rentables por ahora, nuevo intento en 30 s."],"Aucun achat Galerie pour l'instant.":["No Gallery purchase yet.","Aún no hay compras de Galería."],"Cartes collectées":["Collected cards","Cartas coleccionadas"],"Points de galerie gagnés":["Gallery points earned","Puntos de galería ganados"],"Dépensé":["Spent","Gastado"],"Clubs à parcourir dans la galerie pour placer les cartes :":["Clubs to visit in the gallery to place the cards:","Clubes que recorrer en la galería para colocar las cartas:"],"Club et cartes":["Club and cards","Club y cartas"],"Vider le récap (cartes placées)":["Clear the summary (cards placed)","Vaciar el resumen (cartas colocadas)"],"Galerie pas encore lue : clique sur « Lire ma galerie » (bot arrêté) ou démarre le mode Galerie.":["Gallery not read yet: click “Read my gallery” (bot stopped) or start Gallery mode.","Galería aún no leída: pulsa «Leer mi galería» (bot detenido) o inicia el modo Galería."],"Prix fut.gg en cours de chargement…":["Loading fut.gg prices…","Cargando precios fut.gg…"],"Achat max":["Max buy","Compra máx."],"Aucune carte manquante rentable avec ces réglages.":["No profitable missing card with these settings.","Ninguna carta que falte rentable con estos ajustes."],"Cherche les cartes manquantes des collections de clubs (ni raretés, ni ligues : les ligues avancent toutes seules avec les clubs) qui font monter ton score de galerie, les achète avec un bénéfice minimum selon le prix fut.gg, puis les remet en vente aussitôt (carte achetée puis revendue = collectée). Quelques recherches par carte, puis la suivante.":["Looks for the missing cards of club collections (not rarities or leagues: leagues progress on their own with the clubs) that raise your gallery score, buys them with a minimum profit based on the fut.gg price, then lists them again right away (a card bought then resold = collected). A few searches per card, then the next one.","Busca las cartas que faltan de las colecciones de clubes (ni rarezas ni ligas: las ligas avanzan solas con los clubes) que suben tu puntuación de galería, las compra con un beneficio mínimo según el precio fut.gg y las vuelve a poner en venta enseguida (carta comprada y revendida = coleccionada). Unas cuantas búsquedas por carta y luego la siguiente."],"Bénéfice min.":["Min. profit","Beneficio mín."],"% du prix d'achat, après taxe EA 5 %":["% of the buy price, after 5 % EA tax","% del precio de compra, tras el impuesto del 5 % de EA"],"Prix d'achat max par carte":["Max buy price per card","Precio de compra máx. por carta"],"aucune carte au-dessus":["no card above","ninguna carta por encima"],"Recherches par carte":["Searches per card","Búsquedas por carta"],"puis carte suivante":["then next card","luego carta siguiente"],"Points gagnés min.":["Min. points gained","Puntos ganados mín."],"ignore les cartes qui rapportent moins":["skips cards that earn less","ignora las cartas que aportan menos"],"Démarrer le mode Galerie":["Start Gallery mode","Iniciar el modo Galería"],"Arrêter la lecture":["Stop reading","Detener la lectura"],"Le bouton Stop du bot arrête aussi le mode Galerie. Les réglages Timing, Achat (réserve de crédits) et Vente (durée, % FUTBIN) s'appliquent ; les cartes de 20 000 crédits et plus attendent l'historique FUTBIN, comme dans l'onglet Vente.":["The bot's Stop button also stops Gallery mode. Timing, Buy (coin reserve) and Sale (duration, FUTBIN %) settings apply; cards worth 20,000 coins or more wait for FUTBIN history, as in the Sale tab.","El botón Stop del bot también detiene el modo Galería. Se aplican los ajustes de Ritmo, Compra (reserva de monedas) y Venta (duración, % FUTBIN); las cartas de 20.000 monedas o más esperan el historial FUTBIN, como en la pestaña Venta."],"Cartes visées":["Targeted cards","Cartas objetivo"],"Récap des achats Galerie":["Gallery purchase summary","Resumen de compras de Galería"],"Détail d'un club":["Club details","Detalle de un club"],"Toutes les cartes lues dans le web app EA pour un club, et pourquoi chacune est visée ou non.":["All cards read in the EA web app for a club, and why each one is targeted or not.","Todas las cartas leídas en la web app de EA para un club, y por qué cada una es objetivo o no."],"Mode Galerie démarré.":["Gallery mode started.","Modo Galería iniciado."],"Arrête le bot avant de relire la galerie (le mode Galerie la relit seul toutes les 12 h).":["Stop the bot before re-reading the gallery (Gallery mode re-reads it on its own every 12 h).","Detén el bot antes de volver a leer la galería (el modo Galería la relee solo cada 12 h)."],"Connecte-toi au web app EA (page d'accueil) avant de lire la galerie.":["Log in to the EA web app (home page) before reading the gallery.","Inicia sesión en la web app de EA (página de inicio) antes de leer la galería."],"Galerie : récap vidé.":["Gallery: summary cleared.","Galería: resumen vaciado."],"stockage SBC introuvable dans le web app":["SBC storage not found in the web app","almacén de SBC no encontrado en la web app"],"marché":["market","mercado"],"Arrête le bot avant (les deux feraient des requêtes EA en même temps).":["Stop the bot first (both would send EA requests at the same time).","Detén antes el bot (los dos harían solicitudes a EA a la vez)."],"Indique l'objectif de gemmes (ou ouvre le défi et clique « Lire l'avancement »).":["Enter the gem target (or open the challenge and click “Read progress”).","Indica el objetivo de gemas (o abre el desafío y pulsa «Leer el avance»)."],"Lis d'abord ta galerie (onglet Galerie, « Lire ma galerie ») : elle donne les gemmes exactes de chaque carte.":["Read your gallery first (Points tab, “Read my gallery”): it gives the exact gems of each card.","Lee primero tu galería (pestaña Puntos, «Leer mi galería»): da las gemas exactas de cada carta."],"Un envoi acheté attend d'être validé : valide-le dans le web app, puis « Lire l'avancement » et « Envoi suivant ».":["A purchased submission is waiting to be validated: validate it in the web app, then “Read progress” and “Next submission”.","Un envío comprado espera validación: valídalo en la web app y luego «Leer el avance» y «Envío siguiente»."],"Lecture du stockage SBC…":["Reading SBC storage…","Leyendo el almacén de SBC…"],"pas de solution avec ces réglages (prix max par carte trop bas ?)":["no solution with these settings (max price per card too low?)","ninguna solución con estos ajustes (¿precio máx. por carta demasiado bajo?)"],"prix le plus bas":["lowest price","precio más bajo"],"Arrête le bot avant d'acheter l'envoi.":["Stop the bot before buying the submission.","Detén el bot antes de comprar el envío."],"Calcule d'abord la solution.":["Compute the solution first.","Calcula primero la solución."],"reste dans « non attribués »":["stays in “unassigned”","se queda en «no asignados»"],"Achat arrêté.":["Purchase stopped.","Compra detenida."],"Aucun envoi à placer.":["No submission to place.","Ningún envío que colocar."],"Aucune carte prête dans cet envoi.":["No card ready in this submission.","Ninguna carta lista en este envío."],"Ouvre le défi (écran « Work Area ») puis réessaie.":["Open the challenge (“Work Area” screen), then try again.","Abre el desafío (pantalla «Work Area») y vuelve a intentarlo."],"Jauge introuvable : ouvre le défi (écran avec « x / 200 000 ») ou saisis l'avancement.":["Gauge not found: open the challenge (screen with “x / 200,000”) or enter the progress.","Indicador no encontrado: abre el desafío (pantalla con «x / 200.000») o indica el avance."],"Objectif atteint, défi terminé. 🎉":["Target reached, challenge complete. 🎉","Objetivo alcanzado, desafío completado. 🎉"],"échec":["failed","fallo"],"remplacée":["replaced","sustituida"],"envoyé":["sent","enviado"],"Pas encore de solution calculée.":["No solution computed yet.","Aún no hay solución calculada."],"échangeable":["tradable","intercambiable"],"À acheter ≈":["To buy ≈","Por comprar ≈"],"SBC à gemmes":["Gem SBC","SBC de gemas"],"Pour les défis à jauge de points (« 0/200 000 »). Les gemmes d'une carte sont son score de galerie. Le script prend d'abord tes doublons du stockage SBC, puis calcule les cartes du marché les moins chères par gemme (un même joueur plusieurs fois, mais une seule fois par envoi), achète un envoi à la fois (snipe puis prix le plus bas) et le place dans le défi : tu valides toi-même. Les cartes de ton club ne sont pas utilisées.":["For challenges with a points gauge (“0/200,000”). A card's gems are its gallery score. The script first takes your SBC storage duplicates, then works out the cheapest market cards per gem (the same player several times, but only once per submission), buys one submission at a time (snipe, then lowest price) and places it in the challenge: you validate it yourself. Your club cards are not used.","Para los desafíos con indicador de puntos («0/200.000»). Las gemas de una carta son su puntuación de galería. El script toma primero tus duplicados del almacén de SBC, luego calcula las cartas del mercado más baratas por gema (el mismo jugador varias veces, pero una sola vez por envío), compra un envío cada vez (snipe y luego precio más bajo) y lo coloca en el desafío: lo validas tú. No se usan las cartas de tu club."],"exigence du défi":["challenge requirement","requisito del desafío"],"Cartes max par envoi":["Max cards per submission","Cartas máx. por envío"],"plus d'envois = plus de copies des cartes les moins chères":["more submissions = more copies of the cheapest cards","más envíos = más copias de las cartas más baratas"],"Prix max par carte":["Max price per card","Precio máx. por carta"],"cartes plus chères ignorées":["more expensive cards skipped","cartas más caras ignoradas"],"Marge au-dessus du prix fut.gg":["Margin above the fut.gg price","Margen por encima del precio fut.gg"],"% accepté pour le prix le plus bas":["% accepted for the lowest price","% aceptado para el precio más bajo"],"à 90 % du prix fut.gg":["at 90 % of the fut.gg price","al 90 % del precio fut.gg"],"Recherches max par carte":["Max searches per card","Búsquedas máx. por carta"],"puis carte de remplacement":["then replacement card","luego carta de sustitución"],"Calculer la solution":["Compute the solution","Calcular la solución"],"Placer dans le défi":["Place in the challenge","Colocar en el desafío"],"J'ai validé l'envoi":["I validated the submission","He validado el envío"],"Rythme identique au bot (onglet Timing : attente, max par minute, pauses, attente après achat) et pauses de sécurité si EA limite les requêtes. Le bot de snipe doit être arrêté.":["Same pace as the bot (Timing: wait, max per minute, pauses, wait after purchase) and safety pauses if EA limits requests. The sniping bot must be stopped.","Mismo ritmo que el bot (Ritmo: espera, máx. por minuto, pausas, espera tras compra) y pausas de seguridad si EA limita las solicitudes. El bot de snipe debe estar detenido."],"Jauge introuvable : ouvre le défi dans le web app (écran avec « x / 200 000 ») ou saisis les valeurs.":["Gauge not found: open the challenge in the web app (screen with “x / 200,000”) or enter the values.","Indicador no encontrado: abre el desafío en la web app (pantalla con «x / 200.000») o indica los valores."],"base Paletools sans réponse":["Paletools database not responding","base de Paletools sin respuesta"],"pas de table trackedPlayers":["no trackedPlayers table","sin tabla trackedPlayers"],"Lecture des premiers détenteurs (Paletools)…":["Reading first owners (Paletools)…","Leyendo los primeros propietarios (Paletools)…"],"Collection : calcul du plan…":["Collection: computing the plan…","Colección: calculando el plan…"],"Collection : chargement des prix fut.gg…":["Collection: loading fut.gg prices…","Colección: cargando precios fut.gg…"],"Collection : cartes en attente de l'historique FUTBIN, nouvel essai dans 30 s.":["Collection: cards waiting for FUTBIN history, new attempt in 30 s.","Colección: cartas a la espera del historial FUTBIN, nuevo intento en 30 s."],"atteint, pense à placer les cartes":["reached, remember to place the cards","alcanzado, recuerda colocar las cartas"],"Calcul du plan en cours…":["Computing the plan…","Calculando el plan…"],"rien, à placer":["nothing, to place","nada, por colocar"],"crédits inconnus":["unknown coins","monedas desconocidas"],"Clubs à compléter":["Clubs to complete","Clubes por completar"],"Déjà au palier visé":["Already at the target tier","Ya en el nivel objetivo"],"Ignorés (palier visé impossible)":["Skipped (target tier impossible)","Ignorados (nivel objetivo imposible)"],"Crédits à avancer (total)":["Coins to advance (total)","Monedas a adelantar (total)"],"Jetons à gagner":["Tokens to earn","Fichas por ganar"],"Visé":["Target","Objetivo"],"collectée · 1er détenteur":["collected · 1st owner","coleccionada · 1.er propietario"],"achetée (collectée)":["bought (collected)","comprada (coleccionada)"],"collectée":["collected","coleccionada"],"sans prix":["no price","sin precio"],"Aucun achat de complétion pour l'instant.":["No completion purchase yet.","Aún no hay compras de completado."],"Résultat":["Result","Resultado"],"Vider le récap":["Clear the summary","Vaciar el resumen"],"Complète une rubrique de la Galerie FUT club par club : le script vise le palier choisi au moindre coût, en comptant tes cartes premier détenteur (badge Paletools) et tous les bonus. Il achète au plus au prix fut.gg et revend aussitôt : la perte est limitée à la taxe EA, au plus la perte max réglée.":["Completes a section of the FUT Gallery club by club: the script targets the chosen tier at the lowest cost, counting your first-owner cards (Paletools badge) and all bonuses. It buys at most at the fut.gg price and resells right away: the loss is limited to the EA tax, at most the max loss set.","Completa una sección de la Galería FUT club por club: el script busca el nivel elegido al menor coste, contando tus cartas de primer propietario (insignia de Paletools) y todos los bonus. Compra como mucho al precio fut.gg y revende enseguida: la pérdida se limita al impuesto de EA, como mucho la pérdida máx. fijada."],"Rubrique à compléter":["Section to complete","Sección por completar"],"Palier visé":["Target tier","Nivel objetivo"],"Le plus haut":["The highest","El más alto"],"Budget (crédits à avancer)":["Budget (coins to advance)","Presupuesto (monedas a adelantar)"],"illimité":["unlimited","ilimitado"],"clubs les moins chers d'abord":["cheapest clubs first","clubes más baratos primero"],"% du prix d'achat, taxe EA comprise":["% of the buy price, EA tax included","% del precio de compra, impuesto de EA incluido"],"puis carte suivante, en boucle":["then next card, in a loop","luego carta siguiente, en bucle"],"Lancer la complétion":["Start completion","Iniciar el completado"],"Lire la rubrique":["Read the section","Leer la sección"],"Relit aussi les premiers détenteurs de Paletools":["Also re-reads Paletools first owners","También relee los primeros propietarios de Paletools"],"Détail d'un club (cartes à placer)":["Club details (cards to place)","Detalle de un club (cartas por colocar)"],"Récap des achats":["Purchase summary","Resumen de compras"],"Complétion démarrée.":["Completion started.","Completado iniciado."],"Arrête le bot avant de relire (la complétion relit seule toutes les 12 h).":["Stop the bot before re-reading (completion re-reads on its own every 12 h).","Detén el bot antes de releer (el completado relee solo cada 12 h)."],"Alterne entre les filtres cochés.":["Alternates between checked filters.","Alterna entre los filtros marcados."],"Changer toutes les":["Switch every","Cambiar cada"],"Ordre aléatoire":["Random order","Orden aleatorio"],"Nom du filtre":["Filter name","Nombre del filtro"],"Toutes les versions du joueur sont recherchées. Pour une carte précise (TOTW, promo…), indique son ID de version ou filtre par note / rareté.":["All versions of the player are searched. For a specific card (TOTW, promo…), enter its version ID or filter by rating / rarity.","Se buscan todas las versiones del jugador. Para una carta concreta (TOTW, promo…), indica su ID de versión o filtra por media / rareza."],"Nom du joueur (ex. Mbappé)":["Player name (e.g. Mbappé)","Nombre del jugador (ej. Mbappé)"],"Qualité":["Quality","Calidad"],"Type de carte":["Card type","Tipo de carta"],"Comme le filtre « Rareté » du marché EA (ex. Héros).":["Like the “Rarity” filter of the EA market (e.g. Hero).","Como el filtro «Rareza» del mercado de EA (ej. Héroe)."],"Prix d'achat":["Buy price","Precio de compra"],"Prix plancher dynamique (Auto)":["Dynamic floor price (Auto)","Precio suelo dinámico (Auto)"],"Le bot mesure le prix le plus bas du marché pour ce filtre (toutes les 15 min par défaut) et achète sous ce plancher, taxe et marge déduites. Le « Prix d'achat max » ci-dessous devient un plafond (vide = aucun). Marge et fréquence : onglet Achat.":["The bot measures the lowest market price for this filter (every 15 min by default) and buys below that floor, tax and margin deducted. The “Max buy price” below becomes a cap (empty = none). Margin and frequency: Buy tab.","El bot mide el precio más bajo del mercado para este filtro (cada 15 min por defecto) y compra por debajo de ese suelo, impuesto y margen deducidos. El «Precio de compra máx.» de abajo pasa a ser un tope (vacío = ninguno). Margen y frecuencia: pestaña Compra."],"Prix fixe":["Fixed price","Precio fijo"],"% du prix FUTBIN (suivi en direct)":["% of FUTBIN price (live tracking)","% del precio FUTBIN (seguimiento en directo)"],"% du prix FUTBIN":["% of FUTBIN price","% del precio FUTBIN"],"ex. 90 = achète jusqu'à 90 % du prix FUTBIN. Relu toutes les 60 à 120 s pendant le bot.":["e.g. 90 = buys up to 90 % of the FUTBIN price. Re-read every 60 to 120 s while the bot runs.","ej. 90 = compra hasta el 90 % del precio FUTBIN. Se relee cada 60 a 120 s con el bot en marcha."],"Prix d'achat max (achat immédiat)":["Max buy price (buy now)","Precio de compra máx. (compra inmediata)"],"Mode fixe : le bot achète toute carte à ce prix ou moins. Mode FUTBIN : plafond absolu optionnel (vide = aucun).":["Fixed mode: the bot buys any card at this price or less. FUTBIN mode: optional absolute cap (empty = none).","Modo fijo: el bot compra cualquier carta a este precio o menos. Modo FUTBIN: tope absoluto opcional (vacío = ninguno)."],"Enchère max":["Max bid","Puja máx."],"% du prix FUTBIN de la carte":["% of the card's FUTBIN price","% del precio FUTBIN de la carta"],"Utilisé seulement si les enchères sont activées (Achat & enchères).":["Only used if bidding is enabled (Buy & bids).","Solo se usa si las pujas están activadas (Compra y pujas)."],"ex. 75 : enchérit jusqu'à 75 % du prix FUTBIN de la carte. Limite : tes crédits (réserve déduite).":["e.g. 75: bids up to 75 % of the card's FUTBIN price. Limit: your coins (reserve deducted).","ej. 75: puja hasta el 75 % del precio FUTBIN de la carta. Límite: tus monedas (reserva deducida)."],"Marge (crédits)":["Margin (coins)","Margen (monedas)"],"ex. 10000 ou 10k":["e.g. 10000 or 10k","ej. 10000 o 10k"],"Enchérit jusqu'à la revente nette estimée (prix de la carte × % de Vente, taxe déduite) moins cette marge. Garde-fou : prix estimé > 130 % des prix réels vus → le prix réel sert de base.":["Bids up to the estimated net resale (card price × Sale %, tax deducted) minus this margin. Safeguard: estimated price > 130 % of real prices seen → the real price is used.","Puja hasta la reventa neta estimada (precio de la carta × % de Venta, impuesto deducido) menos este margen. Salvaguarda: precio estimado > 130 % de los precios reales vistos → se usa el precio real."],"Achat min (filtre)":["Min buy (filter)","Compra mín. (filtro)"],"Prix de revente":["Resale price","Precio de reventa"],"Comme l'onglet Vente":["Same as the Sale tab","Como la pestaña Venta"],"Prix fixe pour ce filtre":["Fixed price for this filter","Precio fijo para este filtro"],"% du prix FUTBIN pour ce filtre":["% of FUTBIN price for this filter","% del precio FUTBIN para este filtro"],"ex. 98-100 (vide = onglet Vente)":["e.g. 98-100 (empty = Sale tab)","ej. 98-100 (vacío = pestaña Venta)"],"Prix FUTBIN de la version achetée, relu juste après l'achat.":["FUTBIN price of the version bought, re-read right after purchase.","Precio FUTBIN de la versión comprada, releído justo después de la compra."],"Avancé : critères EA (IDs)":["Advanced: EA criteria (IDs)","Avanzado: criterios EA (IDs)"],"IDs de rareté (plusieurs possibles)":["Rarity IDs (several allowed)","IDs de rareza (se admiten varios)"],"ex. 72 ou 3, 72":["e.g. 72 or 3, 72","ej. 72 o 3, 72"],"Le plus simple : règle ta recherche dans le marché EA puis clique sur « Importer ».":["Easiest: set up your search in the EA market, then click “Import”.","Lo más sencillo: configura tu búsqueda en el mercado de EA y pulsa «Importar»."],"Importer la recherche EA affichée":["Import the EA search shown","Importar la búsqueda de EA mostrada"],"… dans un nouveau filtre":["… into a new filter","… en un filtro nuevo"],"Tester la recherche (sans acheter)":["Test the search (no purchase)","Probar la búsqueda (sin comprar)"],"Achat immédiat":["Buy now","Compra inmediata"],"Achats max par recherche":["Max purchases per search","Compras máx. por búsqueda"],"1 conseillé : seule la première affaire est tentée (la plus récente ou la moins chère, selon le réglage plus bas).":["1 recommended: only the first deal is attempted (the newest or the cheapest, depending on the setting below).","1 recomendado: solo se intenta la primera ganga (la más reciente o la más barata, según el ajuste de abajo)."],"Arrêter après":["Stop after","Detener tras"],"achats (0 = illimité)":["purchases (0 = unlimited)","compras (0 = ilimitado)"],"Réserve de coins":["Coin reserve","Reserva de monedas"],"Le bot ne descend jamais sous ce solde.":["The bot never goes below this balance.","El bot nunca baja de este saldo."],"Seuil de résultats":["Results threshold","Umbral de resultados"],"désactivé":["off","desactivado"],"N'achète pas si la recherche renvoie plus de N cartes (prix max trop haut).":["Don't buy if the search returns more than N cards (max price too high).","No compra si la búsqueda devuelve más de N cartas (precio máx. demasiado alto)."],"Ignorer les gardiens":["Skip goalkeepers","Ignorar porteros"],"Annonces les plus récentes d'abord":["Newest listings first","Anuncios más recientes primero"],"Parmi les affaires d'une recherche, tente d'abord celle mise en vente le plus récemment (moins de bots l'ont vue), au lieu de la moins chère. Décoche pour revenir à la moins chère d'abord.":["Among a search's deals, tries the most recently listed one first (fewer bots have seen it) instead of the cheapest. Uncheck to go back to cheapest first.","Entre las gangas de una búsqueda, intenta primero la puesta en venta más recientemente (menos bots la han visto) en lugar de la más barata. Desmárcalo para volver a la más barata primero."],"Prix plancher dynamique (filtres « Auto »)":["Dynamic floor price (“Auto” filters)","Precio suelo dinámico (filtros «Auto»)"],"Marge (% du plancher)":["Margin (% of floor)","Margen (% del suelo)"],"la plus grande des deux marges s'applique":["the larger of the two margins applies","se aplica el mayor de los dos márgenes"],"Mesure du plancher toutes les":["Measure the floor every","Medir el suelo cada"],"minutes (1 à 8 recherches par mesure, intégrées au rythme normal)":["minutes (1 to 8 searches per measurement, built into the normal pace)","minutos (1 a 8 búsquedas por medición, integradas en el ritmo normal)"],"Achat max = plancher − taxe EA 5 % − marge. Plancher = 3e prix le plus bas des annonces du filtre. Chaque carte trouvée est aussi comparée à son prix fut.gg : si elle ne rapporte pas la marge, elle est ignorée.":["Max buy = floor − 5 % EA tax − margin. Floor = 3rd lowest price of the filter's listings. Each card found is also compared to its fut.gg price: if it doesn't earn the margin, it is skipped.","Compra máx. = suelo − impuesto EA 5 % − margen. Suelo = 3.er precio más bajo de los anuncios del filtro. Cada carta encontrada se compara también con su precio fut.gg: si no deja el margen, se ignora."],"Enchères":["Auctions","Subastas"],"Enchérir aussi":["Bid as well","Pujar también"],"Enchérit sur les cartes qui expirent bientôt, jusqu'à l'« Enchère max » du filtre.":["Bids on cards expiring soon, up to the filter's “Max bid”.","Puja por cartas que caducan pronto, hasta la «Puja máx.» del filtro."],"Si fin dans moins de":["If ending in less than","Si termina en menos de"],"S, M ou H (ex. 90S, 5M)":["S, M or H (e.g. 90S, 5M)","S, M o H (ej. 90S, 5M)"],"Enchères par recherche":["Bids per search","Pujas por búsqueda"],"Recherche d'enchères toutes les":["Auction search every","Búsqueda de subastas cada"],"recherches, quand le filtre a aussi un prix d'achat max":["searches, when the filter also has a max buy price","búsquedas, cuando el filtro tiene también precio de compra máx."],"Enchères actives max":["Max active bids","Pujas activas máx."],"Enchérir directement au max":["Bid the max right away","Pujar directamente el máximo"],"Surenchérir si dépassé":["Outbid if outbid","Sobrepujar si te superan"],"Retirer les enchères perdues du suivi":["Remove lost bids from tracking","Quitar del seguimiento las pujas perdidas"],"Acheter à un pourcentage du prix FUTBIN (suivi en direct pendant le bot) : choisis « % du prix FUTBIN » dans le bloc Prix de l'onglet Cible, filtre par filtre.":["Buy at a percentage of the FUTBIN price (live tracking while the bot runs): choose “% of FUTBIN price” in the Price block of Filters, filter by filter.","Comprar a un porcentaje del precio FUTBIN (seguimiento en directo con el bot en marcha): elige «% del precio FUTBIN» en el bloque Precio de Filtros, filtro por filtro."],"Après un achat":["After a purchase","Tras una compra"],"Que faire de la carte ?":["What to do with the card?","¿Qué hacer con la carta?"],"La mettre en vente automatiquement":["List it automatically","Ponerla en venta automáticamente"],"L'envoyer dans la liste des transferts":["Send it to the transfer list","Enviarla a la lista de fichajes"],"La laisser dans les non attribués":["Leave it in unassigned","Dejarla en no asignados"],"Durée de l'annonce":["Listing duration","Duración del anuncio"],"Bénéfice minimum":["Minimum profit","Beneficio mínimo"],"Après taxe EA de 5 %. Sinon la carte n'est pas mise en vente.":["After 5 % EA tax. Otherwise the card is not listed.","Tras el impuesto del 5 % de EA. Si no, la carta no se pone en venta."],"Au démarrage, cartes restées dans les non attribués":["On start, cards left in unassigned","Al iniciar, cartas que quedan en no asignados"],"Remettre en vente celles achetées par le bot":["List again the ones bought by the bot","Volver a poner en venta las compradas por el bot"],"… et aussi celles achetées sur le marché":["… and also those bought on the market","… y también las compradas en el mercado"],"Jamais les cartes de packs ni les non échangeables. Le prix d'achat sert au bénéfice minimum.":["Never pack cards or untradable ones. The buy price is used for the minimum profit.","Nunca cartas de sobres ni no intercambiables. El precio de compra sirve para el beneficio mínimo."],"Ne pas vendre au-dessus de la note":["Don't sell above rating","No vender por encima de la media"],"% du prix FUTBIN de la carte achetée":["% of the bought card's FUTBIN price","% del precio FUTBIN de la carta comprada"],"Chaque filtre peut avoir son propre réglage (onglet Cible).":["Each filter can have its own setting (Filters tab).","Cada filtro puede tener su propio ajuste (pestaña Filtros)."],"Prix de revente par défaut":["Default resale price","Precio de reventa por defecto"],"Valeur tirée au hasard dans la plage. Le prix FUTBIN de la version achetée est relu juste après l'achat.":["Value picked at random within the range. The FUTBIN price of the version bought is re-read right after purchase.","Valor elegido al azar en el intervalo. El precio FUTBIN de la versión comprada se relee justo después de la compra."],"Si FUTBIN n'a pas de prix":["If FUTBIN has no price","Si FUTBIN no tiene precio"],"Vendre au prix minimum actuel du marché":["Sell at the current minimum market price","Vender al precio mínimo actual del mercado"],"Vendre un palier sous le minimum du marché":["Sell one step below the market minimum","Vender un escalón por debajo del mínimo del mercado"],"Ne pas lister (liste des transferts)":["Don't list (transfer list)","No poner en venta (lista de fichajes)"],"Recherche les annonces de la version exacte (1 à 4 recherches EA) et prend la moins chère, hors tes propres annonces. Aussi utilisé pour le relist FUTBIN et « Lister au prix FUTBIN ». Le bénéfice minimum reste appliqué.":["Searches listings of the exact version (1 to 4 EA searches) and takes the cheapest, excluding your own listings. Also used for FUTBIN relisting and “List at FUTBIN price”. The minimum profit still applies.","Busca anuncios de la versión exacta (1 a 4 búsquedas EA) y toma el más barato, sin contar tus propios anuncios. También se usa para reanunciar con FUTBIN y «Poner en venta al precio FUTBIN». El beneficio mínimo se sigue aplicando."],"Historique des prix (FUTBIN)":["Price history (FUTBIN)","Historial de precios (FUTBIN)"],"Utiliser l'historique des prix":["Use price history","Usar el historial de precios"],"Page FUTBIN de la carte (prix heure par heure). Achats et enchères : le plus bas entre la référence et le prix du moment. Vente : prix du marché, ou prix moyen si l'écart est trop grand.":["The card's FUTBIN page (hour-by-hour prices). Purchases and bids: the lower of the reference and the current price. Sale: market price, or average price if the gap is too large.","Página FUTBIN de la carta (precios hora a hora). Compras y pujas: el menor entre la referencia y el precio del momento. Venta: precio de mercado, o precio medio si la diferencia es demasiado grande."],"Cartes à partir de":["Cards from","Cartas a partir de"],"crédits ; en dessous, fonctionnement habituel (0 = désactivé)":["coins; below that, usual behaviour (0 = off)","monedas; por debajo, funcionamiento habitual (0 = desactivado)"],"Référence : médiane sur":["Reference: median over","Referencia: mediana sobre"],"Tendance rapide si écart de":["Fast trend if a gap of","Tendencia rápida si una diferencia de"],"% entre les 3 dernières heures et les 24 h : le prix du moment passe alors sur 3 h":["% between the last 3 hours and 24 h: the current price then uses 3 h","% entre las últimas 3 horas y las 24 h: el precio del momento pasa entonces a 3 h"],"Vente : écart max marché / moyenne":["Sale: max market / average gap","Venta: diferencia máx. mercado / media"],"% ; au-delà, vente au prix moyen au lieu du prix du marché":["%; beyond that, sells at the average price instead of the market price","%; por encima, venta al precio medio en lugar del precio de mercado"],"La mise en vente passe par le service EA (la carte est d'abord déplacée dans la liste des transferts). Les limites de prix EA sont respectées automatiquement.":["Listing goes through the EA service (the card is first moved to the transfer list). EA price limits are respected automatically.","La puesta en venta pasa por el servicio de EA (la carta se mueve primero a la lista de fichajes). Los límites de precio de EA se respetan automáticamente."],"Rythme des recherches":["Search pace","Ritmo de búsquedas"],"En secondes (décimales acceptées, ex. 4.5-7). Mesuré d'une recherche à la suivante.":["In seconds (decimals accepted, e.g. 4.5-7). Measured from one search to the next.","En segundos (se admiten decimales, ej. 4.5-7). Medido de una búsqueda a la siguiente."],"Délai après un achat":["Delay after a purchase","Espera tras una compra"],"Pauses & arrêt":["Pauses & stop","Pausas y parada"],"Pause toutes les":["Pause every","Pausa cada"],"Durée de la pause":["Pause duration","Duración de la pausa"],"Arrêt automatique après":["Automatic stop after","Parada automática tras"],"Fraîcheur des résultats":["Result freshness","Frescura de los resultados"],"Automatique (conseillé, ne rate aucune annonce)":["Automatic (recommended, misses no listing)","Automático (recomendado, no se pierde ningún anuncio)"],"Achat min variable":["Variable min buy","Compra mín. variable"],"Enchère min variable":["Variable min bid","Puja mín. variable"],"Chaque recherche est différente pour qu'EA renvoie des résultats frais et non une page en cache.":["Each search is different so that EA returns fresh results and not a cached page.","Cada búsqueda es distinta para que EA devuelva resultados frescos y no una página en caché."],"1 suffit avec un prix max serré.":["1 is enough with a tight max price.","1 basta con un precio máx. ajustado."],"Modes achat/enchère min.":["Min buy/bid modes","Modos de compra/puja mín."],"Garder l'onglet actif en arrière-plan":["Keep the tab active in the background","Mantener la pestaña activa en segundo plano"],"Signal audio inaudible pour que Chrome ne ralentisse pas le bot (icône haut-parleur sur l'onglet).":["Inaudible audio signal so Chrome doesn't slow the bot down (speaker icon on the tab).","Señal de audio inaudible para que Chrome no ralentice el bot (icono de altavoz en la pestaña)."],"Avancé : erreurs EA":["Advanced: EA errors","Avanzado: errores de EA"],"Arrêt après N limitations":["Stop after N limitations","Detener tras N limitaciones"],"Arrêt après N échecs":["Stop after N failures","Detener tras N fallos"],"Codes d'arrêt personnalisés":["Custom stop codes","Códigos de parada personalizados"],"Captcha (458), compte bloqué et marché verrouillé (494) arrêtent toujours le bot immédiatement.":["Captcha (458), blocked account and locked market (494) always stop the bot immediately.","Captcha (458), cuenta bloqueada y mercado bloqueado (494) siempre detienen el bot de inmediato."],"Recharger la page et relancer le bot si le web app se bloque":["Reload the page and restart the bot if the web app freezes","Recargar la página y reiniciar el bot si la web app se bloquea"],"Recherches en échec d'affilée, erreurs internes, session perdue : la page est rechargée, puis le bot repart seul avec ses enchères en cours.":["Failed searches in a row, internal errors, lost session: the page is reloaded, then the bot restarts on its own with its current bids.","Búsquedas fallidas seguidas, errores internos, sesión perdida: se recarga la página y el bot se reinicia solo con sus pujas en curso."],"Aussi pour une enchère bloquée":["Also for a stuck bid","También para una puja bloqueada"],"Quand une surenchère est encore refusée après la relecture (3 refus d'affilée).":["When an outbid is still refused after the re-read (3 refusals in a row).","Cuando una sobrepuja sigue rechazada tras la relectura (3 rechazos seguidos)."],"Cliquer sur « Connexion » de l'accueil EA":["Click “Log in” on the EA home page","Pulsar «Iniciar sesión» en la página de inicio de EA"],"Seulement après un rechargement automatique. Si EA demande tes identifiants ou un code, le bot t'alerte et ne relance pas.":["Only after an automatic reload. If EA asks for your credentials or a code, the bot alerts you and doesn't restart.","Solo tras una recarga automática. Si EA pide tus credenciales o un código, el bot te avisa y no se reinicia."],"au-delà : arrêt comme avant (avec alerte)":["beyond: stops as before (with an alert)","por encima: se detiene como antes (con alerta)"],"Rafraîchissement préventif":["Preventive refresh","Actualización preventiva"],"toutes les N heures (0 = jamais), jamais pendant une fin d'enchère":["every N hours (0 = never), never during the end of an auction","cada N horas (0 = nunca), nunca durante el final de una subasta"],"À lire avant d'activer.":["Read before enabling.","Leer antes de activar."],"L'e-mail et le mot de passe restent sur cet ordinateur, dans le stockage Tampermonkey réservé à ce script. Ils ne sont envoyés qu'au formulaire de connexion EA (signin.ea.com) : jamais dans l'export de configuration, jamais dans les alertes Discord ou Telegram, nulle part ailleurs. Ils ne sont pas chiffrés : quelqu'un qui a accès à ta session sur ce PC, ou à une sauvegarde Tampermonkey qui inclut les données des scripts, peut les lire. Option désactivée par défaut.":["The e-mail and password stay on this computer, in the Tampermonkey storage reserved for this script. They are only sent to the EA login form (signin.ea.com): never in the configuration export, never in Discord or Telegram alerts, nowhere else. They are not encrypted: anyone with access to your session on this PC, or to a Tampermonkey backup that includes script data, can read them. Option off by default.","El e-mail y la contraseña se quedan en este ordenador, en el almacenamiento de Tampermonkey reservado a este script. Solo se envían al formulario de inicio de sesión de EA (signin.ea.com): nunca en la exportación de la configuración, nunca en las alertas de Discord o Telegram, en ningún otro sitio. No están cifrados: cualquiera con acceso a tu sesión en este PC, o a una copia de seguridad de Tampermonkey que incluya los datos de los scripts, puede leerlos. Opción desactivada por defecto."],"Se reconnecter avec e-mail et mot de passe":["Log in again with e-mail and password","Volver a iniciar sesión con e-mail y contraseña"],"Seulement pendant une relance automatique du bot : si EA affiche son écran de connexion, UT Sniper saisit l'e-mail, puis le mot de passe. Code de vérification ou captcha : alerte, connexion à la main.":["Only during an automatic bot restart: if EA shows its login screen, UT Sniper enters the e-mail, then the password. Verification code or captcha: alert, log in manually.","Solo durante un reinicio automático del bot: si EA muestra su pantalla de inicio de sesión, UT Sniper introduce el e-mail y luego la contraseña. Código de verificación o captcha: alerta, inicio de sesión manual."],"À chaque écran de connexion EA":["On every EA login screen","En cada pantalla de inicio de sesión de EA"],"Aussi quand ce n'est pas le bot qui a rechargé la page (session expirée, web app rouvert…). Désactivé : seulement pendant une relance automatique.":["Also when the bot didn't reload the page (session expired, web app reopened…). Off: only during an automatic restart.","También cuando no fue el bot quien recargó la página (sesión caducada, web app reabierta…). Desactivado: solo durante un reinicio automático."],"E-mail du compte EA":["EA account e-mail","E-mail de la cuenta EA"],"Effacer les identifiants":["Erase credentials","Borrar las credenciales"],"Au plus 3 tentatives par heure ; après un refus d'EA, plus aucune tentative tant que tu ne les ressaisis pas.":["At most 3 attempts per hour; after an EA refusal, no more attempts until you enter them again.","Como mucho 3 intentos por hora; tras un rechazo de EA, ningún intento más hasta que las vuelvas a introducir."],"Liste des transferts":["Transfer list","Lista de fichajes"],"Relister les invendus (même prix)":["Relist unsold (same price)","Reanunciar los no vendidos (mismo precio)"],"Vider les vendus":["Clear sold","Vaciar vendidos"],"Mise en vente au prix FUTBIN":["Listing at FUTBIN price","Puesta en venta al precio FUTBIN"],"Liste les cartes disponibles et invendues de ta liste des transferts au prix FUTBIN du moment (% et durée de l'onglet Vente). Sans prix FUTBIN : prix minimum actuel du marché (réglage de l'onglet Vente).":["Lists the available and unsold cards of your transfer list at the current FUTBIN price (% and duration from the Sale tab). Without FUTBIN price: current minimum market price (Sale tab setting).","Pone en venta las cartas disponibles y no vendidas de tu lista de fichajes al precio FUTBIN del momento (% y duración de la pestaña Venta). Sin precio FUTBIN: precio mínimo actual del mercado (ajuste de la pestaña Venta)."],"Lister au prix FUTBIN":["List at FUTBIN price","Poner en venta al precio FUTBIN"],"Automatique pendant le bot":["Automatic while the bot runs","Automático con el bot en marcha"],"Relister les invendus":["Relist unsold","Reanunciar los no vendidos"],"Attention : concerne TOUTES les cartes expirées de la liste.":["Warning: applies to ALL expired cards of the list.","Atención: afecta a TODAS las cartas caducadas de la lista."],"Prix du relist":["Relist price","Precio de reanuncio"],"Au même prix":["At the same price","Al mismo precio"],"Au prix FUTBIN du moment (% de l'onglet Vente)":["At the current FUTBIN price (Sale tab %)","Al precio FUTBIN del momento (% de la pestaña Venta)"],"Au prix FUTBIN : 5 cartes par passage. Sans prix FUTBIN : prix minimum du marché (réglage de l'onglet Vente), et en dernier recours relist au même prix après 3 min.":["At FUTBIN price: 5 cards per pass. Without FUTBIN price: minimum market price (Sale tab setting), and as a last resort relist at the same price after 3 min.","Al precio FUTBIN: 5 cartas por pasada. Sin precio FUTBIN: precio mínimo del mercado (ajuste de la pestaña Venta) y, como último recurso, reanuncio al mismo precio tras 3 min."],"Vider les vendus dès":["Clear sold from","Vaciar vendidos a partir de"],"cartes vendues (0 = jamais). Liste pleine : vidés tout de suite.":["sold cards (0 = never). Full list: cleared right away.","cartas vendidas (0 = nunca). Lista llena: se vacían enseguida."],"Vérifier toutes les":["Check every","Comprobar cada"],"Arrêter si la liste est pleine":["Stop if the list is full","Detener si la lista está llena"],"Source des prix":["Price source","Fuente de precios"],"Prix utilisés par le bot":["Prices used by the bot","Precios usados por el bot"],"fut.gg (instantané), FUTBIN en secours — conseillé":["fut.gg (instant), FUTBIN as fallback — recommended","fut.gg (instantáneo), FUTBIN de respaldo — recomendado"],"fut.gg : tous les prix en un téléchargement toutes les 5 min (même source que Paletools), disponibles tout de suite. FUTBIN : lu carte par carte, plus lent et parfois bloqué.":["fut.gg: all prices in one download every 5 min (same source as Paletools), available right away. FUTBIN: read card by card, slower and sometimes blocked.","fut.gg: todos los precios en una descarga cada 5 min (misma fuente que Paletools), disponibles enseguida. FUTBIN: leído carta por carta, más lento y a veces bloqueado."],"Accès FUTBIN":["FUTBIN access","Acceso a FUTBIN"],"Vider le cache des prix":["Clear the price cache","Vaciar la caché de precios"],"Les prix sont lus sur les pages FUTBIN (comme dans ton navigateur). Une seule requête à la fois, espacées, et ralentissement automatique si FUTBIN bloque.":["Prices are read from FUTBIN pages (as in your browser). One request at a time, spaced out, and automatic slowdown if FUTBIN blocks.","Los precios se leen en las páginas de FUTBIN (como en tu navegador). Una solicitud cada vez, espaciadas, y ralentización automática si FUTBIN bloquea."],"Rafraîchissement des prix":["Price refresh","Actualización de precios"],"Plateforme des prix":["Price platform","Plataforma de precios"],"Cibles du bot et achats DCE":["Bot targets and SBC purchases","Objetivos del bot y compras SBC"],"relus toutes les N secondes (60 à 120)":["re-read every N seconds (60 to 120)","releídos cada N segundos (60 a 120)"],"Cartes affichées":["Displayed cards","Cartas mostradas"],"secondes ; moins souvent si le prix ne bouge pas":["seconds; less often if the price doesn't move","segundos; menos a menudo si el precio no se mueve"],"Saut de prix suspect":["Suspicious price jump","Salto de precio sospechoso"],"% d'écart : revérifié avant que le bot l'utilise":["% gap: re-checked before the bot uses it","% de diferencia: se vuelve a comprobar antes de que el bot lo use"],"Écart entre requêtes":["Gap between requests","Intervalo entre solicitudes"],"Secours : page FUTBIN cachée":["Fallback: hidden FUTBIN page","Respaldo: página FUTBIN oculta"],"Si FUTBIN refuse la requête directe (Cloudflare), la page est chargée dans une iframe invisible.":["If FUTBIN refuses the direct request (Cloudflare), the page is loaded in an invisible iframe.","Si FUTBIN rechaza la solicitud directa (Cloudflare), la página se carga en un iframe invisible."],"Marge sur le prix FUTBIN":["Margin on the FUTBIN price","Margen sobre el precio FUTBIN"],"% ajoutés au prix FUTBIN pour le prix max des manquants":["% added to the FUTBIN price for the missing players' max price","% añadido al precio FUTBIN para el precio máx. de los que faltan"],"Recherches par joueur":["Searches per player","Búsquedas por jugador"],"⚡ Importer une solution dans le défi affiché":["⚡ Import a solution into the challenge shown","⚡ Importar una solución en el desafío mostrado"],"Ouvre l'équipe d'un défi dans EA, puis clique ici et colle le lien de la solution FUTBIN. Le défi n'est jamais envoyé automatiquement.":["Open a challenge squad in EA, then click here and paste the FUTBIN solution link. The challenge is never submitted automatically.","Abre la plantilla de un desafío en EA, pulsa aquí y pega el enlace de la solución de FUTBIN. El desafío nunca se envía automáticamente."],"Achat, captcha, arrêt.":["Purchase, captcha, stop.","Compra, captcha, parada."],"Volume (0 à 1)":["Volume (0 to 1)","Volumen (0 a 1)"],"Notifications du navigateur":["Browser notifications","Notificaciones del navegador"],"Pratique quand l'onglet est en arrière-plan.":["Handy when the tab is in the background.","Útil cuando la pestaña está en segundo plano."],"Tester : achat":["Test: purchase","Probar: compra"],"Le badge (panneau fermé) se déplace en maintenant le clic et en le faisant glisser ; sa position est mémorisée.":["The badge (panel closed) can be moved by holding the click and dragging it; its position is remembered.","La insignia (panel cerrado) se mueve manteniendo pulsado el clic y arrastrándola; su posición se recuerda."],"Remettre le badge en bas à droite":["Put the badge back at the bottom right","Volver a poner la insignia abajo a la derecha"],"Token du bot Telegram":["Telegram bot token","Token del bot de Telegram"],"Envoyer un message de test":["Send a test message","Enviar un mensaje de prueba"],"Quand prévenir ?":["When to notify?","¿Cuándo avisar?"],"Achat réussi":["Successful purchase","Compra correcta"],"Achat raté":["Missed purchase","Compra perdida"],"Mise en vente":["Listing","Puesta en venta"],"Arrêt du bot":["Bot stop","Parada del bot"],"Captcha et blocages EA sont toujours signalés.":["Captcha and EA blocks are always reported.","Los captchas y bloqueos de EA siempre se avisan."],"Complétion":["Completion","Completado"],"Sauvegarde de la configuration":["Configuration backup","Copia de seguridad de la configuración"],"Réglages, filtres, statistiques et liens FUTBIN dans un fichier JSON (il contient aussi tes webhooks Discord / Telegram). Sert aussi à reprendre les données de UT Sniper 6.2.1.":["Settings, filters, statistics and FUTBIN links in a JSON file (it also contains your Discord / Telegram webhooks). Also used to take over data from UT Sniper 6.2.1.","Ajustes, filtros, estadísticas y enlaces de FUTBIN en un archivo JSON (contiene también tus webhooks de Discord / Telegram). Sirve también para recuperar los datos de UT Sniper 6.2.1."],"Exporter la configuration":["Export the configuration","Exportar la configuración"],"Importer une sauvegarde…":["Import a backup…","Importar una copia…"],"Exporter les achats (CSV)":["Export purchases (CSV)","Exportar compras (CSV)"],"Exporter les enchères (CSV)":["Export bids (CSV)","Exportar pujas (CSV)"],"Remettre les stats à zéro":["Reset stats","Poner las estadísticas a cero"],"Achat & enchères":["Buy & bids","Compra y pujas"],"Réglages":["Settings","Ajustes"],"Sans recherches":["No searches","Sin búsquedas"],"bénéfice":["profit","beneficio"],"dépensé":["spent","gastado"],"profit estimé":["estimated profit","beneficio estimado"],"Clique sur Reprendre pour continuer":["Click Resume to continue","Pulsa Reanudar para continuar"],"▶ Démarrer":["▶ Start","▶ Iniciar"],"Mise en vente des cartes achetées… (Stop pour interrompre)":["Listing bought cards… (Stop to interrupt)","Poniendo en venta las cartas compradas… (Stop para interrumpir)"],"Arrêt en cours (fin de la requête en cours)…":["Stopping (finishing the current request)…","Deteniendo (terminando la solicitud en curso)…"],"Synchronisation avec EA…":["Syncing with EA…","Sincronizando con EA…"],"Prêt":["Ready","Listo"],"Pause manuelle : clique sur Reprendre pour continuer.":["Manual pause: click Resume to continue.","Pausa manual: pulsa Reanudar para continuar."],"Profit estimé":["Estimated profit","Beneficio estimado"],"Crédits":["Coins","Monedas"],"Durée":["Duration","Duración"],"Ratés · profit":["Missed · profit","Perdidas · beneficio"],"Thème : automatique (comme le système), clair ou sombre":["Theme: automatic (same as the system), light or dark","Tema: automático (como el sistema), claro u oscuro"],"Fermer le panneau":["Close the panel","Cerrar el panel"],"Recherches par minute (total dans la ligne d'état)":["Searches per minute (total in the status line)","Búsquedas por minuto (total en la línea de estado)"],"Achats immédiats ratés · profit estimé perdu (revente nette − prix de l'annonce)":["Missed buy-now purchases · estimated profit lost (net resale − listing price)","Compras inmediatas perdidas · beneficio estimado perdido (reventa neta − precio del anuncio)"],"Glisser pour redimensionner":["Drag to resize","Arrastra para cambiar el tamaño"],"Exporter les transactions (CSV)":["Export transactions (CSV)","Exportar transacciones (CSV)"],"Vider le journal":["Clear the log","Vaciar el registro"],"Réduire / agrandir":["Collapse / expand","Reducir / ampliar"],"Réduire le journal":["Collapse the log","Reducir el registro"],"Arrêter le bot":["Stop the bot","Detener el bot"],"Démarrer le bot":["Start the bot","Iniciar el bot"],"Démarrer":["Start","Iniciar"],"Ouvrir le sniper":["Open the sniper","Abrir el sniper"],"Clic maintenu pour déplacer":["Hold the click to move","Mantén pulsado para mover"],"relance automatique annulée":["automatic restart cancelled","reinicio automático cancelado"],"Relance automatique annulée.":["Automatic restart cancelled.","Reinicio automático cancelado."],"relance auto : attente du web app":["auto restart: waiting for the web app","reinicio auto: esperando la web app"],"Relance automatique : la durée maximale du bot est atteinte, pas de redémarrage.":["Automatic restart: the bot's maximum duration has been reached, no restart.","Reinicio automático: se alcanzó la duración máxima del bot, no se reinicia."],"démarrage refusé (voir le journal)":["start refused (see the log)","inicio rechazado (ver el registro)"],"connexion EA non aboutie (code de vérification, captcha ou identifiants ?)":["EA login failed (verification code, captcha or credentials?)","inicio de sesión de EA fallido (¿código de verificación, captcha o credenciales?)"],"connexion EA requise (active la reconnexion avec e-mail et mot de passe, onglet Timing)":["EA login required (enable login with e-mail and password, Timing tab)","inicio de sesión de EA necesario (activa la reconexión con e-mail y contraseña, pestaña Ritmo)"],"web app pas prêt après 8 min":["web app not ready after 8 min","web app no lista tras 8 min"],"rechargement programmé annulé":["scheduled reload cancelled","recarga programada cancelada"],"Rechargement programmé annulé.":["Scheduled reload cancelled.","Recarga programada cancelada."],"rien saisi, aucun identifiant enregistré (onglet Timing)":["nothing entered, no credentials saved (Timing tab)","nada introducido, ninguna credencial guardada (pestaña Ritmo)"],"rien saisi, la page de connexion ne vient pas d'une relance du bot (active « à chaque écran de connexion » pour tous les cas)":["nothing entered, the login page doesn't come from a bot restart (enable “on every login screen” for all cases)","nada introducido, la página de inicio de sesión no viene de un reinicio del bot (activa «en cada pantalla de inicio de sesión» para todos los casos)"],"rien saisi, identifiants refusés par EA lors d'un essai précédent : ressaisis-les (onglet Timing)":["nothing entered, credentials refused by EA on a previous attempt: enter them again (Timing tab)","nada introducido, credenciales rechazadas por EA en un intento anterior: vuelve a introducirlas (pestaña Ritmo)"],"3 connexions automatiques dans l'heure : arrêt, connecte-toi à la main":["3 automatic logins this hour: stopping, log in manually","3 inicios de sesión automáticos en la hora: parada, inicia sesión a mano"],"connexion EA automatique sans résultat après 90 s, connecte-toi à la main":["automatic EA login without result after 90 s, log in manually","inicio de sesión automático en EA sin resultado tras 90 s, inicia sesión a mano"],"EA demande un captcha à la connexion : connecte-toi à la main":["EA asks for a captcha at login: log in manually","EA pide un captcha al iniciar sesión: inicia sesión a mano"],"e-mail et mot de passe envoyés à EA":["e-mail and password sent to EA","e-mail y contraseña enviados a EA"],"EA demande un code de vérification : connecte-toi à la main":["EA asks for a verification code: log in manually","EA pide un código de verificación: inicia sesión a mano"],"Aucun identifiant enregistré.":["No credentials saved.","Ninguna credencial guardada."],"promesse rejetée":["promise rejected","promesa rechazada"],"Commune":["Common","Común"],"Rareté":["Rarity","Rareza"],"Filtre":["Filter","Filtro"],"Joueur":["Player","Jugador"],"Argent":["Silver","Plata"],"Prudent":["Careful","Prudente"],"Rapide":["Fast","Rápido"],"En chasse":["Hunting","Cazando"],"En pause":["Paused","En pausa"],"Pause auto":["Auto pause","Pausa auto"],"erreur inconnue":["unknown error","error desconocido"],"3 h (tendance rapide)":["3 h (fast trend)","3 h (tendencia rápida)"],"coins insuffisants":["not enough coins","monedas insuficientes"],"Carte":["Card","Carta"],"liste de suivi":["watch list","lista de seguimiento"],"auto · aucune annonce":["auto · no listing","auto · ningún anuncio"],"aucun (marge trop faible)":["none (margin too low)","ninguno (margen demasiado bajo)"],"max fixe":["fixed max","máx. fijo"],"max fixe (historique FUTBIN en lecture)":["fixed max (reading FUTBIN history)","máx. fijo (leyendo historial FUTBIN)"],"mode Galerie":["Gallery mode","modo Galería"],"erreur interne":["internal error","error interno"],"reconnexion au compte EA…":["logging in to the EA account…","reconectando a la cuenta EA…"],"dernier rechargement il y a moins de 3 min":["last reload less than 3 min ago","última recarga hace menos de 3 min"],"retrait suivi":["tracking removed","seguimiento retirado"],"Vendues":["Sold","Vendidas"],"Invendues":["Unsold","Sin vender"],"Disponibles":["Available","Disponibles"],"Occupation":["Usage","Ocupación"],"Valeur vendue":["Sold value","Valor vendido"],"Invendues + disponibles":["Unsold + available","Sin vender + disponibles"],"Coins actuels":["Current coins","Monedas actuales"],"envoi…":["sending…","enviando…"],"Page FUTBIN introuvable (404).":["FUTBIN page not found (404).","Página FUTBIN no encontrada (404)."],"page FUTBIN, indicatif":["FUTBIN page, indicative","página FUTBIN, orientativo"],"lecture en cours":["reading","leyendo"],"file d'attente":["queue","cola"],"ralenti (FUTBIN bloque)":["slowed down (FUTBIN is blocking)","ralentizado (FUTBIN bloquea)"],"Plateforme":["Platform","Plataforma"],"En attente":["Waiting","En espera"],"FUTBIN ralenti":["FUTBIN slowed down","FUTBIN ralentizado"],"chargement impossible":["loading impossible","carga imposible"],"Toutes":["All","Todas"],"Zone : milieu":["Area: midfield","Zona: medio campo"],"Zone : attaque":["Area: attack","Zona: ataque"],"G (gardien)":["GK (goalkeeper)","POR (portero)"],"liste EA au chargement…":["loading EA list…","cargando lista de EA…"],"catalogue EA indisponible ?":["EA catalogue unavailable?","¿catálogo de EA no disponible?"],"catalogue indisponible":["catalogue unavailable","catálogo no disponible"],"Connecte-toi au web app EA d'abord.":["Log in to the EA web app first.","Inicia sesión primero en la web app de EA."],"fichier illisible (JSON attendu)":["unreadable file (JSON expected)","archivo ilegible (se espera JSON)"],"rentable de justesse":["barely profitable","rentable por poco"],"Suivies":["Tracked","Seguidas"],"Perdues":["Lost","Perdidas"],"Abandon.":["Abandoned","Abandon."],"Marge moy.":["Avg. margin","Margen medio"],"Rentables":["Profitable","Rentables"],"Verdict":["Verdict","Veredicto"],"Issue":["Outcome","Resultado"],"Ton max":["Your max","Tu máx."],"ton max":["your max","tu máx."],"Revente nette":["Net resale","Reventa neta"],"Marge":["Margin","Margen"],"Recherches":["Searches","Búsquedas"],"Affaires":["Deals","Gangas"],"Achats":["Purchases","Compras"],"Vendues / en attente":["Sold / pending","Vendidas / pendientes"],"Achat":["Buy","Compra"],"Vendue":["Sold","Vendida"],"Aucune fourchette EA en cache.":["No EA range cached.","Ningún rango de EA en caché."],"Profit garanti min.":["Min. guaranteed profit","Beneficio garantizado mín."],"Par ligue":["By league","Por liga"],"Par nation":["By nation","Por nación"],"Par club":["By club","Por club"],"Par poste":["By position","Por posición"],"ligue + poste, nation + poste, club + poste":["league + position, nation + position, club + position","liga + posición, nación + posición, club + posición"],"erreur EA":["EA error","error de EA"],"aucun gain":["no gain","sin ganancia"],"Mode Galerie":["Gallery mode","Modo Galería"],"Lire ma galerie":["Read my gallery","Leer mi galería"],"Connecte-toi au web app EA avant.":["Log in to the EA web app first.","Inicia sesión antes en la web app de EA."],"Objectif (gemmes)":["Target (gems)","Objetivo (gemas)"],"Avancement actuel":["Current progress","Avance actual"],"Note min.":["Min. rating","Media mín."],"Envois max":["Max submissions","Envíos máx."],"Recherches en snipe":["Snipe searches","Búsquedas de snipe"],"Lire l'avancement":["Read progress","Leer el avance"],"Acheter l'envoi":["Buy the submission","Comprar el envío"],"Solution":["Solution","Solución"],"base Paletools introuvable":["Paletools database not found","base de Paletools no encontrada"],"lecture trackedPlayers impossible":["cannot read trackedPlayers","no se puede leer trackedPlayers"],"hors budget":["over budget","fuera de presupuesto"],"Hors budget":["Over budget","Fuera de presupuesto"],"Perte max.":["Max loss","Pérdida máx."],"Recalculer":["Recalculate","Recalcular"],"Plan par club":["Plan by club","Plan por club"],"Cible":["Target","Objetivo"],"Filtres de snipe":["Snipe filters","Filtros de snipe"],"Rotation entre filtres":["Filter rotation","Rotación entre filtros"],"Poste":["Position","Posición"],"Note min":["Min rating","Media mín."],"Note max":["Max rating","Media máx."],"Mode":["Mode","Modo"],"Montant fixe":["Fixed amount","Importe fijo"],"Montant max":["Max amount","Importe máx."],"ex. 75":["e.g. 75","ej. 75"],"Optionnel.":["Optional.","Opcional."],"Revente":["Resale","Reventa"],"ID de version exacte":["Exact version ID","ID de versión exacto"],"ex. 50565123":["e.g. 50565123","ej. 50565123"],"Import & test":["Import & test","Importar y probar"],"Marge minimale (coins)":["Minimum margin (coins)","Margen mínimo (monedas)"],"Vente":["Sale","Venta"],"1 heure":["1 hour","1 hora"],"3 heures":["3 hours","3 horas"],"6 heures":["6 hours","6 horas"],"12 heures":["12 hours","12 horas"],"1 jour":["1 day","1 día"],"3 jours":["3 days","3 días"],"Ne rien faire":["Do nothing","No hacer nada"],"Timing":["Timing","Ritmo"],"Profil":["Profile","Perfil"],"Temps entre deux recherches":["Time between searches","Tiempo entre dos búsquedas"],"Recherches max / minute":["Max searches / minute","Búsquedas máx. / minuto"],"Garde-fou anti-blocage.":["Anti-block safeguard.","Salvaguarda anti-bloqueo."],"Anti-cache EA":["EA anti-cache","Anti-caché EA"],"Pages parcourues":["Pages browsed","Páginas recorridas"],"Plafond anti-cache":["Anti-cache cap","Tope anti-caché"],"Pause si EA limite (429/512/521)":["Pause if EA limits (429/512/521)","Pausa si EA limita (429/512/521)"],"ex. 470, 473":["e.g. 470, 473","ej. 470, 473"],"Rechargement automatique":["Automatic reload","Recarga automática"],"Rechargements max par heure":["Max reloads per hour","Recargas máx. por hora"],"Reconnexion au compte EA":["EA account login","Reconexión a la cuenta EA"],"Transferts":["Transfers","Fichajes"],"FUTBIN, fut.gg en secours":["FUTBIN, fut.gg as fallback","FUTBIN, fut.gg de respaldo"],"fut.gg uniquement":["fut.gg only","solo fut.gg"],"FUTBIN uniquement":["FUTBIN only","solo FUTBIN"],"Automatique (plateforme de ton compte)":["Automatic (your account's platform)","Automático (plataforma de tu cuenta)"],"Console (PlayStation / Xbox)":["Console (PlayStation / Xbox)","Consola (PlayStation / Xbox)"],"secondes entre deux pages FUTBIN":["seconds between two FUTBIN pages","segundos entre dos páginas FUTBIN"],"DCE : solutions FUTBIN":["SBC: FUTBIN solutions","SBC: soluciones FUTBIN"],"Pause entre recherches":["Pause between searches","Pausa entre búsquedas"],"Alertes":["Alerts","Alertas"],"Son & bureau":["Sound & desktop","Sonido y escritorio"],"Sons":["Sounds","Sonidos"],"Tester : alerte":["Test: alert","Probar: alerta"],"Badge flottant":["Floating badge","Insignia flotante"],"Discord & Telegram":["Discord & Telegram","Discord y Telegram"],"Webhook Discord":["Discord webhook","Webhook de Discord"],"Chat ID Telegram":["Telegram chat ID","Chat ID de Telegram"],"ex. 123456789":["e.g. 123456789","ej. 123456789"],"Points rentables":["Profitable points","Puntos rentables"],"Gemmes":["Gems","Gemas"],"Explorer":["Explorer","Explorador"],"Stats":["Stats","Estadísticas"],"Snipe":["Snipe","Snipe"],"Filtres":["Filters","Filtros"],"Collection":["Collection","Colección"],"Outils":["Tools","Útiles"],"Bilan":["Results","Balance"],"Rythme & reprise":["Pace & recovery","Ritmo y reanudación"],"FUTBIN & DCE":["FUTBIN & SBC","FUTBIN y SBC"],"Auto":["Auto","Auto"],"Clair":["Light","Claro"],"Sombre":["Dark","Oscuro"],"Tout":["All","Todo"],"Relance auto…":["Auto restart…","Reinicio auto…"],"Ouvrir UT Sniper":["Open UT Sniper","Abrir UT Sniper"],"Connexion":["Log in","Iniciar sesión"],"erreur page":["page error","error de página"],"Journal":["Log","Registro"],"Fermer":["Close","Cerrar"],"Pause":["Pause","Pausa"],"Reprendre":["Resume","Reanudar"],"▶ Reprendre":["▶ Resume","▶ Reanudar"],"Recherches / min":["Searches / min","Búsquedas / min"],"Langue":["Language","Idioma"],"+ Nouveau":["+ New","+ Nuevo"],"Dupliquer":["Duplicate","Duplicar"],"Supprimer":["Delete","Eliminar"],"recherches":["searches","búsquedas"],"Revente nette − marge":["Net resale − margin","Reventa neta − margen"],"Nation (ID)":["Nation (ID)","Nación (ID)"],"Ligue (ID)":["League (ID)","Liga (ID)"],"Club (ID)":["Club (ID)","Club (ID)"],"Style de jeu (ID)":["PlayStyle (ID)","Estilo de juego (ID)"],"ex. 5 : plancher 1 000 → marge 50":["e.g. 5: floor 1,000 → margin 50","ej. 5: suelo 1.000 → margen 50"],"jours":["days","días"],"recherches (vide = jamais)":["searches (empty = never)","búsquedas (vacío = nunca)"],"vide = jamais":["empty = never","vacío = nunca"],"ex. nom@exemple.com":["e.g. name@example.com","ej. nombre@ejemplo.com"],"Mot de passe EA":["EA password","Contraseña de EA"],"Enregistrer":["Save","Guardar"],"Actualiser":["Refresh","Actualizar"],"jamais":["never","nunca"],"Recharger fut.gg":["Reload fut.gg","Recargar fut.gg"],"Tester FUTBIN":["Test FUTBIN","Probar FUTBIN"],"Ouvrir futbin.com":["Open futbin.com","Abrir futbin.com"],"Lancer l'analyse":["Run the analysis","Lanzar el análisis"],"Exporter":["Export","Exportar"],"Normal":["Normal","Normal"],"DD":["RB","LD"],"DC":["CB","DFC"],"DG":["LB","LI"],"DLD":["RWB","CAD"],"DLG":["LWB","CAI"],"MDC":["CDM","MCD"],"MC":["CM","MC"],"MOC":["CAM","MCO"],"MD":["RM","MD"],"MG":["LM","MI"],"AD":["RW","ED"],"AG":["LW","EI"],"AT":["CF","SD"],"BU":["ST","DC"],"Statut":["Status","Estado"],"disponibles ·":["available ·","disponibles ·"],"· budget max":["· max budget","· presupuesto máx."],"Charger":["Load","Cargar"],"⚡ Solution FUTBIN":["⚡ FUTBIN solution","⚡ Solución FUTBIN"],"actualiser":["refresh","actualizar"],"Fin":["End","Fin"],"Fourchette EA":["EA range","Rango EA"],"Profit au max":["Profit at max","Beneficio al máx."],"Note":["Rating","Media"],"Score":["Score","Puntuación"],"Prix":["Price","Precio"],"Envoi":["Submission","Envío"],"Stockage":["Storage","Almacén"],"Actuel":["Current","Actual"],"Jetons":["Tokens","Fichas"],"Perte max (taxe comprise)":["Max loss (tax included)","Pérdida máx. (impuesto incluido)"],"En cours :":["In progress:","En curso:"],"Objectif":["Target","Objetivo"],"Points":["Points","Puntos"],"Cartes":["Cards","Cartas"],"Cherche les cartes manquantes des collections de clubs (toutes les ligues) et des raretés (Icônes, TOTW, Héros, Holographiques, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) qui font monter ton score de galerie, les achète avec un bénéfice minimum selon le prix fut.gg, puis les remet en vente aussitôt (carte achetée puis revendue = collectée). Les collections de ligues avancent toutes seules. Quelques recherches par carte, puis la suivante.":["Looks for the missing cards of club collections (all leagues) and rarity sets (Icons, TOTW, Heroes, Holographics, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) that raise your gallery score, buys them with a minimum profit based on the fut.gg price, then lists them again right away (a card bought then resold = collected). League collections progress on their own. A few searches per card, then the next one.","Busca las cartas que faltan de las colecciones de clubes (todas las ligas) y de las rarezas (Iconos, TOTW, Héroes, Holográficas, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) que suben tu puntuación de galería, las compra con un beneficio mínimo según el precio fut.gg y las vuelve a poner en venta enseguida (carta comprada y revendida = coleccionada). Las colecciones de ligas avanzan solas. Unas cuantas búsquedas por carta y luego la siguiente."],"Choisir une collection…":["Pick a collection…","Elige una colección…"],"Détail d'une collection":["Collection details","Detalle de una colección"],"Toutes les cartes lues dans le web app EA pour une collection, et pourquoi chacune est visée ou non.":["All cards read in the EA web app for a collection, and why each one is targeted or not.","Todas las cartas leídas en la web app de EA para una colección, y por qué cada una es objetivo o no."],"fut.gg : pas de réponse":["fut.gg: no response","fut.gg: sin respuesta"],"Rarities":["Rarities","Rarezas"],"Relis ta galerie : les premiers détenteurs ne sont pas encore pris en compte.":["Read your gallery again: first owners are not taken into account yet.","Vuelve a leer tu galería: los primeros propietarios aún no se tienen en cuenta."],"✓ collectée · 1er détenteur":["✓ collected · 1st owner","✓ coleccionada · 1.er propietario"],"Scan du marché":["Market scan","Escaneo del mercado"],"scan du marché":["market scan","escaneo del mercado"],"Achat-revente rapide sur toutes les cartes, avec un prix max calculé pour chacune. Priorité aux cartes en hausse (des vendeurs listent encore à l'ancien prix), puis à celles qui décrochent seules, puis à celles dont le prix bouge souvent.":["Quick flips on every card, with a max price worked out for each one. Rising cards come first (some sellers still list at the old price), then cards that drop on their own, then cards whose price moves often.","Compraventa rápida con todas las cartas, con un precio máximo calculado para cada una. Primero las cartas en subida (algunos vendedores aún listan al precio antiguo), luego las que caen solas y después aquellas cuyo precio se mueve a menudo."],"% après taxe EA ; augmente si la carte baisse":["% after EA tax; goes up if the card is falling","% tras la tasa de EA; aumenta si la carta baja"],"Prix minimum des cartes":["Minimum card price","Precio mínimo de las cartas"],"les cartes moins chères sont ignorées":["cheaper cards are ignored","las cartas más baratas se ignoran"],"Part max par carte":["Max share per card","Parte máx. por carta"],"% de tes crédits, cartes du scan comprises":["% of your coins, scan cards included","% de tus monedas, cartas del escaneo incluidas"],"Perte acceptée":["Accepted loss","Pérdida aceptada"],"% net, pour une carte invendue après 2 h":["% net, for a card still unsold after 2 h","% neto, para una carta sin vender tras 2 h"],"Observer sans acheter":["Watch without buying","Observar sin comprar"],"Note les achats qu'il aurait faits et leur prix 30 min après. Rien n'est dépensé.":["Records the purchases it would have made and their price 30 min later. Nothing is spent.","Anota las compras que habría hecho y su precio 30 min después. No se gasta nada."],"Exclure les sorties de moins de":["Exclude cards released less than","Excluir cartas lanzadas hace menos de"],"heures (0 = ne rien exclure)":["hours ago (0 = exclude nothing)","horas (0 = no excluir nada)"],"Exclure les chutes de plus de":["Exclude falls of more than","Excluir caídas de más de"],"% par heure":["% per hour","% por hora"],"Hausse à partir de":["Rise from","Subida a partir de"],"% sur 1 h, confirmée par 2 relevés":["% over 1 h, confirmed by 2 readings","% en 1 h, confirmada por 2 lecturas"],"Décrochage à partir de":["Drop from","Caída a partir de"],"% d'un coup, groupe de prix stable":["% at once, price group stable","% de golpe, grupo de precio estable"],"Cartes surveillées":["Cards watched","Cartas vigiladas"],"les meilleures du moment":["the best right now","las mejores del momento"],"Achats max par carte":["Max purchases per card","Compras máx. por carta"],"par 24 h":["per 24 h","por 24 h"],"Démarrer le scan":["Start the scan","Iniciar el escaneo"],"Le scan tourne seul : tes filtres ne sont pas cherchés pendant ce temps. Chaque carte est mise en vente 1 h ; invendue, elle repart au prix du marché et n'est plus rachetée pendant 24 h.":["The scan runs on its own: your filters are not searched meanwhile. Each card is listed for 1 h; if unsold, it is relisted at the market price and not bought again for 24 h.","El escaneo funciona solo: tus filtros no se buscan mientras tanto. Cada carta se lista 1 h; si no se vende, vuelve al precio de mercado y no se recompra durante 24 h."],"Cibles du moment":["Current targets","Objetivos del momento"],"Cartes en attente de vente":["Cards waiting to sell","Cartas pendientes de venta"],"Observations":["Observations","Observaciones"],"Aucun relevé de prix : démarre le scan, il commence par observer les prix pendant 25 min environ.":["No price readings yet: start the scan, it first watches prices for about 25 min.","Aún no hay lecturas de precios: inicia el escaneo, primero observa los precios unos 25 min."],"Marché (médiane par heure)":["Market (median per hour)","Mercado (mediana por hora)"],"En hausse / en décrochage":["Rising / dropping","En subida / en caída"],"Prix changés au dernier relevé":["Prices changed at last reading","Precios cambiados en la última lectura"],"Signal":["Signal","Señal"],"hausse":["rise","subida"],"décrochage":["drop","caída"],"stable":["stable","estable"],"attente FUTBIN":["waiting for FUTBIN","esperando a FUTBIN"],"Aucune cible avec ces réglages.":["No target with these settings.","Ningún objetivo con estos ajustes."],"Crédits engagés":["Coins tied up","Monedas invertidas"],"Maximum par carte en ce moment":["Max per card right now","Máximo por carta ahora mismo"],"Achetée":["Bought","Comprada"],"En vente à":["Listed at","En venta a"],"Mises en vente":["Listings","Puestas en venta"],"Aucune carte du scan en attente de vente.":["No scan card waiting to sell.","Ninguna carta del escaneo pendiente de venta."],"Aucune observation. Coche « Observer sans acheter » puis démarre le scan.":["No observation yet. Tick “Watch without buying”, then start the scan.","Sin observaciones. Marca «Observar sin comprar» e inicia el escaneo."],"Achats simulés":["Simulated purchases","Compras simuladas"],"Gagnants 30 min après":["Winners 30 min later","Ganadoras 30 min después"],"Résultat estimé":["Estimated result","Resultado estimado"],"Prix 30 min après":["Price 30 min later","Precio 30 min después"],"inconnu":["unknown","desconocido"],"en attente":["waiting","en espera"],"Net":["Net","Neto"],"Vider les observations":["Clear observations","Vaciar observaciones"],"Scan démarré en observation : aucun achat.":["Scan started in watch mode: no purchases.","Escaneo iniciado en modo observación: sin compras."],"Scan du marché démarré.":["Market scan started.","Escaneo del mercado iniciado."],"Scan : aucune cible achetable pour l'instant (historique FUTBIN en lecture, ou prix en chute). Nouvel essai dans 15 s.":["Scan: no target to buy right now (reading FUTBIN history, or prices falling). Trying again in 15 s.","Escaneo: ningún objetivo comprable por ahora (leyendo el historial de FUTBIN o precios en caída). Nuevo intento en 15 s."],"Avancé":["Advanced","Avanzado"],"Une vente au moins toutes les":["At least one sale every","Al menos una venta cada"],"minutes, d'après les ventes FUTBIN (0 = pas de contrôle)":["minutes, from FUTBIN sales (0 = no check)","minutos, según las ventas de FUTBIN (0 = sin control)"],"Ventes":["Sales","Ventas"],"Cartes dont les ventes sont lues":["Cards with sales read","Cartas con ventas leídas"],"Scan : ventes FUTBIN illisibles, les holos sont écartées et la valeur des autres cartes est réduite d'après tes ventes passées.":["Scan: FUTBIN sales unreadable, holos are left out and other cards are valued lower based on your past sales.","Escaneo: ventas de FUTBIN ilegibles, las holos se descartan y el valor de las demás cartas se reduce según tus ventas pasadas."],"Disponible une fois connecté au web app.":["Available once you are signed in to the web app.","Disponible una vez conectado a la web app."],"Démarrage de secours : pas de relance automatique du bot ni de connexion automatique pendant 12 h. Le bot se lance à la main comme d'habitude.":["Rescue start: no automatic bot restart or sign-in for 12 h. Start the bot by hand as usual.","Arranque de rescate: sin reinicio automático del bot ni conexión automática durante 12 h. Inicia el bot a mano como siempre."],"Calcul des cartes visées…":["Working out the targets…","Calculando los objetivos…"],"à":["to","a"]},"P":[["Équipe de la semaine (TOTW) ({0})","Team of the Week (TOTW) ({0})","Equipo de la Semana (TOTW) ({0})"],["Équipe de l'année (TOTY) ({0})","Team of the Year (TOTY) ({0})","Equipo del Año (TOTY) ({0})"],["Équipe de la saison (TOTS) ({0})","Team of the Season (TOTS) ({0})","Equipo de la Temporada (TOTS) ({0})"],["Rareté {0}","Rarity {0}","Rareza {0}"],["Carte #{0}","Card #{0}","Carta #{0}"],["achat ≤ {0} % FUTBIN","buy ≤ {0} % FUTBIN","compra ≤ {0} % FUTBIN"],["— Page chargée à {0} : lignes au-dessus = avant le rechargement —","— Page loaded at {0}: lines above = before the reload —","— Página cargada a las {0}: líneas de arriba = antes de la recarga —"],["fut.gg : « {0} » absent du manifeste","fut.gg: “{0}” missing from the manifest","fut.gg: «{0}» no está en el manifiesto"],["fut.gg : {0} prix pour {1} cartes (format changé ?)","fut.gg: {0} prices for {1} cards (format changed?)","fut.gg: {0} precios para {1} cartas (¿formato cambiado?)"],["aucune annonce, prix moyen {0} {1}","no listing, average price {0} {1}","ningún anuncio, precio medio {0} {1}"],["marché {0} (pas d'historique)","market {0} (no history)","mercado {0} (sin historial)"],["marché {0} · moyenne {1} {2} · référence {3} j {4}","market {0} · average {1} {2} · reference {3} d {4}","mercado {0} · media {1} {2} · referencia {3} d {4}"],["marché {0} · prix actuel {1} (pas d'historique)","market {0} · current price {1} (no history)","mercado {0} · precio actual {1} (sin historial)"],["{0} · écart {1} % > {2} % → prix moyen","{0} · gap {1} % > {2} % → average price","{0} · diferencia {1} % > {2} % → precio medio"],["{0} → prix du marché","{0} → market price","{0} → precio de mercado"],["{0} : aucune annonce jusqu'à {1}, plancher introuvable (cartes rares ou « extinct »). Nouvelle mesure dans {2} min.","{0}: no listing up to {1}, floor not found (rare or “extinct” cards). New measurement in {2} min.","{0}: ningún anuncio hasta {1}, suelo no encontrado (cartas raras o «extinct»). Nueva medición en {2} min."],["Plancher {0} : {1} ({2}, {3} recherche{4})","Floor {0}: {1} ({2}, {3} search(es))","Suelo {0}: {1} ({2}, {3} búsqueda(s))"],["→ achat max {0}","→ max buy {0}","→ compra máx. {0}"],["3e prix le plus bas sur {0} annonces ≤ {1}","3rd lowest price over {0} listings ≤ {1}","3.er precio más bajo en {0} anuncios ≤ {1}"],["page pleine à {0}, estimation","page full at {0}, estimate","página llena a {0}, estimación"],["seulement {0} annonce(s) ≤ {1}","only {0} listing(s) ≤ {1}","solo {0} anuncio(s) ≤ {1}"],["prix final médian de {0} enchères","median final price of {0} auctions","precio final mediano de {0} subastas"],["{0} : prix estimé {1} jugé suspect ({2} : {3}) — le bot se base sur {4} pour ses enchères.","{0}: estimated price {1} looks suspicious ({2}: {3}) — the bot uses {4} for its bids.","{0}: precio estimado {1} sospechoso ({2}: {3}) — el bot usa {4} para sus pujas."],["repère marché {0}","market reference {0}","referencia de mercado {0}"],["· profit raté ≈ {0}{1} (revente {2}, taxe déduite)","· missed profit ≈ {0}{1} (resale {2}, tax deducted)","· beneficio perdido ≈ {0}{1} (reventa {2}, impuesto deducido)"],["{0} : profit raté ≈ {1}{2} (revente {3}).","{0}: missed profit ≈ {1}{2} (resale {3}).","{0}: beneficio perdido ≈ {1}{2} (reventa {3})."],["{0} : profit raté inconnu ({1}).","{0}: missed profit unknown ({1}).","{0}: beneficio perdido desconocido ({1})."],["Une tâche est en cours ({0}) : attends la fin ou arrête-la avant de démarrer le bot.","A task is running ({0}): wait or stop it before starting the bot.","Hay una tarea en curso ({0}): espera o detenla antes de iniciar el bot."],["Prix FUTBIN {0} : saut anormal à {1}, ancien prix gardé en attendant une confirmation.","FUTBIN price {0}: abnormal jump to {1}, old price kept until confirmed.","Precio FUTBIN {0}: salto anormal a {1}, se mantiene el precio anterior hasta confirmarlo."],["Prix FUTBIN {0} : {1} → {2} · achat max {3}.","FUTBIN price {0}: {1} → {2} · max buy {3}.","Precio FUTBIN {0}: {1} → {2} · compra máx. {3}."],["Bot démarré · {0} · attente {1} s","Bot started · {0} · wait {1} s","Bot iniciado · {0} · espera {1} s"],["· pause toutes les ~{0} recherches","· pause every ~{0} searches","· pausa cada ~{0} búsquedas"],["· arrêt dans {0}","· stop in {0}","· parada en {0}"],["Relance après rechargement automatique ({0})","Restart after automatic reload ({0})","Reinicio tras recarga automática ({0})"],["· {0} enchère(s) du bot reprise(s), surenchère conservée.","· {0} bot bid(s) resumed, outbidding kept.","· {0} puja(s) del bot reanudada(s), se mantiene la sobrepuja."],["Erreur inattendue du moteur : {0}","Unexpected engine error: {0}","Error inesperado del motor: {0}"],["Reprise du bot (prochaine recherche dans {0} s).","Bot resumed (next search in {0} s).","Bot reanudado (próxima búsqueda en {0} s)."],["Traitement de {0} carte(s) achetée(s) en attente… (Stop pour interrompre)","Processing {0} bought card(s) waiting… (Stop to interrupt)","Procesando {0} carta(s) comprada(s) pendiente(s)… (Stop para interrumpir)"],["Vente après arrêt : {0}","Selling after stop: {0}","Venta tras la parada: {0}"],["{0} carte(s) achetée(s) non mise(s) en vente : elles sont dans tes non attribués.","{0} bought card(s) not listed: they are in your unassigned pile.","{0} carta(s) comprada(s) sin poner en venta: están en tus no asignados."],["{0} recherche(s), {1} achat(s), {2} dépensés","{0} search(es), {1} purchase(s), {2} spent","{0} búsqueda(s), {1} compra(s), {2} gastados"],["Bot arrêté : {0} · {1}","Bot stopped: {0} · {1}","Bot detenido: {0} · {1}"],["⏹ UT Sniper arrêté : {0} ({1})","⏹ UT Sniper stopped: {0} ({1})","⏹ UT Sniper detenido: {0} ({1})"],["{0} : écran de connexion EA affiché, reconnexion sans recharger la page. Le bot repart seul ensuite.","{0}: EA login screen shown, logging in again without reloading the page. The bot then restarts on its own.","{0}: pantalla de inicio de sesión de EA, reconexión sin recargar la página. Después el bot se reinicia solo."],["déjà {0} rechargement(s) dans l'heure (max {1})","already {0} reload(s) this hour (max {1})","ya {0} recarga(s) en la hora (máx. {1})"],["Rechargement automatique ({0}) programmé à {1} : {2}. Le bot repart seul ensuite.","Automatic reload ({0}) scheduled at {1}: {2}. The bot then restarts on its own.","Recarga automática ({0}) programada a las {1}: {2}. Después el bot se reinicia solo."],["🔄 UT Sniper : {0}, rechargement du web app programmé à {1}.","🔄 UT Sniper: {0}, web app reload scheduled at {1}.","🔄 UT Sniper: {0}, recarga de la web app programada a las {1}."],["rechargement programmé ({0})","reload scheduled ({0})","recarga programada ({0})"],["rechargement programmé à {0}","reload scheduled at {0}","recarga programada a las {0}"],["Rechargement automatique de la page ({0}) · {1} dans l'heure. Le bot repart seul ensuite.","Automatic page reload ({0}) · {1} this hour. The bot then restarts on its own.","Recarga automática de la página ({0}) · {1} en la hora. Después el bot se reinicia solo."],["🔄 UT Sniper : rechargement du web app ({0}), relance automatique.","🔄 UT Sniper: web app reload ({0}), automatic restart.","🔄 UT Sniper: recarga de la web app ({0}), reinicio automático."],["Mises en vente d'après-arrêt interrompues : {0}.","Post-stop listings interrupted: {0}.","Puestas en venta tras la parada interrumpidas: {0}."],["Synchronisation initiale incomplète : {0}","Initial sync incomplete: {0}","Sincronización inicial incompleta: {0}"],["Erreur pendant le cycle ({0}/3) : {1}","Error during the cycle ({0}/3): {1}","Error durante el ciclo ({0}/3): {1}"],["rafraîchissement préventif toutes les {0} h","preventive refresh every {0} h","actualización preventiva cada {0} h"],["Suivi des enchères : {0}","Bid tracking: {0}","Seguimiento de pujas: {0}"],["objectif de {0} achat(s) atteint","target of {0} purchase(s) reached","objetivo de {0} compra(s) alcanzado"],["Pause automatique de {0} s après {1} recherches.","Automatic pause of {0} s after {1} searches.","Pausa automática de {0} s tras {1} búsquedas."],["Filtre suivant : {0} ({1})","Next filter: {0} ({1})","Filtro siguiente: {0} ({1})"],["{0} (mesure du plancher ≤ {1})","{0} (floor measurement ≤ {1})","{0} (medición del suelo ≤ {1})"],["{0} résultats (seuil {1}) : achats ignorés, ton prix max est peut-être au-dessus du marché.","{0} results (threshold {1}): purchases skipped, your max price may be above the market.","{0} resultados (umbral {1}): compras ignoradas, tu precio máx. quizá esté por encima del mercado."],["{0} : {1} annonces sous {2} (page pleine) : prix FUTBIN au-dessus du marché (périmé ou % trop haut), aucun achat. Baisse le % ou fixe un plafond.","{0}: {1} listings under {2} (full page): FUTBIN price above the market (outdated or % too high), no purchase. Lower the % or set a cap.","{0}: {1} anuncios por debajo de {2} (página llena): precio FUTBIN por encima del mercado (desfasado o % demasiado alto), sin compra. Baja el % o fija un tope."],[", réserve {0}",", reserve {0}",", reserva {0}"],["{0} à {1} : coins insuffisants ({2}{3}).","{0} at {1}: not enough coins ({2}{3}).","{0} a {1}: monedas insuficientes ({2}{3})."],["{0} à toi","{0} yours","{0} tuyas"],["{0} déjà tentée(s)","{0} already tried","{0} ya intentada(s)"],["{0} autre(s) carte(s)","{0} other card(s)","{0} carta(s) más"],["{0} trop chère(s) selon fut.gg","{0} too expensive according to fut.gg","{0} demasiado cara(s) según fut.gg"],["{0}{1} · {2} résultat{3}","{0}{1} · {2} result(s)","{0}{1} · {2} resultado(s)"],["(réseau EA {0} ms, page {1} ms)","(EA network {0} ms, page {1} ms)","(red EA {0} ms, página {1} ms)"],[", réaction {0} ms",", reaction {0} ms",", reacción {0} ms"],[", fin dans {0}",", ends in {0}",", termina en {0}"],["Acheté : {0} {1} pour {2} ({3})","Bought: {0} {1} for {2} ({3})","Comprada: {0} {1} por {2} ({3})"],["· profit estimé {0}","· estimated profit {0}","· beneficio estimado {0}"],["✅ Achat : {0} {1} pour {2} coins","✅ Purchase: {0} {1} for {2} coins","✅ Compra: {0} {1} por {2} monedas"],["Raté {0} à {1}","Missed {0} at {1}","Perdida {0} a {1}"],["Raté : {0} à {1}, déjà acheté par quelqu'un d'autre ({2} · {3}){4}.","Missed: {0} at {1}, already bought by someone else ({2} · {3}){4}.","Perdida: {0} a {1}, ya la compró otra persona ({2} · {3}){4}."],["❌ Raté : {0} {1} à {2}","❌ Missed: {0} {1} at {2}","❌ Perdida: {0} {1} a {2}"],["Échec {0} à {1}","Failed {0} at {1}","Fallo {0} a {1}"],["Achat de {0} à {1} abandonné : {2} ({3} · {4}){5}.","Purchase of {0} at {1} abandoned: {2} ({3} · {4}){5}.","Compra de {0} a {1} abandonada: {2} ({3} · {4}){5}."],["Enchère placée : {0} {1} à {2} (max {3}, {4} · fin dans {5} s).","Bid placed: {0} {1} at {2} (max {3}, {4} · ends in {5} s).","Puja realizada: {0} {1} a {2} (máx. {3}, {4} · termina en {5} s)."],["Enchère refusée sur {0} (surenchéri ou terminé).","Bid refused on {0} (outbid or ended).","Puja rechazada en {0} (superada o terminada)."],["{0} : 3 refus d'affilée, relecture complète de l'enchère (équivalent d'un rafraîchissement)…","{0}: 3 refusals in a row, full re-read of the auction (same as a refresh)…","{0}: 3 rechazos seguidos, relectura completa de la subasta (equivale a actualizar)…"],["{0} : annonce introuvable à la relecture alors qu'il reste {1} s.","{0}: listing not found on re-read with {1} s left.","{0}: anuncio no encontrado en la relectura cuando quedan {1} s."],["{0} : annonce introuvable à la relecture (terminée ?), suivi normal conservé.","{0}: listing not found on re-read (ended?), normal tracking kept.","{0}: anuncio no encontrado en la relectura (¿terminado?), se mantiene el seguimiento normal."],["{0} : relu à {1}, tu es en tête.","{0}: re-read at {1}, you are leading.","{0}: releído a {1}, vas en cabeza."],["{0} : relu à {1}, surenchère {2} hors de ton max ou de tes coins.","{0}: re-read at {1}, outbid {2} beyond your max or your coins.","{0}: releído a {1}, sobrepuja {2} fuera de tu máx. o de tus monedas."],["{0} : enchère débloquée, surenchère à {1} acceptée.","{0}: bid unblocked, outbid at {1} accepted.","{0}: puja desbloqueada, sobrepuja a {1} aceptada."],["{0} : toujours refusée après relecture ({1}, code {2}).","{0}: still refused after re-read ({1}, code {2}).","{0}: sigue rechazada tras la relectura ({1}, código {2})."],["enchère bloquée sur {0}","bid stuck on {0}","puja bloqueada en {0}"],["{0} : nouvel essai au prochain contrôle.","{0}: new attempt at the next check.","{0}: nuevo intento en el próximo control."],["{0} : nouvel essai au prochain contrôle (rechargement automatique désactivé pour les enchères).","{0}: new attempt at the next check (automatic reload disabled for bids).","{0}: nuevo intento en el próximo control (recarga automática desactivada para las pujas)."],["Enchère {0} : {1} vendue {2} (ton dernier prix {3}, ton max {4}).","Auction {0}: {1} sold {2} (your last price {3}, your max {4}).","Subasta {0}: {1} vendida {2} (tu último precio {3}, tu máx. {4})."],["Enchère gagnée : {0} {1} pour {2}","Auction won: {0} {1} for {2}","Subasta ganada: {0} {1} por {2}"],["· profit estimé {0}.","· estimated profit {0}.","· beneficio estimado {0}."],["🏆 Enchère gagnée : {0} pour {1} coins","🏆 Auction won: {0} for {1} coins","🏆 Subasta ganada: {0} por {1} monedas"],["{0} : dépassé à {1}, la surenchère suivante ({2}) dépasse ton max ({3}, {4}) : abandon, prix final suivi pour les stats.","{0}: outbid at {1}, the next bid ({2}) exceeds your max ({3}, {4}): abandoned, final price tracked for stats.","{0}: superada a {1}, la siguiente puja ({2}) supera tu máx. ({3}, {4}): abandono, precio final seguido para las estadísticas."],["Surenchère : {0} à {1} (max {2}, {3}).","Outbid: {0} at {1} (max {2}, {3}).","Sobrepuja: {0} a {1} (máx. {2}, {3})."],["{0} : surenchère à {1} refusée par EA (code {2}{3}) · refus {4}/3.","{0}: outbid at {1} refused by EA (code {2}{3}) · refusal {4}/3.","{0}: sobrepuja a {1} rechazada por EA (código {2}{3}) · rechazo {4}/3."],["{0} : pas assez de coins pour surenchérir à {1}.","{0}: not enough coins to outbid at {1}.","{0}: monedas insuficientes para sobrepujar a {1}."],["{0} : surenchéri à {1} (surenchère automatique désactivée).","{0}: outbid at {1} (automatic outbidding disabled).","{0}: superada a {1} (sobrepuja automática desactivada)."],["{0} laissé dans les non attribués : liste des transferts pleine.","{0} left in unassigned: transfer list full.","{0} dejada en no asignados: lista de fichajes llena."],["{0} envoyé dans la liste des transferts.","{0} sent to the transfer list.","{0} enviada a la lista de fichajes."],["{0} n'a pas pu être déplacé : {1}.","{0} could not be moved: {1}.","No se pudo mover {0}: {1}."],["prix du marché illisible ({0})","market price unreadable ({0})","precio de mercado ilegible ({0})"],["{0} : pas de prix FUTBIN, prix minimum du marché {1} ({2} annonce(s))","{0}: no FUTBIN price, minimum market price {1} ({2} listing(s))","{0}: sin precio FUTBIN, precio mínimo de mercado {1} ({2} anuncio(s))"],["→ vente à {0}","→ sale at {0}","→ venta a {0}"],["{0} ({1}) gardé : note au-dessus du seuil de vente.","{0} ({1}) kept: rating above the sale threshold.","{0} ({1}) conservada: media por encima del umbral de venta."],["{0} : {1} → vente à {2}.","{0}: {1} → sale at {2}.","{0}: {1} → venta a {2}."],["Prix FUTBIN {0} : {1} → vente à {2} % = {3}.","FUTBIN price {0}: {1} → sale at {2} % = {3}.","Precio FUTBIN {0}: {1} → venta a {2} % = {3}."],["et {0}","and {0}","y {0}"],["{0} : prix de revente {1} relevé à {2} ({3}).","{0}: resale price {1} raised to {2} ({3}).","{0}: precio de reventa {1} subido a {2} ({3})."],["{0} : {1}, envoyé dans la liste des transferts sans être listé.","{0}: {1}, sent to the transfer list without listing.","{0}: {1}, enviada a la lista de fichajes sin poner en venta."],["{0} : bénéfice {1} < minimum {2}, pas mis en vente (envoyé en liste des transferts).","{0}: profit {1} < minimum {2}, not listed (sent to the transfer list).","{0}: beneficio {1} < mínimo {2}, sin poner en venta (enviada a la lista de fichajes)."],["Mis en vente : {0} à {1} (départ {2}{3}) · bénéfice estimé {4}.","Listed: {0} at {1} (start {2}{3}) · estimated profit {4}.","En venta: {0} a {1} (salida {2}{3}) · beneficio estimado {4}."],["📤 {0} mis en vente à {1} (bénéfice {2})","📤 {0} listed at {1} (profit {2})","📤 {0} en venta a {1} (beneficio {2})"],["Mise en vente de {0} échouée : {1}.","Listing {0} failed: {1}.","Error al poner en venta {0}: {1}."],["Liste des transferts illisible : {0}.","Transfer list unreadable: {0}.","Lista de fichajes ilegible: {0}."],["Liste des transferts : {0} en vente, {1} vendue(s), {2} invendue(s), {3} disponible(s) (états EA : {4}).","Transfer list: {0} listed, {1} sold, {2} unsold, {3} available (EA states: {4}).","Lista de fichajes: {0} en venta, {1} vendida(s), {2} sin vender, {3} disponible(s) (estados EA: {4})."],["{0} vente(s) encaissée(s) : +{1} coins.","{0} sale(s) collected: +{1} coins.","{0} venta(s) cobrada(s): +{1} monedas."],["Impossible de vider les vendus : {0}.","Cannot clear sold items: {0}.","No se pueden vaciar los vendidos: {0}."],["Liste des transferts pleine ({0}/{1}).","Transfer list full ({0}/{1}).","Lista de fichajes llena ({0}/{1})."],["· en vente {0}","· listed {0}","· en venta {0}"],["Vendue : {0} à {1} (achetée {2}) · profit réel {3}{4}","Sold: {0} at {1} (bought {2}) · real profit {3}{4}","Vendida: {0} a {1} (comprada {2}) · beneficio real {3}{4}"],["(estimé {0}{1})","(estimated {0}{1})","(estimado {0}{1})"],["{0} carte(s) invendue(s) relistée(s) au même prix.","{0} unsold card(s) relisted at the same price.","{0} carta(s) sin vender reanunciada(s) al mismo precio."],["prix moyen {0}, actuel {1}","average price {0}, current {1}","precio medio {0}, actual {1}"],["prix actuel {0}","current price {0}","precio actual {0}"],["{0} : pas de prix FUTBIN et {1}.","{0}: no FUTBIN price and {1}.","{0}: sin precio FUTBIN y {1}."],["Relist de {0} échoué : {1}.","Relist of {0} failed: {1}.","Error al reanunciar {0}: {1}."],["Relisté : {0} à {1} ({2}).","Relisted: {0} at {1} ({2}).","Reanunciada: {0} a {1} ({2})."],["{0} invendu(s) sans prix FUTBIN ni prix du marché depuis 3 min : relist au même prix.","{0} unsold with no FUTBIN or market price for 3 min: relisted at the same price.","{0} sin vender sin precio FUTBIN ni de mercado desde hace 3 min: reanunciada(s) al mismo precio."],["Place libérée ({0}/{1}) : le bot continue.","Space freed ({0}/{1}): the bot continues.","Espacio liberado ({0}/{1}): el bot continúa."],["Non attribués illisibles : {0}.","Unassigned unreadable: {0}.","No asignados ilegibles: {0}."],["{0} carte(s) achetée(s) retrouvée(s) dans les non attribués : remise(s) en vente.","{0} bought card(s) found in unassigned: listed again.","{0} carta(s) comprada(s) encontrada(s) en no asignados: puesta(s) en venta de nuevo."],["{0} autre(s) carte(s) laissée(s) (packs ou achat inconnu).","{0} other card(s) left (packs or unknown purchase).","{0} carta(s) más dejada(s) (sobres o compra desconocida)."],["{0} carte(s) déjà dans ta liste de suivi : le bot n'y touchera pas.","{0} card(s) already in your watch list: the bot will not touch them.","{0} carta(s) ya en tu lista de seguimiento: el bot no las tocará."],["Non attribués : {0}","Unassigned: {0}","No asignados: {0}"],["Prix FUTBIN {0} : {1} → achat max {2} ({3} %{4})","FUTBIN price {0}: {1} → max buy {2} ({3} %{4})","Precio FUTBIN {0}: {1} → compra máx. {2} ({3} %{4})"],["· prix mis à jour par FUTBIN il y a {0} min.","· price updated by FUTBIN {0} min ago.","· precio actualizado por FUTBIN hace {0} min."],["Prix FUTBIN de {0} indisponible{1} : le filtre attend.","FUTBIN price of {0} unavailable{1}: the filter is waiting.","Precio FUTBIN de {0} no disponible{1}: el filtro espera."],["code d'erreur {0} reçu {1} fois","error code {0} received {1} times","código de error {0} recibido {1} veces"],["{0}{1} en échec ({2}).","{0}{1} failed ({2}).","{0}{1} falló ({2})."],["{0} recherches en échec d'affilée ({1})","{0} failed searches in a row ({1})","{0} búsquedas fallidas seguidas ({1})"],["Recherche en échec : {0} ({1}/{2}).","Search failed: {0} ({1}/{2}).","Búsqueda fallida: {0} ({1}/{2})."],["EA limite les requêtes ({0}) de façon répétée","EA is repeatedly limiting requests ({0})","EA limita las solicitudes repetidamente ({0})"],["{0} ({1}) : pause de sécurité de {2} ({3}/{4}).","{0} ({1}): safety pause of {2} ({3}/{4}).","{0} ({1}): pausa de seguridad de {2} ({3}/{4})."],["⚠️ {0} ({1}) : pause de sécurité","⚠️ {0} ({1}): safety pause","⚠️ {0} ({1}): pausa de seguridad"],["liste des transferts indisponible ({0})","transfer list unavailable ({0})","lista de fichajes no disponible ({0})"],["{0} (prix du marché…)","{0} (market price…)","{0} (precio de mercado…)"],["prix du marché {0}, {1} annonce(s)","market price {0}, {1} listing(s)","precio de mercado {0}, {1} anuncio(s)"],["{0} : prix du marché illisible ({1}).","{0}: market price unreadable ({1}).","{0}: precio de mercado ilegible ({1})."],["{0} : ni prix FUTBIN ni annonce sur le marché, carte laissée telle quelle.","{0}: no FUTBIN price and no market listing, card left as is.","{0}: ni precio FUTBIN ni anuncios en el mercado, carta sin cambios."],["Mis en vente : {0} à {1} ({2}).","Listed: {0} at {1} ({2}).","En venta: {0} a {1} ({2})."],["Mise en vente de {0} refusée : {1}.","Listing of {0} refused: {1}.","Puesta en venta de {0} rechazada: {1}."],["Lecture refusée à {0} : {1}{2}.{3}","Read refused at {0}: {1}{2}.{3}","Lectura rechazada a las {0}: {1}{2}.{3}"],["Lue à {1}","Read at {1}","Leída a las {1}"],["· {0} avec enchère ({1})","· {0} with a bid ({1})","· {0} con puja ({1})"],["prix immédiat · net {0}{1}","buy now price · net {0}{1}","precio de compra inmediata · neto {0}{1}"],["· {0} sans prix, non comptée(s)","· {0} without price, not counted","· {0} sin precio, no contada(s)"],["dont ventes déjà créditées {0}","incl. sales already credited {0}","incl. ventas ya abonadas {0}"],["+{0} après taxe de 5 %","+{0} after 5 % tax","+{0} tras el impuesto del 5 %"],["Identifiants EA enregistrés ({0}).","EA credentials saved ({0}).","Credenciales de EA guardadas ({0})."],["Liste des transferts : {0}","Transfer list: {0}","Lista de fichajes: {0}"],["Une autre tâche est en cours ({0}).","Another task is running ({0}).","Hay otra tarea en curso ({0})."],["· {0} ignorée(s)","· {0} skipped","· {0} ignorada(s)"],["{0} listée(s) sur {1}{2}{3}","{0} listed out of {1}{2}{3}","{0} en venta de {1}{2}{3}"],["{0} carte(s) mise(s) en vente au prix FUTBIN sur {1}","{0} card(s) listed at the FUTBIN price out of {1}","{0} carta(s) puesta(s) en venta al precio FUTBIN de {1}"],["· {0} au prix du marché (pas de prix FUTBIN)","· {0} at the market price (no FUTBIN price)","· {0} al precio de mercado (sin precio FUTBIN)"],["· {0} sans aucun prix","· {0} without any price","· {0} sin ningún precio"],["· arrêt : {0}","· stop: {0}","· parada: {0}"],["Liste des transferts lue en {0} ms : {1} carte(s) — {2} en vente, {3} vendue(s), {4} invendue(s), {5} disponible(s). États EA : {6} · cache EA : {7}","Transfer list read in {0} ms: {1} card(s) — {2} listed, {3} sold, {4} unsold, {5} available. EA states: {6} · EA cache: {7}","Lista de fichajes leída en {0} ms: {1} carta(s) — {2} en venta, {3} vendida(s), {4} sin vender, {5} disponible(s). Estados EA: {6} · caché EA: {7}"],["· réponse : {0}","· response: {0}","· respuesta: {0}"],["Liste des transferts indisponible : {0} (code {1}).","Transfer list unavailable: {0} (code {1}).","Lista de fichajes no disponible: {0} (código {1})."],["FUTBIN ne répond pas{0}.","FUTBIN not responding{0}.","FUTBIN no responde{0}."],["Équipe placée mais non enregistrée par EA{0}.","Squad placed but not saved by EA{0}.","Plantilla colocada pero no guardada por EA{0}."],["recherche {0}/{1} ≤ {2}","search {0}/{1} ≤ {2}","búsqueda {0}/{1} ≤ {2}"],["achat refusé ({0})","purchase refused ({0})","compra rechazada ({0})"],["recherche refusée ({0})","search refused ({0})","búsqueda rechazada ({0})"],["{0} · carte introuvable","{0} · card not found","{0} · carta no encontrada"],["{0} · FUTBIN ne répond pas","{0} · FUTBIN not responding","{0} · FUTBIN no responde"],["Prix max pour {3}","Max price for {3}","Precio máx. para {3}"],["Formation FUTBIN {0} introuvable : formation actuelle conservée","FUTBIN formation {0} not found: current formation kept","Formación FUTBIN {0} no encontrada: se mantiene la formación actual"],["{0}{1} · {2} joueur(s) · lu via {3}","{0}{1} · {2} player(s) · read via {3}","{0}{1} · {2} jugador(es) · leído vía {3}"],["(+{0} sans prix)","(+{0} without price)","(+{0} sin precio)"],["Recherche dans le club incomplète ({0}) : vérifie la liste puis clique sur « Placer dans l'équipe ».","Club search incomplete ({0}): check the list, then click “Place in the squad”.","Búsqueda en el club incompleta ({0}): revisa la lista y pulsa «Colocar en la plantilla»."],["Seulement {0} joueur(s) lus sur la page FUTBIN : vérifie la liste puis clique sur « Placer dans l'équipe ».","Only {0} player(s) read on the FUTBIN page: check the list, then click “Place in the squad”.","Solo {0} jugador(es) leído(s) en la página de FUTBIN: revisa la lista y pulsa «Colocar en la plantilla»."],["Équipe remplie : {0}/{1} joueurs placés. Vérifie les prix max des {2} manquant(s) puis « Acheter les manquants ».","Squad filled: {0}/{1} players placed. Check the max prices of the {2} missing one(s), then “Buy the missing ones”.","Plantilla rellenada: {0}/{1} jugadores colocados. Revisa los precios máx. de los {2} que faltan y luego «Comprar los que faltan»."],["Budget max {0} supérieur à tes coins ({1}) : baisse des prix max ou libère des coins.","Max budget {0} above your coins ({1}): lower the max prices or free up coins.","Presupuesto máx. {0} superior a tus monedas ({1}): baja los precios máx. o libera monedas."],["DCE : achat de {0} joueur(s) manquant(s), budget max {1}.","SBC: buying {0} missing player(s), max budget {1}.","SBC: compra de {0} jugador(es) que faltan, presupuesto máx. {1}."],["Achat DCE arrêté : {0}.","SBC purchase stopped: {0}.","Compra SBC detenida: {0}."],["DCE : {0} {1} acheté {2}.","SBC: {0} {1} bought {2}.","SBC: {0} {1} comprado {2}."],["{0} acheté mais pas envoyé au club ({1}) : place-le à la main.","{0} bought but not sent to the club ({1}): place it manually.","{0} comprado pero no enviado al club ({1}): colócalo a mano."],["acheté {0}","bought {0}","comprado {0}"],["{0} acheté(s) pour {1}","{0} bought for {1}","{0} comprado(s) por {1}"],["· {0} non trouvé(s) sous ton prix max","· {0} not found under your max price","· {0} no encontrado(s) por debajo de tu precio máx."],["DCE terminé : {0}","SBC done: {0}","SBC terminado: {0}"],["· reprise dans {0} s","· resuming in {0} s","· se reanuda en {0} s"],["prix chargés ({1}), mis à jour {2}","prices loaded ({1}), updated {2}","precios cargados ({1}), actualizados {2}"],["✗ Recherche OK, mais {0}.","✗ Search OK, but {0}.","✗ Búsqueda OK, pero {0}."],["· mis à jour par FUTBIN il y a {0} min","· updated by FUTBIN {0} min ago","· actualizado por FUTBIN hace {0} min"],["Test FUTBIN réussi ({0}) : {1} = {2}.","FUTBIN test passed ({0}): {1} = {2}.","Prueba de FUTBIN superada ({0}): {1} = {2}."],["fut.gg : {0} prix chargés.","fut.gg: {0} prices loaded.","fut.gg: {0} precios cargados."],["{1} · lu il y a {2} → achat max","{1} · read {2} ago → max buy","{1} · leído hace {2} → compra máx."],["Inclure {2} dans la rotation","Include {2} in the rotation","Incluir {2} en la rotación"],["joueur {0}","player {0}","jugador {0}"],["· achat max {0}","· max buy {0}","· compra máx. {0}"],["Dernière recherche EA importée à {0} : {1}{2}.","Last EA search imported at {0}: {1}{2}.","Última búsqueda de EA importada a las {0}: {1}{2}."],["Supprimer le filtre « {0} » ?","Delete the filter “{0}”?","¿Eliminar el filtro «{0}»?"],["Recherche refusée : {0} ({1})","Search refused: {0} ({1})","Búsqueda rechazada: {0} ({1})"],["à {0} ou moins","at {0} or less","a {0} o menos"],["Aucune carte trouvée{0} ({1} ms). C'est normal si ton prix max est sous le marché : le bot attend qu'une affaire apparaisse.","No card found{0} ({1} ms). Normal if your max price is below the market: the bot waits for a deal to show up.","Ninguna carta encontrada{0} ({1} ms). Es normal si tu precio máx. está por debajo del mercado: el bot espera a que aparezca una ganga."],["· FUTBIN {0} → achat max {1}","· FUTBIN {0} → max buy {1}","· FUTBIN {0} → compra máx. {1}"],["{1} résultat(s) · {2} ms{3}{4}. En vert : ce que le bot achèterait.","{1} result(s) · {2} ms{3}{4}. In green: what the bot would buy.","{1} resultado(s) · {2} ms{3}{4}. En verde: lo que compraría el bot."],["Recherche EA importée dans « {0} ». Vérifie le prix d'achat max.","EA search imported into “{0}”. Check the max buy price.","Búsqueda de EA importada en «{0}». Revisa el precio de compra máx."],["· bénéfice {0}{1}","· profit {0}{1}","· beneficio {0}{1}"],["{0} / carte","{0} / card","{0} / carta"],["Données depuis le {3} · enregistrées d'une session à l'autre.","Data since {3} · kept between sessions.","Datos desde el {3} · guardados entre sesiones."],["Sauvegarde exportée ({0} parties).","Backup exported ({0} parts).","Copia exportada ({0} partes)."],["Restauré : {0}. Rechargement…","Restored: {0}. Reloading…","Restaurado: {0}. Recargando…"],["EA refuse la demande de fourchettes ({0}, code {1})","EA refuses the price range request ({0}, code {1})","EA rechaza la solicitud de rangos ({0}, código {1})"],["Explorer : EA renvoie {0} fourchette(s) pour {1} carte(s) demandée(s) (paquet de {2}).","Explorer: EA returns {0} range(s) for {1} card(s) requested (batch of {2}).","Explorador: EA devuelve {0} rango(s) para {1} carta(s) solicitada(s) (lote de {2})."],["Fourchettes EA en cache : {0} carte(s), {1} de moins de 24 h.","Cached EA ranges: {0} card(s), {1} less than 24 h old.","Rangos de EA en caché: {0} carta(s), {1} de menos de 24 h."],["Analyse du {0} : {1} cartes, fourchettes EA connues pour {2}, prix fut.gg pour {3}, {4} groupes testés.","Analysis of {0}: {1} cards, EA ranges known for {2}, fut.gg prices for {3}, {4} groups tested.","Análisis del {0}: {1} cartas, rangos de EA conocidos para {2}, precios fut.gg para {3}, {4} grupos probados."],["{3} carte(s) peuvent apparaître, toutes rentables · profit garanti ≥ {4} · moyen {5}","{3} card(s) can show up, all profitable · guaranteed profit ≥ {4} · average {5}","{3} carta(s) pueden aparecer, todas rentables · beneficio garantizado ≥ {4} · medio {5}"],["Voir les {6} carte(s)","See the {6} card(s)","Ver las {6} carta(s)"],["Cartes fut.gg ({0}) : page {1}/{2}","fut.gg cards ({0}): page {1}/{2}","Cartas fut.gg ({0}): página {1}/{2}"],["Explorer : {0} cartes vendables récupérées sur fut.gg.","Explorer: {0} tradable cards fetched from fut.gg.","Explorador: {0} cartas vendibles obtenidas de fut.gg."],["Fourchettes de prix EA : {0}/{1}","EA price ranges: {0}/{1}","Rangos de precio de EA: {0}/{1}"],["Terminé : {0} filtre(s) sans intrus.","Done: {0} intruder-free filter(s).","Terminado: {0} filtro(s) sin intrusos."],["Explorer : {0} filtre(s) sans intrus trouvé(s) sur {1} cartes.","Explorer: {0} intruder-free filter(s) found among {1} cards.","Explorador: {0} filtro(s) sin intrusos encontrado(s) entre {1} cartas."],["dont {0} hors liste (le bot les ignorera)","including {0} off the list (the bot will ignore them)","de ellas {0} fuera de la lista (el bot las ignorará)"],["{1} annonce(s) dans la fenêtre{2} :","{1} listing(s) in the window{2}:","{1} anuncio(s) en la ventana{2}:"],["Aucune annonce dans la fenêtre pour l'instant ({0} ms) : normal, les erreurs de prix sont rares.","No listing in the window for now ({0} ms): normal, price errors are rare.","Ningún anuncio en la ventana por ahora ({0} ms): es normal, los errores de precio son raros."],["Filtre « {0} » créé : {1} → {2}, {3} carte(s) ciblée(s).","Filter “{0}” created: {1} → {2}, {3} card(s) targeted.","Filtro «{0}» creado: {1} → {2}, {3} carta(s) objetivo."],["{0} : revérification des fourchettes impossible ({1}), nouvel essai plus tard.","{0}: range re-check impossible ({1}), new attempt later.","{0}: no se pudieron volver a comprobar los rangos ({1}), nuevo intento más tarde."],["{0} : une carte ciblée n'est plus rentable dans la fenêtre {1} → {2}. Filtre désactivé ; relance l'Explorer.","{0}: a targeted card is no longer profitable in the window {1} → {2}. Filter disabled; run the Explorer again.","{0}: una carta objetivo ya no es rentable en la ventana {1} → {2}. Filtro desactivado; vuelve a lanzar el Explorador."],["{0} : prix en baisse, achat max abaissé de {1} à {2}.","{0}: price dropping, max buy lowered from {1} to {2}.","{0}: precio a la baja, compra máx. reducida de {1} a {2}."],["collection du club {0} illisible ({1})","club {0} collection unreadable ({1})","colección del club {0} ilegible ({1})"],["Lecture de la galerie EA : {0} ({1}/{2})","Reading the EA gallery: {0} ({1}/{2})","Leyendo la galería de EA: {0} ({1}/{2})"],["Galerie : note illisible pour {0} carte(s) sur {1} : les points seront faux, signale-le.","Gallery: rating unreadable for {0} card(s) out of {1}: the points will be wrong, please report it.","Galería: media ilegible para {0} carta(s) de {1}: los puntos serán incorrectos, avísalo."],["Galerie : {0} collections de clubs lues ({1} cartes).","Gallery: {0} club collections read ({1} cards).","Galería: {0} colecciones de clubes leídas ({1} cartas)."],["Galerie : {0} collection(s) féminine(s) ignorée(s), équipe introuvable dans le web app : {1}.","Gallery: {0} women's collection(s) skipped, team not found in the web app: {1}.","Galería: {0} colección(es) femenina(s) ignorada(s), equipo no encontrado en la web app: {1}."],["Galerie lue : {0} clubs, {1} cartes.","Gallery read: {0} clubs, {1} cards.","Galería leída: {0} clubes, {1} cartas."],["Équipes lues : {0} · {1} collectée(s) · score {2} (note {3}, {4}/{5}) · prix fut.gg chargés : {6} cartes.","Teams read: {0} · {1} collected · score {2} (rating {3}, {4}/{5}) · fut.gg prices loaded: {6} cards.","Equipos leídos: {0} · {1} coleccionada(s) · puntuación {2} (media {3}, {4}/{5}) · precios fut.gg cargados: {6} cartas."],["Galerie : tour {0} terminé ({1} carte(s) cherchée(s)), nouveau tour avec les prix à jour.","Gallery: round {0} done ({1} card(s) searched), new round with updated prices.","Galería: ronda {0} terminada ({1} carta(s) buscada(s)), nueva ronda con precios actualizados."],["Galerie : crédits insuffisants pour les cartes restantes ({0}, réserve {1}). Nouvel essai dans 30 s (reventes en cours).","Gallery: not enough coins for the remaining cards ({0}, reserve {1}). New attempt in 30 s (resales in progress).","Galería: monedas insuficientes para las cartas restantes ({0}, reserva {1}). Nuevo intento en 30 s (reventas en curso)."],["Galerie : {0} {1} collecté pour {2} · +{3} pts (score {4} → {5}","Gallery: {0} {1} collected for {2} · +{3} pts (score {4} → {5}","Galería: {0} {1} coleccionada para {2} · +{3} pts (puntuación {4} → {5}"],["{0} : {1} carte(s)","{0}: {1} card(s)","{0}: {1} carta(s)"],["Collections de ligues améliorées au passage : {0}.","League collections improved along the way: {0}.","Colecciones de ligas mejoradas de paso: {0}."],["Bénéfice estimé ({3} mise(s) en vente)","Estimated profit ({3} listed)","Beneficio estimado ({3} en venta)"],["({2}), achat max {3}.","({2}), max buy {3}.","({2}), compra máx. {3}."],["… et {0} autre(s).","… and {0} more.","… y {0} más."],["Galerie lue le {0} : {1} clubs, {2} cartes, {3} manquantes,","Gallery read on {0}: {1} clubs, {2} cards, {3} missing,","Galería leída el {0}: {1} clubes, {2} cartas, {3} que faltan,"],["· jusqu'à +{5} points. Écartées : {6} sans prix fut.gg, {7} au-dessus du prix max, {8} ne font pas monter le score, {9} sous le prix minimum EA (bénéfice impossible), {10} trop bon marché.{11}","· up to +{5} points. Excluded: {6} without fut.gg price, {7} above the max price, {8} don't raise the score, {9} under the EA min. price (no profit possible), {10} too cheap.{11}","· hasta +{5} puntos. Descartadas: {6} sin precio fut.gg, {7} por encima del precio máx., {8} no suben la puntuación, {9} por debajo del precio mín. de EA (beneficio imposible), {10} demasiado baratas.{11}"],["Dernière lecture interrompue : {0}","Last read interrupted: {0}","Última lectura interrumpida: {0}"],["Solution : {0} envoi(s), {1} cartes ({2} du stockage, {3} à acheter) pour {4} gemmes · coût estimé {5}.","Solution: {0} submission(s), {1} cards ({2} from storage, {3} to buy) for {4} gems · estimated cost {5}.","Solución: {0} envío(s), {1} cartas ({2} del almacén, {3} por comprar) para {4} gemas · coste estimado {5}."],["pause {0} s (toutes les {1} recherches)","pause {0} s (every {1} searches)","pausa {0} s (cada {1} búsquedas)"],["Gemmes : EA limite les requêtes ({0}), pause de sécurité {1} min puis reprise.","Gems: EA is limiting requests ({0}), safety pause {1} min then resume.","Gemas: EA limita las solicitudes ({0}), pausa de seguridad de {1} min y luego se reanuda."],["EA limite les requêtes : pause de sécurité de {0} min, reprise automatique.","EA is limiting requests: safety pause of {0} min, automatic resume.","EA limita las solicitudes: pausa de seguridad de {0} min, reanudación automática."],["Gemmes : {0} {1} acheté {2} (+{3} gemmes, envoi {4}).","Gems: {0} {1} bought {2} (+{3} gems, submission {4}).","Gemas: {0} {1} comprado {2} (+{3} gemas, envío {4})."],["introuvable, remplacée par {0} {1}","not found, replaced by {0} {1}","no encontrada, sustituida por {0} {1}"],["Achat arrêté : {0}.","Purchase stopped: {0}.","Compra detenida: {0}."],["Envoi {0} prêt : {1} cartes, {2} gemmes, {3} dépensés. Ouvre le défi puis « Placer dans le défi » (ou place-les toi-même), et valide.","Submission {0} ready: {1} cards, {2} gems, {3} spent. Open the challenge, then “Place in the challenge” (or place them yourself), and validate.","Envío {0} listo: {1} cartas, {2} gemas, {3} gastados. Abre el desafío y luego «Colocar en el desafío» (o colócalas tú) y valida."],["Gemmes : envoi {0} prêt ({1} cartes, {2} dépensés).","Gems: submission {0} ready ({1} cards, {2} spent).","Gemas: envío {0} listo ({1} cartas, {2} gastados)."],["Placement impossible ({0}) : utilise « Auto-Select » de Paletools ou place les cartes à la main.","Placement impossible ({0}): use Paletools “Auto-Select” or place the cards manually.","Colocación imposible ({0}): usa «Auto-Select» de Paletools o coloca las cartas a mano."],["{0} cartes placées dans le défi. Vérifie la jauge puis valide l'envoi dans le web app.","{0} cards placed in the challenge. Check the gauge, then validate the submission in the web app.","{0} cartas colocadas en el desafío. Revisa el indicador y valida el envío en la web app."],["{0} cartes placées, mais EA n'a pas confirmé l'enregistrement : vérifie l'écran du défi avant de valider.","{0} cards placed, but EA did not confirm saving: check the challenge screen before validating.","{0} cartas colocadas, pero EA no confirmó el guardado: revisa la pantalla del desafío antes de validar."],["Avancement lu : {0} / {1}. Clique « Calculer la solution » pour l'envoi suivant (le stockage a changé).","Progress read: {0} / {1}. Click “Compute the solution” for the next submission (storage has changed).","Avance leído: {0} / {1}. Pulsa «Calcular la solución» para el envío siguiente (el almacén ha cambiado)."],[": {1} cartes.",": {1} cards.",": {1} cartas."],["Collection ({0}) : {1} clubs lus ({2} cartes, {3} collectées, {4} premier détenteur).","Collection ({0}): {1} clubs read ({2} cards, {3} collected, {4} first owner).","Colección ({0}): {1} clubes leídos ({2} cartas, {3} coleccionadas, {4} primer propietario)."],["Lu : {0} cartes, {1} collectées, {2} premier détenteur.","Read: {0} cards, {1} collected, {2} first owner.","Leído: {0} cartas, {1} coleccionadas, {2} primer propietario."],["Base Paletools lue : {0} cartes suivies, {1} premier détenteur dans ces clubs.","Paletools database read: {0} tracked cards, {1} first owner in these clubs.","Base de Paletools leída: {0} cartas seguidas, {1} primer propietario en estos clubes."],["moins de {0} cartes disponibles","fewer than {0} cards available","menos de {0} cartas disponibles"],["Collection : calcul du plan impossible ({0}).","Collection: plan calculation impossible ({0}).","Colección: imposible calcular el plan ({0})."],["Collection terminée : {0} club(s) au palier visé, rien d'autre à acheter","Collection done: {0} club(s) at the target tier, nothing else to buy","Colección terminada: {0} club(es) en el nivel objetivo, nada más que comprar"],["Collection : crédits insuffisants pour les cartes restantes ({0}, réserve {1}). Nouvel essai dans 30 s, les reventes vont rendre des crédits.","Collection: not enough coins for the remaining cards ({0}, reserve {1}). New attempt in 30 s, resales will bring coins back.","Colección: monedas insuficientes para las cartas restantes ({0}, reserva {1}). Nuevo intento en 30 s, las reventas devolverán monedas."],["Collection : {0} {1} collecté pour {2} ({3})","Collection: {0} {1} collected for {2} ({3})","Colección: {0} {1} coleccionada para {2} ({3})"],["{0} carte(s) restante(s)","{0} card(s) left","{0} carta(s) restante(s)"],["{0} pas encore lue : clique sur « Lire la rubrique » (bot arrêté).","{0} not read yet: click “Read the section” (bot stopped).","{0} aún no leída: pulsa «Leer la sección» (bot detenido)."],["· {0} 1er dét.","· {0} 1st owner","· {0} 1.er propietario"],["base Paletools : {0} cartes suivies","Paletools database: {0} tracked cards","base de Paletools: {0} cartas seguidas"],["Lu le {0} · {1} cartes collectées dont {2} premier détenteur ({3}). Budget pris en compte : {4}.","Read on {0} · {1} cards collected incl. {2} first owner ({3}). Budget taken into account: {4}.","Leído el {0} · {1} cartas coleccionadas, de ellas {2} primer propietario ({3}). Presupuesto considerado: {4}."],["({1}) : sélection à {2} points. Les lignes en gras sont les 15 cartes à placer dans la galerie.","({1}): selection at {2} points. Rows in bold are the cards to place in the gallery.","({1}): selección con {2} puntos. Las filas en negrita son las cartas que colocar en la galería."],["Pas d'objectif : {0} (meilleur score possible {1}).","No target: {0} (best possible score {1}).","Sin objetivo: {0} (mejor puntuación posible {1})."],["palier {0} prêt : place les cartes (Détail d'un club)","tier {0} ready: place the cards (Club details)","nivel {0} listo: coloca las cartas (Detalle de un club)"],["objectif {0}, {1} carte(s) restante(s)","target {0}, {1} card(s) left","objetivo {0}, {1} carta(s) restante(s)"],["{0} carte(s) achetée(s), {1} dépensés, résultat estimé des reventes {2}. Clubs à parcourir :","{0} card(s) bought, {1} spent, estimated resale result {2}. Clubs to visit:","{0} carta(s) comprada(s), {1} gastados, resultado estimado de las reventas {2}. Clubes que recorrer:"],["{0} filtres prêts","{0} filters ready","{0} filtros listos"],["Pause automatique · reprise dans {0}","Automatic pause · resuming in {0}","Pausa automática · se reanuda en {0}"],["Pause de sécurité · reprise dans {0}","Safety pause · resuming in {0}","Pausa de seguridad · se reanuda en {0}"],["Prochaine recherche dans {0} s","Next search in {0} s","Próxima búsqueda en {0} s"],["{0} rech. · {1} achat{2}{3}","{0} srch. · {1} purchase(s){3}","{0} búsq. · {1} compra(s){3}"],["Reconnexion en cours ({0}) : relance du bot dès que le web app est prêt…","Logging in again ({0}): restarting the bot as soon as the web app is ready…","Reconectando ({0}): el bot se reiniciará en cuanto la web app esté lista…"],["Page rechargée automatiquement ({0}) : relance du bot dès que le web app est prêt…","Page reloaded automatically ({0}): restarting the bot as soon as the web app is ready…","Página recargada automáticamente ({0}): el bot se reiniciará en cuanto la web app esté lista…"],["Relance automatique non aboutie ({0}) : nouvel essai {1}/6 à {2} (rechargement de la page).","Automatic restart failed ({0}): new attempt {1}/6 at {2} (page reload).","Reinicio automático fallido ({0}): nuevo intento {1}/6 a las {2} (recarga de la página)."],["⚠️ UT Sniper : relance non aboutie ({0}), nouvel essai à {1}.","⚠️ UT Sniper: restart failed ({0}), new attempt at {1}.","⚠️ UT Sniper: reinicio fallido ({0}), nuevo intento a las {1}."],["nouvel essai de relance à {0}","new restart attempt at {0}","nuevo intento de reinicio a las {0}"],["Relance automatique impossible : {0}. Relance le bot à la main.","Automatic restart impossible: {0}. Restart the bot manually.","Reinicio automático imposible: {0}. Reinicia el bot a mano."],["⛔ UT Sniper : relance après rechargement impossible ({0}).","⛔ UT Sniper: restart after reload impossible ({0}).","⛔ UT Sniper: reinicio tras recarga imposible ({0})."],["Message EA « {0} » : clic sur « {1} ».","EA message “{0}”: clicking “{1}”.","Mensaje de EA «{0}»: clic en «{1}»."],["Écran de connexion EA : clic sur « {0} » ({1}/8).","EA login screen: clicking “{0}” ({1}/8).","Pantalla de inicio de sesión de EA: clic en «{0}» ({1}/8)."],["Connexion : méthode « {0} ».","Login: “{0}” method.","Inicio de sesión: método «{0}»."],["connexion EA refusée (« {0} ») : vérifie l'e-mail et le mot de passe dans UT Sniper","EA login refused (“{0}”): check the e-mail and password in UT Sniper","inicio de sesión de EA rechazado («{0}»): revisa el e-mail y la contraseña en UT Sniper"],["connexion EA interrompue par un message d'EA (« {0} ») : nouvel essai à la prochaine relance","EA login interrupted by an EA message (“{0}”): new attempt at the next restart","inicio de sesión de EA interrumpido por un mensaje de EA («{0}»): nuevo intento en el próximo reinicio"],["Identifiants de {0} refusés par EA lors du dernier essai : ressaisis-les puis enregistre.","Credentials for {0} refused by EA on the last attempt: enter them again, then save.","Credenciales de {0} rechazadas por EA en el último intento: vuelve a introducirlas y guarda."],["Identifiants enregistrés pour {0}.","Credentials saved for {0}.","Credenciales guardadas para {0}."],["note {0}–{1}","rating {0}–{1}","media {0}–{1}"],["FUTBIN {0} {1} · {2} j {3}","FUTBIN {0} {1} · {2} d {3}","FUTBIN {0} {1} · {2} d {3}"],["erreur {0}","error {0}","error {0}"],["erreur ({0})","error ({0})","error ({0})"],["auto · marge trop faible (plancher {0})","auto · margin too low (floor {0})","auto · margen demasiado bajo (suelo {0})"],["auto ≤ {0} · plancher {1}","auto ≤ {0} · floor {1}","auto ≤ {0} · suelo {1}"],["auto ≤ {0}","auto ≤ {0}","auto ≤ {0}"],["plancher {0}","floor {0}","suelo {0}"],[", avant {0}",", before {0}",", antes de {0}"],["· revente nette {0} − marge {1}.","· net resale {0} − margin {1}.","· reventa neta {0} − margen {1}."],["revente nette {0} − marge {1} ({2})","net resale {0} − margin {1} ({2})","reventa neta {0} − margen {1} ({2})"],["{0} filtres en rotation","{0} filters in rotation","{0} filtros en rotación"],["{0} puis {1}","{0} then {1}","{0} y luego {1}"],["🔄 UT Sniper : {0}, reconnexion automatique.","🔄 UT Sniper: {0}, automatic login.","🔄 UT Sniper: {0}, reconexión automática."],["reconnexion ({0})","login ({0})","reconexión ({0})"],["Rechargement automatique non fait ({0}) : {1}.","Automatic reload not done ({0}): {1}.","Recarga automática no realizada ({0}): {1}."],["rechargement ({0})","reload ({0})","recarga ({0})"],["{0} hors note","{0} outside rating","{0} fuera de media"],["{0} gardien(s)","{0} goalkeeper(s)","{0} portero(s)"],["{0} hors liste Explorer","{0} off the Explorer list","{0} fuera de la lista del Explorador"],["(page {0})","(page {0})","(página {0})"],["· {0} affaire{1} ≤ {2}","· {0} deal(s) ≤ {2}","· {0} ganga(s) ≤ {2}"],["{0} min {1}","{0} min {1}","{0} mín. {1}"],["{0} : relecture impossible ({1}).","{0}: re-read impossible ({1}).","{0}: relectura imposible ({1})."],["Revente de {0} : {1}","Resale of {0}: {1}","Reventa de {0}: {1}"],[", plafond {0}",", cap {0}",", tope {0}"],["{0}coins insuffisants.","{0}not enough coins.","{0}monedas insuficientes."],["(code {0})","(code {0})","(código {0})"],["{0} canal(aux) OK","{0} channel(s) OK","{0} canal(es) OK"],["· en cours : {0}","· in progress: {0}","· en curso: {0}"],["Relist impossible : {0}.","Relist impossible: {0}.","Reanuncio imposible: {0}."],["Placement impossible : {0}","Placement impossible: {0}","Colocación imposible: {0}"],["Formation {0} → {1}","Formation {0} → {1}","Formación {0} → {1}"],["Solution FUTBIN « {0} » ·","FUTBIN solution “{0}” ·","Solución FUTBIN «{0}» ·"],["Erreur : {0}","Error: {0}","Error: {0}"],["il y a {0} min","{0} min ago","hace {0} min"],["fut.gg indisponible : {0}{1}","fut.gg unavailable: {0}{1}","fut.gg no disponible: {0}{1}"],["· dernier essai : {0}","· last attempt: {0}","· último intento: {0}"],["Test FUTBIN : {0}","FUTBIN test: {0}","Prueba FUTBIN: {0}"],["Test FUTBIN : {0}.","FUTBIN test: {0}.","Prueba FUTBIN: {0}."],["✓ FUTBIN accessible ({0}) : {1} =","✓ FUTBIN reachable ({0}): {1} =","✓ FUTBIN accesible ({0}): {1} ="],["fut.gg : {0}.","fut.gg: {0}.","fut.gg: {0}."],["≤ {0} % FUTBIN","≤ {0} % FUTBIN","≤ {0} % FUTBIN"],["Plusieurs : {0}","Several: {0}","Varias: {0}"],["{0} joueurs","{0} players","{0} jugadores"],["{0} (copie)","{0} (copy)","{0} (copia)"],["· moins cher : {0}","· cheapest: {0}","· más barata: {0}"],["Import impossible : {0}","Import impossible: {0}","Importación imposible: {0}"],["Ligue {0}","League {0}","Liga {0}"],["Analyse interrompue : {0}","Analysis interrupted: {0}","Análisis interrumpido: {0}"],["Explorer : {0}","Explorer: {0}","Explorador: {0}"],["Galerie · {0} {1}","Gallery · {0} {1}","Galería · {0} {1}"],["galerie illisible : {0}","gallery unreadable: {0}","galería ilegible: {0}"],[", note {0} → {1}",", rating {0} → {1}",", media {0} → {1}"],["+{0} jetons","+{0} tokens","+{0} fichas"],["ligue {0}","league {0}","liga {0}"],["{4} cibles","{4} targets","{4} objetivos"],["stockage SBC illisible ({0})","SBC storage unreadable ({0})","almacén de SBC ilegible ({0})"],["Calcul impossible : {0}","Calculation impossible: {0}","Cálculo imposible: {0}"],["limite de {0} recherches/min, attente {1} s","limit of {0} searches/min, waiting {1} s","límite de {0} búsquedas/min, espera {1} s"],["remplace {0} {1}","replaces {0} {1}","sustituye {0} {1}"],["Envoi {1}","Submission {1}","Envío {1}"],["Envoi {0}","Submission {0}","Envío {0}"],["Reste {0} gemmes.","{0} gems left.","Quedan {0} gemas."],["Jauge lue : {0} / {1}.","Gauge read: {0} / {1}.","Indicador leído: {0} / {1}."],["Lecture EA : {0} ({1}/{2})","EA read: {0} ({1}/{2})","Lectura EA: {0} ({1}/{2})"],["Base Paletools illisible : {0}.","Paletools database unreadable: {0}.","Base de Paletools ilegible: {0}."],["Lecture interrompue : {0}","Reading interrupted: {0}","Lectura interrumpida: {0}"],["Base Paletools illisible : {0}","Paletools database unreadable: {0}","Base de Paletools ilegible: {0}"],["palier max {0}","max tier {0}","nivel máx. {0}"],["Collection · {0} {1}","Collection · {0} {1}","Colección · {0} {1}"],["Collection illisible : {0}","Collection unreadable: {0}","Colección ilegible: {0}"],["· objectif {0} : {1}","· target {0}: {1}","· objetivo {0}: {1}"],["Collection : {0}, objectif revu {1} → {2}.","Collection: {0}, target revised {1} → {2}.","Colección: {0}, objetivo revisado {1} → {2}."],["base Paletools illisible : {0}","Paletools database unreadable: {0}","base de Paletools ilegible: {0}"],["({0} jetons)","({0} tokens)","({0} fichas)"],["{0} Paliers : {1}.","{0} Tiers: {1}.","{0} Niveles: {1}."],["relance auto impossible : {0}","auto restart impossible: {0}","reinicio auto imposible: {0}"],["⛔ UT Sniper : {0}.","⛔ UT Sniper: {0}.","⛔ UT Sniper: {0}."],["Connexion EA automatique : {0}.","Automatic EA login: {0}.","Inicio de sesión automático en EA: {0}."],["{0} résultat{1}","{0} result(s)","{0} resultado(s)"],["{0} résultats","{0} results","{0} resultados"],["Galerie : {0} collections lues ({1} cartes).","Gallery: {0} collections read ({1} cards).","Galería: {0} colecciones leídas ({1} cartas)."],["Galerie lue : {0} collections, {1} cartes.","Gallery read: {0} collections, {1} cards.","Galería leída: {0} colecciones, {1} cartas."],["Galerie : aucune carte trouvée sur fut.gg pour {0} : rubrique ignorée.","Gallery: no card found on fut.gg for {0}: section skipped.","Galería: ninguna carta encontrada en fut.gg para {0}: sección ignorada."],["Cartes spéciales fut.gg : page {0}/{1}","fut.gg special cards: page {0}/{1}","Cartas especiales fut.gg: página {0}/{1}"],["collection {0} illisible ({1})","{0} collection unreadable ({1})","colección {0} ilegible ({1})"],["fut.gg HTTP {0}","fut.gg HTTP {0}","fut.gg HTTP {0}"],["Galerie lue le {0} : {1} collections, {2} cartes, {3} manquantes,","Gallery read on {0}: {1} collections, {2} cards, {3} missing,","Galería leída el {0}: {1} colecciones, {2} cartas, {3} que faltan,"],["Galerie : {0} carte(s) premier détenteur prise(s) en compte (base Paletools : {1}, données EA : {2}).","Gallery: {0} first-owner card(s) taken into account (Paletools database: {1}, EA data: {2}).","Galería: {0} carta(s) de primer propietario tenida(s) en cuenta (base de Paletools: {1}, datos de EA: {2})."],["Galerie : base Paletools illisible ({0}), premiers détenteurs lus dans les données EA seulement : {1}.","Gallery: Paletools database unreadable ({0}), first owners read from EA data only: {1}.","Galería: base de Paletools ilegible ({0}), primeros propietarios leídos solo en los datos de EA: {1}."],["dont {0} premier détenteur · score {1} (note {2}, {3}/{4})","incl. {0} first owner · score {1} (grade {2}, {3}/{4})","de ellas {0} primer propietario · puntuación {1} (nivel {2}, {3}/{4})"],["Équipes lues : {0} · {1} collectée(s) · dont {2} premier détenteur · score {3} (note {4}, {5}/{6}) · prix fut.gg chargés : {7} cartes.","Teams read: {0} · {1} collected · incl. {2} first owner · score {3} (grade {4}, {5}/{6}) · fut.gg prices loaded: {7} cards.","Equipos leídos: {0} · {1} coleccionada(s) · de ellas {2} primer propietario · puntuación {3} (nivel {4}, {5}/{6}) · precios fut.gg cargados: {7} cartas."],["Relevés en cours : {0} relevé(s) sur {1} min. Il en faut 4 sur 25 min, dont un récent.","Reading prices: {0} reading(s) over {1} min. 4 over 25 min are needed, one of them recent.","Leyendo precios: {0} lectura(s) en {1} min. Hacen falta 4 en 25 min, una de ellas reciente."],["Écartées : {0}.","Left out: {0}.","Descartadas: {0}."],["{0} invendues récemment","{0} recently unsold","{0} sin vender recientemente"],["{0} déjà achetées aujourd'hui","{0} already bought today","{0} ya compradas hoy"],["{0} en chute libre","{0} in free fall","{0} en caída libre"],["{0} sorties récentes","{0} recent releases","{0} lanzamientos recientes"],["{0} date de sortie inconnue","{0} unknown release date","{0} fecha de lanzamiento desconocida"],["{0} en attente de FUTBIN","{0} waiting for FUTBIN","{0} esperando a FUTBIN"],["{0} au-dessus de la part max","{0} above the max share","{0} por encima de la parte máx."],["{0} sous le prix minimum EA","{0} below the EA minimum price","{0} por debajo del precio mínimo de EA"],["{0} prix fut.gg dépassé","{0} outdated fut.gg price","{0} precio de fut.gg desfasado"],["Scan : noms des cartes fut.gg, page {0}/{1}","Scan: fut.gg card names, page {0}/{1}","Escaneo: nombres de cartas de fut.gg, página {0}/{1}"],["Scan : {0} noms de cartes chargés.","Scan: {0} card names loaded.","Escaneo: {0} nombres de cartas cargados."],["Scan : noms des cartes indisponibles ({0}), nouvel essai dans 30 min.","Scan: card names unavailable ({0}), trying again in 30 min.","Escaneo: nombres de cartas no disponibles ({0}), nuevo intento en 30 min."],["Scan : relevé des prix, encore {0} min environ","Scan: reading prices, about {0} min left","Escaneo: leyendo precios, quedan unos {0} min"],["Scan : prix fut.gg illisibles ({0}), nouvel essai automatique.","Scan: fut.gg prices unreadable ({0}), trying again automatically.","Escaneo: precios de fut.gg ilegibles ({0}), nuevo intento automático."],["Scan : relevé des prix en cours ({0} relevé(s)), premiers achats dans {1} min environ.","Scan: reading prices ({0} reading(s)), first purchases in about {1} min.","Escaneo: leyendo precios ({0} lectura(s)), primeras compras en unos {1} min."],["Scan : crédits insuffisants pour les cibles restantes ({0}). Nouvel essai dans 15 s (reventes en cours).","Scan: not enough coins for the remaining targets ({0}). Trying again in 15 s (sales in progress).","Escaneo: monedas insuficientes para los objetivos restantes ({0}). Nuevo intento en 15 s (ventas en curso)."],["Scan : {0} annonces de {1} sous {2}, le prix fut.gg est dépassé. Aucun achat, carte mise de côté 10 min.","Scan: {0} listings of {1} under {2}, the fut.gg price is outdated. No purchase, card set aside for 10 min.","Escaneo: {0} anuncios de {1} por debajo de {2}, el precio de fut.gg está desfasado. Sin compra, carta apartada 10 min."],["Observation : {0} à {1} aurait été acheté ({2}, valeur {3}). Rien n'a été dépensé.","Watch mode: {0} at {1} would have been bought ({2}, value {3}). Nothing was spent.","Observación: {0} a {1} se habría comprado ({2}, valor {3}). No se gastó nada."],["Scan : {0}, marché {1} → vente à {2}.","Scan: {0}, market {1} → listed at {2}.","Escaneo: {0}, mercado {1} → venta a {2}."],["Scan : {0}, marché {1}, minimum {2} → vente à {3}.","Scan: {0}, market {1}, minimum {2} → listed at {3}.","Escaneo: {0}, mercado {1}, mínimo {2} → venta a {3}."],["Scan : {0} n'a pas pu être remise en vente : {1}.","Scan: {0} could not be relisted: {1}.","Escaneo: {0} no se pudo volver a poner en venta: {1}."],["Scan : {0} invendue, remise en vente à {1} (achetée {2}, marché {3}).","Scan: {0} unsold, relisted at {1} (bought {2}, market {3}).","Escaneo: {0} sin vender, de nuevo en venta a {1} (comprada {2}, mercado {3})."],["Scan : {0} invendue, remise en vente à {1} (achetée {2}, marché {3}, minimum {4}).","Scan: {0} unsold, relisted at {1} (bought {2}, market {3}, minimum {4}).","Escaneo: {0} sin vender, de nuevo en venta a {1} (comprada {2}, mercado {3}, mínimo {4})."],["Bot démarré · scan du marché · attente {0} s","Bot started · market scan · wait {0} s","Bot iniciado · escaneo del mercado · espera {0} s"],["{0} (hausse)","{0} (rise)","{0} (subida)"],["{0} (décrochage)","{0} (drop)","{0} (caída)"],["Acheté : {0} pour {1} ({2}","Bought: {0} for {1} ({2}","Comprado: {0} por {1} ({2}"],["{0} peu vendues","{0} rarely sold","{0} poco vendidas"],["{0} holos sans vente connue","{0} holos with no known sale","{0} holos sin ventas conocidas"],["{0} déjà en stock","{0} already in stock","{0} ya en existencias"],["1 / {0} min","1 / {0} min","1 / {0} min"],["1 / {0} j","1 / {0} d","1 / {0} d"],["Galerie : calcul des cartes visées impossible ({0}).","Gallery: could not work out the targets ({0}).","Galería: no se pudieron calcular los objetivos ({0})."],["{0} · {1} clubs","{0} · {1} clubs","{0} · {1} clubes"],["{0} à {1}","{0} to {1}","{0} a {1}"]]};
  const utsI18n = (() => {
    const S = new Map(Object.entries(UTS_I18N.S)),
      esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      P = UTS_I18N.P.concat(
        // Morceaux « · xxx » ou « , xxx » aussi reconnus seuls (texte découpé).
        UTS_I18N.P.filter(([fr]) => /^(· |, )/.test(fr)).map(([fr, en, es]) => [fr.replace(/^(· |, )/, ""), en.replace(/^(· |, )/, ""), es.replace(/^(· |, )/, "")]),
      ).map(([fr, en, es]) => {
        const order = [];
        const parts = fr.split(/\{(\d+)\}/);
        let re = "^";
        parts.forEach((p, i) => (i % 2 ? (order.push(Number(p)), (re += "([\\s\\S]*?)")) : (re += esc(p))));
        const lead = parts[0],
          // Groupe final : s'arrête avant un « · » ou une nouvelle phrase quand le texte continue.
          headRe = parts[parts.length - 1] === "" && order.length ? re.replace(/\(\[\\s\\S\]\*\?\)$/, "([\\s\\S]*?)(?=\\s·\\s|[.;]\\s|\\s\\(|$)") : re;
        return { full: new RegExp(re + "$"), head: lead.length >= 6 ? new RegExp(headRe) : null, order, en, es, key: lead.length >= 3 ? lead.slice(0, 3) : "", spec: fr.replace(/\{\d+\}/g, "").length };
      }),
      byKey = new Map();
    P.forEach((p) => {
      const k = p.key || "*";
      byKey.has(k) || byKey.set(k, []), byKey.get(k).push(p);
    });
    byKey.forEach((l) => l.sort((a, b) => b.spec - a.spec));
    const cache = { en: new Map(), es: new Map() };
    let lang = "fr";
    const okDrop = (p, m, L) => {
        const tgt = L === "es" ? p.es : p.en;
        return p.order.every((n, i) => tgt.includes(`{${n}}`) || String(m[i + 1] || "").length <= 3);
      },
      fill = (p, m, L, depth) => (L === "es" ? p.es : p.en).replace(/\{(\d+)\}/g, (_, n) => {
        const g = m[p.order.indexOf(Number(n)) + 1];
        return null == g ? "" : depth < 2 ? core(g, L, depth + 1) : g;
      }),
      core = (txt, L, depth = 0) => {
        if (!txt || !/[A-Za-zÀ-ÿ]/.test(txt)) return txt;
        const lead = txt.match(/^\s*/)[0],
          tail = txt.match(/\s*$/)[0],
          t = txt.trim();
        if (!t) return txt;
        const c = cache[L];
        if (c.has(t)) return lead + c.get(t) + tail;
        let out = null;
        const st = S.get(t);
        if (st) out = L === "es" ? st[1] : st[0];
        if (null == out) {
          const lists = [byKey.get(t.slice(0, 3)) || [], byKey.get("*") || []];
          for (const list of lists) {
            for (const p of list) {
              const m = t.match(p.full);
              if (m && okDrop(p, m, L)) {
                out = fill(p, m, L, depth);
                break;
              }
            }
            if (null != out) break;
          }
        }
        if (null == out && depth < 2) {
          // Messages assemblés de plusieurs morceaux : début reconnu, suite traduite à part.
          for (const p of byKey.get(t.slice(0, 3)) || []) {
            if (!p.head) continue;
            const m = t.match(p.head);
            if (m && m[0].length < t.length && okDrop(p, m, L)) {
              out = fill(p, m, L, depth) + core(t.slice(m[0].length), L, depth + 1);
              break;
            }
          }
        }
        if (null == out && depth < 3) {
          // Textes assemblés de morceaux séparés par « · » ou par des phrases : chaque morceau traduit à part.
          for (const sep of [/(\s·\s)/, /(?<=[.!?…])(\s+)(?=[A-ZÀ-Ý0-9«“])/, /(,\s)/]) {
            const parts = t.split(sep);
            if (parts.length < 3) continue;
            const done = parts.map((x, i) => (i % 2 ? x : core(x, L, depth + 1)));
            if (done.some((x, i) => x !== parts[i])) {
              out = done.join("");
              break;
            }
          }
        }
        if (null == out && depth < 3) {
          // « Nom (12) » : options de liste avec un identifiant.
          const mm = t.match(/^(.+?) (\(\d+\))$/);
          if (mm) {
            const x = core(mm[1], L, depth + 1);
            x !== mm[1] && (out = `${x} ${mm[2]}`);
          }
        }
        if (null == out && depth < 3 && /[.:]$/.test(t) && t.length > 2) {
          const x = core(t.slice(0, -1), L, depth + 1);
          x !== t.slice(0, -1) && (out = x + t.slice(-1));
        }
        null == out && (out = t);
        c.size > 6000 && c.clear(), c.set(t, out);
        return lead + out + tail;
      },
      tr = (txt) => ("fr" === lang || "string" != typeof txt ? txt : core(txt, lang)),
      origText = new WeakMap(),
      origAttr = new WeakMap(),
      ATTRS = ["title", "placeholder", "aria-label"],
      doText = (n) => {
        const cur = n.data,
          rec = origText.get(n),
          src = rec && cur === rec.out ? rec.src : cur;
        if ("fr" === lang) return void (rec && cur === rec.out && cur !== rec.src && (n.data = rec.src));
        const out = core(src, lang);
        out !== cur && (n.data = out), origText.set(n, { src, out });
      },
      doAttrs = (el) => {
        if (!el.getAttribute) return;
        let map = origAttr.get(el);
        ATTRS.forEach((a) => {
          const cur = el.getAttribute(a);
          if (null == cur) return;
          const rec = map && map[a],
            src = rec && cur === rec.out ? rec.src : cur;
          if ("fr" === lang) return void (rec && cur === rec.out && cur !== rec.src && el.setAttribute(a, rec.src));
          const out = core(src, lang);
          out !== cur && el.setAttribute(a, out), map || origAttr.set(el, (map = {})), (map[a] = { src, out });
        });
      },
      walkNode = (root) => {
        if (!root) return;
        if (3 === root.nodeType) return void doText(root);
        if (1 !== root.nodeType || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.nodeName)) return;
        doAttrs(root);
        const w = document.createTreeWalker(root, 5, {
          acceptNode: (n) => (3 === n.nodeType ? (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) ? 2 : 1) : /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName) ? 2 : 1),
        });
        for (let n = w.nextNode(); n; n = w.nextNode()) 3 === n.nodeType ? doText(n) : doAttrs(n);
      },
      observers = new Map(),
      ROOTS = ["uts-root", "uts-hud", "uts-sbc"],
      watch = () => {
        ROOTS.forEach((id) => {
          const el = document.getElementById(id);
          if (!el || observers.get(id) === el) return;
          observers.set(id, el);
          new MutationObserver((list) => {
            if ("fr" === lang && !el.__utsWasTr) return;
            list.forEach((m) => {
              "characterData" === m.type ? doText(m.target) : "attributes" === m.type ? doAttrs(m.target) : m.addedNodes.forEach(walkNode);
            });
          }).observe(el, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ATTRS });
          "fr" !== lang && ((el.__utsWasTr = !0), walkNode(el));
        });
      },
      resolve = (pref) => {
        if ("fr" === pref || "en" === pref || "es" === pref) return pref;
        const nav = String((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase();
        return nav.startsWith("fr") ? "fr" : nav.startsWith("es") ? "es" : "en";
      },
      setPref = (pref) => {
        const L = resolve(pref);
        if (L === lang) return void watch();
        lang = L;
        watch();
        ROOTS.forEach((id) => {
          const el = document.getElementById(id);
          el && ((el.__utsWasTr = el.__utsWasTr || "fr" !== L), walkNode(el));
        });
      };
    return { tr, setPref, watch, lang: () => lang, resolve };
  })();
  const utsTr = (t) => utsI18n.tr(t),
    utsConfirm = (m) => window.confirm(utsTr(m));

  const e = "4.3.5",
    utsVersion = e;
  let t = null;
  const n = () => {
      if (t) return t;
      try {
        if ("undefined" != typeof unsafeWindow && unsafeWindow) return unsafeWindow;
      } catch (e) {}
      return "undefined" != typeof window ? window : {};
    },
    r = (e) => {
      try {
        const t = n()[e];
        return void 0 === t ? null : t;
      } catch (e) {
        return null;
      }
    },
    a = () => r("services"),
    s = () => r("repositories"),
    i = () => {
      const e = a();
      return (e && e.Item) || null;
    },
    o = { TRANSFER: 5, PURCHASED: 6, CLUB: 7, INBOX: 8 },
    l = (e) => {
      const t = r("ItemPile");
      return t && "number" == typeof t[e] ? t[e] : o[e];
    },
    u = {
      CAPTCHA_REQUIRED: 458,
      UT_BAD_REQUEST: 460,
      PERMISSION_DENIED: 461,
      STATE_INVALID: 462,
      NO_BID_TOKENS: 463,
      NOT_ENOUGH_CREDIT: 470,
      DESTINATION_FULL: 473,
      NO_TRADE_EXISTS: 478,
      LOCKED_TRANSFER_MARKET: 494,
      ACCOUNT_BANNED: 2e4,
      UNRECOVERABLE: 20004,
    },
    c = (e) => {
      const t = r("UtasErrorCode");
      return t && "number" == typeof t[e] ? t[e] : u[e];
    },
    d = () => !(!i() || "function" != typeof r("UTSearchCriteriaDTO")),
    p = () => {
      try {
        const e = a();
        return (e && e.User && e.User.getUser && e.User.getUser()) || null;
      } catch (e) {
        return null;
      }
    },
    m = () => {
      try {
        const e = p();
        return Number(e && e.coins && e.coins.amount) || 0;
      } catch (e) {
        return 0;
      }
    },
    f = (e) => {
      try {
        if ("function" == typeof cloneInto) return cloneInto(e, n());
      } catch (e) {}
      return e.slice();
    },
    b = (e) => {
      try {
        const t = n().Array;
        if ("function" == typeof t && t !== Array) {
          if ("function" == typeof t.of) return t.of.apply(t, Array.from(e));
          const n = new t();
          return (
            e.forEach((e, t) => {
              n[t] = e;
            }),
            n
          );
        }
      } catch (e) {}
      return e.slice();
    },
    h = [
      { min: 1e5, inc: 1e3 },
      { min: 5e4, inc: 500 },
      { min: 1e4, inc: 250 },
      { min: 1e3, inc: 100 },
      { min: 150, inc: 50 },
      { min: 0, inc: 150 },
    ],
    g = 150;
  let y = { source: null, list: h };
  const x = () => {
      const e = Number(r("AUCTION_MAX_BID"));
      return e >= 1e6 && e <= 1e8 ? e : 15e6;
    },
    v = (e) => {
      if ("number" == typeof e) return Number.isFinite(e) ? Math.max(0, Math.round(e)) : 0;
      const t = String(null == e ? "" : e).replace(/[^\d]/g, "");
      return t ? parseInt(t, 10) : 0;
    },
    w = (e) => {
      const t = String(null == e ? "" : e)
          .trim()
          .toLowerCase()
          .replace(/[\s  ]/g, ""),
        n = t.match(/^(\d+(?:[.,]\d+)?)([km])$/);
      if (n) {
        const e = parseFloat(n[1].replace(",", "."));
        return Math.round(e * ("k" === n[2] ? 1e3 : 1e6));
      }
      return v(t);
    },
    $ = (e, t) =>
      (() => {
        const e = r("UTCurrencyInputControl"),
          t = e && e.PRICE_TIERS;
        if (t === y.source) return y.list;
        let n = h;
        try {
          if (Array.isArray(t) && t.length >= 3) {
            const e = Array.from(t)
              .map((e) => ({ min: Number(e && e.min), inc: Number(e && e.inc) }))
              .filter((e) => Number.isFinite(e.min) && e.min >= 0 && e.inc > 0);
            e.length === t.length &&
              (e.sort((e, t) => t.min - e.min), e[e.length - 1].min <= g && e[0].min >= 1e4 && (n = e));
          }
        } catch (e) {}
        return (y = { source: t, list: n }), n;
      })().find((n) => (t ? e > n.min : e >= n.min)) || h[h.length - 1],
    k = (e) => {
      const t = v(e);
      if (!t) return 0;
      const { inc: n } = $(t, !1),
        r = Math.round(t / n) * n;
      return Math.min(Math.max(r, g), x());
    },
    A = (e) => {
      const t = v(e);
      if (t < g) return 0;
      const { inc: n } = $(t, !1);
      return Math.min(Math.floor(t / n) * n, x());
    },
    S = (e) => {
      const t = v(e);
      if (!t) return 0;
      if (t <= g) return g;
      const { inc: n } = $(t, !1);
      return Math.min(Math.ceil(t / n) * n, x());
    },
    I = (e) => {
      const t = v(e);
      if (t < g) return g;
      if (t >= x()) return x();
      const { inc: n } = $(t, !1);
      return Math.min(Math.round((t + n) / n) * n, x());
    },
    N = (e) => {
      const t = v(e);
      if (t <= g) return 0;
      const { inc: n } = $(t, !0),
        r = Math.round((t - n) / n) * n;
      return r >= g ? r : 0;
    },
    M = (e) => {
      const t = v(e);
      return t ? Math.floor(0.95 * t) : 0;
    },
    E = (e, t) => {
      const n = v(e),
        r = v(t);
      return n && r ? M(r) - n : 0;
    },
    B = (e) => {
      const t = Math.round(Number(e) || 0);
      return (t < 0 ? "-" : "") + String(Math.abs(t)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    },
    T = [
      [0, "Commune"],
      [1, "Rare"],
      [3, "Équipe de la semaine (TOTW)"],
      [5, "Équipe de l'année (TOTY)"],
      [11, "Équipe de la saison (TOTS)"],
      [12, "Icône"],
      [16, "FUTTIES"],
      [72, "Héros"],
      [87, "Squad Foundations"],
      [90, "Moments"],
      [155, "Icône TOTY"],
    ],
    P = new Map(T),
    F = (e) => {
      const t = Number(e);
      return (
        ((e) => {
          try {
            const t = a(),
              n = `item.raretype${e}`;
            let r = t && t.Localization && t.Localization.localize(n);
            return (
              (r = null == r ? "" : String(r)), "*" === r.charAt(0) && (r = r.slice(1)), r && r !== n ? r.trim() : ""
            );
          } catch (e) {
            return "";
          }
        })(t) ||
        P.get(t) ||
        `Rareté ${t}`
      );
    },
    D = (e) => (e || []).map(F).join(" / "),
    C = "uts1.";
  // ======================================================================
  // DÉMARRAGE (v4.3.3) : chaque étape est notée dans le navigateur avant d'être lancée. Si la page se fige,
  // l'ouverture suivante sait quelle étape n'a pas fini et passe en démarrage de secours.
  // Aucune donnée du compte n'est notée : seulement des noms d'étapes et des durées.
  // ======================================================================
  const utsDiag = (() => {
    const KEY = "utsDiag",
      on = /(^|\.)ea\.com$|^ea\.test$/i.test(location.hostname) && !/^signin\./i.test(location.hostname) && window.top === window,
      now = () => Date.now(),
      save = () => {
        try {
          on && !dead && localStorage.setItem(KEY, JSON.stringify(cur));
        } catch (e) {}
      },
      worst = (d) => (d.gaps || []).reduce((m, g) => Math.max(m, g[1]), 0);
    const W = () => {
        try {
          return "undefined" != typeof unsafeWindow && unsafeWindow ? unsafeWindow : window;
        } catch (e) {
          return window;
        }
      },
      phase = (label, test) => {
        try {
          cur.ok || cur.ph.some((x) => x[0] === label) || (test() && (cur.ph.push([label, performance.now()]), save()));
        } catch (e) {}
      };
    let prev = null,
      dead = !1,
      spent = 0;
    try {
      prev = on ? JSON.parse(localStorage.getItem(KEY) || "null") : null;
    } catch (e) {}
    // Mauvais départ : la page n'a jamais atteint le web app connecté, et s'est figée ou a été fermée de force.
    const bad = !!prev && prev.ver === "4.3.5" && !prev.ok && now() - prev.at < 432e5 && (!prev.closed || worst(prev) > 8e3),
      keep = !!prev && prev.level > 0 && prev.ver === "4.3.5" && now() - prev.since < 432e5,
      level = bad ? Math.min(3, (prev.level || 0) + 1) : keep ? prev.level : 0,
      cur = { ver: "4.3.5", at: now(), since: keep || bad ? (prev.level ? prev.since : now()) : 0, level, open: level > 2 ? [] : [["chargement du script", now()]], done: [], gaps: [], ph: [], errs: 0, beat: now(), ok: 0, closed: 0 },
      time = (t) => new Date(t).toLocaleTimeString("fr-FR"),
      sec = (ms) => `${Math.round(ms / 100) / 10} s`,
      report = () => {
        if (!bad) return [];
        const o = prev.open || [];
        return [
          `Diagnostic v${prev.ver}, démarrage de ${time(prev.at)} (niveau ${prev.level || 0}) : ${o.length ? `bloqué dans « ${o.map((x) => x[0]).join(" > ")} » depuis ${time(o[o.length - 1][1])}` : "aucune étape suivie en cours à la fermeture"}.`,
          `Dernier signe de vie de la page : ${time(prev.beat)}. Pauses : ${(prev.gaps || []).map((g) => `${time(g[0])} ${sec(g[1])}, dont ${sec(g[2] || 0)} dans UT Sniper${g[3] ? ` [pendant ce temps : ${g[3]}]` : ""}`).join(" ; ") || "aucune"}.`,
          `Chargement : ${(prev.ph || []).map((x) => `${x[0]} ${sec(x[1])}`).join(", ") || "aucune étape atteinte"}. Erreurs de page : ${prev.errs || 0}.`,
          `Étapes de 20 ms et plus : ${(prev.done || []).filter((x) => x[1] >= 20).sort((a, b) => b[1] - a[1]).slice(0, 25).map((x) => `${x[0]} ${x[1]} ms${x[2] > 1 ? ` (×${x[2]})` : ""}`).join(", ") || "aucune"}.`,
        ];
      },
      // Fichiers en cours de chargement pendant une pause : nom seul, jamais l'adresse complète (elle peut contenir la session).
      files = (from) => {
        try {
          const o = performance.timeOrigin;
          return performance
            .getEntriesByType("resource")
            .filter((x) => o + x.responseEnd > from && x.duration > 300)
            .sort((a, b) => b.duration - a.duration)
            .slice(0, 4)
            .map((x) => {
              const u = new URL(x.name, location.href);
              return `${u.hostname}/…/${(u.pathname.split("/").pop() || "").slice(0, 40)} ${sec(x.duration)}`;
            })
            .join(", ");
        } catch (e) {
          return "";
        }
      },
      // Encart affiché après un mauvais départ : texte à copier et retour au démarrage normal.
      box = () => {
        if (!document.body || document.getElementById("uts-diag")) return;
        const el = document.createElement("div"),
          btn = (t, fn) => {
            const b = document.createElement("button");
            (b.type = "button"), (b.textContent = t), (b.style.cssText = "margin:8px 8px 0 0;padding:6px 10px;border:1px solid #888;border-radius:6px;background:#2a2d33;color:#fff;cursor:pointer;font:inherit"), b.addEventListener("click", () => fn(b)), el.appendChild(b);
          },
          txt = report().join("\n");
        el.id = "uts-diag";
        el.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483600;max-width:460px;max-height:60vh;overflow:auto;padding:12px 14px;border-radius:10px;background:#16181c;color:#f2f2f2;font:13px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5);white-space:pre-wrap";
        el.textContent = `UT Sniper : ${level > 2 ? "script en veille" : `démarrage de secours (niveau ${level})`}${txt ? ` après un blocage.\n\n${txt}\n` : ".\n"}`;
        txt &&
          btn("Copier le diagnostic", (b) => {
            const ta = document.createElement("textarea");
            (ta.value = txt), document.body.appendChild(ta), ta.select();
            let ok = !1;
            try {
              ok = document.execCommand("copy");
            } catch (e) {}
            ta.remove(), (b.textContent = ok ? "Copié" : "Copie refusée : sélectionne le texte");
          });
        btn("Démarrage normal", () => {
          dead = !0;
          try {
            localStorage.removeItem(KEY);
          } catch (e) {}
          window.location.reload();
        });
        btn("Fermer", () => el.remove());
        document.body.appendChild(el);
      },
      mark = (label, fn) => {
        if (!on || cur.ok) return fn();
        const t = now(),
          top = !cur.open.length;
        cur.open.push([label, t]), save();
        try {
          return fn();
        } finally {
          const k = cur.open.findIndex((x) => x[0] === label && x[1] === t),
            ms = now() - t;
          k >= 0 && cur.open.splice(k, 1);
          top && (spent += ms);
          const old = cur.done.find((x) => x[0] === label);
          old ? ((old[1] = Math.max(old[1], ms)), (old[2] += 1)) : cur.done.push([label, ms, 1]);
          ms > 50 && save();
        }
      };
    if (on) {
      cur.ph.push(["script lancé", performance.now()]);
      document.addEventListener("DOMContentLoaded", () => (phase("page lue", () => 1), (bad || level > 2) && box()), { once: !0 });
      window.addEventListener("load", () => (phase("page chargée", () => 1), (bad || level > 2) && box()), { once: !0 });
      "loading" !== document.readyState && (bad || level > 2) && window.setTimeout(box, 500);
      window.addEventListener("error", () => !cur.ok && (cur.errs += 1));
      save();
      report().forEach((x) => console.warn(`[UT Sniper] ${x}`));
      let last = now(),
        seenBar = 0,
        spentAt = 0,
        lastSave = 0;
      const tm = window.setInterval(() => {
        const t = now();
        t - last > 2e3 && !document.hidden && (cur.gaps.push([last, t - last, spent - spentAt, files(last)]), (cur.gaps = cur.gaps.slice(-8)));
        last = t;
        spentAt = spent;
        cur.beat = t;
        phase("classes EA prêtes", () => "function" == typeof W().UTSearchCriteriaDTO);
        phase("services EA prêts", () => W().services && W().services.Item);
        phase("écran de connexion", () => document.querySelector(".ut-login"));
        if (!seenBar && document.querySelector(".ut-tab-bar, .ut-tab-bar-view")) (seenBar = t), phase("web app connecté", () => 1);
        // Encore 45 s de suivi après la connexion, puis plus rien.
        if (seenBar && t - seenBar > 45e3) return (cur.ok = 1), save(), clearInterval(tm);
        t - lastSave >= 1e3 && ((lastSave = t), save());
      }, 500);
      window.addEventListener("pagehide", () => ((cur.closed = 1), save()));
      window.addEventListener("pageshow", (e) => e.persisted && ((cur.closed = 0), save()));
    }
    // Minuteries du script : chacune est notée avec sa ligne tant que le démarrage n'est pas terminé.
    const timer = (kind) => (fn, ms, ...a) => {
      if (!on || cur.ok || "function" != typeof fn) return window[kind](fn, ms, ...a);
      const m = (String(new Error().stack || "").split("\n").filter((x) => /:\d+:\d+/.test(x))[1] || "").match(/:(\d+):\d+\)?\s*$/),
        label = `minuterie l.${m ? m[1] : "?"}`;
      return window[kind]((...x) => mark(label, () => fn(...x)), ms, ...a);
    };
    return { level, bad, report, mark, on, box, timer, loaded: () => (cur.done.push(["chargement du script", now() - cur.at, 1]), (cur.open = []), save()) };
  })();
  // Niveau 3 : le script ne fait plus rien, pour savoir si sa seule présence suffit à figer la page.
  if (utsDiag.on && utsDiag.level > 2) return void console.warn("[UT Sniper] script en veille après plusieurs blocages.");
  const setTimeout = utsDiag.timer("setTimeout"),
    setInterval = utsDiag.timer("setInterval");
  let q = !1;
  const R = "function" == typeof GM_getValue ? GM_getValue : null,
    U = "function" == typeof GM_setValue ? GM_setValue : null,
    L = (e, t) => {
      try {
        if (R) {
          const t = utsDiag.mark(`lecture ${e}`, () => R(C + e, null));
          if (null != t) return "string" == typeof t ? JSON.parse(t) : t;
        }
      } catch (e) {}
      try {
        const t = window.localStorage.getItem(C + e);
        if (null != t) return JSON.parse(t);
      } catch (e) {}
      return t;
    },
    j = (e, t) => {
      if (q) return !1;
      const n = JSON.stringify(t);
      let r = !1;
      try {
        U && (utsDiag.mark(`écriture ${e} ${Math.round(n.length / 1024)} Ko`, () => U(C + e, n)), (r = !0));
      } catch (e) {}
      if (!r)
        try {
          window.localStorage.setItem(C + e, n), (r = !0);
        } catch (e) {}
      return r;
    },
    ucKey = "uts1.cred",
    ucGet = () => {
      try {
        const e = R ? R(ucKey, "") : "";
        return e ? ("string" == typeof e ? JSON.parse(e) : e) : null;
      } catch (e) {
        return null;
      }
    },
    ucSet = (e) => {
      if (!U) return !1;
      try {
        return U(ucKey, e ? JSON.stringify(e) : ""), !0;
      } catch (e) {
        return !1;
      }
    },
    ucMask = (e) => {
      const t = String(e || ""),
        n = t.indexOf("@");
      return n > 1 ? `${t[0]}${"•".repeat(Math.min(6, n - 1))}${t.slice(n)}` : t ? `${t.slice(0, 2)}•••` : "";
    },
    O = {
      id: "",
      name: "Nouveau filtre",
      enabled: !0,
      type: "player",
      player: null,
      definitionId: 0,
      level: "any",
      rarities: [],
      position: "any",
      zone: -1,
      nation: -1,
      league: -1,
      club: -1,
      playStyle: -1,
      category: "any",
      minRating: 0,
      maxRating: 0,
      minBuy: 0,
      maxBuy: 0,
      priceMode: "fixed",
      futbinPercent: 90,
      sellMode: "global",
      sellPrice: 0,
      sellPercent: "",
      maxBid: 0,
      bidFutbinPercent: 0,
      bidMinMargin: 0,
      bidMode: "",
      dynamicFloor: !1,
    },
    z = "filters",
    _ = new Set(),
    H = (e) => {
      const t = Object.assign({}, O, e || {});
      (t.id = t.id || `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`),
        (t.name = String(t.name || "").trim() || "Filtre"),
        (t.enabled = !1 !== t.enabled),
        (t.type = t.type || "player");
      const n = t.player;
      (t.player =
        n && v(n.id) ? { id: 16777215 & v(n.id), name: String(n.name || "").trim(), rating: v(n.rating) } : null),
        (t.definitionId = v(t.definitionId)),
        (t.rarities = (Array.isArray(t.rarities) ? t.rarities : [])
          .map((e) => parseInt(e, 10))
          .filter((e) => Number.isFinite(e) && e >= 0)),
        ["nation", "league", "club", "playStyle", "zone"].forEach((e) => {
          const n = parseInt(t[e], 10);
          t[e] = Number.isFinite(n) && n > 0 ? n : -1;
        }),
        ["minRating", "maxRating", "minBuy", "maxBuy", "sellPrice", "maxBid", "bidMinMargin"].forEach((e) => {
          t[e] = v(t[e]);
        }),
        ["level", "position", "category"].forEach((e) => {
          t[e] = t[e] ? String(t[e]) : "any";
        }),
        (t.priceMode = "futbin" === t.priceMode ? "futbin" : "fixed"),
        (t.dynamicFloor = !0 === t.dynamicFloor);
      const r = parseFloat(t.futbinPercent);
      t.futbinPercent = Number.isFinite(r) ? Math.min(150, Math.max(10, r)) : 90;
      const a = parseFloat(t.bidFutbinPercent);
      t.bidFutbinPercent = Number.isFinite(a) && a > 0 ? Math.min(150, Math.max(10, a)) : 0;
      // v4 : un seul mode d'enchère max (avant : le plus haut des trois était retenu).
      t.bidMode = ["fixed", "futbin", "margin"].includes(t.bidMode) ? t.bidMode : t.bidMinMargin > 0 ? "margin" : t.bidFutbinPercent > 0 ? "futbin" : "fixed";
      const s = e && e.sellMode;
      return (
        (t.sellMode = ["global", "fixed", "futbin"].includes(s) ? s : t.sellPrice > 0 ? "fixed" : "global"),
        (t.sellPercent = String(t.sellPercent || "").trim()),
        t
      );
    },
    W = (e) => (e && (e.definitionId || (e.player && e.player.id))) || 0,
    V = () => {
      const e = ((e) => {
        try {
          const t = window.localStorage.getItem(e);
          return t ? JSON.parse(t) : null;
        } catch (e) {
          return null;
        }
      })("mbSavedFilters");
      return Array.isArray(e) && e.length
        ? e
            .map((e) => {
              const t = (e && e.criteria) || {},
                n = e && e.player;
              return H({
                name: e && e.name,
                player: n && (n.eaId || n.id) ? { id: n.eaId || n.id, name: n.name, rating: n.rating } : null,
                level: "special" === t.level ? "SP" : t.level,
                position: t.position,
                nation: t.nation || t.nationality,
                league: t.league,
                club: t.club,
                minBuy: t.minBuy,
                maxBuy: t.maxBuy,
                maxBid: t.maxBid,
              });
            })
            .filter((e) => e.player || e.maxBuy)
        : [];
    };
  let G = (() => {
    const e = L(z, null);
    if (e && Array.isArray(e.list))
      return {
        list: e.list.map(H),
        activeId: e.activeId || null,
        rotation: Object.assign({ enabled: !1, every: 3, random: !1 }, e.rotation || {}),
        lastEaSearch: e.lastEaSearch || null,
      };
    const t = V(),
      n = t.length ? t : [H({ name: "Mon filtre" })];
    return { list: n, activeId: n[0].id, rotation: { enabled: !1, every: 3, random: !1 }, lastEaSearch: null };
  })();
  const K = () => {
      j(z, G),
        _.forEach((e) => {
          try {
            e(G);
          } catch (e) {}
        });
    },
    J = (e) => (_.add(e), () => _.delete(e)),
    Q = () => G.list,
    X = () => G.rotation,
    Y = () => G.list.find((e) => e.id === G.activeId) || G.list[0] || null,
    Z = (e) => {
      G.list.some((t) => t.id === e) && ((G = Object.assign({}, G, { activeId: e })), K());
    },
    ee = (e, t) => {
      (G = Object.assign({}, G, { list: G.list.map((n) => (n.id === e ? H(Object.assign({}, n, t, { id: e })) : n)) })),
        K();
    },
    te = (e, t = !0) => {
      const n = H(Object.assign({}, e, { id: "" }));
      return (G = Object.assign({}, G, { list: G.list.concat(n), activeId: t ? n.id : G.activeId })), K(), n;
    },
    ne = () => {
      if (G.rotation.enabled) {
        const e = G.list.filter((e) => e.enabled);
        if (e.length) return e;
      }
      const e = Y();
      return e ? [e] : [];
    },
    re = (e) =>
      !(
        !e ||
        !(
          (e.player && e.player.id) ||
          e.definitionId ||
          e.rarities.length ||
          "any" !== e.level ||
          e.nation > 0 ||
          e.league > 0 ||
          e.club > 0 ||
          e.playStyle > 0 ||
          e.zone > 0 ||
          (e.position && "any" !== e.position) ||
          e.minRating ||
          e.maxRating
        )
      ),
    ae = (e) => {
      if (!e) return "Aucun filtre";
      const t = [];
      e.player
        ? t.push(`${e.player.name || "Joueur"}${e.player.rating ? ` ${e.player.rating}` : ""}`)
        : e.definitionId
          ? t.push(`Carte #${e.definitionId}`)
          : t.push("Tous les joueurs");
      const n = { bronze: "Bronze", silver: "Argent", gold: "Or", SP: "Spéciale" };
      return (
        n[e.level] && t.push(n[e.level]),
        e.rarities.length && t.push(D(e.rarities)),
        e.position && "any" !== e.position && t.push(e.position),
        (e.minRating || e.maxRating) && t.push(`note ${e.minRating || "…"}–${e.maxRating || "…"}`),
        "futbin" === e.priceMode && t.push(`achat ≤ ${e.futbinPercent} % FUTBIN`),
        t.join(" · ")
      );
    },
    se = (e, t = {}) => {
      const n = r("UTSearchCriteriaDTO");
      let a;
      try {
        a =
          "function" == typeof n
            ? new n()
            : {
                type: "any",
                category: "any",
                position: "any",
                zone: -1,
                level: "any",
                rarities: [],
                defId: [],
                maskedDefId: 0,
                nation: -1,
                league: -1,
                club: -1,
                playStyle: -1,
                minBid: 0,
                maxBid: 0,
                minBuy: 0,
                maxBuy: 0,
                offset: 0,
                count: 21,
                authenticity: "any",
                primaryColor: -1,
                secondaryColor: -1,
                icontraits: "any",
              };
      } catch (e) {
        a = {
          type: "any",
          category: "any",
          position: "any",
          zone: -1,
          level: "any",
          rarities: [],
          defId: [],
          maskedDefId: 0,
          nation: -1,
          league: -1,
          club: -1,
          playStyle: -1,
          minBid: 0,
          maxBid: 0,
          minBuy: 0,
          maxBuy: 0,
          offset: 0,
          count: 21,
          authenticity: "any",
          primaryColor: -1,
          secondaryColor: -1,
          icontraits: "any",
        };
      }
      (a.type = e.type || "player"),
        e.category && "any" !== e.category && (a.category = e.category),
        e.level && "any" !== e.level && (a.level = e.level),
        e.rarities.length && (a.rarities = f(e.rarities)),
        e.zone >= 0 ? (a.zone = e.zone) : e.position && "any" !== e.position && (a.position = e.position),
        e.nation > 0 && (a.nation = e.nation),
        e.league > 0 && (a.league = e.league),
        e.club > 0 && (a.club = e.club),
        e.playStyle > 0 && (a.playStyle = e.playStyle),
        e.definitionId > 0
          ? (a.defId = f([e.definitionId]))
          : e.player && e.player.id > 0 && (a.maskedDefId = e.player.id);
      const s = v(null != t.minBuy ? t.minBuy : e.minBuy),
        i = v(null != t.maxBuy ? t.maxBuy : e.maxBuy),
        o = v(t.minBid),
        l = v(t.maxBid);
      return s && (a.minBuy = S(s)), i && (a.maxBuy = A(i)), o && (a.minBid = S(o)), l && (a.maxBid = A(l)), a;
    },
    ie = (e, t, { maxBuy: n, minBuy: r, maxBid: a, cap: s }) => {
      const i = { minBuy: r, maxBuy: n, maxBid: a, minBid: 0 },
        o = t % 20,
        l = Math.max(150, v(s) || 1e3);
      let u = e;
      if (("auto" === u && (u = n && !a ? "maxBid" : "minBuy"), "maxBid" === u && n))
        return (
          (i.maxBid = ((e, t) => {
            let n = S(e) || 150;
            for (let e = 0; e < t; e += 1) n = I(n);
            return n;
          })(n, o)),
          i
        );
      if ("minBuy" === u) {
        const e = n ? Math.min(l, Math.floor(0.5 * n)) : l;
        if (e >= 150 && !r) {
          const t = [];
          for (let n = 150; n <= e && t.length < 40; n = I(n)) t.push(n);
          i.minBuy = t.length ? t[o % t.length] : 0;
        }
        return i;
      }
      if ("minBid" === u) {
        const e = Math.min(l, a ? Math.floor(0.5 * a) : l),
          t = [];
        for (let n = 150; n <= e && t.length < 40; n = I(n)) t.push(n);
        return (i.minBid = t.length ? t[o % t.length] : 0), i;
      }
      return i;
    },
    oe = {
      prudent: {
        label: "Prudent",
        hint: "Rythme lent, pauses longues : le moins risqué pour le compte.",
        values: { wait: "8-14", maxPerMinute: 6, pauseEvery: "12-18", pauseFor: "60-120S", stopAfter: "1-2H" },
      },
      normal: {
        label: "Normal",
        hint: "Bon compromis entre réactivité et discrétion.",
        values: { wait: "5-9", maxPerMinute: 10, pauseEvery: "15-25", pauseFor: "40-80S", stopAfter: "2-3H" },
      },
      rapide: {
        label: "Rapide",
        hint: "Snipe très réactif, mais captchas et blocages EA plus fréquents.",
        values: { wait: "3-5", maxPerMinute: 15, pauseEvery: "20-30", pauseFor: "30-60S", stopAfter: "1-1.5H" },
      },
    },
    le = {
      buy: { maxPerSearch: 1, stopAfterPurchases: 0, coinsReserve: 0, maxResults: 0, skipGk: !1, freshFirst: !0 },
      floor: { marginPercent: 5, minMargin: 50, refreshMin: 15 },
      history: { enabled: !0, refDays: 3, trendPct: 8, sellGapPct: 10, threshold: 2e4 },
      gallery: { minPct: 5, maxPrice: 4e5, tries: 2, minGain: 1 },
      scan: { minPct: 5, minPrice: 5e3, maxShare: 50, lossPct: 5, freshH: 48, maxFall: 12, risePct: 6, dropPct: 10, list: 60, tries: 2, dayCap: 3, maxGap: 60, dry: !1 },
      galx: { lossPct: 5, tries: 2, target: "max", rubrique: "l308", budget: 0 },
      gems: { minRating: 45, perSubmit: 30, maxSubmits: 10, margin: 5, snipeTries: 2, tries: 4, maxCardPrice: 5e4 },
      explorer: {
        budgetMin: 5e3,
        budgetMax: 6e4,
        minProfit: 500,
        minPct: 5,
        scopeSpecial: !0,
        scopeGold: !0,
        scopeSilver: !1,
        dimLeague: !0,
        dimNation: !0,
        dimClub: !0,
        dimPos: !0,
        combos: !0,
        allowUnpriced: !1,
        recheckHours: 2,
      },
      bid: {
        enabled: !1,
        exact: !1,
        expiresWithin: "5M",
        maxPerSearch: 1,
        maxActive: 10,
        searchEvery: 3,
        rebid: !0,
        clearLost: !0,
      },
      sell: {
        mode: "list",
        priceMode: "fixed",
        defaultPrice: 0,
        futbinPercent: "99-100",
        marketFallback: "min",
        resumeUnassigned: "bot",
        duration: "1H",
        minProfit: 0,
        maxRating: 0,
      },
      timing: {
        preset: "normal",
        wait: "5-9",
        maxPerMinute: 10,
        pauseEvery: "15-25",
        pauseFor: "40-80S",
        stopAfter: "2-3H",
        afterBuy: "2-4S",
        cacheBuster: "auto",
        cacheBusterMax: 1e3,
        maxPages: 1,
        keepAlive: !0,
      },
      recovery: { autoReload: !0, reloadOnStuckBid: !0, maxPerHour: 3, preventiveHours: 0, autoLogin: !0, autoSignin: !1, autoSigninAlways: !1 },
      errors: { cooldown: "4-8M", maxCooldowns: 3, maxConsecutiveFailures: 3, stopCodes: "" },
      transfer: { checkEvery: 8, relistExpired: !1, relistMode: "same", clearSoldAt: 10, stopWhenFull: !0 },
      notify: {
        sound: !0,
        volume: 0.6,
        desktop: !1,
        discordWebhook: "",
        telegramToken: "",
        telegramChatId: "",
        onBuy: !0,
        onFail: !1,
        onList: !1,
        onStop: !0,
      },
      prices: {
        source: "futgg-first",
        platform: "auto",
        hotInterval: 90,
        visibleInterval: 120,
        jumpGuard: 35,
        minGap: 1.5,
        iframeFallback: !1,
      },
      sbc: { margin: 5, triesPerPlayer: 6, wait: "3-5" },
      meta: { migrations: [] },
      ui: { panelOpen: !1, hudPos: null, logHeight: 30, logFilter: "all", activeTab: "target", theme: "auto", lang: "auto" },
    },
    ue = "settings",
    ce = (e) => null != e && "object" == typeof e && !Array.isArray(e),
    de = (e, t) => {
      const n = Array.isArray(e) ? e.slice() : Object.assign({}, e);
      return ce(t)
        ? (Object.keys(t).forEach((r) => {
            const a = e ? e[r] : void 0,
              s = t[r];
            ce(a) && ce(s) ? (n[r] = de(a, s)) : void 0 !== s && (n[r] = s);
          }),
          n)
        : n;
    };
  let pe = de(le, L(ue, {}));
  const me = new Set();
  let fe = null;
  const be = () => {
      clearTimeout(fe), (fe = setTimeout(() => j(ue, pe), 250));
    },
    he = () => pe,
    ge = (e, t) => {
      const n = String(e).split("."),
        r = de(pe, {});
      let a = r;
      n.slice(0, -1).forEach((e) => {
        (a[e] = ce(a[e]) ? Object.assign({}, a[e]) : {}), (a = a[e]);
      });
      const s = n[n.length - 1];
      a[s] !== t &&
        ((a[s] = t),
        (pe = r),
        be(),
        me.forEach((t) => {
          try {
            t(pe, e);
          } catch (e) {}
        }));
    },
    ye = (e) => (me.add(e), () => me.delete(e)),
    xe = () => {
      clearTimeout(fe), j(ue, pe);
    },
    ve = "idle",
    we = "starting",
    $e = "running",
    ke = "paused",
    Ae = "auto-pause",
    Se = "cooldown",
    Ie = "stopping",
    Ne = "stopped",
    Me = {
      idle: "À l'arrêt",
      starting: "Démarrage…",
      running: "En chasse",
      paused: "En pause",
      "auto-pause": "Pause auto",
      cooldown: "Pause de sécurité",
      stopping: "Arrêt en cours…",
      stopped: "Arrêté",
    },
    Ee = {
      status: ve,
      detail: "",
      startedAt: 0,
      stoppedAt: 0,
      nextSearchAt: 0,
      waitStartedAt: 0,
      pauseUntil: 0,
      filterName: "",
      coins: 0,
      transfer: null,
      transferError: null,
      stats: {
        searches: 0,
        requests: 0,
        results: 0,
        deals: 0,
        attempts: 0,
        won: 0,
        missed: 0,
        missedProfit: 0,
        bids: 0,
        bidsWon: 0,
        spent: 0,
        listed: 0,
        estProfit: 0,
        soldCount: 0,
        soldValue: 0,
        errors: 0,
        lastLatency: 0,
        avgLatency: 0,
      },
    },
    Be = new Set();
  let Te = !1;
  const Pe = () => {
      (Te = !1),
        Be.forEach((e) => {
          try {
            e(Ee);
          } catch (e) {}
        });
    },
    Fe = () => {
      Te || ((Te = !0), Promise.resolve().then(Pe));
    },
    De = () => Ee,
    Ce = (e) => {
      Object.assign(Ee, e), Fe();
    },
    qe = (e, t = 1) => {
      (Ee.stats[e] = (Ee.stats[e] || 0) + t), Fe();
    },
    Re = (e) => (Be.add(e), () => Be.delete(e)),
    Ue = [],
    Le = (e) => {
      const t = Date.now();
      for (Ue.push(t); Ue.length && t - Ue[0] > 6e4; ) Ue.shift();
      const n = Ee.stats;
      (n.searches += 1),
        (n.lastLatency = Math.round(e || 0)),
        (n.avgLatency = n.avgLatency ? Math.round(0.85 * n.avgLatency + 0.15 * n.lastLatency) : n.lastLatency),
        Fe();
    },
    je = [],
    Oe = new Set(),
    jlKey = "journal",
    jlState = { timer: null },
    jlSave = () => {
      jlState.timer ||
        (jlState.timer = setTimeout(() => {
          jlState.timer = null;
          try {
            j(
              jlKey,
              je
                .filter((e) => "search" !== e.type)
                .slice(-300)
                .map((e) => [e.time, e.type, e.text]),
            );
          } catch (e) {}
        }, 2e3));
    },
    jlRestore = (() => {
      try {
        const e = L(jlKey, null);
        if (!Array.isArray(e) || !e.length) return 0;
        const t = e.filter((e) => Array.isArray(e) && Date.now() - e[0] < 1728e5).slice(-300);
        return (
          t.forEach((e, n) => je.push({ id: n - 1e6, time: e[0], type: e[1], text: String(e[2]), meta: { old: !0 } })),
          t.length &&
            je.push({
              id: -1e5,
              time: Date.now(),
              type: "info",
              text: `— Page chargée à ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} : lignes au-dessus = avant le rechargement —`,
              meta: { old: !0 },
            }),
          t.length
        );
      } catch (e) {
        return 0;
      }
    })();
  let ze = 0;
  const _e = ["info", "success", "warning", "error", "buy", "search"],
    He = [],
    We = (e) => {
      He.push(Object.assign({ time: Date.now() }, e)), He.length > 2e3 && He.shift();
    },
    Ve = (e, t, n) => {
      if ("error" === e)
        try {
          console.warn("[UT Sniper]", t);
        } catch (e) {}
      return ((e, t, n) => {
        const r = {
          id: (ze += 1),
          time: Date.now(),
          type: _e.includes(e) ? e : "info",
          text: String(null == t ? "" : t),
          meta: n || null,
        };
        return (
          je.push(r),
          je.length > 700 && je.splice(0, je.length - 700),
          "search" !== r.type && jlSave(),
          Oe.forEach((e) => {
            try {
              e(r, je);
            } catch (e) {}
          }),
          r
        );
      })(e, t, n);
    },
    Ge = (e, t) => Ve("info", e, t),
    Ke = (e, t) => Ve("success", e, t),
    Je = (e, t) => Ve("warning", e, t),
    Qe = (e, t) => Ve("error", e, t),
    Xe = (e, t) => Ve("buy", e, t),
    Ye = (e, t) => Ve("search", e, t),
    Ze = (e) => (e && (e.message || e.statusText || e.status)) || String(e || "erreur inconnue"),
    et = new Map();
  let tt = !1;
  const nt = (e, t, n) => {
      const r = `[${e}] ${String(t || "erreur").slice(0, 300)}${((e) => {
          const t = String((e && e.stack) || "")
            .split("\n")
            .slice(1, 4)
            .map((e) => e.trim().replace(/^at\s+/, ""))
            .filter(Boolean);
          return t.length ? ` ← ${t.join(" ← ")}` : "";
        })(n).slice(0, 400)}`,
        a = Date.now(),
        s = et.get(r);
      (s && a - s < 15e3) || (et.set(r, a), et.size > 200 && et.clear(), Qe(r));
    },
    rt = "ledger",
    at = () => ({ purchases: {}, auctions: [], filters: {}, since: Date.now() });
  let st = Object.assign(at(), L(rt, null) || {});
  const it = new Set();
  let ot = null;
  const lt = () => {
      clearTimeout(ot),
        (ot = setTimeout(() => {
          ut(), j(rt, st);
        }, 1500)),
        it.forEach((e) => {
          try {
            e();
          } catch (e) {}
        });
    },
    ut = () => {
      const e = Object.keys(st.purchases);
      e.length > 3e3 &&
        e
          .sort((e, t) => {
            const n = st.purchases[e],
              r = st.purchases[t];
            return (r.soldAt ? 1 : 0) - (n.soldAt ? 1 : 0) || n.boughtAt - r.boughtAt;
          })
          .slice(0, e.length - 3e3)
          .forEach((e) => delete st.purchases[e]),
        st.auctions.length > 2e3 && st.auctions.splice(0, st.auctions.length - 2e3);
    },
    ct = () => st,
    dt = () => {
      clearTimeout(ot), ut(), j(rt, st);
    },
    pt = (e) => {
      const t = (e && e.id) || "inconnu";
      return (
        st.filters[t] ||
          (st.filters[t] = {
            name: (e && e.name) || "Filtre",
            searches: 0,
            deals: 0,
            attempts: 0,
            won: 0,
            missed: 0,
            missedProfit: 0,
            missedKnown: 0,
            bids: 0,
          }),
        e && e.name && (st.filters[t].name = e.name),
        st.filters[t]
      );
    },
    mt = (e, t, n = 1) => {
      const r = pt(e);
      (r[t] = (r[t] || 0) + n), lt();
    },
    ft = (e, t) => {
      const n = pt(e);
      (n.missed += 1), null != t && ((n.missedProfit += t), (n.missedKnown += 1)), lt();
    },
    bt = ({ item: e, price: t, filter: n, source: r, estNet: a, name: s }) => {
      const i = String((e && e.id) || "");
      if (!i) return null;
      const o = {
        id: i,
        defId: Number(e.definitionId) || 0,
        name: s || "",
        rating: Number(e.rating) || 0,
        buyPrice: v(t),
        boughtAt: Date.now(),
        source: r,
        filterId: (n && n.id) || "",
        filterName: (n && n.name) || "",
        estNet: a || 0,
        listedPrice: 0,
        listedAt: 0,
        listings: 0,
        soldPrice: 0,
        soldAt: 0,
      };
      return (st.purchases[i] = Object.assign(st.purchases[i] || {}, o)), lt(), st.purchases[i];
    },
    ht = (e) => st.purchases[String(e)] || null,
    gt = (e, t) => {
      const n = st.purchases[String(e)];
      n &&
        ((n.listedPrice = v(t)), (n.listedAt = n.listedAt || Date.now()), (n.listings = (n.listings || 0) + 1), lt());
    },
    yt = (e) => (e && e.soldPrice ? M(e.soldPrice) - e.buyPrice : 0);
  let xt = null;
  const vt = (e, t) => {
      try {
        return n()[e] || t;
      } catch (e) {
        return t;
      }
    },
    wt = () => vt("fut_year", "2027"),
    $t = () => String(wt()).slice(-2),
    kt = (e) => {
      const t = Object.assign({}, e.headers || {});
      t.Accept || (t.Accept = "application/json, text/html;q=0.9, */*;q=0.8"),
        /futbin\.com/i.test(e.url) && !t.Referer && (t.Referer = "https://www.futbin.com/");
      let n = !1;
      const r = (t) => {
          if (!n && ((n = !0), "function" == typeof e.onload))
            try {
              e.onload(t);
            } catch (e) {}
        },
        a = () => r({ status: 0, response: "", responseText: "" }),
        s =
          "function" == typeof GM_xmlhttpRequest
            ? GM_xmlhttpRequest
            : "undefined" != typeof GM && GM && "function" == typeof GM.xmlHttpRequest
              ? GM.xmlHttpRequest
              : null;
      if (s)
        try {
          s({
            method: e.method || "GET",
            url: e.url,
            headers: t,
            data: e.data,
            anonymous: !!e.anonymous,
            timeout: e.timeout || 15e3,
            onload: r,
            onerror: a,
            ontimeout: a,
            onabort: a,
          });
        } catch (e) {
          a();
        }
      else {
        const n = "function" == typeof AbortController ? new AbortController() : null,
          s = setTimeout(() => {
            n && n.abort(), a();
          }, e.timeout || 15e3);
        fetch(e.url, {
          method: e.method || "GET",
          headers: t,
          body: e.data,
          credentials: "omit",
          signal: n ? n.signal : void 0,
        })
          .finally(() => clearTimeout(s))
          .then((e) => e.text().then((t) => r({ status: e.status, response: t, responseText: t })))
          .catch(a);
      }
    },
    At = "https://r2.fut.gg",
    St = 3e5,
    It = { prices: null, platform: "", loadedAt: 0, loading: null, lastAttemptAt: 0, error: "", count: 0 },
    Nt = new Set(),
    Mt = (e) =>
      new Promise((t, n) => {
        kt({
          method: "GET",
          url: e,
          headers: { Accept: "application/json" },
          anonymous: !0,
          timeout: 2e4,
          onload: (e) => {
            const r = Number(e && e.status) || 0;
            if (200 === r)
              try {
                t(JSON.parse(String(e.responseText || e.response || "")));
              } catch (e) {
                n(new Error("fut.gg : réponse illisible"));
              }
            else n(new Error(`fut.gg HTTP ${r || "sans réponse"}`));
          },
        });
      }),
    Et = (e, t, n) => {
      const r = t && t[n];
      if (!r) throw new Error(`fut.gg : « ${n} » absent du manifeste`);
      return `${At}/${e}/${n}.v${t._version}.${r}.json`;
    },
    Bt = async (e) => {
      const t = String($t() || "27"),
        n = await Mt(`${At}/${t}/manifest.json`),
        r = "pc" === e ? "player-prices-pc-dyn" : "player-prices-ps5-dyn",
        [a, s] = await Promise.all([Mt(Et(t, n, "player-prices-index")), Mt(Et(t, n, r))]),
        i = ((e) => {
          const t = [Number(e.id0)];
          let n = Number(e.id0);
          return (
            (e.d || []).forEach((e) => {
              (n += Number(e)), t.push(n);
            }),
            t
          );
        })(a),
        o = (s && s.p) || [];
      It.ids = i;
      if (o.length !== i.length) throw new Error(`fut.gg : ${o.length} prix pour ${i.length} cartes (format changé ?)`);
      const l = new Map();
      return (
        i.forEach((e, t) => {
          const n = Number(o[t]) || 0;
          n > 0 && l.set(e, n);
        }),
        l
      );
    },
    Tt = (e, t = !1) => {
      const n = Date.now(),
        r = !It.prices || It.platform !== e || n - It.loadedAt > St;
      return It.loading || (!t && (!r || n - It.lastAttemptAt < (It.prices ? St : 6e4)))
        ? It.loading || Promise.resolve(It.prices)
        : ((It.lastAttemptAt = n),
          (It.loading = Bt(e)
            .then(
              (t) => (
                (It.prices = t),
                (It.platform = e),
                (It.loadedAt = Date.now()),
                (It.count = t.size),
                (It.error = ""),
                Nt.forEach((e) => {
                  try {
                    e();
                  } catch (e) {}
                }),
                t
              ),
            )
            .catch((e) => ((It.error = e && e.message ? e.message : String(e)), It.prices))
            .finally(() => {
              It.loading = null;
            })),
          It.loading);
    },
    Pt = () => ({
      loaded: !!It.prices,
      count: It.count,
      loadedAt: It.loadedAt,
      loading: !!It.loading,
      error: It.error,
      platform: It.platform,
    }),
    Ft = "https://www.futbin.com",
    Dt = /(\d{1,3}(?:[.,\u00a0]\d{3})+|\d+(?:[.,]\d{1,2})?)\s?([KM])?(?![A-Z])/,
    Ct = /^\d{1,3}(?:[.,\u00a0]\d{3})+$/,
    qt = (e) => {
      if (null == e) return 0;
      if ("number" == typeof e) return e > 0 ? Math.round(e) : 0;
      const t = String(e)
        .replace(/[\u00a0\u202f\u2009]/g, " ")
        .trim()
        .toUpperCase();
      if (!t || /^[-—–]+$/.test(t)) return 0;
      const n = t.match(Dt);
      if (!n) return 0;
      let r = Ct.test(n[1]) ? parseInt(n[1].replace(/[^\d]/g, ""), 10) : parseFloat(n[1].replace(",", "."));
      return n[2] && (r *= "K" === n[2] ? 1e3 : 1e6), r > 0 ? Math.round(r) : 0;
    },
    Rt = (e) => e >= 150 && e <= 15e6,
    Ut = (e) => {
      const t = String(e || "").match(/\/players\/p?(\d{3,12})\.(?:png|webp|jpe?g)/i);
      return t ? Number(t[1]) : 0;
    },
    Lt = (e) => {
      const t = String(e || "").match(/\/player\/(\d+)/);
      return t ? Number(t[1]) : 0;
    },
    jt = (e) => {
      const t = String(e || "");
      return t ? (/^https?:\/\//i.test(t) ? t : `${Ft}${t.startsWith("/") ? "" : "/"}${t}`) : "";
    },
    Ot = (e) => {
      const t = String(e || "");
      return (
        !/price-box|"playerImage"/.test(t) &&
        /cf-browser-verification|just a moment|challenge-platform|cf-chl-|Oops, there was an error - 403|Attention Required/i.test(
          t,
        )
      );
    },
    zt = (e) => {
      let t = e;
      if ("string" == typeof e) {
        const n = e.trim();
        if (!n || ("[" !== n[0] && "{" !== n[0])) return [];
        try {
          t = JSON.parse(n);
        } catch (e) {
          return [];
        }
      }
      return (Array.isArray(t) ? t : (t && (t.data || t.players)) || [])
        .map((e) => {
          if (!e || "object" != typeof e) return null;
          const t =
              (e.playerImage &&
                e.playerImage.fixed &&
                e.playerImage.fixed.url &&
                (e.playerImage.fixed.url.image1x || e.playerImage.fixed.url.image2x)) ||
              e.image ||
              "",
            n = jt((e.location && e.location.url) || e.url || ""),
            r = parseInt((e.ratingSquare && e.ratingSquare.rating) || e.rating || 0, 10);
          return {
            futbinId: Number(e.id) || Lt(n),
            eaId: Ut(t),
            name: String(e.name || e.full_name || "").trim(),
            rating: Number.isFinite(r) ? r : 0,
            position: String(e.position || "").trim(),
            url: n,
          };
        })
        .filter((e) => e && e.futbinId);
    },
    _t = (e) => {
      const t = String(e || "");
      if (/just now|a few seconds ago|à l'instant/i.test(t)) return 0;
      const n = t.match(/(\d+|an?)\s*(sec|second|min|minute|hr|hour|day)s?\.?\s*ago/i);
      if (!n) return null;
      const r = /^an?$/i.test(n[1]) ? 1 : parseInt(n[1], 10),
        a = n[2].toLowerCase();
      return r * (a.startsWith("sec") ? 1 : a.startsWith("min") ? 60 : a.startsWith("day") ? 86400 : 3600);
    },
    Ht = (e) =>
      e
        ? String(e.textContent || "")
            .replace(/[ \t\n\r\f\v]+/g, " ")
            .trim()
        : "",
    Wt = (e, t) =>
      Ot(`${e.title || ""} ${t}`) ||
      !!e.querySelector("#challenge-platform, #challenge-form, #cf-wrapper, .cf-browser-verification"),
    Vt = (e, t = "console") => {
      const n = { price: 0, prices: [], updatedAgoSec: null, pageEaId: 0, blocked: !1 };
      if (!e || "function" != typeof e.querySelector) return n;
      const r = Ht(e.body || e.documentElement);
      if (Wt(e, r) && !e.querySelector(".price-box")) return Object.assign({}, n, { blocked: !0 });
      const a = "pc" === t ? "platform-pc-only" : "platform-ps-only",
        s = e.querySelector(`.price-box.${a}.price-box-original-player`) || e.querySelector(`.price-box.${a}`) || null;
      let i = [],
        o = null;
      if (s) {
        i = Array.from(s.querySelectorAll("[class*='lowest-price-']"))
          .filter((e) => Array.from(e.classList || []).some((e) => /^lowest-price-\d+$/.test(e)))
          .map((e) => qt(Ht(e)))
          .filter(Rt);
        let e = s;
        for (let t = 0; t < 3 && e && null === o; t += 1) (o = _t(Ht(e))), (e = e.parentElement);
      }
      const l = !(i.length >= 2 && i[0] > 2 * i[1]),
        u = ((e, t) => {
          const n = String(e || "").match(
            /current price on FUT is ([\d.,\s]+?)\s+on PlayStation,\s*([\d.,\s]+?)\s+on Xbox,\s*(?:and\s*)?([\d.,\s]+?)\s+on PC/i,
          );
          return n ? qt("pc" === t ? n[3] : n[1]) : 0;
        })(r, t),
        c = l && i[0] ? i[0] : !i.length && Rt(u) ? u : 0;
      let d = 0;
      const p = e.getElementById ? e.getElementById("page-info") : null;
      return (
        p && (d = Number(p.getAttribute("data-player-resource")) || Number(p.getAttribute("data-resource-id")) || 0),
        { price: c, prices: i, updatedAgoSec: o, pageEaId: d, blocked: !1, hist: phParse(e, t) }
      );
    },
    Gt = /\b([3-5])\s*-\s*([1-5])\s*-\s*([1-5])(?:\s*-\s*([1-5]))?(?:\s*-\s*([1-5]))?(?:\s*\(\s*(\d)\s*\))?/,
    Kt = (e) => {
      const t = String(e || "").match(Gt);
      return t ? t.slice(1).filter(Boolean).join("") : "";
    },
    Jt = /^(GK|RB|RWB|CB|LB|LWB|CDM|CM|CAM|RM|LM|RW|LW|RF|LF|CF|ST|RCB|LCB|RDM|LDM|RCM|LCM|RAM|LAM|RS|LS)$/,
    Qt = (e) => {
      const t = e.querySelectorAll("[class*='position'], [class*='pos']");
      for (const e of t) {
        const t = Ht(e).toUpperCase();
        if (Jt.test(t)) return t;
      }
      const n = e.getAttribute("data-position") || e.getAttribute("data-pos") || e.getAttribute("data-formpos") || "";
      return Jt.test(String(n).toUpperCase()) ? String(n).toUpperCase() : "";
    },
    Xt = (e) => {
      const t = e.querySelectorAll("[class*='rating']");
      for (const e of t) {
        const t = parseInt(Ht(e), 10);
        if (t >= 40 && t <= 99) return t;
      }
      return 0;
    },
    Yt = (e) => {
      const t = e.querySelectorAll("[class*='price']");
      for (const e of t) {
        const t = qt(Ht(e));
        if (Rt(t)) return t;
      }
      return 0;
    },
    Zt = (e, t, n) => {
      const r = e.querySelector("[class*='name']"),
        a = Ht(r);
      if (a && !/^\d+$/.test(a)) return a;
      const s = n && n.getAttribute("alt");
      if (s && s.length > 1) return s.trim();
      const i = t && t.getAttribute("href"),
        o = i ? i.replace(/\/$/, "").split("/").pop() : "";
      return o && "player" !== o ? o.replace(/-/g, " ") : "";
    },
    en = (e) => Array.from(e.querySelectorAll("img[src*='/players/']")).filter((e) => Ut(e.getAttribute("src"))),
    tn = (e) => {
      const t = { formation: "", formationKey: "", players: [], blocked: !1 };
      if (!e || "function" != typeof e.querySelector) return t;
      const n = Ht(e.body || e.documentElement);
      if (Wt(e, n) && !e.querySelector("img[src*='/players/']")) return (t.blocked = !0), t;
      const r =
          e.querySelector("[class*='formation'] option[selected]") ||
          e.querySelector("[id*='formation']") ||
          e.querySelector("[class*='formation']"),
        a = [(r && (r.value || Ht(r))) || "", (n.match(/formation[^0-9]{0,20}([3-5][^a-z]{3,16})/i) || [])[1] || ""];
      for (const e of a) {
        const n = String(e).match(Gt);
        if (n) {
          (t.formation = n[0].replace(/\s+/g, "")), (t.formationKey = Kt(n[0]));
          break;
        }
      }
      const s = ((e) => {
          const t = ["[class*='pitch']", "[class*='squad-field']", "[id*='pitch']"]
            .map((t) => e.querySelector(t))
            .find((e) => e && en(e).length >= 11);
          if (t) return t;
          const n = en(e);
          if (n.length <= 11) return e;
          const r = new Map();
          let a = null;
          return (
            n.forEach((e) => {
              for (let t = e.parentElement; t; t = t.parentElement) {
                r.has(t) || r.set(t, en(t).length);
                const e = r.get(t);
                if (e >= 11) {
                  (!a || e < a.count) && (a = { node: t, count: e });
                  break;
                }
              }
            }),
            a ? a.node : e
          );
        })(e),
        i = new Set();
      return (
        Array.from(s.querySelectorAll("img[src*='/players/']")).forEach((e) => {
          const n = Ut(e.getAttribute("src"));
          if (!n) return;
          const r = ((e) => {
              let t = e;
              for (let e = 0; e < 6 && t && t.parentElement; e += 1) {
                const e = t.parentElement;
                if (e.querySelectorAll("img[src*='/players/']").length > 1) return t;
                t = e;
              }
              return t || e;
            })(e),
            a =
              (r.matches && r.matches("a[href*='/player/']") ? r : null) ||
              r.querySelector("a[href*='/player/']") ||
              (e.closest ? e.closest("a[href*='/player/']") : null),
            s = a ? Lt(a.getAttribute("href")) : 0,
            o = `${n}:${s}`;
          i.has(o) ||
            (i.add(o),
            t.players.push({
              eaId: n,
              futbinId: s,
              name: Zt(r, a, e),
              rating: Xt(r),
              position: Qt(r),
              price: Yt(r),
              url: a ? jt(a.getAttribute("href")) : "",
            }));
        }),
        (t.players = t.players.slice(0, 11)),
        t
      );
    },
    nn = (e) => {
      const t = new Map();
      let n = "";
      return (
        (Array.isArray(e) ? e : []).forEach((e) => {
          e && "object" == typeof e && "string" == typeof e.value && /^cardlid\d+$/i.test(e.value)
            ? (n = e.value.toLowerCase())
            : n && (t.set(n, e), (n = ""));
        }),
        t
      );
    },
    rn = (e) => {
      const t = Number(e && e.price);
      return Rt(t) ? t : 0;
    },
    an = (e) => {
      const t = e && e.squadData;
      if (!t || !Array.isArray(t.squad)) return null;
      const n =
          (e.formationData && e.formationData.formationSelected) ||
          (e.sbcChallengeRequirementData && e.sbcChallengeRequirementData.formation) ||
          null,
        r = new Map();
      n && nn(n.positions).forEach((e, t) => r.set(t, e && e.value));
      const a = [];
      nn(t.squad).forEach((e, t) => {
        if (!e || "object" != typeof e || (!e.playerName && !e.playerImage)) return;
        if (Number(t.replace(/\D/g, "")) > 11) return;
        const n = ((e, t) => {
          const n =
              e.playerImage && e.playerImage.fixed && e.playerImage.fixed.url
                ? e.playerImage.fixed.url.image1x || e.playerImage.fixed.url.image2x
                : "",
            r = (e.playerLocation && e.playerLocation.url) || "",
            a = e.id && e.id.playerCardId ? Number(e.id.playerCardId.value) : 0,
            s = e.price || {};
          return {
            eaId: Ut(n),
            futbinId: a || Lt(r),
            name: String(e.playerName || "").trim(),
            rating: Number(e.playerRating) || 0,
            position: (e.position && e.position.value) || "",
            positions: (Array.isArray(e.possiblePositions) ? e.possiblePositions : [])
              .map((e) => e && e.position && e.position.value)
              .filter(Boolean),
            slotKey: t,
            slotPosition: "",
            prices: { console: rn(s.ps), pc: rn(s.pc) },
            price: rn(s.ps),
            untradeable: !!e.untradeable,
            url: jt(r),
          };
        })(e, t);
        (n.slotPosition = r.get(t) || ""), n.eaId && a.push(n);
      });
      const s = String((n && n.displayName) || "").replace(/\s+/g, ""),
        i = e.sbcChallengeRequirementData && e.sbcChallengeRequirementData.challengeName;
      return {
        formation: s,
        formationKey: Kt(s) || String((n && n.formation && n.formation.value) || "").replace(/\D/g, ""),
        players: a,
        challengeName: i ? String(i) : "",
        blocked: !1,
        source: "json",
      };
    },
    sn = (e) => {
      for (const t of ((e) => {
        const t = String(e || ""),
          n = [],
          r = /<script[^>]*data-react-data[^>]*>/gi;
        let a = r.exec(t);
        for (; a; ) {
          const e = a.index + a[0].length,
            s = t.indexOf("</script>", e);
          if (s < 0) break;
          try {
            n.push(JSON.parse(t.slice(e, s)));
          } catch (e) {}
          (r.lastIndex = s), (a = r.exec(t));
        }
        return n;
      })(e)) {
        const e = an(t);
        if (e && e.players.length) return e;
      }
      const t = on(e);
      return t
        ? Object.assign(tn(t), { source: "html" })
        : { formation: "", formationKey: "", players: [], blocked: Ot(e) };
    },
    on = (e) => {
      const t = "undefined" != typeof DOMParser ? DOMParser : null;
      if (!t) return null;
      try {
        return new t().parseFromString(String(e || ""), "text/html");
      } catch (e) {
        return null;
      }
    },
    ln = "UTS_FUTBIN",
    un = "https://www.ea.com",
    cn = ["https://www.futbin.com", "https://futbin.com"],
    dn = () => {
      try {
        return /(^|\.)futbin\.com$/i.test(location.hostname);
      } catch (e) {
        return !1;
      }
    },
    pn = (e) => {
      try {
        window.parent.postMessage(Object.assign({ source: ln }, e), un);
      } catch (e) {}
    },
    mn = () => {
      if (
        !dn() ||
        !(() => {
          try {
            return window.parent && window.parent !== window;
          } catch (e) {
            return !0;
          }
        })() ||
        !(() => {
          try {
            const e = location.ancestorOrigins;
            return !e || !e.length || e[0] === un;
          } catch (e) {
            return !1;
          }
        })() ||
        window.__utsFutbinBridge
      )
        return;
      window.__utsFutbinBridge = !0;
      let e = !1;
      const t = () => {
        if (e) return;
        e = !0;
        const t = ((document.body && (document.body.innerText || document.body.textContent)) || "").trim();
        !t || ("[" !== t[0] && "{" !== t[0])
          ? pn({
              kind: "html",
              url: location.href,
              text: document.documentElement ? document.documentElement.outerHTML : "",
            })
          : pn({ kind: "json", url: location.href, text: t });
      };
      let n = 0;
      const r = () => (
          (n += 1),
          !!(
            (() => {
              const e = location.pathname;
              return /\/player\//.test(e)
                ? !!document.querySelector(".price-box [class*='lowest-price']")
                : /squad|sbc/i.test(e)
                  ? !!document.querySelector("script[data-react-data]") ||
                    document.querySelectorAll("img[src*='/players/']").length >= 11
                  : "complete" === document.readyState;
            })() || n >= 40
          ) && (t(), !0)
        ),
        a = () => {
          if (!r()) {
            const e = setInterval(() => {
              r() && clearInterval(e);
            }, 250);
          }
        };
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", a, { once: !0 }) : a();
    };
  let fn = Promise.resolve();
  const bn = [];
  let hn = null,
    gn = 0;
  const yn = [],
    xn = (e) => {
      e.forEach((e) => {
        /\/ut\/game\//.test(e.name) &&
          (bn.push({ name: e.name, start: e.startTime, duration: e.duration }), bn.length > 40 && bn.shift());
      });
    },
    vn = (e, t, r = 80) =>
      new Promise((a) =>
        setTimeout(() => {
          let r = ((e, t) => {
            try {
              hn && "function" == typeof hn.takeRecords && xn(hn.takeRecords());
            } catch (e) {}
            const n = bn
              .slice()
              .reverse()
              .find((n) => n.name.indexOf(e) >= 0 && n.start >= t - 5);
            return n ? Math.round(n.duration) : 0;
          })(e, t);
          if (!r)
            try {
              const a = n().performance.getEntriesByType("resource");
              for (let n = a.length - 1; n >= 0 && n >= a.length - 60; n -= 1) {
                const s = a[n];
                if (s.name.indexOf(e) >= 0 && /\/ut\/game\//.test(s.name) && s.startTime >= t - 5) {
                  r = Math.round(s.duration);
                  break;
                }
              }
            } catch (e) {}
          a(r);
        }, r),
      ),
    wn = () => {
      if (!hn)
        try {
          const e = n().PerformanceObserver || ("undefined" != typeof PerformanceObserver ? PerformanceObserver : null);
          if (!e) return void (hn = !1);
          (hn = new e((e) => xn(e.getEntries()))), hn.observe({ type: "resource", buffered: !1 });
        } catch (e) {
          hn = !1;
        }
    },
    $n = () => $t() || "27";
  let kn = 0;
  let An = 0,
    Sn = 0,
    In = 0;
  const Nn = () => (In > Date.now() ? In : 0);
  let Mn = 0,
    En = 0;
  const Bn = (e) => new Promise((t) => setTimeout(t, Math.max(0, e))),
    Tn = async (e, t) => {
      if (!he().prices.iframeFallback || Date.now() < En) return null;
      const n = Sn + 5e3 - Date.now();
      (Sn = Date.now() + Math.max(0, n)), n > 0 && (await Bn(n)), (kn += 1);
      const r = await ((e, t = 15e3) => (
        (fn = fn
          .catch(() => {})
          .then(
            () =>
              new Promise((n) => {
                if ("undefined" == typeof document || !document.body) return void n(null);
                const r = document.createElement("iframe");
                r.setAttribute("data-uts-futbin", "1"),
                  r.setAttribute("aria-hidden", "true"),
                  (r.style.cssText =
                    "position:fixed;width:1px;height:1px;left:-9999px;bottom:0;opacity:0;pointer-events:none;border:0");
                let a = !1;
                const s = (e) => {
                    a ||
                      ((a = !0),
                      window.removeEventListener("message", i),
                      clearTimeout(o),
                      r.parentNode && r.parentNode.removeChild(r),
                      n(e));
                  },
                  i = (e) => {
                    const t = e && e.data;
                    t &&
                      t.source === ln &&
                      e.source === r.contentWindow &&
                      cn.includes(e.origin) &&
                      s({ kind: t.kind, url: t.url, text: String(t.text || "") });
                  },
                  o = setTimeout(() => s(null), t);
                window.addEventListener("message", i),
                  r.addEventListener("load", () => setTimeout(() => s(null), 4e3)),
                  (r.src = e),
                  document.body.appendChild(r);
              }),
          )),
        fn
      ))(e, t);
      return r && r.text && !Ot(r.text)
        ? ((Mn = 0), r)
        : ((Mn += 1), Mn >= 3 && ((Mn = 0), (En = Date.now() + 6e5)), null);
    },
    Pn = async (e, { json: t = !1, allowIframe: n = !0, forceDirect: r = !1 } = {}) => {
      if (r || !Nn()) {
        await (async () => {
          const e = An + 700 - Date.now();
          (An = Date.now() + Math.max(0, e)), e > 0 && (await Bn(e));
        })();
        const n = await ((e, t) =>
          new Promise((n) => {
            (kn += 1),
              kt({
                method: "GET",
                url: e,
                identifier: `futbin_${Date.now()}`,
                headers: { Accept: t },
                timeout: 15e3,
                onload: (e) =>
                  n({ status: Number(e && e.status) || 0, text: String((e && (e.responseText || e.response)) || "") }),
              });
          }))(
          e,
          t ? "application/json, text/plain, */*" : "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        );
        if (200 === n.status && !Ot(n.text)) return (In = 0), { ok: !0, text: n.text, via: "direct" };
        if (404 === n.status) return { ok: !1, notFound: !0, status: 404 };
        if (!(403 === n.status || 429 === n.status || 503 === n.status || Ot(n.text)))
          return { ok: !1, status: n.status };
        In = Date.now() + 18e4;
      }
      if (!n) return { ok: !1, blocked: !0, deferred: !0, status: 403 };
      const a = await Tn(e, 15e3);
      return a ? { ok: !0, text: a.text, via: "iframe" } : { ok: !1, blocked: !0, status: 403 };
    },
    Fn = async (e, t = {}) => {
      const n = `${Ft}/players/search?targetPage=PLAYER_PAGE&query=${encodeURIComponent(e)}&year=${$n()}&evolutions=false`,
        r = await Pn(n, Object.assign({}, t, { json: !0 }));
      return r.ok ? { ok: !0, rows: zt(r.text), via: r.via } : r;
    },
    Dn = (e) =>
      String(e || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim(),
    Cn = (e) => ({
      futbinId: e.futbinId,
      url: e.url || `${Ft}/${$n()}/player/${e.futbinId}/player`,
      name: e.name,
      rating: e.rating,
    }),
    qn = async ({ definitionId: e, name: t, rating: n }, r = {}) => {
      const a = Number(e) || 0;
      if (!a) return { ok: !1, notFound: !0 };
      const s = await Fn(String(a), r);
      if (s.ok) {
        const e = s.rows.find((e) => e.eaId === a);
        if (e) return { ok: !0, link: Cn(e) };
      } else if (!s.notFound) return s;
      if (!t) return { ok: !1, notFound: !0 };
      const i = await Fn(t, r);
      if (!i.ok) return i.notFound ? { ok: !1, notFound: !0 } : i;
      const o = i.rows.find((e) => e.eaId === a);
      if (o) return { ok: !0, link: Cn(o) };
      if ((16777215 & a) === a) {
        const e = Dn(t),
          r = i.rows.filter((t) => {
            const n = Dn(t.name);
            return n === e || n.endsWith(` ${e}`) || e.endsWith(` ${n}`);
          }),
          a = r.find((e) => n && e.rating === Number(n)) || (1 === r.length ? r[0] : null);
        if (a) return { ok: !0, link: Cn(a) };
      }
      return { ok: !1, notFound: !0 };
    },
    Rn = async (e, t, n = {}) => {
      const r = jt(e.url) || `${Ft}/${$n()}/player/${e.futbinId}/player`,
        a = await Pn(r, n);
      if (!a.ok) return a;
      await ((e = 1500) =>
        gn
          ? new Promise((t) => {
              const n = setTimeout(t, e);
              yn.push(() => {
                clearTimeout(n), t();
              });
            })
          : Promise.resolve())();
      const s = on(a.text),
        i = Vt(s, t);
      return i.blocked
        ? { ok: !1, blocked: !0 }
        : i.price
          ? Object.assign({ ok: !0, via: a.via }, i)
          : { ok: !1, noPrice: !0 };
    },
    Un = async (e) => {
      if (!((e) => /^https:\/\/(?:www\.)?futbin\.com\//i.test(String(e || "").trim()))(e))
        return { ok: !1, invalid: !0 };
      const t = String(e).trim(),
        n = await Pn(t, { forceDirect: !0 });
      if (!n.ok) return n;
      let r = sn(n.text),
        a = n.via;
      if (!r.players.length && "direct" === a) {
        const e = await Tn(t, 2e4);
        e && ((r = sn(e.text)), (a = "iframe"));
      }
      return r.blocked
        ? { ok: !1, blocked: !0 }
        : r.players.length
          ? { ok: !0, squad: r, via: a }
          : { ok: !1, empty: !0 };
    },
    Ln = "futbinLinks",
    jn = "futbinPrices",
    On = 0,
    zn = 1,
    _n = 2,
    Hn = 18e5,
    Wn = 9e4;
  let Vn = L(Ln, {}) || {};
  const Gn = new Map(),
    Kn = new Map(),
    Jn = new Map(),
    Qn = new Set(),
    Xn = new Map(),
    Yn = new Set(),
    Zn = { state: "idle", requests: 0, lastError: "", lastSuccessAt: 0, blockedUntil: 0, backoffMs: 0 };
  let er = !1,
    tr = 0,
    nr = null,
    rr = null,
    ar = null;
  (() => {
    const e = L(jn, {}) || {};
    Object.keys(e).forEach((t) => {
      const n = e[t];
      n &&
        n.price &&
        Date.now() - n.fetchedAt < 36e5 &&
        Gn.set(Number(t), Object.assign({ suspect: null, unchanged: 0, failures: 0 }, n));
    });
  })();
  const sr = () => he().prices,
    ir = () => {
      const e = sr().platform;
      return "pc" === e || "console" === e
        ? e
        : "pc" ===
            (() => {
              if (xt) return xt;
              try {
                const e = p(),
                  t = e && "function" == typeof e.getSelectedPersona ? e.getSelectedPersona() : null;
                if (t) return (xt = t.isPC ? "pc" : t.isXbox ? "xbox" : "ps"), xt;
              } catch (e) {}
              return "ps";
            })()
          ? "pc"
          : "console";
    },
    or = (e) => {
      const t = Gn.get(e) || null;
      Yn.forEach((n) => {
        try {
          n(e, t);
        } catch (e) {}
      });
    },
    lr = (e) => (Yn.add(e), () => Yn.delete(e)),
    ur = () => {
      clearTimeout(rr),
        (rr = setTimeout(() => {
          const e = {},
            t = Date.now() - 36e5;
          Array.from(Gn.entries())
            .filter(([, e]) => e.price && e.fetchedAt > t)
            .sort((e, t) => t[1].fetchedAt - e[1].fetchedAt)
            .slice(0, 800)
            .forEach(([t, n]) => {
              e[t] = {
                definitionId: t,
                price: n.price,
                prices: n.prices,
                updatedAgoSec: n.updatedAgoSec,
                fetchedAt: n.fetchedAt,
                changedAt: n.changedAt,
                url: n.url,
                platform: n.platform,
              };
            }),
            j(jn, e);
          const n = Object.keys(Vn);
          if (n.length > 2e3) {
            const e = {};
            n
              .sort((e, t) => (Vn[t].at || 0) - (Vn[e].at || 0))
              .slice(0, 2e3)
              .forEach((t) => {
                e[t] = Vn[t];
              }),
              (Vn = e);
          }
          j(Ln, Vn);
        }, 3e3));
    },
    cr = (e) => Gn.get(Number(e)) || null,
    dr = () => {
      const e = sr().source;
      return ["futgg-first", "futbin-first", "futgg", "futbin"].includes(e) ? e : "futgg-first";
    },
    pr = (e) => ((e, t) => (Tt(t), (It.prices && It.platform === t && It.prices.get(Number(e))) || 0))(e, ir()),
    mr = (e, t = 3e5, n = "display") => {
      const r = dr();
      if ("futgg" === r || "futgg-first" === r) {
        const a = pr(e);
        return a || "futgg" === r ? a : fr(e, t, n);
      }
      const a = fr(e, t, n);
      return a || "futbin" === r ? a : pr(e);
    },
    fr = (e, t, n) => {
      const r = cr(e);
      if (!r || !r.price || r.platform !== ir()) return 0;
      if (Date.now() - r.fetchedAt > t) return 0;
      const a = r.suspect && r.suspect.price;
      return a && "buy" === n ? Math.min(r.price, a) : a && "sell" === n ? Math.max(r.price, a) : r.price;
    },
    br = (e, t, n = "visible") => {
      const r = Number(e) || 0;
      if (!r) return () => {};
      const a = Kn.get(r) || { hot: 0, visible: 0, hint: {} };
      (a["hot" === n ? "hot" : "visible"] += 1),
        (a.hint = Object.assign({}, a.hint, t || {})),
        Kn.set(r, a),
        vr(),
        xr(r);
      let s = !1;
      return () => {
        if (s) return;
        s = !0;
        const e = Kn.get(r);
        e &&
          ((e["hot" === n ? "hot" : "visible"] = Math.max(0, e["hot" === n ? "hot" : "visible"] - 1)),
          e.hot || e.visible || Kn.delete(r));
      };
    },
    hr = (e, t) => {
      const n = Number(e) || 0;
      if (!n) return Promise.resolve(null);
      const r = Kn.get(n);
      return (
        r && (r.hint = Object.assign({}, r.hint, t || {})),
        new Promise((e) => {
          const r = Xn.get(n) || [];
          r.push(e), Xn.set(n, r), wr(n, zn, t);
        })
      );
    },
    gr = (e) => {
      const t = Xn.get(e);
      if (!t) return;
      Xn.delete(e);
      const n = Gn.get(e) || null;
      t.forEach((e) => e(n));
    },
    yr = (e, t, n) => {
      const r = Gn.get(e);
      if (r && r.nextRetryAt && r.nextRetryAt > n) return r.nextRetryAt - n;
      if (!r || !r.fetchedAt || r.platform !== ir()) return 0;
      if (r.suspect) return Math.max(0, 2e4 - (n - r.suspect.at));
      const a = n - r.fetchedAt;
      let s;
      if (t.hot) s = 1e3 * Math.min(120, Math.max(60, Number(sr().hotInterval) || 90));
      else {
        if ("undefined" != typeof document && document.hidden) return 1 / 0;
        const e = [1, 1, 1.5, 2, 3][Math.min(r.unchanged || 0, 4)];
        s = Math.min(1e3 * Math.min(600, Math.max(60, Number(sr().visibleInterval) || 120)) * e, 36e4);
      }
      return Math.max(0, s - a);
    },
    xr = (e) => {
      const t = Kn.get(e);
      t && yr(e, t, Date.now()) <= 0 && wr(e, t.hot ? On : _n, t.hint);
    },
    vr = () => {
      ar ||
        (ar = setInterval(() => {
          Kn.forEach((e, t) => xr(t));
        }, 1e3));
    },
    wr = (e, t, n, ph) => {
      if (Qn.has(e)) return;
      const r = dr();
      if (!ph && ("futgg" === r || ("futgg-first" === r && pr(e)))) return void (Jn.has(e) || gr(e));
      const a = Jn.get(e);
      a
        ? ((a.priority = Math.min(a.priority, t)), (a.hint = Object.assign({}, a.hint, n || {})))
        : Jn.set(e, { id: e, priority: t, hint: Object.assign({}, n || {}), at: Date.now() }),
        $r();
    },
    $r = () => {
      if (er || nr || !Jn.size) return;
      const e = Date.now(),
        t = Zn.blockedUntil > e ? Zn.blockedUntil - e : 0,
        n = Math.max(
          0,
          tr + (1e3 * Math.max(0.8, Number(sr().minGap) || 1.5) + 500 * Math.random() + Zn.backoffMs) - e,
        ),
        r = Math.max(t, n);
      if (r > 0)
        return void (nr = setTimeout(() => {
          (nr = null), $r();
        }, r));
      const a = (() => {
        let e = null;
        return (
          Jn.forEach((t) => {
            (!e || t.priority < e.priority || (t.priority === e.priority && t.at < e.at)) && (e = t);
          }),
          e
        );
      })();
      a &&
        (Jn.delete(a.id),
        Qn.add(a.id),
        (er = !0),
        (Zn.state = "fetching"),
        Ir(a)
          .catch(() => {})
          .finally(() => {
            Qn.delete(a.id),
              (er = !1),
              (tr = Date.now()),
              (Zn.state = Jn.size ? "queued" : Zn.blockedUntil > Date.now() ? "blocked" : "idle"),
              gr(a.id),
              $r();
          }));
    },
    kr = (e) =>
      Gn.get(e) || { definitionId: e, price: 0, prices: [], fetchedAt: 0, unchanged: 0, failures: 0, suspect: null },
    Ar = (e, t, n) => {
      Gn.set(e, Object.assign(t, n)), or(e);
    },
    Sr = (e, t, n, r, a) => {
      var s;
      n.deferred
        ? Ar(e, t, { status: "paused", nextRetryAt: Math.max(Nn(), r + Wn) })
        : n.blocked
          ? ((s = "FUTBIN demande une vérification (Cloudflare) : onglet FUTBIN → « Ouvrir futbin.com »"),
            (Zn.backoffMs = Math.min(Math.max(2 * Zn.backoffMs, 5e3), 6e4)),
            (Zn.blockedUntil = Date.now() + Math.min(4 * Zn.backoffMs, 3e5)),
            (Zn.lastError = s),
            (Zn.state = "blocked"),
            Ar(e, t, { status: "error", nextRetryAt: Zn.blockedUntil }))
          : n.noPrice
            ? Ar(e, t, { status: "miss", url: a ? a.url : t.url, nextRetryAt: r + 6e5 })
            : ((t.failures = (t.failures || 0) + 1), Ar(e, t, { status: "error", nextRetryAt: r + Wn }));
    },
    Ir = async (e) => {
      const t = e.id,
        n = Date.now(),
        r = kr(t),
        a = { allowIframe: e.priority !== _n };
      let s = Vn[t];
      if (s && s.miss && s.until > n) return void Ar(t, r, { status: "miss", nextRetryAt: s.until });
      if (!s || s.miss) {
        Zn.requests += 1;
        const i = await qn(Object.assign({ definitionId: t }, e.hint), a);
        if (!i.ok)
          return void (i.notFound
            ? ((Vn[t] = { miss: !0, until: n + Hn, at: n }), Ar(t, r, { status: "miss", nextRetryAt: n + Hn }), ur())
            : Sr(t, r, i, n, null));
        (s = Object.assign({}, i.link, { at: n })), (Vn[t] = s), ur();
      }
      Zn.requests += 1;
      const i = ir(),
        o = await Rn(s, i, a);
      if (o.ok) {
        if (o.pageEaId && o.pageEaId !== t && (16777215 & o.pageEaId) != (16777215 & t))
          return delete Vn[t], ur(), void Ar(t, r, { status: "error", nextRetryAt: n + Wn });
        psWant.has(t) && (!o.pageEaId || o.pageEaId === t) && ((Zn.requests += 1), (o.sales = await psFetch(s, i, a)));
        phSet(t, o, i),
          (Zn.backoffMs = Math.max(0, Math.floor(Zn.backoffMs / 2))),
          (Zn.lastError = ""),
          (Zn.lastSuccessAt = Date.now()),
          Nr(t, r, o, s, i);
      } else o.notFound ? (delete Vn[t], Ar(t, r, { status: "error", nextRetryAt: n + Wn })) : Sr(t, r, o, n, s);
    },
    // ---------- Historique des prix (FUTBIN, heure par heure) ----------
    // Référence = médiane des N derniers jours ; prix du moment = médiane des 24 dernières heures,
    // ou des 3 dernières heures si le marché bouge vite. Achats / enchères : le plus bas des deux.
    phParse = (e, t) => {
      try {
        const n = "pc" === t ? "data-pc-data" : "data-ps-data",
          r = new Map(),
          a = Date.now() - 2916e5;
        return (
          Array.from(e.querySelectorAll(`[${n}]`)).forEach((e) => {
            let t;
            try {
              t = JSON.parse(e.getAttribute(n));
            } catch (e) {
              return;
            }
            if (!Array.isArray(t) || t.length < 2) return;
            const s = t
              .slice(1)
              .map((e, n) => e[0] - t[n][0])
              .sort((e, t) => e - t)[Math.floor((t.length - 1) / 2)];
            36e5 === s &&
              t.forEach((e) => {
                const t = Number(e[0]),
                  n = Number(e[1]);
                t >= a && n > 0 && r.set(t, Math.round(n));
              });
          }),
          Array.from(r.entries()).sort((e, t) => e[0] - t[0])
        );
      } catch (e) {
        return [];
      }
    },
    // Page des ventes : [heure, prix vendu (0 = invendue), prix demandé, achat immédiat ? 1 : 0].
    psWant = new Set(),
    psLag = [],
    psStat = { ok: 0, bad: 0 },
    psDown = () => psStat.bad >= 5 && Date.now() - psStat.ok > 9e5,
    // Décalage horaire du site : la vente la plus récente vue sur l'ensemble des cartes date de quelques minutes.
    psShift = () => {
      if (!psLag.length) return 0;
      const lo = Math.min(...psLag),
        h = 18e5 * Math.floor(lo / 18e5);
      return lo < 0 || psLag.length >= 10 ? h : 0;
    },
    psDate = (t, now = Date.now()) => {
      const x = String(t || "").match(/([A-Z][a-z]{2})[a-z]*\.?\s+(\d{1,2}),?\s+(?:(20\d\d),?\s+)?(\d{1,2}):(\d{2})\s*([AP]M)?/i);
      if (!x) return 0;
      const mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(x[1].toLowerCase()) / 3;
      if (mo < 0 || mo % 1) return 0;
      let h = Number(x[4]);
      x[6] && (h = (h % 12) + (/p/i.test(x[6]) ? 12 : 0));
      const y = Number(x[3]) || new Date(now).getUTCFullYear(),
        d = Date.UTC(y, mo, Number(x[2]), h, Number(x[5]));
      return !x[3] && d > now + 1728e5 ? Date.UTC(y - 1, mo, Number(x[2]), h, Number(x[5])) : d;
    },
    psParse = (doc) => {
      const rows = new Map();
      let known = !1;
      Array.from(doc.querySelectorAll("table")).forEach((tb) => {
        const head = Array.from(tb.querySelectorAll("th")).map((e) => Ht(e).toLowerCase()),
          at = (re) => head.findIndex((x) => re.test(x)),
          iS = at(/^sold for/),
          iL = at(/^listed for/),
          iD = at(/^date/),
          iT = at(/^type/);
        if (iS < 0 || iD < 0) return;
        known = !0;
        Array.from(tb.querySelectorAll("tr")).forEach((tr) => {
          const td = Array.from(tr.querySelectorAll("td")).map(Ht);
          if (td.length < head.length - 1) return;
          const t = psDate(td[iD]),
            sold = qt(td[iS]),
            listed = iL < 0 ? 0 : qt(td[iL]);
          if (!t || (!sold && !listed)) return;
          rows.set(`${t}/${sold}/${listed}`, [t, sold, listed, iT < 0 || /buy/i.test(td[iT] || "") ? 1 : 0]);
        });
      });
      return known ? Array.from(rows.values()).sort((a, b) => b[0] - a[0]).slice(0, 20) : null;
    },
    // Renvoie les ventes, ou null si la page est illisible.
    psFetch = async (link, platform, opt) => {
      const base = jt(link.url) || "",
        m2 = base.match(/^(https?:\/\/[^/]+\/\d+\/)player\/(\d+)(?:\/([^/?#]+))?/);
      if (!m2) return null;
      const r = await Pn(`${m2[1]}sales/${m2[2]}/${m2[3] || "player"}?platform=${"pc" === platform ? "pc" : "ps"}`, opt);
      if (!r.ok) return null;
      const rows = psParse(on(r.text)),
        last = rows && rows.find((x) => x[1] > 0);
      rows && ((psStat.ok = Date.now()), (psStat.bad = 0));
      last && (psLag.push(Date.now() - last[0]), psLag.length > 200 && psLag.shift());
      return rows;
    },
    phKey = "priceHist",
    phMap = (() => {
      const e = new Map();
      try {
        const t = L(phKey, {}) || {};
        Object.keys(t).forEach((n) => {
          const r = t[n];
          r && Array.isArray(r.pts) && Date.now() - r.at < 216e5 && e.set(Number(n), r);
        });
      } catch (e) {}
      return e;
    })(),
    phTimer = { t: null },
    phFail = new Map(),
    phBusy = new Set(),
    phCfg = () => {
      const e = he().history || {};
      return {
        on: !1 !== e.enabled,
        ref: 864e5 * Math.max(1, Math.min(13, Number(e.refDays) || 3)),
        trend: Math.max(1, Number(e.trendPct) || 8) / 100,
        gap: Math.max(1, Number(e.sellGapPct) || 10) / 100,
        min: v(e.threshold),
      };
    },
    phSet = (e, t, n) => {
      if (!t || !Array.isArray(t.hist)) return;
      const old = phMap.get(e),
        keep = old && old.platform === n ? old : {};
      phMap.set(e, { at: Date.now(), platform: n, pts: t.hist, lows: (t.prices || []).slice(0, 5), sales: t.sales || keep.sales, salesAt: t.sales ? Date.now() : keep.salesAt || 0 }),
        phFail.delete(e),
        phTimer.t || (phTimer.t = setTimeout(() => {
          phTimer.t = null;
          const e = {};
          Array.from(phMap.entries())
            .sort((e, t) => t[1].at - e[1].at)
            .slice(0, psWant.size ? 150 : 300)
            .forEach(([t, n]) => {
              e[t] = n;
            }),
            j(phKey, e);
        }, psWant.size ? 6e4 : 4e3));
    },
    phMedian = (e) => {
      const t = e.slice().sort((e, t) => e - t);
      return t.length ? (t.length % 2 ? t[(t.length - 1) / 2] : Math.round((t[t.length / 2 - 1] + t[t.length / 2]) / 2)) : 0;
    },
    // { ref, day, recent, moment, trend, n } ou null (pas d'historique utilisable).
    phStats = (e) => {
      const t = phMap.get(Number(e)),
        n = phCfg();
      if (!n.on || !t || t.platform !== ir() || Date.now() - t.at > 108e5) return null;
      const r = Date.now(),
        a = t.pts.filter((e) => e[0] >= r - n.ref).map((e) => e[1]);
      if (a.length < 3) return null;
      const s = t.pts.filter((e) => e[0] >= r - 864e5).map((e) => e[1]),
        i = phMedian(a),
        o = phMedian(s.length >= 3 ? s : a),
        l = phMedian(t.pts.slice(-3).map((e) => e[1])),
        u = Math.abs(l - o) / o > n.trend;
      return { ref: i, day: o, recent: l, moment: u ? l : o, trend: u, n: a.length, at: t.at };
    },
    // Demande (ou rafraîchit) l'historique d'une carte : une page FUTBIN, quelle que soit la source de prix.
    phAsk = (e, t) => {
      const n = Number(e) || 0;
      if (!n || !phCfg().on) return Promise.resolve(null);
      const r = phMap.get(n);
      if (r && r.platform === ir() && Date.now() - r.at < 27e5 && (!psWant.has(n) || Date.now() - (r.salesAt || 0) < 27e5)) return Promise.resolve(phStats(n));
      if ((phFail.get(n) || 0) > Date.now()) return Promise.resolve(phStats(n));
      return new Promise((e) => {
        const r = Xn.get(n) || [];
        r.push(() => {
          phBusy.delete(n);
          const t = phMap.get(n);
          (t && Date.now() - t.at < 6e4 && (!psWant.has(n) || Date.now() - (t.salesAt || 0) < 6e4)) || (phFail.set(n, Date.now() + 6e5), psWant.has(n) && (psStat.bad += 1)), e(phStats(n));
        }),
          Xn.set(n, r),
          phBusy.add(n),
          wr(n, zn, t, !0);
      });
    },
    phWarm = (e, t) => {
      const n = Number(e) || 0;
      n && !phBusy.has(n) && phAsk(n, t);
    },
    phFailed = (e) => (phFail.get(Number(e)) || 0) > Date.now(),
    // Valeur pour acheter / enchérir : le plus bas entre la référence et le prix du moment.
    // { price, label, wait } — wait : carte chère sans historique, lecture FUTBIN en cours.
    phBuy = (e, t, n) => {
      const r = phCfg();
      if (!r.on || !e) return { price: t, label: "" };
      const a = phStats(e);
      if (a) {
        Date.now() - a.at > 27e5 && phWarm(e, n);
        const s = Math.min(a.ref, a.moment);
        return {
          price: s,
          label: `FUTBIN ${a.trend ? "3 h" : "24 h"} ${B(a.moment)} · ${Math.round(r.ref / 864e5)} j ${B(a.ref)}`,
        };
      }
      if (t >= r.min && r.min > 0 && !phFailed(e)) return phWarm(e, n), { price: t, label: "", wait: !0 };
      return { price: t, label: "" };
    },
    // Variante sans attente (snipes) : applique l'historique s'il est déjà lu, sinon le demande en fond.
    phCap = (e, t, n) => {
      const r = phCfg();
      if (!r.on || !e || !t) return t;
      const a = phStats(e);
      return a ? Math.min(t, a.ref, a.moment) : (t >= r.min && r.min > 0 && phWarm(e, n), t);
    },
    // Prix de vente : prix du marché, ou prix moyen (prix du moment) si l'écart dépasse le seuil.
    phSellPick = (e, t, n) => {
      const r = phCfg(),
        a = phStats(e),
        s = a ? a.moment : n;
      if (!t) return s ? { base: s, avg: !0, why: a ? `aucune annonce, prix moyen ${a.trend ? "3 h" : "24 h"} ${B(s)}` : "" } : null;
      if (!s) return { base: t, avg: !1, why: `marché ${B(t)} (pas d'historique)` };
      const i = Math.abs(t - s) / s,
        o = a
          ? `marché ${B(t)} · moyenne ${a.trend ? "3 h (tendance rapide)" : "24 h"} ${B(a.moment)} · référence ${Math.round(r.ref / 864e5)} j ${B(a.ref)}`
          : `marché ${B(t)} · prix actuel ${B(s)} (pas d'historique)`;
      return i > r.gap
        ? { base: s, avg: !0, why: `${o} · écart ${Math.round(100 * i)} % > ${Math.round(100 * r.gap)} % → prix moyen` }
        : { base: t, avg: !1, why: `${o} → prix du marché` };
    },
    Nr = (e, t, n, r, a) => {
      const s = Date.now(),
        i = Math.max(5, Number(sr().jumpGuard) || 35),
        o = t.platform === a && s - (t.fetchedAt || 0) < 18e5 ? t.price : 0,
        l = n.price,
        u = o ? (Math.abs(l - o) / o) * 100 : 0;
      if (o && u > i) {
        const n = t.suspect;
        if (!(n && Math.abs(l - n.price) / n.price <= 0.1))
          return (
            Ar(e, t, { status: "ok", failures: 0, nextRetryAt: 0, url: r.url, suspect: { price: l, at: s } }), void ur()
          );
      }
      const c = l !== o;
      Ar(e, t, {
        prices: n.prices,
        updatedAgoSec: n.updatedAgoSec,
        fetchedAt: s,
        url: r.url,
        name: r.name,
        platform: a,
        status: "ok",
        failures: 0,
        nextRetryAt: 0,
        price: l,
        previous: o || t.previous || 0,
        changedAt: c ? s : t.changedAt || s,
        unchanged: c ? 0 : (t.unchanged || 0) + 1,
        suspect: null,
      }),
        ur();
    };
  var Mr;
  (Mr = () =>
    Yn.forEach((e) => {
      try {
        e(0, null);
      } catch (e) {}
    })),
    Nt.add(Mr);
  let Er = null,
    Br = null;
  const Tr = () => {
      const e = (() => {
        if (Er) return Er;
        try {
          const e = window.AudioContext || window.webkitAudioContext;
          Er = e ? new e() : null;
        } catch (e) {
          Er = null;
        }
        return Er;
      })();
      return e && "suspended" === e.state && "function" == typeof e.resume && e.resume().catch(() => {}), e;
    },
    Pr = {
      buy: [
        [660, 0.09],
        [880, 0.09],
        [1320, 0.16],
      ],
      fail: [
        [300, 0.12],
        [220, 0.16],
      ],
      list: [
        [740, 0.08],
        [990, 0.1],
      ],
      stop: [
        [520, 0.12],
        [390, 0.12],
        [260, 0.2],
      ],
      alert: [
        [980, 0.14],
        [640, 0.14],
        [980, 0.14],
        [640, 0.14],
        [980, 0.14],
        [640, 0.24],
      ],
    },
    Fr = () => {
      const e = new Set(),
        t = {
          cancelled: !1,
          on(t) {
            e.add(t);
          },
          off(t) {
            e.delete(t);
          },
          cancel() {
            t.cancelled ||
              ((t.cancelled = !0),
              Array.from(e).forEach((e) => {
                try {
                  e();
                } catch (e) {}
              }),
              e.clear());
          },
        };
      return t;
    },
    Dr = (e, t) =>
      new Promise((n) => {
        if (t && t.cancelled) return void n(!1);
        if (!(e > 0)) return void n(!0);
        let r = null;
        const a = () => {
          clearTimeout(r), n(!1);
        };
        (r = setTimeout(() => {
          t && t.off(a), n(!0);
        }, e)),
          t && t.on(a);
      }),
    Cr = (e, t = 15e3) =>
      new Promise((r) => {
        if (!e || "function" != typeof e.observe) return void r({ success: !1, status: -1, invalid: !0 });
        const a = (() => {
          try {
            if ("function" == typeof cloneInto) return cloneInto({}, n());
          } catch (e) {}
          return {};
        })();
        let s = !1;
        const i = setTimeout(() => {
            if (!s) {
              s = !0;
              try {
                e.unobserve(a);
              } catch (e) {}
              r({ success: !1, status: -2, timeout: !0 });
            }
          }, t),
          o = ((e) => {
            try {
              if ("function" == typeof exportFunction) return exportFunction(e, n());
            } catch (e) {}
            return e;
          })((t, n) => {
            if (!s) {
              (s = !0), clearTimeout(i);
              try {
                (t || e).unobserve(a);
              } catch (e) {}
              r(n || { success: !1, status: -3 });
            }
          });
        try {
          e.observe(a, o);
        } catch (e) {
          (s = !0), clearTimeout(i), r({ success: !1, status: -1, exception: e });
        }
      }),
    qr = (e, t, n) => Promise.race([e, new Promise((e) => setTimeout(() => e(n), t))]),
    Rr = "captcha",
    Ur = "auth",
    Lr = "banned",
    jr = "locked",
    Or = "rate",
    zr = "blocked",
    _r = "gone",
    Hr = "funds",
    Wr = "full",
    Vr = "timeout",
    Gr = "other",
    Kr = (e) => {
      const t = ((e) => {
        if (!e) return 0;
        return Number(e.error && e.error.code) || Number(e.status) || 0;
      })(e);
      return e && e.timeout
        ? { code: t, kind: Vr, label: "pas de réponse d'EA (délai dépassé)" }
        : t === c("CAPTCHA_REQUIRED")
          ? { code: t, kind: Rr, label: "captcha demandé par EA" }
          : 401 === t
            ? { code: t, kind: Ur, label: "session EA expirée" }
            : t === c("ACCOUNT_BANNED") || t === c("UNRECOVERABLE")
              ? { code: t, kind: Lr, label: "compte bloqué par EA" }
              : t === c("LOCKED_TRANSFER_MARKET")
                ? { code: t, kind: jr, label: "marché des transferts verrouillé (soft ban)" }
                : 429 === t
                  ? { code: t, kind: Or, label: "trop de requêtes" }
                  : 512 === t || 521 === t
                    ? { code: t, kind: zr, label: "EA bloque temporairement les requêtes" }
                    : t === c("PERMISSION_DENIED") || t === c("NO_TRADE_EXISTS") || 426 === t || 409 === t
                      ? { code: t, kind: _r, label: "carte déjà partie (achetée ou expirée)" }
                      : t === c("NOT_ENOUGH_CREDIT")
                        ? { code: t, kind: Hr, label: "coins insuffisants" }
                        : t === c("DESTINATION_FULL")
                          ? { code: t, kind: Wr, label: "pile de destination pleine (non attribués / transferts)" }
                          : { code: t, kind: Gr, label: t ? `erreur ${t}` : "erreur inconnue" };
    },
    Jr = (e) => e === Rr || e === Ur || e === Lr || e === jr,
    Qr = () => ("undefined" != typeof performance && performance.now ? performance.now() : Date.now()),
    Xr = () => {
      const e = i();
      if (!e) throw new Error("services.Item introuvable : le web app EA n'est pas prêt");
      return e;
    },
    Yr = async (e, t, n = 15e3) => {
      let r;
      try {
        r = t();
      } catch (t) {
        return { ok: !1, response: null, error: { code: -1, kind: "other", label: `${e} : ${t.message || t}` } };
      }
      qe("requests");
      const a = await Cr(r, n),
        s = !(!a || !a.success);
      return { ok: s, response: a, error: s ? null : Kr(a) };
    },
    Zr = (e) => {
      if (!e) return null;
      try {
        if ("function" == typeof e.getAuctionData) return e.getAuctionData() || e._auction || null;
      } catch (e) {}
      return e._auction || null;
    },
    ea = (e) => {
      try {
        return Number(e.rating) || 0;
      } catch (e) {
        return 0;
      }
    },
    ta = (e) => {
      try {
        const t = ("function" == typeof e.getStaticData && e.getStaticData()) || e._staticData || {},
          n = t.knownAs && "---" !== t.knownAs ? t.knownAs : "";
        return String(n || t.name || t.lastName || "").trim() || "Carte";
      } catch (e) {
        return "Carte";
      }
    },
    na = () => {
      try {
        const e = r("getAppMain"),
          t = r("EAConfigurationRepository");
        if ("function" == typeof e && t) {
          const n = e().getConfigRepository().getConfigObject(t.KEY_ITEMS_PER_PAGE),
            r = n && Number(n[t.ITEMS_PER_PAGE.TRANSFER_MARKET]);
          if (r > 0) return r;
        }
      } catch (e) {}
      return 20;
    },
    ra = async (e, t = 1) => {
      const n = Xr();
      try {
        "function" == typeof n.clearTransferMarketCache && n.clearTransferMarketCache();
      } catch (e) {}
      try {
        e.disableOverrides = !0;
      } catch (e) {}
      wn(), (gn += 1);
      const r = Qr();
      let a;
      try {
        a = await Yr("recherche", () => n.searchTransferMarket(e, t));
      } finally {
        (gn = Math.max(0, gn - 1)),
          gn ||
            setTimeout(() => {
              gn || yn.splice(0).forEach((e) => e());
            }, 250);
      }
      const s = Qr(),
        i = s - r,
        o = (a.response && a.response.data && a.response.data.items) || [];
      return Object.assign(a, { items: Array.from(o), latency: i, startedAt: r, receivedAt: s });
    },
    aa = async (e, t) => {
      const n = Xr();
      wn();
      const r = Qr(),
        a = await Yr("achat", () => n.bid(e, t), 12e3);
      return Object.assign(a, { latency: Qr() - r, startedAt: r });
    },
    sa = async (e, t, n, r) => {
      const a = Xr();
      return Yr("mise en vente", () => a.list(e, t, n, r), 2e4);
    },
    ia = async (e, t) => {
      const n = Xr();
      return Yr("déplacement", () => n.move(e, l(t)), 15e3);
    },
    oa = () => {
      try {
        const e = s(),
          t = e && e.Item;
        return t
          ? t.transfer && "object" == typeof t.transfer
            ? ((t.transfer.expiryTimestamp = 0), "expiré")
            : "function" == typeof t.setDirty
              ? (t.setDirty(l("TRANSFER")), "marqué à recharger")
              : "introuvable"
          : "aucun";
      } catch (e) {
        return `erreur (${e && e.message ? e.message : e})`;
      }
    },
    la = (e) => {
      try {
        const t = Object.keys(e || {})
            .slice(0, 8)
            .join(","),
          n = e && e.response ? Object.keys(e.response).slice(0, 8).join(",") : "";
        return n ? `${t} / response: ${n}` : t;
      } catch (e) {
        return "";
      }
    },
    ua = (e) => {
      const t = (e && e.response && e.response.items) || (e && e.data && e.data.items) || (e && e.items) || [];
      return Array.from(t);
    },
    ca = async ({ fresh: e = !0 } = {}) => {
      const t = Xr(),
        n = e ? oa() : "conservé",
        r = Qr(),
        a = await Yr("liste des transferts", () => t.requestTransferItems());
      return Object.assign(a, {
        items: a.ok ? ua(a.response) : [],
        cache: n,
        latency: Math.round(Qr() - r),
        shape: a.ok ? la(a.response) : "",
      });
    },
    da = () => {
      try {
        const e = s(),
          t = e && e.Item;
        if (!t) return;
        Object.keys(t).forEach((e) => {
          const n = t[e];
          /watch|target/i.test(e) && n && "object" == typeof n && "expiryTimestamp" in n && (n.expiryTimestamp = 0);
        });
      } catch (e) {}
    },
    pa = async () => {
      const e = Xr();
      da();
      const t = await Yr("liste de suivi", () => e.requestWatchedItems());
      return Object.assign(t, { items: t.ok ? ua(t.response) : [] });
    },
    ma = async () => {
      const e = Xr(),
        t = await Yr("relist", () => e.relistExpiredAuctions(), 2e4);
      return oa(), t;
    },
    fa = async () => {
      const e = Xr(),
        t = await Yr("vider les vendus", () => e.clearSoldItems(), 2e4);
      return oa(), t;
    },
    ba = async (e, t, n) => {
      const a = Array.from(new Set((n || []).map(Number).filter(Boolean)));
      if (!a.length) return { ok: !0, items: [] };
      const s = r("UTSearchCriteriaDTO");
      let i;
      try {
        i = "function" == typeof s ? new s() : { type: "player", defId: [] };
      } catch (e) {
        i = { type: "player", defId: [] };
      }
      (i.type = "player"), (i.defId = f(a)), (i.isExactSearch = !0), (i.count = Math.max(21, 3 * a.length));
      const o = await Yr(e, () => t(i), 15e3),
        l =
          (o.response && o.response.response && o.response.response.items) ||
          (o.response && o.response.data && o.response.data.items) ||
          [];
      return Object.assign(o, { items: Array.from(l) });
    },
    ha = async () => {
      const e = a();
      return e && e.User && "function" == typeof e.User.requestCurrencies
        ? Yr("coins", () => e.User.requestCurrencies(), 1e4)
        : { ok: !1 };
    },
    ga = () => {
      const e = s();
      return (e && e.Item) || null;
    },
    ya = (e) => {
      try {
        const t = ga();
        if (t && "function" == typeof t.getPileSize) return Number(t.getPileSize(l(e))) || 0;
      } catch (e) {}
      return 0;
    },
    xa = (e) => {
      try {
        const t = ga();
        if (t && "function" == typeof t.isPileFull && ya(e) > 0) return !!t.isPileFull(l(e));
      } catch (e) {}
      return !1;
    },
    va = (e) => {
      if (!e) return "";
      let t = "";
      try {
        t = null != e._tradeState ? e._tradeState : e.tradeState;
      } catch (e) {}
      return null == t ? "" : String(t).toLowerCase();
    },
    wa = (e) => {
      const t = Zr(e);
      if (!t) return "available";
      const n = (e) => {
          try {
            return "function" == typeof t[e] && !!t[e]();
          } catch (e) {
            return !1;
          }
        },
        r = Number(t.tradeId) > 0,
        a = va(t);
      if (r && a) {
        if ("closed" === a && (Number(t.currentBid) > 0 || n("isSold"))) return "sold";
        if ("expired" === a || "closed" === a) return "expired";
        if ("active" === a) return "selling";
      }
      return n("isSold") ? "sold" : n("isExpired") ? "expired" : r && n("isSelling") ? "selling" : "available";
    },
    $a = (e) => {
      const t = Zr(e);
      if (!t) return "active";
      const n = (e) => {
          try {
            return "function" == typeof t[e] && !!t[e]();
          } catch (e) {
            return !1;
          }
        },
        r = va(t),
        a = ((e) => {
          if (!e) return "";
          let t = "";
          try {
            t = null != e._bidState ? e._bidState : e.bidState;
          } catch (e) {}
          return null == t ? "" : String(t).toLowerCase();
        })(t);
      return (r ? "closed" === r || "expired" === r : n("isClosedTrade") || n("isExpired"))
        ? "highest" === a || "buynow" === a || n("isWon")
          ? "won"
          : "lost"
        : "outbid" === a || (!a && n("isOutbid"))
          ? "outbid"
          : "highest" === a
            ? "winning"
            : "active";
    },
    ka = (e) => {
      const t = {};
      return (
        e.forEach((e) => {
          const n = Zr(e),
            r = n && Number(n.tradeId) > 0 ? va(n) || "état inconnu" : "sans annonce";
          t[r] = (t[r] || 0) + 1;
        }),
        Object.keys(t)
          .map((e) => `${e}×${t[e]}`)
          .join(", ")
      );
    },
    Aa = (e) => {
      const t = { total: e.length, sold: 0, unsold: 0, active: 0, available: 0, soldValue: 0, cards: [] };
      return (
        e.forEach((e) => {
          const n = wa(e);
          try {
            const r = Zr(e);
            t.cards.push({
              status: n,
              defId: Number(e.definitionId) || 0,
              bin: Number(r && r.buyNowPrice) || 0,
              bid: Number(r && r.currentBid) || 0,
              start: Number(r && r.startingBid) || 0,
            });
          } catch (e) {}
          if ("sold" === n) {
            t.sold += 1;
            const n = Zr(e);
            t.soldValue += Number(n && n.currentBid) || 0;
          } else "expired" === n ? (t.unsold += 1) : "selling" === n ? (t.active += 1) : (t.available += 1);
        }),
        t
      );
    },
    Sa = (e) => {
      const t = he().notify;
      return (
        !!t.sound &&
        ((e, t = 0.6) => {
          const n = Tr(),
            r = Pr[e];
          if (!n || !r) return !1;
          try {
            let a = n.currentTime + 0.02;
            const s = 0.25 * Math.max(0, Math.min(1, Number(t) || 0));
            return (
              r.forEach(([t, r]) => {
                const i = n.createOscillator(),
                  o = n.createGain();
                (i.type = "alert" === e ? "square" : "sine"),
                  i.frequency.setValueAtTime(t, a),
                  o.gain.setValueAtTime(1e-4, a),
                  o.gain.exponentialRampToValueAtTime(Math.max(s, 2e-4), a + 0.015),
                  o.gain.exponentialRampToValueAtTime(1e-4, a + r),
                  i.connect(o),
                  o.connect(n.destination),
                  i.start(a),
                  i.stop(a + r + 0.02),
                  (a += r + 0.03);
              }),
              !0
            );
          } catch (e) {
            return !1;
          }
        })(e, t.volume)
      );
    },
    Ia = (e, t) =>
      new Promise((n) => {
        kt({
          method: "POST",
          url: e,
          identifier: `notify_${Date.now()}`,
          headers: { "Content-Type": "application/json" },
          data: JSON.stringify(t),
          onload: (e) => n(e && e.status >= 200 && e.status < 300),
        });
      }),
    Na = { buy: 3066993, fail: 15158332, list: 3447003, stop: 15105570, alert: 15158332, test: 10181046 },
    Ma = (e, t) => {
      const n = String(he().notify.discordWebhook || "").trim();
      return /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\//i.test(n)
        ? Ia(n, {
            username: "UT Sniper",
            embeds: [
              {
                description: e,
                color: Na[t] || Na.test,
                footer: { text: `UT Sniper · ${new Date().toLocaleTimeString("fr-FR")}` },
              },
            ],
          })
        : Promise.resolve(!1);
    },
    Ea = (e) => {
      const { telegramToken: t, telegramChatId: n } = he().notify,
        r = String(t || "").trim(),
        a = String(n || "").trim();
      return /^\d+:[\w-]+$/.test(r) && a
        ? Ia(`https://api.telegram.org/bot${r}/sendMessage`, { chat_id: a, text: e, disable_web_page_preview: !0 })
        : Promise.resolve(!1);
    },
    Ba = { buy: "onBuy", fail: "onFail", list: "onList", stop: "onStop", alert: "onStop" },
    Ta = (e, t, { toast: n = !1, negative: s = !1 } = {}) => {
      t = utsTr(t);
      const i = he().notify,
        o = Ba[e],
        l = "test" === e || "alert" === e || !(!o || !i[o]);
      return (
        ("buy" === e || "alert" === e || "stop" === e || ("test" !== e && l)) && Sa(e),
        n &&
          ((e, t) => {
            try {
              const n = a(),
                s = r("UINotificationType");
              if (n && n.Notification && "function" == typeof n.Notification.queue) {
                const r = s ? (t ? s.NEGATIVE : s.POSITIVE) : void 0;
                return n.Notification.queue([e, r]), !0;
              }
            } catch (e) {}
          })(t, s),
        l
          ? (((e, t) => {
              try {
                if (
                  he().notify.desktop &&
                  "undefined" != typeof Notification &&
                  "granted" === Notification.permission
                ) {
                  const n = new Notification(e, { body: t, silent: !0 });
                  setTimeout(() => n.close(), 8e3);
                }
              } catch (e) {}
            })("UT Sniper", t),
            Promise.all([Ma(t, e), Ea(t)]))
          : Promise.resolve([])
      );
    },
    Pa = { S: 1, M: 60, H: 3600, D: 86400, J: 86400 },
    Fa = (e) => parseFloat(String(e).replace(",", ".")),
    Da = (e, t = "S") => {
      if (null == e) return null;
      if ("number" == typeof e) {
        if (!Number.isFinite(e) || e < 0) return null;
        const n = (t && Pa[t]) || 1;
        return { min: e * n, max: e * n };
      }
      const n = String(e).trim().toUpperCase().replace(/\s+/g, "");
      if (!n) return null;
      const r = n.match(/^(\d+(?:[.,]\d+)?)(?:-(\d+(?:[.,]\d+)?))?([SMHDJ])?$/);
      if (!r) return null;
      const a = r[3] || t,
        s = (a && Pa[a]) || 1;
      let i = Fa(r[1]),
        o = null != r[2] ? Fa(r[2]) : i;
      if (!Number.isFinite(i) || !Number.isFinite(o)) return null;
      if (o < i) {
        const e = i;
        (i = o), (o = e);
      }
      return { min: i * s, max: o * s };
    },
    Ca = (e, t = "S") => null !== Da(e, t),
    qa = (e, t) => (t > e ? e + Math.random() * (t - e) : e),
    Ra = (e, t = "S") => {
      const n = Da(e, t);
      return n ? qa(n.min, n.max) : 0;
    },
    Ua = (e) => {
      const t = Da(e, null);
      if (!t) return 0;
      const n = Math.round(t.min),
        r = Math.round(t.max);
      return n + Math.floor(Math.random() * (r - n + 1));
    },
    La = (e) => {
      const t = Math.max(0, Math.floor(e / 1e3)),
        n = Math.floor(t / 3600),
        r = Math.floor((t % 3600) / 60),
        a = t % 60,
        s = (e) => String(e).padStart(2, "0");
      return `${s(n)}:${s(r)}:${s(a)}`;
    },
    ja = [3600, 10800, 21600, 43200, 86400, 259200],
    Oa = (e) => {
      const t = Da(e, "H"),
        n = t ? t.min : 3600;
      return ja.reduce((e, t) => (Math.abs(t - n) < Math.abs(e - n) ? t : e));
    },
    za = (e, t = 100) => {
      const n = Da(e, null) || { min: t, max: t },
        r = (e) => Math.min(150, Math.max(10, e));
      return { min: r(n.min), max: r(n.max) };
    },
    _a = (e, t) => {
      const n = za(t),
        r = qa(n.min, n.max);
      return { price: k((v(e) * r) / 100), percent: r };
    },
    Ha = (e, t) =>
      e && "fixed" === e.sellMode
        ? "fixed"
        : (e && "futbin" === e.sellMode) || "futbin" === t.priceMode
          ? "futbin"
          : "fixed",
    Wa = (e, t) => (e && "futbin" === e.sellMode && e.sellPercent ? e.sellPercent : t.futbinPercent),
    Va = (e, t) => k((e && "fixed" === e.sellMode && v(e.sellPrice)) || v(t.defaultPrice)),
    Ga = async (e, t) => {
      let n = k(t);
      const r = await (async (e) => {
        const t = () => {
            try {
              if ("function" == typeof e.hasPriceLimits && e.hasPriceLimits()) {
                const t = ("function" == typeof e.getPriceLimits && e.getPriceLimits()) || e._itemPriceLimits;
                if (t && (t.minimum || t.maximum)) return { min: Number(t.minimum) || 0, max: Number(t.maximum) || 0 };
              }
            } catch (e) {}
            return null;
          },
          n = t();
        if (n) return n;
        const r = i();
        return r && "function" == typeof r.requestMarketData
          ? (await Yr("limites de prix", () => r.requestMarketData(e), 1e4), t())
          : null;
      })(e);
      r && (r.max && n > r.max && (n = A(r.max)), r.min && n <= r.min && (n = I(r.min)));
      let a = ((e) => {
        const t = N(e);
        return t >= g ? t : g;
      })(n);
      return r && r.min && a < r.min && (a = r.min), a >= n && (a = N(n) || a), { buyNow: n, start: a, limits: r };
    },
    Ka = (e, t) => {
      const n = he().sell;
      if ("futbin" !== Ha(t, n)) {
        const e = Va(t, n);
        if (e) return { price: e, net: M(e), reference: 0, source: "prix fixe" };
      }
      return ((e, t, n) => {
        const r = e ? mr(e, 36e5, "sell") : 0;
        if (!r) return null;
        const a = za(Wa(t, n)),
          s = k((r * (a.min + a.max)) / 200);
        return { price: s, net: M(s), reference: r, source: "FUTBIN" };
      })(e, t, n);
    },
    Ja = [];
  let Qa = !1;
  const Xa = (e, t) => {
      const n = Ja.indexOf(e);
      n >= 0 && Ja.splice(n, 1);
      try {
        t
          ? e.onKnown(t)
          : e.onGiveUp &&
            e.onGiveUp(
              ((e) => {
                const t = cr(e);
                return t && "miss" === t.status
                  ? "carte introuvable sur FUTBIN"
                  : t && "error" === t.status
                    ? "FUTBIN ne répond pas (onglet FUTBIN → Tester)"
                    : "aucun prix FUTBIN reçu en 30 min";
              })(e.definitionId),
            );
      } catch (e) {}
    },
    Ya = (e) => {
      const t = Date.now();
      Ja.slice().forEach((n) => {
        if (e && n.definitionId !== e) return;
        const r = Ka(n.definitionId, n.filter),
          a = cr(n.definitionId);
        r
          ? Xa(n, r)
          : (a && "miss" === a.status) || t - n.since > 18e5
            ? Xa(n, null)
            : !e && t - n.askedAt > 3e5 && ((n.askedAt = t), hr(n.definitionId, n.hint));
      });
    },
    Za = (e, t, n, r, a) => {
      const s = Ka(e, t);
      !s && e
        ? (Qa || ((Qa = !0), lr((e) => Ya(Number(e))), setInterval(() => Ya(0), 6e4)),
          Ja.push({
            definitionId: e,
            filter: t,
            hint: n || {},
            onKnown: r,
            onGiveUp: a,
            since: Date.now(),
            askedAt: Date.now(),
          }),
          hr(e, n || {}))
        : s
          ? r(s)
          : a && a("carte inconnue");
    },
    es = new Map(),
    ts = (e, t) =>
      e
        .filter((e) => Number(e.definitionId) === t)
        .map((e) => Zr(e))
        .filter(
          (e) =>
            e &&
            v(e.tradeId) &&
            !((e) => {
              try {
                return !!e.tradeOwner;
              } catch (e) {
                return !1;
              }
            })(e),
        )
        .map((e) => v(e.buyNowPrice))
        .filter((e) => e > 0),
    ns = async (e, { token: t = null, onSearch: n = null } = {}) => {
      const r = Number(e && e.definitionId) || 0;
      if (!r) return { ok: !0, price: 0, count: 0, searches: 0 };
      const a = es.get(r);
      if (a && Date.now() - a.at < 18e4) return Object.assign({ ok: !0, searches: 0, cached: !0 }, a.result);
      const s = H({ name: "prix marché", definitionId: r }),
        i = na();
      const seenBins = [];
      let o = 0,
        l = 0,
        u = 0,
        c = 0;
      for (; c < 4 && (!t || !t.cancelled); ) {
        const e = se(s, o ? { maxBuy: o } : {});
        (e.maxBuy = o || 0), (e.minBuy = 0), (e.minBid = 0), (e.maxBid = 0);
        const a = await ra(e, 1);
        if (((c += 1), qe("priceSearches"), n))
          try {
            n(a);
          } catch (e) {}
        if (!a.ok) return { ok: !1, error: a.error, searches: c };
        const d = ts(a.items, r);
        if (!d.length) break;
        const p = Math.min(...d);
        seenBins.push(...d);
        if (((l = p), (u = d.filter((e) => e === p).length), a.items.length <= i)) break;
        const m = N(p);
        if (!m) break;
        (o = m), await Dr(qa(900, 1600), t);
      }
      const d = { price: l, count: u, bins: seenBins.sort((e, t) => e - t).slice(0, 5) };
      return es.set(r, { at: Date.now(), result: d }), Object.assign({ ok: !0, searches: c }, d);
    },
    rs = () => {
      const e = he().sell.marketFallback;
      return "under" === e || "off" === e ? e : "min";
    },
    as = (e) => {
      const t = v(e);
      return t ? ("under" === rs() && N(t)) || k(t) : 0;
    };
  let ss = null;
  const is = new Set(),
    os = () =>
      is.forEach((e) => {
        try {
          e(ss);
        } catch (e) {}
      }),
    ls = () => ss,
    us = (e) => (ss ? null : ((ss = { label: e, token: Fr(), startedAt: Date.now() }), os(), ss)),
    cs = (e) => {
      e && ss === e && ((ss = null), os());
    },
    ds = () => {
      ss && ss.token.cancel();
    },
    ps = "resume",
    ms = "reloadHistory",
    fs = 9e5,
    bs = () => (L(ms, []) || []).filter((e) => Number(e) > Date.now() - 36e5),
    hs = () => {
      const e = L(ps, null);
      return e && j(ps, null), !e || !e.at || Date.now() - e.at > fs ? null : e;
    },
    gs = () => {
      const e = L(ps, null);
      return e && e.at && Date.now() - e.at <= fs ? e : null;
    },
    ys = () => {
      try {
        xe(), dt();
      } catch (e) {}
      try {
        window.onbeforeunload = null;
      } catch (e) {}
      window.location.reload();
    };
  let xs = null;
  const vs = (e) => {
      xs = e;
    },
    ws = () => xs,
    $s = 3e5,
    ks = 3e5,
    As = 6e5;
  let Ss = null;
  const Is = () => !!Ss,
    Ns = () => !(!Ss || !Ss.paused),
    Ms = () => !(!Ss || !Ss.stopping),
    Es = () => !(!Ss || !Ss.finalToken || Ss.finalToken.cancelled),
    Bs = async (e, t) => {
      if (e.token.cancelled) return !1;
      const n = Fr();
      e.interrupt = n;
      const r = () => n.cancel();
      e.token.on(r);
      const a = await Dr(t, n);
      return e.token.off(r), e.interrupt === n && (e.interrupt = null), a && !e.token.cancelled;
    },
    Ts = (e, t, n) => {
      const r = Date.now();
      (t >= e.notBefore || e.notBefore <= r) && ((e.notBefore = t), (e.waitKind = n), (e.waitStartedAt = r));
    },
    Ps = (e) => "cooldown" === e.waitKind && e.notBefore > Date.now(),
    Fs = (e) => e.token.cancelled || Ps(e),
    Ds = () => !(!i() || !p()),
    Cs = (e) => ({ name: e.player ? e.player.name : "", rating: e.player ? e.player.rating : 0 }),
    // ---------- Prix plancher dynamique (par filtre) ----------
    // Le plancher d'un filtre est mesuré sur le marché EA : recherche avec un prix max, ajusté par
    // dichotomie jusqu'à obtenir la liste complète des annonces (page non pleine) ; plancher = 3e prix
    // le plus bas (les 2 plus basses sont souvent des cartes qu'un sniper va prendre).
    // Achat max = plancher − taxe 5 % − marge, plafonné par le prix d'achat max du filtre s'il est rempli.
    ufStore = { data: L("floors", {}) || {} },
    ufCfg = () => {
      const t = he().floor || {};
      return {
        pct: Math.max(0, Math.min(50, Number(t.marginPercent) || 0)),
        min: v(t.minMargin),
        refresh: 6e4 * Math.max(5, Math.min(240, v(t.refreshMin) || 15)),
      };
    },
    ufSig = (e) =>
      JSON.stringify([
        e.type, e.level, e.rarities, e.position, e.zone, e.nation, e.league, e.club, e.playStyle,
        e.category, e.minRating, e.maxRating, e.definitionId, e.player && e.player.id,
      ]),
    ufRec = (e) => {
      const t = e && ufStore.data[e.id];
      return t && t.sig === ufSig(e) ? t : null;
    },
    ufSave = (e, t) => {
      (ufStore.data = Object.assign({}, ufStore.data, { [e.id]: Object.assign({ sig: ufSig(e) }, t) })),
        j("floors", ufStore.data),
        K();
    },
    ufMargin = (e) => {
      const t = ufCfg();
      return Math.max(t.min, Math.round((e * t.pct) / 100));
    },
    ufMaxBuy = (e) => {
      const t = ufRec(e);
      return !t || !t.floor || Date.now() - t.at > 3 * ufCfg().refresh ? 0 : A(M(t.floor) - ufMargin(t.floor));
    },
    ufDue = (e) => {
      if (!e || !e.dynamicFloor) return !1;
      const t = ufRec(e);
      return !t || Date.now() - t.at >= ufCfg().refresh;
    },
    ufTag = (e) => {
      const t = ufRec(e);
      if (!t) return "auto · à mesurer";
      if (t.extinct) return "auto · aucune annonce";
      const n = qs(e);
      return n ? `auto ≤ ${B(n)} · plancher ${B(t.floor)}` : `auto · marge trop faible (plancher ${B(t.floor)})`;
    },
    // Carte sous l'achat max mais dont le prix fut.gg dit qu'elle ne rapportera pas assez.
    ufCardTooDear = (e, t) => {
      const r = Number(e && e.definitionId) || 0,
        n = phCap(r, mr(r, 3e5, "display"));
      return !!n && t > M(n) - ufMargin(n);
    },
    ufGain = (e, t) => {
      const n = mr(Number(t.item && t.item.definitionId) || 0, 3e5, "display"),
        r = ufRec(e);
      return M(n || (r && r.floor) || 0) - t.bin;
    },
    ufProbe = (e, t) => {
      e.floorProbe || (e.floorProbe = new Map());
      let n = e.floorProbe.get(t.id);
      if (!n) {
        const r = ufRec(t),
          a = r && r.floor ? r.floor : v(t.maxBuy) ? 1.3 * v(t.maxBuy) : 1e3;
        (n = { lo: 0, hi: 0, hiBins: [], loBins: [], price: k(a) || 1e3, steps: 0 }), e.floorProbe.set(t.id, n);
      }
      return n.price;
    },
    ufAfterProbe = (e, t, n, r) => {
      const a = e.floorProbe && e.floorProbe.get(t.id);
      if (!a) return;
      const s = ufCfg(),
        i = r
          .map((e) => {
            const t = Zr(e);
            return t && !t.tradeOwner ? v(t.buyNowPrice) : 0;
          })
          .filter((e) => e > 0 && e <= n)
          .sort((e, t) => e - t),
        o = r.length >= na();
      a.steps += 1;
      const l = (e) => e[Math.min(2, e.length - 1)],
        u = (r, i) => {
          e.floorProbe.delete(t.id);
          const o = ufRec(t);
          if (!r)
            return (
              ufSave(t, { floor: 0, at: Date.now(), extinct: !0, probe: n, searches: a.steps }),
              void Je(
                `${t.name} : aucune annonce jusqu'à ${B(n)}, plancher introuvable (cartes rares ou « extinct »). Nouvelle mesure dans ${Math.round(s.refresh / 6e4)} min.`,
              )
            );
          ufSave(t, { floor: r, at: Date.now(), probe: n, searches: a.steps });
          const c = qs(t),
            d = ufMaxBuy(t);
          Ge(
            `Plancher ${t.name} : ${B(r)} (${i}, ${a.steps} recherche${a.steps > 1 ? "s" : ""})` +
              (o && o.floor && o.floor !== r ? `, avant ${B(o.floor)}` : "") +
              ` → achat max ${c ? B(c) : "aucun (marge trop faible)"}` +
              (c && d && c < d ? " (plafond du filtre)" : "") +
              ` · revente nette ${B(M(r))} − marge ${B(ufMargin(r))}.`,
          );
        };
      // Liste complète (page non pleine) avec au moins 3 annonces : le 3e prix le plus bas est exact.
      if (!o && i.length >= 3) return u(l(i), `3e prix le plus bas sur ${i.length} annonces ≤ ${B(n)}`);
      // Page pleine : prix trop haut. Moins de 3 annonces : prix trop bas pour voir le 3e prix.
      o ? ((a.hi = n), (a.hiBins = i)) : ((a.lo = n), (a.loBins = i));
      let c;
      c = a.hi ? (a.lo ? k((a.lo + a.hi) / 2) : A(n / 2) || g) : Math.min(x(), S(2 * n));
      const d = c === n || (a.lo && c <= a.lo) || (a.hi && c >= a.hi) || a.steps >= 8 || (!a.hi && n >= x());
      if (d) {
        if (a.hiBins.length) return u(l(a.hiBins), `page pleine à ${B(a.hi)}, estimation`);
        if (a.loBins && a.loBins.length)
          return u(l(a.loBins), `seulement ${a.loBins.length} annonce(s) ≤ ${B(a.lo)}`);
        return u(0);
      }
      a.price = c;
    },
    qs = (e) => {
      if (e.explorer && e.explorer.invalid) return 0;
      const t = v(e.maxBuy);
      if (e.dynamicFloor) {
        const n = ufMaxBuy(e);
        return n ? (t ? Math.min(t, n) : n) : 0;
      }
      if ("futbin" !== e.priceMode) return t;
      const n = W(e),
        r0 = n ? mr(n, ks, "buy") : 0;
      if (!r0) return 0;
      const ph = phBuy(n, r0, { name: e.player && e.player.name, rating: e.player && e.player.rating });
      if (ph.wait) return 0;
      const r = ph.price,
        a = A((r * e.futbinPercent) / 100);
      return t ? Math.min(t, a) : a;
    },
    Rs = (e, t, n) => {
      t && !e.tracked.has(t) && e.tracked.set(t, br(t, n, "hot"));
    },
    Us = (e, t) =>
      !(t.rarities.length && e && null != e.rareflag && !t.rarities.includes(Number(e.rareflag))) &&
      (t.definitionId
        ? Number(e.definitionId) === t.definitionId
        : !t.player || !t.player.id || ((e) => 16777215 & (Number(e && e.definitionId) || 0))(e) === t.player.id),
    Ls = (e, t) => !(!t.bid.enabled || !("margin" === e.bidMode ? v(e.bidMinMargin) > 0 : "futbin" === e.bidMode ? Number(e.bidFutbinPercent) > 0 : v(e.maxBid) > 0)),
    js = 18e5,
    Os = new Map(),
    zs = new Set(),
    _s = (e, t, n) => {
      const r = ((e) => {
        const t = [],
          n = Os.get(e);
        const r = ct()
          .auctions.filter((t) => t.defId === e && Date.now() - t.time <= 12096e5 && t.finalPrice > 0)
          .map((e) => e.finalPrice)
          .sort((e, t) => e - t);
        return (
          r.length >= 3 &&
            t.push({ price: r[Math.floor(r.length / 2)], label: `prix final médian de ${r.length} enchères` }),
          t.length ? t.reduce((e, t) => (t.price < e.price ? t : e)) : null
        );
      })(e);
      return !r || t <= 1.3 * r.price
        ? { price: t, suspect: null }
        : (zs.has(e) ||
            (zs.add(e),
            Je(
              `${n || "Carte"} : prix estimé ${B(t)} jugé suspect (${r.label} : ${B(r.price)}) — le bot se base sur ${B(r.price)} pour ses enchères.`,
            )),
          { price: r.price, suspect: r });
    },
    Hs = (e, t, n) => {
      const r = "futbin" === e.bidMode || "margin" === e.bidMode ? 0 : A(e.maxBid),
        a = "futbin" === e.bidMode ? Number(e.bidFutbinPercent) || 0 : 0,
        s = "margin" === e.bidMode ? v(e.bidMinMargin) : 0;
      if ((!a && !s) || !t) return { max: r, label: "max fixe" };
      const i = mr(t, ks, "buy");
      if (!i) return hr(t, n || {}), { max: r, label: "max fixe (prix de la carte en lecture)", pending: !0 };
      const o =
          ((e, t = 3e5) => {
            const n = dr(),
              r = "futbin" !== n && pr(e),
              a = "futgg" !== n && fr(e, t, "display");
            return "futgg" === n || "futgg-first" === n
              ? r
                ? "fut.gg"
                : a
                  ? "FUTBIN"
                  : ""
              : a
                ? "FUTBIN"
                : r
                  ? "fut.gg"
                  : "";
          })(t, ks) || "FUTBIN",
        ph = phBuy(t, i, n);
      if (ph.wait) return { max: r, label: "max fixe (historique FUTBIN en lecture)", pending: !0 };
      const l = _s(t, ph.price, n && n.name),
        u = l.suspect ? `repère marché ${B(l.price)}` : ph.label || `${o} ${B(i)}`;
      let c = { max: r, label: "max fixe" };
      if (a) {
        const e = A((l.price * a) / 100);
        e > c.max && (c = { max: e, label: `${a} % ${u}` });
      }
      if (s) {
        const n = Ka(t, e),
          r = n ? Math.min(n.net, M(l.price)) : M(l.price),
          a = A(r - s);
        a > c.max && (c = { max: a, label: `revente nette ${B(r)} − marge ${B(s)} (${u})` });
      }
      return c;
    },
    Ws = (e, t, n, r) => {
      const a = Number(e.item.definitionId) || 0,
        s = Ka(a, t);
      if (s) {
        const n = s.net - e.bin;
        return (
          qe("missedProfit", n),
          ft(t, n),
          ` · profit raté ≈ ${n >= 0 ? "+" : ""}${B(n)} (revente ${B(s.price)}, taxe déduite)`
        );
      }
      return (
        ft(t, null),
        Za(
          a,
          t,
          { name: n, rating: e.rating },
          (n) => {
            const a = n.net - e.bin;
            qe("missedProfit", a),
              ((e, t) => {
                const n = pt(e);
                (n.missedProfit += t), (n.missedKnown += 1), lt();
              })(t, a),
              Ge(`${r()} : profit raté ≈ ${a >= 0 ? "+" : ""}${B(a)} (revente ${B(n.price)}).`);
          },
          (e) => Ge(`${r()} : profit raté inconnu (${e}).`),
        ),
        " · profit raté : en attente du prix de la carte"
      );
    },
    utsMode = (g) => (g.scan ? sc : g.ext ? gx : gal),
    Vs = (e) => {
      const t = v(e.buy.stopAfterPurchases);
      return !!(t && De().stats.won >= t);
    },
    Gs = ({ resume: e = null, gallery: gaWant = !1 } = {}) => {
      gaWant = gaWant || (e && e.gallery) || !1;
      if (Ss)
        return Ss.stopping
          ? (Je("Arrêt en cours (mises en vente des dernières cartes) : attends la fin ou clique sur Stop."), !1)
          : (Ss.paused && Js(), !0);
      Tr();
      const t = (() => {
        if (!d()) return "Le web app EA n'est pas encore prêt : attends la page d'accueil puis réessaie.";
        if (!p()) return "Connecte-toi au web app EA avant de démarrer.";
        const e = ls();
        if (e) return `Une tâche est en cours (${e.label}) : attends la fin ou arrête-la avant de démarrer le bot.`;
        if (gaWant) return Da(he().timing.wait, "S") ? null : "Le temps entre recherches est invalide (exemple : 5-9).";
        const t = he(),
          n = ne().filter(re);
        return n.length
          ? n.some((e) => "futbin" === e.priceMode && !e.dynamicFloor && !W(e))
            ? "Mode « % du prix FUTBIN » : choisis un joueur ou un ID de version exacte (le prix FUTBIN est celui de cette carte)."
            : n.filter((e) => e.dynamicFloor || ("futbin" === e.priceMode ? W(e) : e.maxBuy) || Ls(e, t)).length
              ? Da(t.timing.wait, "S")
                ? null
                : "Le temps entre recherches est invalide (exemple : 5-9)."
              : "Indique un « Prix d'achat max » ou choisis le mode « % du prix FUTBIN » (avec un joueur) pour ta cible."
          : "Choisis un joueur (ou au moins un critère : qualité, rareté, note…) dans l'onglet Cible.";
      })();
      if ((t || e || !ws() || (e = ws().take()), t)) return Qe(t), Ce({ detail: t }), !1;
      const n = he(),
        r = Ra(n.timing.stopAfter, "H"),
        a = {
          token: Fr(),
          interrupt: null,
          paused: !1,
          stopping: !1,
          stopReason: "",
          stopAlert: !1,
          manualStop: !1,
          attempted: new Set(),
          retries: new Map(),
          bids: new Map(),
          userWatched: new Set(),
          sellQueue: [],
          errorCounts: new Map(),
          searchCount: 0,
          searchesSincePause: 0,
          pauseAfter: Ua(n.timing.pauseEvery),
          stopAt: e ? Number(e.stopAt) || 0 : r > 0 ? Date.now() + 1e3 * r : 0,
          startedAt: Date.now(),
          reloading: !1,
          cycles: 0,
          consecutiveFailures: 0,
          unexpectedErrors: 0,
          cooldowns: 0,
          filterIndex: 0,
          filterSearches: 0,
          currentFilterId: null,
          bidSearchCounter: 0,
          page: 1,
          extraDelay: 0,
          notBefore: 0,
          waitKind: null,
          waitStartedAt: 0,
          transferDirty: !0,
          fullStop: !1,
          nextWatchCheck: 0,
          lastRelistAt: 0,
          lastClearAt: 0,
          lastFreeAttempt: 0,
          referenceWaitSince: 0,
          relistPending: new Map(),
          tracked: new Map(),
          unwatchPrices: null,
          warned: new Set(),
          gallery: gaWant ? ("scan" === gaWant ? sc.newRun() : "ext" === gaWant ? gx.newRun() : gal.newRun()) : null,
        };
      (Ss = a),
        ((e) => {
          const t = new Map();
          e.unwatchPrices = lr((n, r) => {
            if (!r || !e.tracked.has(n) || e.token.cancelled) return;
            const a = ne().find((e) => "futbin" === e.priceMode && W(e) === n);
            if (!a) return;
            if (r.suspect && !e.warned.has(`suspect:${n}:${r.suspect.price}`))
              return (
                e.warned.add(`suspect:${n}:${r.suspect.price}`),
                void Je(
                  `Prix FUTBIN ${a.name} : saut anormal à ${B(r.suspect.price)}, ancien prix gardé en attendant une confirmation.`,
                )
              );
            const s = t.get(n);
            t.set(n, r.price),
              s &&
                s !== r.price &&
                r.price &&
                Ge(`Prix FUTBIN ${a.name} : ${B(s)} → ${B(r.price)} · achat max ${B(qs(a))}.`);
          });
        })(a),
        (Ee.stats = {
          searches: 0,
          requests: 0,
          results: 0,
          deals: 0,
          attempts: 0,
          won: 0,
          missed: 0,
          missedProfit: 0,
          bids: 0,
          bidsWon: 0,
          spent: 0,
          listed: 0,
          estProfit: 0,
          soldCount: 0,
          soldValue: 0,
          errors: 0,
          lastLatency: 0,
          avgLatency: 0,
        }),
        (Ue.length = 0),
        Fe();
      const s = e ? Ys(a, e) : 0;
      e && e.stats && Ce({ stats: Object.assign({}, De().stats, e.stats) }),
        Ce({ status: we, detail: "", startedAt: Date.now(), stoppedAt: 0, nextSearchAt: 0, pauseUntil: 0, coins: m() }),
        n.timing.keepAlive &&
          (() => {
            const e = Tr();
            if (!e || Br) return !!Br;
            try {
              const t = e.createOscillator(),
                n = e.createGain();
              (t.frequency.value = 20),
                (n.gain.value = 8e-4),
                t.connect(n),
                n.connect(e.destination),
                t.start(),
                (Br = { osc: t, gain: n });
            } catch (e) {
              return (Br = null), !1;
            }
          })();
      const i = ne().filter(re);
      return (
        Ge(
          `Bot démarré · ${a.gallery ? (a.gallery.scan ? "scan du marché" : a.gallery.ext ? "Collection (complétion)" : "mode Galerie") : i.length > 1 ? `${i.length} filtres en rotation` : ae(i[0])} · attente ${n.timing.wait} s` +
            (a.pauseAfter ? ` · pause toutes les ~${a.pauseAfter} recherches` : "") +
            (a.stopAt ? ` · arrêt dans ${La(a.stopAt - Date.now())}` : ""),
        ),
        e &&
          Ke(
            `Relance après rechargement automatique (${e.reason || "blocage"})` +
              (s ? ` · ${s} enchère(s) du bot reprise(s), surenchère conservée.` : "."),
          ),
        ti(a)
          .catch((e) => {
            Qe(`Erreur inattendue du moteur : ${Ze(e)}`),
              (a.stopReason = a.stopReason || "erreur interne"),
              (a.stopAlert = !0);
          })
          .finally(() => Qs(a)),
        !0
      );
    },
    Ks = (e = "arrêt manuel", { alert: t = !1, manual: n = !1 } = {}) => {
      const r = Ss;
      r
        ? r.stopping
          ? r.finalToken &&
            !r.finalToken.cancelled &&
            (r.finalToken.cancel(), Je("Mises en vente d'après-arrêt interrompues."))
          : ((r.stopping = !0),
            (r.stopReason = e),
            (r.stopAlert = t),
            (r.manualStop = n),
            r.token.cancel(),
            Ce({ status: Ie, detail: e, nextSearchAt: 0, pauseUntil: 0 }))
        : n &&
          (() => {
            if (!xs) return !1;
            const e = xs;
            (xs = null), e.cancel();
          })();
    },
    Js = () => {
      const e = Ss;
      e &&
        e.paused &&
        !e.stopping &&
        ((e.paused = !1),
        e.interrupt && e.interrupt.cancel(),
        Ce({ status: $e }),
        Ge(
          e.notBefore > Date.now()
            ? `Reprise du bot (prochaine recherche dans ${Math.ceil((e.notBefore - Date.now()) / 1e3)} s).`
            : "Reprise du bot.",
        ));
    },
    Qs = async (e) => {
      if (Ss !== e) return;
      if (
        ((() => {
          if (Br) {
            try {
              Br.osc.stop(), Br.osc.disconnect(), Br.gain.disconnect();
            } catch (e) {}
            Br = null;
          }
        })(),
        ((e) => {
          e.tracked.forEach((e) => e()),
            e.tracked.clear(),
            e.unwatchPrices && (e.unwatchPrices(), (e.unwatchPrices = null));
        })(e),
        e.reloading)
      )
        return (
          (Ss = null),
          e.loginNow ? void Gu() : e.reloadAt ? void usDelayedReload(e) : (Ce({ status: we, detail: "rechargement de la page…", nextSearchAt: 0, pauseUntil: 0 }), void setTimeout(ys, 1500))
        );
      if (e.sellQueue.length && !e.stopAlert && Ds()) {
        Ge(`Traitement de ${e.sellQueue.length} carte(s) achetée(s) en attente… (Stop pour interrompre)`);
        const t = Object.assign({}, e, { token: Fr(), notBefore: 0, waitKind: null, finalizing: !0, halted: "" });
        (e.finalToken = t.token),
          Ce({ status: Ie, detail: "mise en vente des cartes achetées" }),
          await Si(t).catch((e) => Qe(`Vente après arrêt : ${Ze(e)}`)),
          t.halted && ((e.stopAlert = !0), (e.stopReason = `${e.stopReason || "arrêt"} puis ${t.halted}`));
      }
      e.sellQueue.length &&
        Je(`${e.sellQueue.length} carte(s) achetée(s) non mise(s) en vente : elles sont dans tes non attribués.`),
        (Ss = null);
      const t = e.stopReason || "arrêt",
        n = De().stats;
      Ce({ status: Ne, detail: t, stoppedAt: Date.now(), nextSearchAt: 0, pauseUntil: 0 });
      const r = `${n.searches} recherche(s), ${n.won} achat(s), ${B(n.spent)} dépensés`;
      e.stopAlert ? Qe(`Bot arrêté : ${t} · ${r}`) : Ge(`Bot arrêté : ${t} · ${r}`),
        e.manualStop && !e.stopAlert
          ? Sa("stop")
          : Ta(e.stopAlert ? "alert" : "stop", `⏹ UT Sniper arrêté : ${t} (${r})`, {
              toast: !0,
              negative: e.stopAlert,
            });
    },
    Xs = (e) =>
      Array.from(e.bids.entries())
        .filter(([, e]) => !e.endsAt || e.endsAt > Date.now() - 3e4)
        .map(([e, t]) => ({
          tradeId: e,
          definitionId: t.definitionId,
          name: t.name,
          rating: t.rating,
          filterId: t.filter && t.filter.id,
          filterName: t.filter && t.filter.name,
          price: t.price,
          max: t.max || 0,
          endsAt: t.endsAt || 0,
          abandoned: !!t.abandoned,
        })),
    Ys = (e, t) => {
      const n = Q();
      let r = 0;
      return (
        (t.bids || []).forEach((t) => {
          if (!t || !t.tradeId || (t.endsAt && t.endsAt < Date.now() - 6e4)) return;
          const a = n.find((e) => e.id === t.filterId);
          e.bids.set(String(t.tradeId), {
            item: null,
            price: v(t.price),
            filter: a || { id: t.filterId || "", name: t.filterName || "filtre supprimé" },
            name: t.name || "Carte",
            rating: t.rating || "",
            definitionId: Number(t.definitionId) || 0,
            max: v(t.max),
            endsAt: Number(t.endsAt) || 0,
            abandoned: !!t.abandoned || !a,
          }),
            (r += 1);
        }),
        (e.nextWatchCheck = 0),
        r
      );
    },
    Zs = (e, t) => {
      if (e.finalizing || e.reloading || e.stopping) return !!e.reloading;
      if (usLoginShown() && (he().recovery || {}).autoReload && (he().recovery || {}).autoLogin)
        return (
          (e.reloading = !0),
          (e.loginNow = !0),
          j(ps, { v: 1, at: Date.now(), reason: t, noReload: !0, stopAt: e.stopAt, bids: Xs(e), gallery: e.gallery ? (e.gallery.scan ? "scan" : e.gallery.ext ? "ext" : !0) : !1, stats: De().stats }),
          Je(`${t} : écran de connexion EA affiché, reconnexion sans recharger la page. Le bot repart seul ensuite.`),
          Ta("fail", `🔄 UT Sniper : ${t}, reconnexion automatique.`),
          (e.stopping = !0),
          (e.stopReason = `reconnexion (${t})`),
          e.token.cancel(),
          Ce({ status: we, detail: "reconnexion au compte EA…", nextSearchAt: 0, pauseUntil: 0 }),
          !0
        );
      const n = (() => {
        const e = he().recovery || {};
        if (!e.autoReload) return { ok: !1, why: "rechargement automatique désactivé" };
        const t = bs(),
          n = Math.max(1, Number(e.maxPerHour) || 3);
        if (t.length >= n) return { ok: !1, why: `déjà ${t.length} rechargement(s) dans l'heure (max ${n})` };
        const r = t.length ? Math.max(...t) : 0;
        return r && Date.now() - r < 18e4
          ? { ok: !1, why: "dernier rechargement il y a moins de 3 min" }
          : { ok: !0, why: "" };
      })();
      if (!n.ok) {
        const r = he().recovery || {},
          a = (() => {
            if (!r.autoReload) return 0;
            const e = bs().sort((e, t) => e - t),
              t = Math.max(1, Number(r.maxPerHour) || 3),
              n = e.length >= t ? e[e.length - t] + 36e5 + 5e3 : 0,
              a = e.length ? e[e.length - 1] + 18e4 + 2e3 : 0;
            return Math.max(Date.now(), n, a);
          })();
        if (a && a - Date.now() <= 39e5) {
          (e.reloading = !0),
            (e.reloadAt = a),
            (e.reloadPayload = { reason: t, stopAt: e.stopAt, bids: Xs(e), gallery: e.gallery ? (e.gallery.scan ? "scan" : e.gallery.ext ? "ext" : !0) : !1, stats: De().stats });
          const r = new Date(a).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
          return (
            Je(`Rechargement automatique (${t}) programmé à ${r} : ${n.why}. Le bot repart seul ensuite.`),
            Ta("fail", `🔄 UT Sniper : ${t}, rechargement du web app programmé à ${r}.`),
            (e.stopping = !0),
            (e.stopReason = `rechargement programmé (${t})`),
            e.token.cancel(),
            Ce({ status: we, detail: `rechargement programmé à ${r}`, nextSearchAt: 0, pauseUntil: 0 }),
            !0
          );
        }
        return (
          e.warned.has(`reload:${n.why}`) ||
            (e.warned.add(`reload:${n.why}`), Je(`Rechargement automatique non fait (${t}) : ${n.why}.`)),
          !1
        );
      }
      var r;
      (e.reloading = !0),
        (r = { reason: t, stopAt: e.stopAt, bids: Xs(e), gallery: e.gallery ? (e.gallery.scan ? "scan" : e.gallery.ext ? "ext" : !0) : !1, stats: De().stats }),
        j(ps, Object.assign({ v: 1, at: Date.now() }, r)),
        j(ms, bs().concat(Date.now()));
      const a = bs().length;
      return (
        Je(`Rechargement automatique de la page (${t}) · ${a} dans l'heure. Le bot repart seul ensuite.`),
        Ta("fail", `🔄 UT Sniper : rechargement du web app (${t}), relance automatique.`),
        (e.stopping = !0),
        (e.stopReason = `rechargement (${t})`),
        e.token.cancel(),
        Ce({ status: we, detail: "rechargement de la page…", nextSearchAt: 0, pauseUntil: 0 }),
        !0
      );
    },
    ei = (e, t, n = {}) => {
      if (e.finalizing)
        return (
          e.halted || ((e.halted = t), Qe(`Mises en vente d'après-arrêt interrompues : ${t}.`)), void e.token.cancel()
        );
      Ks(t, n);
    },
    ti = async (e) => {
      try {
        await Di(e);
      } catch (e) {
        Je(`Synchronisation initiale incomplète : ${Ze(e)}`);
      }
      if (!e.token.cancelled)
        for (e.paused || Ce({ status: $e }); !e.token.cancelled; )
          try {
            (await ni(e)) && (e.unexpectedErrors = 0);
          } catch (t) {
            (e.unexpectedErrors += 1),
              Qe(`Erreur pendant le cycle (${e.unexpectedErrors}/3) : ${Ze(t)}`),
              e.unexpectedErrors >= 3
                ? Zs(e, "erreurs internes répétées") || Ks("erreurs internes répétées", { alert: !0 })
                : Ts(e, Date.now() + 3e3, "wait");
          }
    },
    ni = async (e) => {
      if (e.paused) return await Bs(e, 1e3), !1;
      if (e.notBefore > Date.now()) return await ri(e), !1;
      const t = he();
      if ((e.fullStop && t.transfer.stopWhenFull && (await Bi(e)) && (e.fullStop = !1), e.token.cancelled)) return !1;
      const n = ai(e, t);
      if (n) return Ks(n), !1;
      if (!Ds()) return Zs(e, "session EA déconnectée") || Ks("session EA déconnectée", { alert: !0 }), !1;
      const r = Number(t.recovery && t.recovery.preventiveHours) || 0;
      if (r > 0 && Date.now() - e.startedAt >= 3600 * r * 1e3) {
        if (
          !Array.from(e.bids.values()).some(
            (e) => !e.abandoned && e.endsAt && e.endsAt - Date.now() < 18e4 && e.endsAt > Date.now() - 3e4,
          ) &&
          Zs(e, `rafraîchissement préventif toutes les ${r} h`)
        )
          return !1;
      }
      if (e.pauseAfter > 0 && e.searchesSincePause >= e.pauseAfter) return await si(e, t), !1;
      const a = ii(e, t);
      if (!a) return oi(e, t), !1;
      e.referenceWaitSince = 0;
      const s = Date.now();
      return (
        await ui(e, a.filter, a.maxBuy, t),
        e.token.cancelled || (await Ti(e)),
        e.token.cancelled || Ts(e, Date.now() + li(e, s), "wait"),
        !0
      );
    },
    ri = async (e) => {
      const t = e.waitKind || "wait",
        n = "cooldown" === t ? Se : "auto-pause" === t ? Ae : $e,
        r = e.notBefore;
      if (
        (Ce({
          status: n,
          nextSearchAt: r,
          waitStartedAt: e.waitStartedAt || Date.now(),
          pauseUntil: "wait" === t ? 0 : r,
        }),
        "cooldown" !== t && e.bids.size && e.nextWatchCheck < r - 500)
      ) {
        if ((await Bs(e, Math.max(0, e.nextWatchCheck - Date.now()))) && !Fs(e))
          try {
            await yi(e, !1);
          } catch (e) {
            Qe(`Suivi des enchères : ${Ze(e)}`);
          }
        return void (e.nextWatchCheck <= Date.now() && (e.nextWatchCheck = Date.now() + 3e3));
      }
      const a = r - Date.now(),
        s = Date.now();
      if (!(await Bs(e, a))) return;
      const i = Date.now() - s - a;
      "wait" === t &&
        i > 2e4 &&
        !e.warned.has("throttle") &&
        (e.warned.add("throttle"),
        Je(
          "Chrome a ralenti cet onglet (onglet en arrière-plan) : garde le web app visible ou active « Garder l'onglet actif » dans Timing.",
        )),
        "cooldown" === t && Ge("Fin de la pause de sécurité, reprise des recherches."),
        (e.waitKind = null),
        Ce({ status: $e, nextSearchAt: 0, pauseUntil: 0 });
    },
    ai = (e, t) => {
      if (e.stopAt && Date.now() >= e.stopAt) return "durée maximale atteinte";
      const n = v(t.buy.stopAfterPurchases);
      return Vs(t)
        ? `objectif de ${n} achat(s) atteint`
        : e.fullStop && t.transfer.stopWhenFull
          ? "liste des transferts ou non attribués pleine"
          : null;
    },
    si = async (e, t) => {
      const n = Ra(t.timing.pauseFor, "S"),
        r = e.searchesSincePause;
      if (((e.searchesSincePause = 0), (e.pauseAfter = Ua(t.timing.pauseEvery)), !(n > 0))) return;
      const a = Date.now() + 1e3 * n;
      Ts(e, a, "auto-pause"),
        e.paused || Ce({ status: Ae, pauseUntil: a, nextSearchAt: a, waitStartedAt: Date.now() }),
        Ge(`Pause automatique de ${Math.round(n)} s après ${r} recherches.`),
        await Ti(e, { force: !0 });
    },
    ii = (e, t) => {
      if (e.gallery) return utsMode(e.gallery).next(e, t);
      const n = [];
      if (
        (ne()
          .filter(re)
          .forEach((r) => {
            "futbin" === r.priceMode && Rs(e, W(r), Cs(r));
            const a = qs(r),
              s = Ls(r, t);
            (a || s || ufDue(r)) && n.push({ filter: r, maxBuy: a });
          }),
        !n.length)
      )
        return null;
      const r = X();
      if (n.length > 1 && r.enabled) {
        const t = Math.max(1, v(r.every) || 1);
        if (e.filterSearches >= t)
          if (((e.filterSearches = 0), r.random)) {
            const t = n.map((e, t) => t).filter((t) => t !== e.filterIndex % n.length);
            e.filterIndex = t[Math.floor(Math.random() * t.length)] || 0;
          } else e.filterIndex += 1;
      } else e.filterIndex = 0;
      const a = n[e.filterIndex % n.length];
      return (
        a.filter.id !== e.currentFilterId &&
          (e.currentFilterId && Ge(`Filtre suivant : ${a.filter.name} (${ae(a.filter)})`),
          (e.currentFilterId = a.filter.id),
          (e.page = 1),
          Ce({ filterName: a.filter.name })),
        a
      );
    },
    oi = (e, t) => {
      if (e.gallery) return utsMode(e.gallery).idle(e, t);
      if (
        ne()
          .filter(re)
          .some((e) => e.dynamicFloor)
      )
        return (
          e.warned.has("floor-wait") ||
            (e.warned.add("floor-wait"),
            Je("Prix plancher auto : aucun filtre ne peut acheter pour l'instant (plancher introuvable ou marge trop faible). Nouvelle mesure à l'échéance.")),
          void Ts(e, Date.now() + 3e4, "wait")
        );
      if (
        !ne()
          .filter(re)
          .some((e) => ((e) => "futbin" === e.priceMode && !!W(e) && !qs(e))(e))
      )
        return void Ks("aucun filtre exploitable (joueur/critère ou prix d'achat max manquant)");
      const n = Date.now();
      if (e.referenceWaitSince) {
        if (n - e.referenceWaitSince > 12e4)
          return void Ks("prix FUTBIN indisponible depuis 2 min (onglet FUTBIN pour le diagnostic)", { alert: !0 });
      } else (e.referenceWaitSince = n), Ge("En attente du prix FUTBIN pour calculer le prix d'achat max…");
      Ts(e, n + 5e3, "wait");
    },
    li = (e, t) => {
      const n = he().timing,
        r = 1e3 * (Ra(n.wait, "S") || 5),
        a = e.extraDelay || 0;
      e.extraDelay = 0;
      let s = t + r + a;
      const i = v(n.maxPerMinute);
      return i > 0 && (s = Math.max(s, t + 6e4 / i)), Math.max(100, s - Date.now());
    },
    ui = async (e, t, n, r) => {
      if (t.explorer && !t.dynamicFloor) {
        const xr = await xp.revalidate(t);
        if (xr && xr.disabled) return;
        xr && xr.maxBuy && xr.maxBuy < n && (n = xr.maxBuy);
      }
      const ufP = ufDue(t) ? ufProbe(e, t) : 0,
        a = !ufP && Ls(t, r),
        s = a
          ? ((e) => {
              if ("futbin" !== e.bidMode && "margin" !== e.bidMode) return v(e.maxBid);
              const t = W(e);
              if (!t) return 0;
              const n = Hs(e, t, Cs(e));
              return n.pending ? 0 : n.max;
            })(t)
          : 0;
      let i = !1;
      a && !n
        ? (i = !0)
        : a && ((e.bidSearchCounter += 1), (i = e.bidSearchCounter % Math.max(2, v(r.bid.searchEvery) || 3) == 0));
      const o = i ? 0 : n,
        l = ie(r.timing.cacheBuster, e.searchCount, {
          maxBuy: o,
          minBuy: v(t.minBuy),
          maxBid: i ? s : 0,
          cap: r.timing.cacheBusterMax,
        }),
        u = ufP
          ? se(t, { minBuy: 0, maxBuy: ufP, maxBid: 0, minBid: 0 })
          : se(t, { minBuy: l.minBuy, maxBuy: o, maxBid: i ? s : l.maxBid, minBid: l.minBid }),
        c = i || ufP ? 1 : e.page || 1,
        d = await ra(u, c);
      if (
        ((e.searchCount += 1),
        (e.searchesSincePause += 1),
        (e.filterSearches += 1),
        Le(d.latency),
        mt(t, "searches"),
        e.token.cancelled)
      )
        return;
      if (!d.ok) return void (await Ri(e, d.error || Kr(d.response), "search"));
      e.consecutiveFailures = 0;
      const p = d.items;
      if ((ufP && (ufAfterProbe(e, t, ufP, p), (n = qs(t))), qe("results", p.length), !i && !ufP)) {
        const t = Math.max(1, Math.min(10, v(r.timing.maxPages) || 1));
        e.page = p.length > na() && c < t ? c + 1 : 1;
      }
      const f = ci(e, p, t, n, r, a);
      f.deals.forEach((e) => {
        e.foundAt = d.receivedAt;
      }),
        ((e) => (e && e.startedAt ? vn("/transfermarket", e.startedAt) : Promise.resolve(0)))(d).then((e) =>
          di(ufP ? Object.assign({}, t, { name: `${t.name} (mesure du plancher ≤ ${B(ufP)})` }) : t, p.length, f, d.latency, c, n, i, e),
        ),
        qe("deals", f.deals.length),
        f.deals.length && mt(t, "deals", f.deals.length);
      if (sc.blocked(t, f.deals)) return;
      const b = v(r.buy.maxResults);
      if (!i && !ufP && b && p.length > b)
        return void Je(
          `${p.length} résultats (seuil ${b}) : achats ignorés, ton prix max est peut-être au-dessus du marché.`,
        );
      if (!i && !t.dynamicFloor && "futbin" === t.priceMode && p.length >= na()) {
        const r = `futbin-full:${t.id}:${n}`;
        return void (
          e.warned.has(r) ||
          (e.warned.add(r),
          Je(
            `${t.name} : ${p.length} annonces sous ${B(n)} (page pleine) : prix FUTBIN au-dessus du marché (périmé ou % trop haut), aucun achat. Baisse le % ou fixe un plafond.`,
          ),
          hr(W(t), Cs(t)))
        );
      }
      let h = 0;
      const g = Math.max(1, v(r.buy.maxPerSearch) || 1);
      for (const n of f.deals) {
        if (h >= g || Fs(e) || Vs(r)) break;
        const a = m(),
          s = v(r.buy.coinsReserve);
        if (a && a - s < n.bin) {
          e.warned.has(`coins:${n.tradeId}`) ||
            (e.warned.add(`coins:${n.tradeId}`),
            Je(`${ta(n.item)} à ${B(n.bin)} : coins insuffisants (${B(a)}${s ? `, réserve ${B(s)}` : ""}).`));
          continue;
        }
        h += 1;
        if ("fatal" === (await pi(e, n, t))) return;
      }
      a && f.auctions.length && !Fs(e) && !Vs(r) && (h += await fi(e, f.auctions, t, r)),
        h && (e.extraDelay = 1e3 * Ra(r.timing.afterBuy, "S"));
    },
    ci = (e, t, n, r, a, s) => {
      const i = [],
        o = [],
        l = { own: 0, seen: 0, other: 0, rating: 0, gk: 0, above: 0, futgg: 0 };
      return (
        t.forEach((t) => {
          const u = Zr(t),
            c = u ? String(u.tradeId || "") : "";
          if (!u || !c || "0" === c) return;
          if (u.tradeOwner) return void (l.own += 1);
          if (!Us(t, n)) return void (l.other += 1);
          if (n.explorer && !xp.isTarget(n, t)) return void (l.notarget = (l.notarget || 0) + 1);
          const d = ea(t);
          if ((n.minRating && d < n.minRating) || (n.maxRating && d > n.maxRating)) return void (l.rating += 1);
          if (
            a.buy.skipGk &&
            !n.gallery &&
            ((e) => {
              try {
                if ("function" == typeof e.isGK) return !!e.isGK();
              } catch (e) {}
              return e && 0 === e.preferredPosition;
            })(t)
          )
            return void (l.gk += 1);
          const p = v(u.buyNowPrice);
          if (
            (((e, t) => {
              if (!e || !t) return;
              const n = Os.get(e);
              (!n || Date.now() - n.at > js || t < n.bin) && Os.set(e, { bin: t, at: Date.now() });
            })(Number(t.definitionId) || 0, p),
            p && r && p <= r)
          )
            return (n.dynamicFloor && ufCardTooDear(t, p)) || (n.explorer && xp.tooDear(n, t, p))
              ? void (l.futgg += 1)
              : e.attempted.has(c)
              ? void (l.seen += 1)
              : void i.push({ item: t, tradeId: c, bin: p, rating: d, expires: Number(u.expires) || 0 });
          (l.above += 1), s && o.push({ item: t, tradeId: c, auction: u, rating: d, bin: p });
        }),
        n.dynamicFloor
          ? i.sort((e, t) => ufGain(n, t) - ufGain(n, e) || e.bin - t.bin)
          : a.buy.freshFirst
            ? i.sort((e, t) => t.expires - e.expires || e.bin - t.bin) // annonce la plus récente d'abord : moins de concurrents l'ont vue
            : i.sort((e, t) => e.bin - t.bin || t.expires - e.expires),
        { deals: i, auctions: o, counts: l }
      );
    },
    di = (e, t, n, r, a, s, i, o = 0) => {
      const { deals: l, counts: u } = n,
        c = [];
      u.own && c.push(`${u.own} à toi`),
        u.seen && c.push(`${u.seen} déjà tentée(s)`),
        u.other && c.push(`${u.other} autre(s) carte(s)`),
        u.rating && c.push(`${u.rating} hors note`),
        u.gk && c.push(`${u.gk} gardien(s)`),
        u.futgg && c.push(`${u.futgg} trop chère(s) selon fut.gg`),
        u.notarget && c.push(`${u.notarget} hors liste Explorer`);
      const d =
        `${e.name}${i ? " (enchères)" : ""} · ${t} résultat${t > 1 ? "s" : ""}` +
        (a > 1 ? ` (page ${a})` : "") +
        (l.length ? ` · ${l.length} affaire${l.length > 1 ? "s" : ""} ≤ ${B(s)}` : "") +
        (c.length ? ` · ${c.join(", ")}` : "") +
        ` · ${Math.round(r)} ms` +
        (o ? ` (réseau EA ${o} ms, page ${Math.max(0, Math.round(r) - o)} ms)` : "");
      Ye(d);
    },
    pi = async (e, t, n) => {
      if (n.gallery && n.gallery.scan && sc.dry()) return e.attempted.add(t.tradeId), sc.observe(n, t), "dry";
      qe("attempts"), mt(n, "attempts");
      const r = await aa(t.item, t.bin),
        a = ta(t.item),
        s = t.foundAt && r.startedAt ? Math.max(0, Math.round(r.startedAt - t.foundAt)) : null,
        i =
          `${Math.round(r.latency)} ms` +
          (null != s ? `, réaction ${s} ms` : "") +
          (t.expires > 0 ? `, fin dans ${t.expires >= 3600 ? `${Math.floor(t.expires / 3600)} h ${String(Math.floor((t.expires % 3600) / 60)).padStart(2, "0")}` : `${Math.floor(t.expires / 60)} min ${String(t.expires % 60).padStart(2, "0")}`}` : "");
      if (r.ok) {
        e.attempted.add(t.tradeId), qe("won"), qe("spent", t.bin), Ce({ coins: m() });
        const r = Ka(Number(t.item.definitionId) || 0, n);
        return (
          mt(n, "won"),
          bt({ item: t.item, price: t.bin, filter: n, source: "achat", estNet: r ? r.net : 0, name: a }),
          Xe(`Acheté : ${a} ${t.rating} pour ${B(t.bin)} (${i})` + (r ? ` · profit estimé ${B(r.net - t.bin)}` : ""), {
            definitionId: t.item.definitionId,
          }),
          We({ type: "achat", name: a, rating: t.rating, price: t.bin, filter: n.name }),
          Ta("buy", `✅ Achat : ${a} ${t.rating} pour ${B(t.bin)} coins`),
          wi(e, { item: t.item, buyPrice: t.bin, filter: n, name: a, rating: t.rating }),
          n.gallery && utsMode(n.gallery).onBought(e, n, t.item, t.bin),
          "won"
        );
      }
      const o = r.error || Kr(r.response);
      if (o.kind === _r) {
        e.attempted.add(t.tradeId), qe("missed");
        const r = Ws(t, n, a, () => `Raté ${a} à ${B(t.bin)}`);
        return (
          Je(`Raté : ${a} à ${B(t.bin)}, déjà acheté par quelqu'un d'autre (${o.code} · ${i})${r}.`),
          We({ type: "raté", name: a, rating: t.rating, price: t.bin, filter: n.name }),
          Ta("fail", `❌ Raté : ${a} ${t.rating} à ${B(t.bin)}`),
          Ci(e, o) ? "fatal" : "missed"
        );
      }
      const l = (e.retries.get(t.tradeId) || 0) + 1;
      if ((e.retries.set(t.tradeId, l), l >= 2 || Jr(o.kind) || o.kind === Hr)) {
        e.attempted.add(t.tradeId), qe("missed");
        const r = Ws(t, n, a, () => `Échec ${a} à ${B(t.bin)}`);
        Je(`Achat de ${a} à ${B(t.bin)} abandonné : ${o.label} (${o.code || "?"} · ${i})${r}.`);
      }
      return await Ri(e, o, "buy", a), e.token.cancelled ? "fatal" : "error";
    },
    mi = (e) => Array.from(e.bids.values()).filter((e) => !e.abandoned).length,
    fi = async (e, t, n, r) => {
      const a = Da(r.bid.expiresWithin, "M"),
        s = a ? a.max : 300,
        i = Math.max(1, v(r.bid.maxPerSearch) || 1),
        o = Math.max(1, v(r.bid.maxActive) || 10);
      let l = 0;
      const u = t
        .filter((e) => {
          const t = Number(e.auction.expires) || 0;
          return t > 0 && t <= s;
        })
        .sort((e, t) => (Number(e.auction.expires) || 0) - (Number(t.auction.expires) || 0));
      for (const t of u) {
        if (l >= i || mi(e) >= o || Fs(e)) break;
        if (e.userWatched.has(t.tradeId) || e.bids.has(t.tradeId)) continue;
        const a = t.auction,
          s = v(a.currentBid),
          u = Hs(n, Number(t.item.definitionId) || 0, { name: ta(t.item), rating: t.rating }),
          c = u.max,
          d = r.bid.exact ? c : s ? I(s) : Math.max(150, k(a.startingBid));
        if (!d || d > c || (t.bin && d >= t.bin) || (s && d <= s)) continue;
        const p = m();
        if (p && p - v(r.buy.coinsReserve) < d) continue;
        l += 1;
        const f = ta(t.item),
          b = await aa(t.item, d);
        if (b.ok) {
          qe("bids"),
            mt(n, "bids"),
            e.bids.set(t.tradeId, {
              item: t.item,
              price: d,
              filter: n,
              name: f,
              rating: t.rating,
              definitionId: Number(t.item.definitionId) || 0,
              max: c,
              endsAt: Date.now() + 1e3 * (Number(a.expires) || 0),
            }),
            Ge(
              `Enchère placée : ${f} ${t.rating} à ${B(d)} (max ${B(c)}, ${u.label} · fin dans ${Math.round(Number(a.expires) || 0)} s).`,
            );
          continue;
        }
        const h = b.error || Kr(b.response);
        if (h.kind === _r) {
          if ((Je(`Enchère refusée sur ${f} (surenchéri ou terminé).`), Ci(e, h))) break;
        } else await Ri(e, h, "bid", f);
      }
      return l;
    },
    bi = (e, t, n, r) => {
      const a = Ka(e.definitionId, e.filter),
        s = ((e) => {
          const t = Object.assign({ time: Date.now(), resaleNet: 0, margin: null }, e);
          return t.resaleNet && (t.margin = t.resaleNet - t.finalPrice), st.auctions.push(t), lt(), t;
        })({
          tradeId: t,
          defId: e.definitionId,
          name: e.name,
          rating: e.rating,
          filterId: e.filter.id,
          filterName: e.filter.name,
          outcome: n,
          finalPrice: r,
          lastBid: e.price,
          max: e.max || 0,
          resaleNet: a ? a.net : 0,
        });
      a ||
        Za(e.definitionId, e.filter, { name: e.name, rating: e.rating }, (e) =>
          ((e, t) => {
            e && t && ((e.resaleNet = t), (e.margin = t - e.finalPrice), lt());
          })(s, e.net),
        );
    },
    hi = async (e, t, n, a, s) => {
      (t.recoveries = (t.recoveries || 0) + 1),
        (t.refusals = 0),
        Je(`${t.name} : 3 refus d'affilée, relecture complète de l'enchère (équivalent d'un rafraîchissement)…`),
        (() => {
          try {
            const e = i();
            e && "function" == typeof e.clearTransferMarketCache && e.clearTransferMarketCache();
          } catch (e) {}
          da();
        })();
      const o = await (async (e, t) => {
        const n = r("UTSearchCriteriaDTO");
        let a;
        try {
          a = "function" == typeof n ? new n() : { type: "player" };
        } catch (e) {
          a = { type: "player" };
        }
        (a.type = "player"), (a.defId = f([Number(e)]));
        const s = await ra(a, 1);
        return s.ok
          ? {
              ok: !0,
              item:
                s.items.find((e) => {
                  const n = Zr(e);
                  return n && String(n.tradeId) === String(t);
                }) || null,
            }
          : { ok: !1, error: s.error, item: null };
      })(t.definitionId, n);
      if (!o.ok)
        return (
          await Ri(e, o.error, "watch", t.name, { quiet: !0 }),
          Je(`${t.name} : relecture impossible (${o.error ? o.error.label : "erreur"}).`),
          void gi(e, t)
        );
      if (!o.item)
        return t.endsAt && t.endsAt - Date.now() > 1e4
          ? (Je(
              `${t.name} : annonce introuvable à la relecture alors qu'il reste ${Math.round((t.endsAt - Date.now()) / 1e3)} s.`,
            ),
            void gi(e, t))
          : void Ge(`${t.name} : annonce introuvable à la relecture (terminée ?), suivi normal conservé.`);
      t.freshItem = o.item;
      const l = $a(o.item),
        u = v(Zr(o.item).currentBid);
      if ("winning" === l) return void Ge(`${t.name} : relu à ${B(u)}, tu es en tête.`);
      if ("outbid" !== l && "active" !== l) return;
      const c = u ? I(u) : Math.max(150, k(Zr(o.item).startingBid)),
        d = m();
      if (c > a || (d && d - v(s.buy.coinsReserve) < c))
        return void Ge(`${t.name} : relu à ${B(u)}, surenchère ${B(c)} hors de ton max ou de tes coins.`);
      const p = await aa(o.item, c);
      if (p.ok) (t.price = c), qe("bids"), Ke(`${t.name} : enchère débloquée, surenchère à ${B(c)} acceptée.`);
      else {
        const n = p.error || Kr(p.response);
        (t.refusals = 1),
          Je(`${t.name} : toujours refusée après relecture (${n.label}, code ${n.code || "?"}).`),
          gi(e, t);
      }
    },
    gi = (e, t) => {
      !1 !== (he().recovery || {}).reloadOnStuckBid
        ? Zs(e, `enchère bloquée sur ${t.name}`) || Ge(`${t.name} : nouvel essai au prochain contrôle.`)
        : Ge(`${t.name} : nouvel essai au prochain contrôle (rechargement automatique désactivé pour les enchères).`);
    },
    yi = async (e, t) => {
      if (!e.bids.size) return;
      const n = Date.now(),
        r = Array.from(e.bids.values()).some((e) => e.endsAt && e.endsAt <= n);
      if (!t && !r && n < e.nextWatchCheck) return;
      const a = he(),
        s = await pa();
      if (!s.ok) return (e.nextWatchCheck = n + 2e4), void (await Ri(e, s.error, "watch"));
      const i = [],
        o = new Set();
      s.items.forEach((t) => {
        const n = Zr(t),
          r = n ? String(n.tradeId) : "";
        r && e.bids.has(r) && !o.has(r) && (o.add(r), i.push(t));
      });
      const l = i.filter((e) => !["won", "lost"].includes($a(e)));
      if (l.length) {
        const t = await (async (e) => {
          const t = Xr();
          return e && e.length && "function" == typeof t.refreshAuctions
            ? Yr("actualisation enchères", () => t.refreshAuctions(b(e)))
            : { ok: !0, skipped: !0 };
        })(l);
        if (!t.ok && (await Ri(e, t.error, "watch"), Fs(e))) return;
      }
      const u = [],
        ubEnd = (e) => {
          const t = Number((Zr(e) || {}).expires);
          return Number.isFinite(t) && t > 0 ? t : 1 / 0;
        };
      i.sort((e, t) => ubEnd(e) - ubEnd(t));
      let ubLast = 0;
      for (const t of i) {
        if (Fs(e)) break;
        const n = Zr(t),
          r = String(n.tradeId),
          s = e.bids.get(r);
        if (!s) continue;
        const i = Number(n.expires);
        Number.isFinite(i) && i > 0 && (s.endsAt = Date.now() + 1e3 * i);
        const o = $a(t),
          l = v(n.currentBid);
        if ("won" === o || "lost" === o) {
          e.bids.delete(r);
          const n = s.abandoned ? "abandonnée" : "won" === o ? "gagnée" : "perdue";
          if ((bi(s, r, n, l || s.price), "won" !== o || s.abandoned))
            u.push(t),
              Ge(
                `Enchère ${s.abandoned ? "abandonnée terminée" : "perdue"} : ${s.name} vendue ${B(l)} (ton dernier prix ${B(s.price)}, ton max ${B(s.max || 0)}).`,
              );
          else {
            const n = l || s.price;
            qe("bidsWon"), qe("won"), qe("spent", n), mt(s.filter, "won");
            const r = Ka(s.definitionId, s.filter);
            bt({ item: t, price: n, filter: s.filter, source: "enchère", estNet: r ? r.net : 0, name: s.name }),
              Xe(
                `Enchère gagnée : ${s.name} ${s.rating} pour ${B(n)}` + (r ? ` · profit estimé ${B(r.net - n)}.` : "."),
              ),
              We({ type: "enchère gagnée", name: s.name, rating: s.rating, price: n, filter: s.filter.name }),
              Ta("buy", `🏆 Enchère gagnée : ${s.name} pour ${B(n)} coins`),
              wi(e, { item: t, buyPrice: n, filter: s.filter, name: s.name, rating: s.rating });
          }
        } else if (s.abandoned);
        else if ("outbid" === o) {
          const n = I(l),
            i = Hs(s.filter, s.definitionId, { name: s.name, rating: s.rating }),
            o = i.max;
          s.max = Math.max(s.max || 0, o);
          const u = m(),
            c = !u || u - v(a.buy.coinsReserve) >= n;
          if (a.bid.rebid)
            if (n > o)
              (s.abandoned = !0),
                Ge(
                  `${s.name} : dépassé à ${B(l)}, la surenchère suivante (${B(n)}) dépasse ton max (${B(o)}, ${i.label}) : abandon, prix final suivi pour les stats.`,
                );
            else if (c) {
              if (ubLast) {
                // Écart entre deux offres, raccourci si la carte se termine dans les secondes qui suivent.
                const t = 1e3 + 1e3 * Math.random() - (Date.now() - ubLast),
                  n = s.endsAt ? s.endsAt - Date.now() - 2500 : 1 / 0,
                  r = Math.min(t, n);
                r > 0 && (await new Promise((e) => setTimeout(e, r)));
                if (Fs(e)) break;
              }
              ubLast = Date.now();
              const l = await aa(s.freshItem || t, n);
              if (l.ok)
                (s.price = n),
                  (s.refusals = 0),
                  qe("bids"),
                  Ge(`Surenchère : ${s.name} à ${B(n)} (max ${B(o)}, ${i.label}).`);
              else {
                const t = l.error || Kr(l.response);
                (s.refusals = (s.refusals || 0) + 1),
                  Jr(t.kind) || t.kind === Or || t.kind === zr
                    ? await Ri(e, t, "bid", s.name)
                    : (Ge(
                        `${s.name} : surenchère à ${B(n)} refusée par EA (code ${t.code || "?"}${t.kind === _r ? "" : `, ${t.label}`}) · refus ${s.refusals}/3.`,
                      ),
                      s.refusals >= 3 && !Fs(e) && (await hi(e, s, r, o, a)));
              }
            } else
              s.coinsLogged || ((s.coinsLogged = !0), Je(`${s.name} : pas assez de coins pour surenchérir à ${B(n)}.`));
          else
            s.outbidLogged ||
              ((s.outbidLogged = !0), Ge(`${s.name} : surenchéri à ${B(l)} (surenchère automatique désactivée).`));
        }
      }
      const c = Array.from(e.bids.values()).some((e) => !e.abandoned && e.endsAt && e.endsAt - Date.now() < 12e4);
      if (
        ((e.nextWatchCheck = Date.now() + (c ? 3e3 : 2e4)),
        Array.from(e.bids.keys()).forEach((t) => {
          const r = e.bids.get(t);
          !o.has(t) && r && r.endsAt < n - 6e4 && e.bids.delete(t);
        }),
        u.length && a.bid.clearLost && !Fs(e))
      ) {
        const t = await (async (e) => {
          const t = Xr();
          return e && e.length ? Yr("retrait suivi", () => t.untarget(b(e))) : { ok: !0 };
        })(u);
        t.ok || (await Ri(e, t.error, "watch"));
      }
    },
    xi = (e) => Number(e.item && e.item.definitionId) || 0,
    vi = (e) => {
      const t = xi(e);
      return !t || mr(t, 6e4, "sell")
        ? Promise.resolve(null)
        : ((e.requestedAt = Date.now()), hr(t, { name: e.name, rating: e.rating }));
    },
    wi = (e, t) => {
      const n = Object.assign({ deferrals: 0, requestedAt: 0, queuedAt: Date.now() }, t);
      e.sellQueue.push(n);
      const r = he().sell;
      ("list" === r.mode || (n.filter && n.filter.gallery)) && "futbin" === Ha(n.filter, r) && vi(n);
    },
    $i = async (e, t) => {
      if (xa("TRANSFER"))
        return Je(`${t.name} laissé dans les non attribués : liste des transferts pleine.`), void (e.fullStop = !0);
      const n = await ia(t.item, "TRANSFER");
      if (n.ok) return (e.transferDirty = !0), void Ge(`${t.name} envoyé dans la liste des transferts.`);
      Je(`${t.name} n'a pas pu être déplacé : ${n.error.label}.`),
        n.error.kind === Wr ? (e.fullStop = !0) : await Ri(e, n.error, "move", t.name);
    },
    ki = async (e, t, n, ph) => {
      if ("off" === rs() || Fs(e)) return { price: 0, reason: "" };
      const r = await ns(t, { token: e.token, onSearch: (e) => Le(e.latency) });
      if (!r.ok)
        return (
          await Ri(e, r.error, "price", n, { quiet: !0 }),
          { price: 0, reason: `prix du marché illisible (${r.error ? r.error.label : "erreur"})` }
        );
      if (!r.price) return { price: 0, reason: "aucune annonce sur le marché" };
      const a = as(r.price);
      if (ph) return { price: a, raw: r.price, count: r.count, bins: r.bins || [], reason: "" };
      return (
        Ge(
          `${n} : pas de prix FUTBIN, prix minimum du marché ${B(r.price)} (${r.count} annonce(s))` +
            (a !== r.price ? ` → vente à ${B(a)}` : "") +
            ".",
        ),
        { price: a, reason: "" }
      );
    },
    Ai = async (e, t) => {
      const n = t.filter && t.filter.gallery ? Object.assign({}, he().sell, { mode: "list", maxRating: 0, minProfit: 0 }, t.filter.gallery.scan ? { duration: "1H" } : {}) : he().sell;
      if ("none" === n.mode) return "done";
      if (n.maxRating && t.rating > v(n.maxRating))
        return Ge(`${t.name} (${t.rating}) gardé : note au-dessus du seuil de vente.`), "done";
      if ("transfer" === n.mode) return await $i(e, t), "done";
      const r = await (async (e, t, n) => {
        if (t.filter && t.filter.gallery && t.filter.gallery.scan) return sc.sell(e, t);
        if ("futbin" !== Ha(t.filter, n)) {
          const e = Va(t.filter, n);
          return { price: e, reason: e ? "" : "aucun prix de revente (filtre ou onglet Vente)" };
        }
        const r = xi(t);
        let a = r ? mr(r, As, "sell") : 0;
        const phc = phCfg();
        if (phc.on && r && phc.min > 0 && Math.max(a, v(t.buyPrice)) >= phc.min) {
          const s = { name: t.name, rating: t.rating };
          if (!phStats(r) && !phFailed(r)) {
            if (!e.finalizing && (t.deferrals < 6 || Date.now() - (t.queuedAt || 0) < 9e4)) return phWarm(r, s), null;
            await qr(phAsk(r, s), 2e4);
          }
          const i = await ki(e, t.item, t.name, !0),
            o = phSellPick(r, i.price, a);
          if (o) {
            const s = o.avg ? _a(o.base, Wa(t.filter, n)).price : o.base;
            return Ge(`${t.name} : ${o.why} → vente à ${B(s)}.`), { price: s, reason: "", source: o.avg ? "" : "market" };
          }
        }
        if ((!a && r && e.finalizing && (await qr(vi(t), 2e4), (a = mr(r, As, "sell"))), a)) {
          const { price: e, percent: r } = _a(a, Wa(t.filter, n));
          return (
            Ge(`Prix FUTBIN ${t.name} : ${B(a)} → vente à ${Math.round(r)} % = ${B(e)}.`), { price: e, reason: "" }
          );
        }
        const s = r ? cr(r) : null,
          i = !(!s || "miss" !== s.status),
          o = t.deferrals < 6 || Date.now() - (t.queuedAt || 0) < 9e4;
        if (r && !e.finalizing && o && !i) return (!t.requestedAt || Date.now() - t.requestedAt > 3e4) && vi(t), null;
        const l = await ki(e, t.item, t.name);
        return l.price
          ? { price: l.price, reason: "", source: "market" }
          : { price: 0, reason: "prix FUTBIN indisponible" + (l.reason ? ` et ${l.reason}` : "") };
      })(e, t, n);
      if (null === r) return "deferred";
      if (t.filter && t.filter.gallery && !t.filter.gallery.scan) {
        const gf = utsMode(t.filter.gallery).sellFloor(t.buyPrice);
        (!r.price || r.price < gf) &&
          (Ge(`${t.name} : prix de revente ${r.price ? B(r.price) : "inconnu"} relevé à ${B(gf)} (${t.filter.gallery.ext ? "perte max de la complétion" : "bénéfice minimum du mode Galerie"}).`),
          (r.price = gf),
          (r.reason = ""));
      }
      if (!r.price)
        return (
          Je(`${t.name} : ${r.reason}, envoyé dans la liste des transferts sans être listé.`), await $i(e, t), "done"
        );
      if (xa("TRANSFER"))
        return Je(`${t.name} laissé dans les non attribués : liste des transferts pleine.`), (e.fullStop = !0), "done";
      const a = await Ga(t.item, r.price),
        s = a.buyNow,
        i = E(t.buyPrice, s),
        o = v(n.minProfit);
      if (o && i < o)
        return (
          Je(`${t.name} : bénéfice ${B(i)} < minimum ${B(o)}, pas mis en vente (envoyé en liste des transferts).`),
          await $i(e, t),
          "done"
        );
      const l = a.start,
        u = Oa(n.duration),
        c = await sa(t.item, l, s, u);
      if (c.ok)
        return (
          gt(t.item.id, s),
          t.filter && t.filter.gallery && utsMode(t.filter.gallery).onListed(t.filter, s, i),
          (e.transferDirty = !0),
          qe("listed"),
          qe("estProfit", i),
          Ke(
            `Mis en vente : ${t.name} à ${B(s)} (départ ${B(l)}${"market" === r.source ? ", prix du marché" : ""}) · bénéfice estimé ${B(i)}.`,
          ),
          We({ type: "mise en vente", name: t.name, rating: t.rating, price: s, profit: i, filter: t.filter.name }),
          Ta("list", `📤 ${t.name} mis en vente à ${B(s)} (bénéfice ${B(i)})`),
          "done"
        );
      const d = c.error || Kr(c.response);
      return (
        Qe(`Mise en vente de ${t.name} échouée : ${d.label}.`),
        d.kind === Wr ? (e.fullStop = !0) : await Ri(e, d, "list", t.name, { quiet: !0 }),
        "done"
      );
    },
    Si = async (e) => {
      const t = e.sellQueue.splice(0),
        n = [];
      for (let r = 0; r < t.length; r += 1) {
        const a = t[r];
        if (e.token.cancelled || Ps(e)) {
          n.push(a);
          continue;
        }
        let s = "done";
        try {
          (s = await Ai(e, a)), "deferred" === s && ((a.deferrals += 1), n.push(a));
        } catch (e) {
          Qe(`Revente de ${a.name} : ${Ze(e)}`);
        }
        "deferred" !== s && r < t.length - 1 && !e.token.cancelled && (await Dr(qa(700, 1500), e.token));
      }
      e.sellQueue.push(...n);
    },
    Ii = async (e, { freeSpace: t = !1 } = {}) => {
      const n = await ca();
      if (!n.ok)
        return (
          Je(`Liste des transferts illisible : ${n.error.label}.`),
          Ce({ transferError: { label: n.error.label, code: n.error.code, at: Date.now() } }),
          await Ri(e, n.error, "transfer", null, { quiet: !0 }),
          null
        );
      e.transferDirty = !1;
      const r = Aa(n.items);
      Ni(n.items);
      const a = ya("TRANSFER"),
        s = `${r.active}/${r.sold}/${r.unsold}/${r.available}`;
      s !== e.lastTransferKey &&
        ((e.lastTransferKey = s),
        Ge(
          `Liste des transferts : ${r.active} en vente, ${r.sold} vendue(s), ${r.unsold} invendue(s), ${r.available} disponible(s) (états EA : ${ka(n.items) || "—"}).`,
        )),
        Ce({ transfer: Object.assign({ capacity: a, at: Date.now() }, r), transferError: null, coins: m() });
      const i = he().transfer,
        o = Date.now(),
        l = a > 0 && r.total >= a;
      let u = 0;
      const c = v(i.clearSoldAt);
      if (c > 0 && r.sold > 0 && (r.sold >= c || l || t) && (t || o - e.lastClearAt > 6e4) && !Fs(e)) {
        e.lastClearAt = o;
        const t = await fa();
        if (t.ok) {
          u = r.sold;
          const t = M(r.soldValue);
          qe("soldCount", r.sold),
            qe("soldValue", t),
            (e.transferDirty = !0),
            Ke(`${r.sold} vente(s) encaissée(s) : +${B(t)} coins.`),
            await ha(),
            Ce({ coins: m() });
        } else
          Je(`Impossible de vider les vendus : ${t.error.label}.`),
            await Ri(e, t.error, "transfer", null, { quiet: !0 });
      }
      const scr = r.unsold > 0 && !Fs(e) ? await sc.relist(e, n.items) : { done: 0, left: 0 };
      r.unsold -= scr.done;
      return (
        i.relistExpired &&
          r.unsold > 0 &&
          !scr.left &&
          o - e.lastRelistAt > $s &&
          !Fs(e) &&
          ((e.lastRelistAt = o), "futbin" === i.relistMode ? await Ei(e, n.items.filter((x) => !sc.owns(x.id))) : await Mi(e, r.unsold)),
        !l ||
          u ||
          e.warned.has("transfer-full") ||
          (e.warned.add("transfer-full"), Je(`Liste des transferts pleine (${r.total}/${a}).`)),
        l || e.warned.delete("transfer-full"),
        { summary: r, capacity: a, cleared: u }
      );
    },
    Ni = (e) => {
      const t = ((e, t, n) => {
        const r = [];
        return (
          e.forEach((e) => {
            const a = st.purchases[String(e && e.id)];
            a && !a.soldAt && "sold" === t(e) && ((a.soldPrice = v(n(e))), (a.soldAt = Date.now()), r.push(a));
          }),
          r.length && lt(),
          r
        );
      })(e, wa, (e) => {
        const t = Zr(e);
        return t ? t.currentBid : 0;
      });
      return (
        t.forEach((e) => {
          const t = yt(e),
            n = e.estNet ? e.estNet - e.buyPrice : null,
            r = e.listedAt
              ? ` · en vente ${((e) => {
                  const t = Math.round(e / 6e4);
                  return t < 60 ? `${t} min` : `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, "0")}`;
                })(e.soldAt - e.listedAt)}`
              : "";
          Ke(
            `Vendue : ${e.name || "carte"} à ${B(e.soldPrice)} (achetée ${B(e.buyPrice)}) · profit réel ${t >= 0 ? "+" : ""}${B(t)}` +
              (null != n ? ` (estimé ${n >= 0 ? "+" : ""}${B(n)})` : "") +
              r +
              ".",
          );
        }),
        t
      );
    },
    Mi = async (e, t) => {
      const n = await ma();
      n.ok
        ? ((e.transferDirty = !0), e.relistPending.clear(), Ke(`${t} carte(s) invendue(s) relistée(s) au même prix.`))
        : (Je(`Relist impossible : ${n.error.label}.`), await Ri(e, n.error, "transfer", null, { quiet: !0 }));
    },
    Ei = async (e, t) => {
      const n = he().sell,
        r = Date.now(),
        a = [];
      let s = [];
      if (
        (t
          .filter((e) => "expired" === wa(e))
          .forEach((e) => {
            const t = Number(e.definitionId) || 0,
              r = t ? mr(t, As, "sell") : 0;
            if (r) {
              const s = phCfg(),
                i = s.on && r >= s.min && s.min > 0 ? (phWarm(t, { name: ta(e), rating: ea(e) }), phSellPick(t, r, 0)) : null,
                o = i && i.avg ? i.base : r,
                { price: l } = _a(o, n.futbinPercent);
              a.push({ item: e, price: l, label: i && i.avg ? `prix moyen ${B(o)}, actuel ${B(r)}` : `prix actuel ${B(r)}` });
            } else s.push(e);
          }),
        s.forEach((t) => {
          const n = String(t.id);
          e.relistPending.has(n) || e.relistPending.set(n, r),
            hr(Number(t.definitionId), { name: ta(t), rating: ea(t) });
        }),
        "off" !== rs() && a.length < 5)
      ) {
        const t = s.filter((t) => {
          const n = cr(Number(t.definitionId)),
            a = e.relistPending.get(String(t.id)) || r;
          return (n && "miss" === n.status) || r - a >= 9e4;
        });
        for (const n of t.slice(0, 2)) {
          if (Fs(e) || a.length >= 5) break;
          const t = await ki(e, n, ta(n));
          t.price
            ? (a.push({ item: n, price: t.price, label: "prix du marché" }), (s = s.filter((e) => e !== n)))
            : t.reason && Ge(`${ta(n)} : pas de prix FUTBIN et ${t.reason}.`);
        }
      }
      const i = Oa(n.duration);
      let o = 0;
      for (const t of a.slice(0, 5)) {
        if (Fs(e)) break;
        const n = ta(t.item),
          r = await Ga(t.item, t.price),
          a = await sa(t.item, r.start, r.buyNow, i);
        if (!a.ok) {
          Je(`Relist de ${n} échoué : ${a.error.label}.`), await Ri(e, a.error, "list", n, { quiet: !0 });
          break;
        }
        (o += 1),
          gt(t.item.id, r.buyNow),
          e.relistPending.delete(String(t.item.id)),
          Ke(`Relisté : ${n} à ${B(r.buyNow)} (${t.label}).`),
          await Dr(qa(700, 1500), e.token);
      }
      o && (e.transferDirty = !0);
      const l = s.filter((t) => r - (e.relistPending.get(String(t.id)) || r) > 18e4);
      if (l.length && a.length <= 5 && !Fs(e))
        return (
          Je(`${l.length} invendu(s) sans prix FUTBIN ni prix du marché depuis 3 min : relist au même prix.`),
          void (await Mi(e, s.length))
        );
      (s.length || a.length > 5) && (e.lastRelistAt = Date.now() - $s + 9e4);
    },
    Bi = async (e) => {
      if (Date.now() - e.lastFreeAttempt < 12e4 || Fs(e)) return !1;
      (e.lastFreeAttempt = Date.now()),
        Ge("Liste des transferts pleine : tentative de libérer de la place (vendus encaissés)…");
      const t = await Ii(e, { freeSpace: !0 });
      if (!t || !t.capacity || t.summary.total < t.capacity) return !1;
      const n = t.summary.total - t.cleared;
      return n < t.capacity && (Ke(`Place libérée (${n}/${t.capacity}) : le bot continue.`), !0);
    },
    Ti = async (e, { force: t = !1 } = {}) => {
      if (((e.cycles += 1), e.sellQueue.length && (await Si(e)), Fs(e))) return;
      if ((await yi(e, t), Fs(e))) return;
      const n = Math.max(1, v(he().transfer.checkEvery) || 8);
      (t || e.transferDirty || e.cycles % n == 0) && (await Ii(e)), Ce({ coins: m() });
    },
    Pi = { id: "unassigned", name: "Non attribués", sellMode: "global", sellPrice: 0, sellPercent: "" },
    Fi = async (e) => {
      const t = he(),
        n = t.sell.resumeUnassigned || "bot";
      if ("off" === n || "none" === t.sell.mode) return;
      const r = await (async () => {
        const e = Xr();
        if ("function" != typeof e.requestUnassignedItems)
          return {
            ok: !1,
            unavailable: !0,
            items: [],
            error: { code: 0, kind: "other", label: "non attribués indisponibles" },
          };
        try {
          const e = s();
          e && e.Item && "function" == typeof e.Item.setDirty && e.Item.setDirty(l("PURCHASED"));
        } catch (e) {}
        const t = await Yr("non attribués", () => e.requestUnassignedItems());
        return Object.assign(t, { items: t.ok ? ua(t.response) : [] });
      })();
      if (!r.ok) return void (r.unavailable || Je(`Non attribués illisibles : ${r.error.label}.`));
      const a = Q();
      let i = 0;
      const o = [];
      r.items.forEach((e) => {
        if (
          !((e, t) => {
            try {
              return !(!e || "function" != typeof e[t] || !e[t]());
            } catch (e) {
              return !1;
            }
          })(e, "isPlayer") ||
          !0 === e.untradeable ||
          e.concept
        )
          return;
        const t = ht(e.id),
          r = v(e.lastSalePrice),
          s = t ? t.buyPrice : "market" === n ? r : 0;
        if (!s) return void (i += 1);
        const l = (t && a.find((e) => e.id === t.filterId)) || (t && "scan" === t.filterId && sc.resumeFilter(t)) || Pi;
        o.push({ item: e, buyPrice: s, filter: l, name: ta(e), rating: ea(e) });
      }),
        o.length &&
          (o.forEach((t) => {
            ht(t.item.id) ||
              bt({ item: t.item, price: t.buyPrice, filter: t.filter, source: "non attribués", name: t.name }),
              wi(e, t);
          }),
          Ge(
            `${o.length} carte(s) achetée(s) retrouvée(s) dans les non attribués : remise(s) en vente.` +
              (i ? ` ${i} autre(s) carte(s) laissée(s) (packs ou achat inconnu).` : ""),
          ));
    },
    Di = async (e) => {
      if (he().bid.enabled) {
        const t = await pa();
        t.ok
          ? (t.items.forEach((t) => {
              const n = Zr(t);
              n && n.tradeId && !e.bids.has(String(n.tradeId)) && e.userWatched.add(String(n.tradeId));
            }),
            e.userWatched.size &&
              Ge(`${e.userWatched.size} carte(s) déjà dans ta liste de suivi : le bot n'y touchera pas.`))
          : await Ri(e, t.error, "watch", null, { quiet: !0 });
      }
      if (e.token.cancelled) return;
      if ((await Ii(e), !e.token.cancelled))
        try {
          await Fi(e);
        } catch (e) {
          Je(`Non attribués : ${Ze(e)}`);
        }
      const t = ne()
        .filter(re)
        .filter((e) => "futbin" === e.priceMode && W(e));
      t.length &&
        !e.token.cancelled &&
        (await qr(
          Promise.all(
            t.map((t) => {
              const n = W(t);
              Rs(e, n, Cs(t));
              return (mr(n, ks) ? Promise.resolve() : hr(n, Cs(t))).then(() => {
                const e = mr(n, ks, "buy");
                if (e) {
                  const r = cr(n),
                    a = r && null != r.updatedAgoSec ? Math.round(r.updatedAgoSec / 60) : null;
                  Ge(
                    `Prix FUTBIN ${t.name} : ${B(e)} → achat max ${B(qs(t))} (${t.futbinPercent} %${t.maxBuy ? `, plafond ${B(t.maxBuy)}` : ""})` +
                      (null != a ? ` · prix mis à jour par FUTBIN il y a ${a} min.` : "."),
                  );
                } else {
                  const e = cr(n);
                  Je(
                    `Prix FUTBIN de ${t.name} indisponible${e && "miss" === e.status ? " (carte introuvable sur FUTBIN)" : ""} : le filtre attend.`,
                  );
                }
              });
            }),
          ),
          25e3,
        ));
    },
    Ci = (e, t) => {
      const n =
        ((r = he().errors.stopCodes),
        new Set(
          String(r || "")
            .split(/[\s,;]+/)
            .map((e) => parseInt(e, 10))
            .filter((e) => Number.isFinite(e) && e > 0),
        ));
      var r;
      if (!t || !t.code || !n.has(t.code)) return !1;
      const a = (e.errorCounts.get(t.code) || 0) + 1;
      e.errorCounts.set(t.code, a);
      return (
        a >= Math.max(1, v(he().errors.maxConsecutiveFailures) || 3) &&
        (ei(e, `code d'erreur ${t.code} reçu ${a} fois`, { alert: !0 }), !0)
      );
    },
    qi = {
      buy: "achat",
      bid: "enchère",
      list: "mise en vente",
      move: "déplacement",
      watch: "liste de suivi",
      transfer: "liste des transferts",
      price: "recherche du prix du marché",
    },
    Ri = async (e, t, n, r, { quiet: a = !1 } = {}) => {
      if (!t || e.token.cancelled) return;
      if ((qe("errors"), Ci(e, t))) return;
      const s = r ? `${r} : ` : "";
      switch (t.kind) {
        case Rr:
          return void ei(e, "captcha EA : ouvre le web app, résous le captcha puis relance", { alert: !0 });
        case Ur:
          return void (
            Zs(e, "session EA expirée") || ei(e, "session EA expirée : reconnecte-toi au web app", { alert: !0 })
          );
        case Lr:
          return void ei(e, "compte bloqué par EA", { alert: !0 });
        case jr:
          return void ei(e, "marché des transferts verrouillé par EA (soft ban)", { alert: !0 });
        case Or:
        case zr:
          return void (e.finalizing ? ei(e, `${t.label} (${t.code})`, { alert: !0 }) : Ui(e, t));
        case Wr:
          return (e.fullStop = !0), void Je(`${s}${t.label}.`);
        case Hr:
          return void Je(`${s}coins insuffisants.`);
      }
      if ("search" !== n) a || Qe(`${s}${qi[n] || n} en échec (${t.label}).`);
      else {
        e.consecutiveFailures += 1;
        const n = Math.max(1, v(he().errors.maxConsecutiveFailures) || 3);
        e.consecutiveFailures >= n
          ? Zs(e, `${e.consecutiveFailures} recherches en échec d'affilée (${t.label})`) ||
            Ks(`${e.consecutiveFailures} recherches en échec d'affilée (${t.label})`, { alert: !0 })
          : Je(`Recherche en échec : ${t.label} (${e.consecutiveFailures}/${n}).`);
      }
    },
    Ui = (e, t) => {
      if (Ps(e)) return;
      e.cooldowns += 1;
      const n = he().errors,
        r = Math.max(0, v(n.maxCooldowns));
      if (e.cooldowns > r) return void Ks(`EA limite les requêtes (${t.code}) de façon répétée`, { alert: !0 });
      const a = Ra(n.cooldown, "M") || 300,
        s = Date.now() + 1e3 * a;
      Ts(e, s, "cooldown"),
        Je(
          `${t.label} (${t.code}) : pause de sécurité de ${a >= 90 ? `${Math.round(a / 60)} min` : `${Math.round(a)} s`} (${e.cooldowns}/${r}).`,
        ),
        Ta("fail", `⚠️ ${t.label} (${t.code}) : pause de sécurité`),
        e.paused || Ce({ status: Se, pauseUntil: s, nextSearchAt: s, waitStartedAt: Date.now() });
    },
    Li = (e) =>
      String(null == e ? "" : e)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;"),
    ji = (e, t) => (e ? e.querySelector(t) : null),
    Oi = (e, t) => (e ? Array.from(e.querySelectorAll(t)) : []),
    zi = (e, t) => {
      e && e.textContent !== String(t) && (e.textContent = String(t));
    },
    _i = (e, t) => {
      e && e.__utsHtml !== t && ((e.__utsHtml = t), (e.innerHTML = t));
    },
    Hi = (e, t, n) => {
      e && e.classList.contains(t) !== !!n && e.classList.toggle(t, !!n);
    },
    Wi = {},
    Vi = (e) => {
      const [t, n] = String(e).split(":");
      if ("s" === t)
        return ((e) =>
          String(e)
            .split(".")
            .reduce((e, t) => (null == e ? void 0 : e[t]), pe))(n);
      if ("f" === t) {
        const e = Y();
        if (!e) return;
        return Wi[n] ? Wi[n].read(e) : e[n];
      }
      return "r" === t ? X()[n] : void 0;
    },
    Gi = (e, t) => {
      const [n, r] = String(e).split(":");
      if ("s" === n) ge(r, t);
      else if ("f" === n) {
        const e = Y();
        e && ee(e.id, Wi[r] ? Wi[r].write(t, e) : { [r]: t });
      } else
        "r" === n &&
          ((a = { [r]: t }), (G = Object.assign({}, G, { rotation: Object.assign({}, G.rotation, a) })), K());
      var a;
    },
    Ki = (e) => (e ? `<p class="uts-hint">${e}</p>` : ""),
    Ji = (e) =>
      `class="uts-field${e.wide ? " is-wide" : ""}${e.key ? " is-key" : ""}"${e.showIf ? ` data-show-if="${Li(e.showIf)}"` : ""}`,
    Qi = (e, t) => `<section class="uts-section">${e ? `<h4>${e}</h4>` : ""}${t}</section>`,
    QAdv = (e, t) => `<details class="uts-section uts-adv"><summary>${e}</summary>${t}</details>`,
    Xi = (...e) => `<div class="uts-grid">${e.join("")}</div>`,
    Yi = (e) =>
      `\n  <div ${Ji(e)}>\n    <div class="uts-label"><span>${e.label}</span><em data-extra="${e.bind}"></em></div>\n    <div class="uts-price">\n      <button type="button" class="uts-step" data-step="-1" data-for="${e.bind}" aria-label="Diminuer d'un palier">−</button>\n      <input class="uts-input" data-bind="${e.bind}" data-kind="price" inputmode="text" autocomplete="off" placeholder="${Li(e.placeholder || "ex. 45000 ou 45k")}" aria-label="${Li(e.label)}" />\n      <button type="button" class="uts-step" data-step="1" data-for="${e.bind}" aria-label="Augmenter d'un palier">+</button>\n    </div>\n    ${Ki(e.hint)}\n  </div>`,
    Zi = (e) =>
      `\n  <div ${Ji(e)}>\n    <label class="uts-label"><span>${e.label}</span></label>\n    <input class="uts-input" data-bind="${e.bind}" data-kind="${e.float ? "float" : "int"}" inputmode="${e.float ? "decimal" : "numeric"}" autocomplete="off" placeholder="${Li(e.placeholder || "")}" aria-label="${Li(e.label)}"${null != e.min ? ` data-min="${e.min}"` : ""}${null != e.max ? ` data-max="${e.max}"` : ""} />\n    ${Ki(e.hint)}\n  </div>`,
    eo = (e) =>
      `\n  <div ${Ji(e)}>\n    <div class="uts-label"><span>${e.label}</span><em data-extra="${e.bind}"></em></div>\n    <input class="uts-input" data-bind="${e.bind}" data-kind="range" data-unit="${null == e.unit ? "" : e.unit}"${e.optional ? ' data-optional="1"' : ""} autocomplete="off" placeholder="${Li(e.placeholder || "")}" aria-label="${Li(e.label)}" />\n    ${Ki(e.hint)}\n  </div>`,
    to = (e) =>
      `\n  <div ${Ji(e)}>\n    <label class="uts-label"><span>${e.label}</span></label>\n    <input class="uts-input" data-bind="${e.bind}" data-kind="text" type="${e.secret ? "password" : "text"}" autocomplete="off" spellcheck="false" placeholder="${Li(e.placeholder || "")}" aria-label="${Li(e.label)}" />\n    ${Ki(e.hint)}\n  </div>`,
    no = (e) =>
      `\n  <div ${Ji(e)}>\n    <div class="uts-toggle-row">\n      <span class="uts-label"><span>${e.label}</span></span>\n      <button type="button" class="uts-switch" role="switch" aria-checked="false" data-bind="${e.bind}" data-kind="toggle" aria-label="${Li(e.label)}"></button>\n    </div>\n    ${Ki(e.hint)}\n  </div>`,
    ro = (e) =>
      `\n  <div ${Ji(e)}>\n    <label class="uts-label"><span>${e.label}</span></label>\n    <select class="uts-input" data-bind="${e.bind}" data-kind="select"${e.numeric ? ' data-numeric="1"' : ""} aria-label="${Li(e.label)}">\n      ${e.options.map(([e, t]) => `<option value="${Li(e)}">${Li(t)}</option>`).join("")}\n    </select>\n    ${Ki(e.hint)}\n  </div>`,
    ao = (e) => {
      const t = e.dataset.kind,
        n = e.value;
      if ("price" === t) return { ok: !0, value: A(w(n)) };
      if ("int" === t) {
        const t = parseFloat(String(n).replace(/\s/g, "").replace(",", "."));
        let r = Number.isFinite(t) ? Math.max(0, Math.round(t)) : 0;
        return (
          null != e.dataset.max && (r = Math.min(r, Number(e.dataset.max))),
          null != e.dataset.min && "" !== n && (r = Math.max(r, Number(e.dataset.min))),
          { ok: !0, value: r }
        );
      }
      if ("float" === t) {
        const e = parseFloat(String(n).replace(",", "."));
        return { ok: "" === n || Number.isFinite(e), value: Number.isFinite(e) ? e : 0 };
      }
      if ("range" === t) {
        const t = String(n).trim();
        return t ? { ok: Ca(t, e.dataset.unit || null), value: t } : { ok: !!e.dataset.optional, value: "" };
      }
      return { ok: !0, value: String(n) };
    },
    so = (e, t, n) => {
      const r = e.querySelector(`[data-extra="${t.dataset.bind}"]`);
      if (!r) return;
      const a = e.__utsExtras && e.__utsExtras[t.dataset.bind];
      if (a) r.textContent = a(n) || "";
      else if ("range" === t.dataset.kind)
        if (n)
          if (t.dataset.unit)
            r.textContent = ((e, t = "S") => {
              const n = Da(e, t);
              if (!n) return "—";
              const r = (e) =>
                e >= 3600
                  ? +(e / 3600).toFixed(2) + " h"
                  : e >= 60
                    ? +(e / 60).toFixed(1) + " min"
                    : +e.toFixed(1) + " s";
              return n.min === n.max ? r(n.min) : `${r(n.min)} à ${r(n.max)}`;
            })(n, t.dataset.unit);
          else {
            const e = Da(n, null);
            r.textContent = e
              ? e.min === e.max
                ? "" + +e.min.toFixed(2)
                : `${+e.min.toFixed(2)} à ${+e.max.toFixed(2)}`
              : "";
          }
        else r.textContent = "";
    },
    io = (e, t) => {
      e.classList.toggle("is-invalid", !t), e.setAttribute("aria-invalid", t ? "false" : "true");
    },
    oo = (e) => {
      Oi(e, "[data-show-if]").forEach((e) => {
        const t = !((e) => {
          const t = String(e || "").match(/^(.+?)(!=|=)(.*)$/);
          if (!t) return !0;
          const n = Vi(t[1]),
            r = String("boolean" == typeof n ? n : null == n ? "" : n),
            a = t[3].split("|").includes(r);
          return "=" === t[2] ? a : !a;
        })(e.dataset.showIf);
        e.hidden !== t && (e.hidden = t);
      });
    },
    lo = (e) => {
      oo(e),
        Oi(e, "[data-bind]").forEach((t) => {
          const n = Vi(t.dataset.bind);
          if ("toggle" === t.dataset.kind) {
            const e = !!n;
            return (
              t.getAttribute("aria-checked") !== String(e) && t.setAttribute("aria-checked", String(e)),
              void (t.textContent = e ? "Activé" : "Désactivé")
            );
          }
          if (t === document.activeElement) return void so(e, t, ao(t).value);
          const r = ((e, t) => {
            const n = e.dataset.kind;
            return "price" === n || "int" === n
              ? t
                ? String(t)
                : ""
              : "float" === n
                ? t || 0 === t
                  ? String(t)
                  : ""
                : null == t
                  ? ""
                  : String(t);
          })(t, n);
          t.value !== r && (t.value = r), io(t, !0), so(e, t, n);
        });
    },
    uo = (e, t = {}) => {
      if (((e.__utsExtras = Object.assign(e.__utsExtras || {}, t)), e.__utsFieldsBound)) return void lo(e);
      e.__utsFieldsBound = !0;
      const n = (t) => {
        const n = ao(t);
        io(t, n.ok), so(e, t, n.value), n.ok && Gi(t.dataset.bind, n.value);
      };
      e.addEventListener("input", (t) => {
        const n = t.target;
        if (!n || !n.dataset || !n.dataset.bind || "select" === n.dataset.kind) return;
        const r = ao(n);
        io(n, r.ok), so(e, n, r.value);
      }),
        e.addEventListener("change", (e) => {
          const t = e.target;
          t &&
            t.dataset &&
            t.dataset.bind &&
            ("select" !== t.dataset.kind ? n(t) : Gi(t.dataset.bind, t.dataset.numeric ? Number(t.value) : t.value));
        }),
        e.addEventListener("focusout", (t) => {
          const n = t.target;
          n && n.dataset && n.dataset.bind && "toggle" !== n.dataset.kind && setTimeout(() => lo(e), 0);
        }),
        e.addEventListener("keydown", (e) => {
          const t = e.target;
          "Enter" === e.key && t && t.dataset && t.dataset.bind && t.blur();
        }),
        e.addEventListener("click", (t) => {
          const r = t.target.closest && t.target.closest('[data-kind="toggle"]');
          if (r && e.contains(r)) return Gi(r.dataset.bind, !Vi(r.dataset.bind)), void lo(e);
          const a = t.target.closest && t.target.closest("[data-step]");
          if (a && e.contains(a)) {
            const t = e.querySelector(`[data-bind="${a.dataset.for}"]`);
            if (!t) return;
            const r = w(t.value),
              i = ((s = A(r) || r), Number(a.dataset.step) > 0 ? I(s || 0) : N(s || 0));
            (t.value = i ? String(i) : ""), n(t);
          }
          var s;
        }),
        lo(e);
    },
    co = 6e5,
    po = (e) => e && (Jr(e.kind) || e.kind === Or || e.kind === zr || e.kind === Wr),
    mo = async ({ token: e, includeExpired: t = !0, onProgress: n = () => {} }) => {
      const r = { total: 0, listed: 0, skipped: 0, noPrice: 0, stopped: "" },
        a = await ca();
      if (!a.ok) return (r.stopped = `liste des transferts indisponible (${a.error.label})`), r;
      const s = a.items.filter((e) =>
        ((e, t) => {
          if (
            !((e) =>
              ((e, t) => {
                try {
                  return !(!e || "function" != typeof e[t] || !e[t]());
                } catch (e) {
                  return !1;
                }
              })(e, "isPlayer"))(e)
          )
            return !1;
          const n = wa(e);
          return "sold" !== n && "selling" !== n && ("expired" !== n || t);
        })(e, t),
      );
      (r.total = s.length), n(r);
      const i = he().sell,
        o = Oa(i.duration);
      for (let t = 0; t < s.length; t += 1) {
        if (e.cancelled) {
          r.stopped = "arrêt demandé";
          break;
        }
        const a = s[t],
          l = ta(a),
          u = Number(a.definitionId) || 0;
        (r.current = l), n(r);
        let c = mr(u, co, "sell");
        c || (await qr(hr(u, { name: l, rating: ea(a) }), 25e3), (c = mr(u, co, "sell")));
        let d = 0,
          p = "";
        if (c) {
          const t = phCfg();
          let n = null;
          t.on && c >= t.min && t.min > 0 && (await qr(phAsk(u, { name: l, rating: ea(a) }), 2e4), (n = phSellPick(u, c, 0)));
          const r = n && n.avg ? n.base : c;
          (d = _a(r, i.futbinPercent).price), (p = n && n.avg ? `prix moyen ${B(r)}, actuel ${B(c)}` : `prix actuel ${B(c)}`);
        }
        else if ("off" !== rs()) {
          (r.current = `${l} (prix du marché…)`), n(r);
          const t = await ns(a, { token: e });
          if (t.ok)
            t.price &&
              ((d = as(t.price)),
              (p = `prix du marché ${B(t.price)}, ${t.count} annonce(s)`),
              (r.market = (r.market || 0) + 1));
          else if ((Je(`${l} : prix du marché illisible (${t.error ? t.error.label : "erreur"}).`), po(t.error))) {
            r.stopped = t.error.label;
            break;
          }
        }
        if (!d) {
          (r.noPrice += 1),
            (r.skipped += 1),
            Je(`${l} : ni prix FUTBIN ni annonce sur le marché, carte laissée telle quelle.`);
          continue;
        }
        const m = await Ga(a, d),
          f = await sa(a, m.start, m.buyNow, o);
        if (f.ok)
          (r.listed += 1),
            gt(a.id, m.buyNow),
            Ke(`Mis en vente : ${l} à ${B(m.buyNow)} (${p}).`),
            We({ type: "mise en vente FUTBIN", name: l, rating: ea(a), price: m.buyNow });
        else if (((r.skipped += 1), Je(`Mise en vente de ${l} refusée : ${f.error.label}.`), po(f.error))) {
          r.stopped = f.error.label;
          break;
        }
        n(r), t < s.length - 1 && (await Dr(qa(900, 1700), e));
      }
      return (r.current = ""), n(r), r;
    },
    fo = () =>
      Object.keys(oe)
        .map((e) => {
          const t = oe[e];
          return `<button type="button" class="uts-preset${he().timing.preset === e ? " is-active" : ""}" data-preset="${e}">\n        <b>${t.label}</b><small>${t.hint}</small>\n      </button>`;
        })
        .join(""),
    bo = (e) => new Date(e).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    ho = () => {
      const { transfer: e, transferError: t, transferLoading: n } = De();
      if (n)
        return "<p class=\"uts-empty\">Lecture de la liste des transferts… (réponse d'EA attendue jusqu'à 15 s)</p>";
      const r = t
        ? `<div class="uts-note is-warn" style="margin-bottom:8px">Lecture refusée à ${bo(t.at)} : ${Li(t.label)}${t.code ? ` (code ${t.code})` : ""}.${e ? " Chiffres ci-dessous : dernière lecture réussie." : ""}</div>`
        : "";
      if (!e) return `${r}<p class="uts-empty">Pas encore chargée : clique sur « Actualiser ».</p>`;
      const a = (e, t) => `<div>${e}<b>${t}</b></div>`;
      return `${r}<p class="uts-hint" style="margin:0 0 6px">Lue à ${e.at ? bo(e.at) : "—"}</p><div class="uts-stats-list">\n    ${a("En vente", e.active)}\n    ${a("Vendues", e.sold)}\n    ${a("Invendues", e.unsold)}\n    ${a("Disponibles", e.available)}\n    ${a("Occupation", `${e.total}${e.capacity ? ` / ${e.capacity}` : ""}`)}\n    ${a("Valeur vendue", B(e.soldValue))}\n  </div>${go(e)}`;
    },
    go = (e) => {
      if (!e.cards) return "";
      const t = ((e) => {
          const t = {
            activeBin: 0,
            activeNet: 0,
            activeBids: 0,
            withBids: 0,
            unsoldBin: 0,
            unsoldNet: 0,
            availableValue: 0,
            availableNet: 0,
            unpriced: 0,
            soldNet: 0,
          };
          return (
            (e.cards || []).forEach((e) => {
              if ("selling" === e.status)
                (t.activeBin += e.bin),
                  (t.activeNet += M(e.bin)),
                  e.bid && ((t.withBids += 1), (t.activeBids += e.bid));
              else if ("sold" === e.status) t.soldNet += M(e.bid);
              else {
                const n = ("expired" === e.status && e.bin) || mr(e.defId, 36e5) || 0;
                n
                  ? "expired" === e.status && e.bin
                    ? ((t.unsoldBin += n), (t.unsoldNet += M(n)))
                    : ((t.availableValue += n), (t.availableNet += M(n)))
                  : (t.unpriced += 1);
              }
            }),
            t
          );
        })(e),
        n = m() || De().coins || 0,
        r = t.activeNet + t.unsoldNet + t.availableNet,
        a = (e, t, n = "") => `<div>${e}<b>${t}</b>${n ? `<small>${n}</small>` : ""}</div>`,
        s = t.unsoldBin + t.availableValue;
      return `<div class="uts-stats-list is-value" style="margin-top:8px">\n    ${a("Valeur en vente", B(t.activeBin), `prix immédiat · net ${B(t.activeNet)}${t.withBids ? ` · ${t.withBids} avec enchère (${B(t.activeBids)})` : ""}`)}\n    ${a("Invendues + disponibles", B(s), `net ${B(t.unsoldNet + t.availableNet)}${t.unpriced ? ` · ${t.unpriced} sans prix, non comptée(s)` : ""}`)}\n    ${a("Coins actuels", n ? B(n) : "—", t.soldNet ? `dont ventes déjà créditées ${B(t.soldNet)}` : "")}\n    ${a("Solde après tout vendu", n ? B(n + r) : `+${B(r)}`, `+${B(r)} après taxe de 5 %`)}\n  </div>\n  <p class="uts-hint" style="margin:4px 0 0">En vente : au prix immédiat de l'annonce. Invendues : au prix de leur dernière annonce. Disponibles : au prix fut.gg / FUTBIN du moment.</p>`;
    },
    yo = (e, t) => {
      e.addEventListener("click", async (n) => {
        const r = n.target,
          a = r.closest("[data-preset]");
        if (a)
          return (
            ((e) => {
              const t = oe[e];
              t && (Object.keys(t.values).forEach((e) => ge(`timing.${e}`, t.values[e])), ge("timing.preset", e));
            })(a.dataset.preset),
            _i(ji(e, "[data-presets]"), fo()),
            void t()
          );
        if (r.closest("[data-hud-reset]")) return ge("ui.hudPos", null), void Ge("Badge remis en bas à droite.");
        if (r.closest("[data-cred-save]")) {
          const t = ji(e, "[data-cred-email]"),
            n = ji(e, "[data-cred-password]"),
            a = String((t && t.value) || "").trim(),
            s = String((n && n.value) || ""),
            i = ucGet();
          if (!a || !/@|^\+?\d{6,}$/.test(a)) return void _i(ji(e, "[data-cred-status]"), '<div class="uts-note is-warn" style="margin-top:8px">Indique l\'e-mail (ou le téléphone) du compte EA.</div>');
          if (!s && !(i && i.password && i.email === a)) return void _i(ji(e, "[data-cred-status]"), '<div class="uts-note is-warn" style="margin-top:8px">Indique le mot de passe.</div>');
          return ucSet({ email: a, password: s || i.password, savedAt: Date.now() })
            ? (n && (n.value = ""), t && (t.value = ""), j("signinTries", []), _i(ji(e, "[data-cred-status]"), usStatusHtml()), void Ge(`Identifiants EA enregistrés (${ucMask(a)}).`))
            : void _i(ji(e, "[data-cred-status]"), '<div class="uts-note is-warn" style="margin-top:8px">Stockage Tampermonkey indisponible : identifiants non enregistrés.</div>');
        }
        if (r.closest("[data-cred-clear]")) return ucSet(null), _i(ji(e, "[data-cred-status]"), usStatusHtml()), void Ge("Identifiants EA effacés.");
        const s = r.closest("[data-sound]");
        if (s) {
          const e = he().notify.sound;
          return e || ge("notify.sound", !0), Sa(s.dataset.sound), void (e || ge("notify.sound", !1));
        }
        if (r.closest("[data-notify-test]")) {
          const t = ji(e, "[data-notify-result]");
          t.textContent = "envoi…";
          const n = (await Ta("test", "🔔 Test UT Sniper : les notifications fonctionnent.")).filter(Boolean).length;
          return void (t.textContent = n ? `${n} canal(aux) OK` : "aucun canal configuré ou envoi refusé");
        }
        const i = r.closest("[data-transfer-action]");
        if (i) {
          if ("futbin-stop" === i.dataset.transferAction) return void ds();
          if (Is() && "refresh" !== i.dataset.transferAction)
            return void Je("Le bot gère déjà la liste des transferts : arrête-le pour agir manuellement.");
          if ("futbin" === i.dataset.transferAction) return void (await xo(e));
          (i.disabled = !0), Ce({ transferLoading: Date.now() }), _i(ji(e, "[data-transfer-stats]"), ho());
          try {
            await wo(i.dataset.transferAction);
          } catch (e) {
            Qe(`Liste des transferts : ${e && e.message ? e.message : e}`),
              Ce({ transferError: { label: e && e.message ? e.message : String(e), code: 0, at: Date.now() } });
          } finally {
            (i.disabled = !1), Ce({ transferLoading: 0 }), _i(ji(e, "[data-transfer-stats]"), ho());
          }
        }
      }),
        e.addEventListener("click", (e) => {
          e.target.closest &&
            e.target.closest('[data-bind="s:notify.desktop"]') &&
            setTimeout(async () => {
              if (!he().notify.desktop) return;
              "granted" !==
                (await (async () => {
                  try {
                    return "undefined" == typeof Notification
                      ? "unsupported"
                      : "granted" === Notification.permission || "denied" === Notification.permission
                        ? Notification.permission
                        : await Notification.requestPermission();
                  } catch (e) {
                    return "denied";
                  }
                })()) && (ge("notify.desktop", !1), Je("Notifications du navigateur refusées par Chrome."), t());
            }, 0);
        });
    },
    xo = async (e) => {
      const t = ji(e, "[data-transfer-futbin]"),
        n = ji(e, '[data-transfer-action="futbin"]'),
        r = ji(e, '[data-transfer-action="futbin-stop"]'),
        a = us("mise en vente FUTBIN");
      if (!a) {
        const e = ls();
        return void (t.innerHTML = `<div class="uts-note is-warn" style="margin-top:8px">Une autre tâche est en cours (${e ? e.label : "?"}).</div>`);
      }
      (n.disabled = !0), (r.hidden = !1);
      const s = (e) => {
        t.innerHTML = `<div class="uts-note" style="margin-top:8px">${e.listed} listée(s) sur ${e.total}${e.skipped ? ` · ${e.skipped} ignorée(s)` : ""}${e.current ? ` · en cours : ${e.current}` : ""}</div>`;
      };
      try {
        const i = await mo({ token: a.token, onProgress: s });
        s(i);
        const o =
          `${i.listed} carte(s) mise(s) en vente au prix FUTBIN sur ${i.total}` +
          (i.market ? ` · ${i.market} au prix du marché (pas de prix FUTBIN)` : "") +
          (i.noPrice ? ` · ${i.noPrice} sans aucun prix` : "") +
          (i.stopped ? ` · arrêt : ${i.stopped}` : "");
        (t.innerHTML = `<div class="uts-note${i.stopped ? " is-warn" : ""}" style="margin-top:8px">${o}.</div>`),
          Ge(`${o}.`);
      } finally {
        cs(a), (n.disabled = !1), (r.hidden = !0), await wo("refresh"), _i(ji(e, "[data-transfer-stats]"), ho());
      }
    },
    vo = (e) => {
      const t = ji(e, "[data-transfer-stats]");
      t && _i(t, ho());
    },
    wo = async (e) => {
      if ("refresh" !== e) {
        if ("relist" === e) {
          const e = await ma();
          e.ok ? Ke("Invendus relistés.") : Je(`Relist impossible : ${e.error.label}.`);
        }
        if ("clear" === e) {
          const e = await fa();
          e.ok
            ? (Ke("Cartes vendues retirées de la liste."), await ha())
            : Je(`Impossible de vider les vendus : ${e.error.label}.`);
        }
        await wo("refresh");
      } else {
        Ge("Lecture de la liste des transferts…");
        const e = await ca();
        if (e.ok) {
          const t = Aa(e.items);
          Ni(e.items),
            Ge(
              `Liste des transferts lue en ${e.latency} ms : ${t.total} carte(s) — ${t.active} en vente, ${t.sold} vendue(s), ${t.unsold} invendue(s), ${t.available} disponible(s). États EA : ${ka(e.items) || "—"} · cache EA : ${e.cache}` +
                (t.total ? "" : ` · réponse : ${e.shape || "vide"}`),
            ),
            Ce({ transfer: Object.assign({ capacity: ya("TRANSFER"), at: Date.now() }, t), transferError: null });
        } else
          Je(`Liste des transferts indisponible : ${e.error.label} (code ${e.error.code || "?"}).`),
            Ce({ transferError: { label: e.error.label, code: e.error.code, at: Date.now() } });
      }
    },
    $o = (e) => !(!e || "object" != typeof e || "function" != typeof e.getView),
    ko = (e) => {
      const t = (() => {
        try {
          const e = r("getAppMain")().getRootViewController().getPresentedViewController().getCurrentViewController();
          return e && "function" == typeof e.getCurrentController ? e.getCurrentController() : null;
        } catch (e) {
          return null;
        }
      })();
      if (!t) return null;
      const n = new Set(),
        a = [{ ctrl: t, depth: 0 }];
      for (; a.length; ) {
        const { ctrl: t, depth: r } = a.shift();
        if (!t || n.has(t)) continue;
        n.add(t);
        try {
          if (e(t)) return t;
        } catch (e) {}
        if (r >= 2) continue;
        let s = [];
        try {
          s = Object.keys(t);
        } catch (e) {}
        s.forEach((e) => {
          try {
            const n = t[e];
            $o(n)
              ? a.push({ ctrl: n, depth: r + 1 })
              : Array.isArray(n) && n.filter($o).forEach((e) => a.push({ ctrl: e, depth: r + 1 }));
          } catch (e) {}
        });
      }
      return null;
    },
    Ao = 3e5,
    So = (e, t, ...n) => {
      try {
        return e && "function" == typeof e[t] ? e[t](...n) : void 0;
      } catch (e) {
        return;
      }
    },
    Io = (e) => {
      try {
        const t = r("PlayerPosition"),
          n = t && t[e];
        return "string" == typeof n ? n : "";
      } catch (e) {
        return "";
      }
    },
    No = (e) => String(e || "").replace(/\D+/g, ""),
    Mo = (e) => (e && (e.displayName || So(e, "getDisplayName") || e.name)) || "",
    Eo = {
      GB: "GK",
      G: "GK",
      DC: "CB",
      DD: "RB",
      DG: "LB",
      DLD: "RWB",
      DLG: "LWB",
      MDC: "CDM",
      MC: "CM",
      MOC: "CAM",
      MD: "RM",
      MG: "LM",
      AD: "RW",
      AG: "LW",
      BU: "ST",
      AT: "CF",
      RCB: "CB",
      LCB: "CB",
      RDM: "CDM",
      LDM: "CDM",
      RCM: "CM",
      LCM: "CM",
      RAM: "CAM",
      LAM: "CAM",
      RS: "ST",
      LS: "ST",
    },
    Bo = (e) => {
      const t = String(e || "")
        .toUpperCase()
        .replace(/[^A-Z]/g, "");
      return Eo[t] || t;
    },
    To = (e, t) => {
      const n = e.item
        ? ((e) => {
            try {
              const t = e && e.possiblePositions;
              if (t && "number" == typeof t.length && t.length) return Array.from(t).map(Number);
              const n = Number(e && e.preferredPosition);
              return Number.isFinite(n) && n >= 0 ? [n] : null;
            } catch (e) {
              return null;
            }
          })(e.item)
        : null;
      if (n) return n.includes(t.generalPosition);
      const r = Bo(t.typeName),
        a = (e.player.positions || []).map(Bo).filter(Boolean);
      if (a.length && r) return a.includes(r);
      const s = Bo(e.player.position);
      return !s || !r || r === s;
    },
    Po = (e, t) => {
      const n = e.filter((e) => !e.brick),
        r = t.map((e) =>
          ((e, t) => {
            const n = Bo(e.player.slotPosition);
            if (n) {
              const e = t.filter((e) => Bo(e.typeName) === n);
              if (e.length) return e.map((e) => e.index);
            }
            return t.filter((t) => To(e, t)).map((e) => e.index);
          })(e, n),
        ),
        a = new Map(),
        s = (e, t) => {
          const n = r[e],
            i = n.find((e) => !a.has(e) && !t.has(e));
          if (void 0 !== i) return t.add(i), a.set(i, e), !0;
          for (const r of n) if (!t.has(r) && (t.add(r), s(a.get(r), t))) return a.set(r, e), !0;
          return !1;
        };
      t.forEach((e, t) => s(t, new Set()));
      const i = t.map(() => -1);
      a.forEach((e, t) => {
        i[e] = t;
      });
      const o = n.map((e) => e.index).filter((e) => !a.has(e));
      return (
        i.forEach((e, t) => {
          e < 0 && o.length && (i[t] = o.shift());
        }),
        i
      );
    },
    Fo = async (e, t = new Map()) => {
      const n = Array.from(new Set(e.map(Number).filter(Boolean))),
        r = new Map(),
        s = [],
        o = (e, a) => {
          const s = Number(e && e.definitionId) || 0;
          if (!s || !n.includes(s) || So(e, "isLimitedUse")) return;
          const i = t.get(s) || 0;
          if (i && Number(e.rating) && Number(e.rating) < i) return;
          const o = { item: e, source: a };
          ((e, t) => {
            if (!t) return !0;
            const n = (e) => (e.item.tradable ? 2 : 0) + ("stockage" === e.source ? 0 : 1);
            return n(e) < n(t);
          })(o, r.get(s)) && r.set(s, o);
        };
      if (!n.length) return { found: r, errors: s };
      const l = await ((e) => ba("club", (e) => a().Club.search(e), e))(n);
      l.ok ? l.items.forEach((e) => o(e, "club")) : l.error && s.push(l.error);
      const u = await ((e) => {
        const t = i();
        return t && "function" == typeof t.searchStorageItems
          ? ba("stockage", (e) => t.searchStorageItems(e), e)
          : Promise.resolve({ ok: !0, items: [] });
      })(n);
      return u.ok ? u.items.forEach((e) => o(e, "stockage")) : u.error && s.push(u.error), { found: r, errors: s };
    },
    Do = (e, t = "display") => mr(e.player.eaId, Ao, t),
    Co = (e) => {
      if (e.manual) return A(e.maxPrice);
      const t = Do(e, "buy");
      if (!t) return 0;
      const n = Math.max(0, Math.min(50, Number(he().sbc.margin) || 0)),
        r = A((t * (100 + n)) / 100);
      return n > 0 && r <= t ? I(t) : r;
    },
    qo = (e) => Do(e) || v(e.player.price) || 0,
    Ro = async (e, t) => {
      const n = ((e) => {
        if (!e) return null;
        const t = e._challenge || null,
          n = e._squad || (t && t.squad) || null;
        return t && n && "function" == typeof n.getSlot ? { ctrl: e, challenge: t, squad: n } : null;
      })(e);
      if (!n) return { ok: !1, message: "Ouvre l'équipe du défi (écran avec le terrain) avant d'importer." };
      const r = await Un(t);
      if (!r.ok)
        return r.invalid
          ? { ok: !1, message: "Colle un lien futbin.com (page de la solution / de l'équipe)." }
          : r.blocked
            ? {
                ok: !1,
                message: "FUTBIN bloque la requête (Cloudflare) : ouvre futbin.com dans un onglet puis réessaie.",
              }
            : r.empty
              ? { ok: !1, message: "Aucun joueur trouvé sur cette page FUTBIN (lien de solution ou d'équipe attendu)." }
              : r.notFound
                ? { ok: !1, message: "Page FUTBIN introuvable (404)." }
                : { ok: !1, message: `FUTBIN ne répond pas${r.status ? ` (${r.status})` : ""}.` };
      const a = r.squad,
        i = a.players.filter((e) => e.eaId).slice(0, 11);
      if (!i.length) return { ok: !1, message: "Les cartes de cette page FUTBIN n'ont pas pu être identifiées." };
      const o = ir();
      i.forEach((e) => {
        e.prices && (e.price = e.prices[o] || 0),
          ((e, { price: t, platform: n, link: r }) => {
            const a = Number(e) || 0;
            if (!a) return;
            if (
              (r &&
                r.futbinId &&
                (!Vn[a] || Vn[a].miss) &&
                ((Vn[a] = {
                  futbinId: r.futbinId,
                  url: jt(r.url),
                  name: r.name || "",
                  rating: r.rating || 0,
                  at: Date.now(),
                }),
                ur()),
              !Rt(Number(t)) || n !== ir())
            )
              return;
            const s = kr(a);
            if (s.fetchedAt && Date.now() - s.fetchedAt < 3e4 && s.platform === n) return;
            const i = Vn[a] && !Vn[a].miss ? Vn[a] : { url: s.url || "", name: s.name || "" };
            Nr(a, s, { price: Number(t), prices: [Number(t)], updatedAgoSec: null }, i, n);
          })(e.eaId, {
            price: e.price,
            platform: e.prices ? o : "",
            link: e.futbinId ? { futbinId: e.futbinId, url: e.url, name: e.name, rating: e.rating } : null,
          });
      });
      const l = new Map(i.filter((e) => e.rating).map((e) => [e.eaId, e.rating])),
        u = await Fo(
          i.map((e) => e.eaId),
          l,
        ),
        c = ((e) => {
          if (!e) return null;
          try {
            const t = s() && s().Squad,
              n = t && "function" == typeof t.getFormations ? Array.from(t.getFormations()) : [];
            return n.find((t) => No(Mo(t)) === e) || n.find((t) => No(t.name) === e) || null;
          } catch (e) {
            return null;
          }
        })(a.formationKey),
        d = {
          ctx: n,
          url: t,
          via: r.via,
          source: a.source || "",
          challengeName: a.challengeName || "",
          futbinFormation: a.formation || "",
          formation: c,
          entries: i.map((e) => {
            const t = u.found.get(e.eaId);
            return {
              player: e,
              item: t ? t.item : null,
              source: t ? t.source : null,
              state: t ? "owned" : "missing",
              slot: -1,
              manual: !1,
              maxPrice: 0,
              boughtPrice: 0,
              note: "",
            };
          }),
          ownedErrors: u.errors,
          untrack: [],
        };
      return (
        d.entries.forEach((e) => {
          const t = { name: e.player.name, rating: e.player.rating };
          "missing" === e.state
            ? d.untrack.push(br(e.player.eaId, t, "hot"))
            : mr(e.player.eaId, Ao) || hr(e.player.eaId, t);
        }),
        Lo(d),
        { ok: !0, session: d }
      );
    },
    Uo = (e) => {
      e && e.untrack && (e.untrack.forEach((e) => e()), (e.untrack = []));
    },
    Lo = (e) => {
      const { slots: t } = ((e, t) => {
        const n = t || So(e, "getFormation") || null,
          r = [];
        for (let t = 0; t < 11; t += 1) {
          const a = So(e, "getSlot", t);
          if (!a) continue;
          const s = n ? So(n, "getPosition", t) : null,
            i = a.item || null,
            o = !!So(a, "isValid"),
            l = s && null != s.typeId ? Number(s.typeId) : Number(a.generalPosition);
          r.push({
            index: t,
            brick: !!So(a, "isBrick"),
            generalPosition: Number.isFinite(l) ? l : -1,
            typeName: String((s && s.typeName) || a.generalPositionName || Io(l) || ""),
            filled: o,
            definitionId: (o && i && Number(i.definitionId)) || 0,
          });
        }
        return { formation: n, slots: r };
      })(e.ctx.squad, e.formation);
      e.slots = t;
      const n = Po(t, e.entries);
      return (
        e.entries.forEach((e, r) => {
          e.slot = n[r];
          const a = t.find((t) => t.index === e.slot);
          e.slotLabel = a ? a.typeName : "";
        }),
        e
      );
    },
    jo = (e) => {
      const t = e.entries.filter((e) => "missing" === e.state || "failed" === e.state),
        n = t.reduce((e, t) => e + (Co(t) || 0), 0),
        r = t.filter((e) => !Co(e)).length;
      return {
        placed: e.entries.filter((e) => e.item).length,
        total: e.entries.length,
        missing: t.length,
        budget: n,
        unknown: r,
        coins: m(),
      };
    },
    Oo = async (e) => {
      const { squad: t } = e.ctx;
      try {
        const n = So(t, "getFormation");
        !e.formation || (n && n.id === e.formation.id) || t.setFormation(e.formation), Lo(e);
        const r = new Array(23).fill(null),
          a = new Set();
        e.entries.forEach((e) => {
          e.item && e.slot >= 0 && ((r[e.slot] = e.item), a.add(e.slot));
        }),
          e.slots
            .filter((e) => !e.brick && e.filled && !a.has(e.index))
            .forEach((e) => So(t, "removeItemFromSlot", e.index)),
          t.setPlayers(b(r), !0);
      } catch (e) {
        return { ok: !1, message: `Placement impossible : ${Ze(e)}` };
      }
      const n = await (async (e) => {
        const t = a();
        if (!t || !t.SBC || "function" != typeof t.SBC.saveChallenge) return { success: !1, status: -1 };
        const n = await Cr(t.SBC.saveChallenge(e.challenge), 15e3);
        if (n && n.success)
          try {
            e.ctrl.getView().updateChallenge(e.challenge);
          } catch (e) {}
        return n;
      })(e.ctx);
      if (!n || !n.success) {
        const e = (n && ((n.error && n.error.code) || n.status)) || "";
        return { ok: !1, message: `Équipe placée mais non enregistrée par EA${e ? ` (${e})` : ""}.` };
      }
      return { ok: !0 };
    },
    zo = {
      [Rr]: "captcha EA : résous-le dans le web app puis relance",
      [Ur]: "session EA expirée : reconnecte-toi",
      [Lr]: "compte bloqué par EA",
      [jr]: "marché des transferts verrouillé par EA",
      [Or]: "EA limite les requêtes : attends quelques minutes avant de relancer",
      [zr]: "EA bloque temporairement les requêtes : attends quelques minutes",
      [Hr]: "coins insuffisants",
    },
    _o = (e) => e && (Jr(e.kind) || e.kind === Or || e.kind === zr || e.kind === Hr),
    Ho = (e, t, n) =>
      e
        .map((e) => {
          const t = Zr(e);
          return { item: e, bin: t ? v(t.buyNowPrice) : 0, auction: t };
        })
        .filter(
          (e) =>
            e.auction &&
            !e.auction.tradeOwner &&
            Number(e.item.definitionId) === t.player.eaId &&
            e.bin > 0 &&
            e.bin <= n,
        )
        .sort((e, t) => e.bin - t.bin || (Number(t.auction.expires) || 0) - (Number(e.auction.expires) || 0)),
    Wo = async (e, t, n) => {
      const r = he(),
        a = Math.max(1, Math.min(30, v(r.sbc.triesPerPlayer) || 6));
      for (let s = 0; s < a && !t.cancelled; s += 1) {
        const i = Co(e),
          o = e.frozenMax ? (i ? Math.min(e.frozenMax, i) : e.frozenMax) : i;
        if (!o) return (e.note = "prix FUTBIN inconnu : indique un prix max"), { ok: !1 };
        (e.note = `recherche ${s + 1}/${a} ≤ ${B(o)}`), n(e);
        const l = H({ name: e.player.name, definitionId: e.player.eaId, maxBuy: o }),
          u = ie(r.timing.cacheBuster, s, { maxBuy: o, minBuy: 0, maxBid: 0, cap: r.timing.cacheBusterMax }),
          c = await ra(se(l, { maxBuy: o, minBuy: u.minBuy, maxBid: u.maxBid, minBid: u.minBid }), 1);
        if (t.cancelled) return { ok: !1 };
        if (c.ok)
          for (const t of Ho(c.items, e, o).slice(0, 2)) {
            const r = m();
            if (r && r < t.bin) return { ok: !1, fatal: { kind: Hr, code: 470, label: "coins insuffisants" } };
            const a = await aa(t.item, t.bin);
            if (a.ok) return { ok: !0, item: t.item, price: t.bin };
            if (_o(a.error)) return { ok: !1, fatal: a.error };
            if (a.error.kind !== _r) {
              e.note = `achat refusé (${a.error.label})`;
              break;
            }
            (e.note = "raté (déjà achetée), on continue…"), n(e);
          }
        else {
          if (_o(c.error)) return { ok: !1, fatal: c.error };
          e.note = `recherche refusée (${c.error.label})`;
        }
        s < a - 1 && (await Dr(1e3 * (Ra(r.sbc.wait, "S") || 4), t));
      }
      return { ok: !1 };
    },
    Vo = (e) => {
      const t = cr(e.player.eaId),
        n = e.player.price ? "page FUTBIN, indicatif" : "";
      if (!t || !t.fetchedAt || !Do(e))
        return t && "miss" === t.status
          ? n
            ? `${n} · carte introuvable`
            : "carte introuvable sur FUTBIN"
          : !t || ("error" !== t.status && "paused" !== t.status)
            ? n || "prix en cours de lecture…"
            : n
              ? `${n} · FUTBIN ne répond pas`
              : "FUTBIN ne répond pas";
      const r = Math.max(0, Math.round((Date.now() - t.fetchedAt) / 1e3));
      return r < 60 ? `il y a ${r} s` : `il y a ${Math.round(r / 60)} min`;
    };
  let Go = null,
    Ko = null,
    Jo = null,
    Qo = null,
    Xo = !1,
    Yo = null,
    Zo = null;
  const el = new Map(),
    tl = { owned: "Dans ton club", missing: "À acheter", searching: "Recherche…", bought: "Acheté", failed: "Échec" },
    nl = (e) => {
      try {
        if (!e || !e._challenge) return !1;
        const t = e.getView().getRootElement();
        return !(!t || !t.isConnected);
      } catch (e) {
        return !1;
      }
    },
    rl = (e) => {
      try {
        return String(e._challenge.id);
      } catch (e) {
        return "";
      }
    },
    al = () => {
      const e = ko((e) => !!e._challenge);
      return !!nl(e) && ((Go = e), dl(), !0);
    },
    sl = (e, t = "") => {
      if (!Ko) return;
      const n = ji(Ko, "[data-sbc-status]");
      (n.textContent = e), (n.dataset.kind = t);
    },
    il = (e, t) => {
      const n = "missing" === e.state || "failed" === e.state,
        r = qo(e),
        a = Co(Object.assign({}, e, { manual: !1 })),
        s = e.player,
        i = s.url ? ` <a href="${Li(s.url)}" target="_blank" rel="noopener" title="Page FUTBIN">↗</a>` : "";
      return `<tr data-sbc-row="${t}" class="is-${e.state}">\n    <td class="uts-sbc-pos">${Li(e.slotLabel || s.position || "—")}</td>\n    <td><b>${Li(s.name || `#${s.eaId}`)}</b> <span class="uts-sbc-rating">${s.rating || ""}</span>${i}\n      <small data-sbc-note>${Li(e.note || (e.source && "owned" === e.state ? e.source : ""))}</small></td>\n    <td data-sbc-state>${tl[e.state] || e.state}</td>\n    <td class="is-num"><span data-sbc-price>${r ? B(r) : "—"}</span><small data-sbc-age>${Li(Vo(e))}</small></td>\n    <td class="is-num">${n ? `<input class="uts-sbc-max" data-sbc-max="${t}" inputmode="text" autocomplete="off" value="${e.manual ? e.maxPrice : ""}" placeholder="${a || "à saisir"}" aria-label="Prix max pour ${Li(s.name)}" />` : e.boughtPrice ? B(e.boughtPrice) : ""}</td>\n  </tr>`;
    },
    ol = () => {
      if (!Ko) return;
      const e = ji(Ko, "[data-sbc-body]");
      if (!Jo) return void (e.innerHTML = "");
      const t = Jo.formation
          ? `Formation ${Li(Jo.futbinFormation || Mo(Jo.formation))} → ${Li(Mo(Jo.formation))}`
          : Jo.futbinFormation
            ? `Formation FUTBIN ${Li(Jo.futbinFormation)} introuvable : formation actuelle conservée`
            : "Formation actuelle conservée",
        n = Jo.challengeName ? `Solution FUTBIN « ${Li(Jo.challengeName)} » · ` : "";
      (e.innerHTML = `<p class="uts-sbc-meta">${n}${t} · ${Jo.entries.length} joueur(s) · lu via ${"iframe" === Jo.via ? "page FUTBIN cachée" : "requête directe"}</p>\n    <table class="uts-sbc-table">\n      <thead><tr><th>Poste</th><th>Joueur</th><th>Statut</th><th class="is-num">FUTBIN</th><th class="is-num">Max</th></tr></thead>\n      <tbody>${Jo.entries.map(il).join("")}</tbody>\n    </table>`),
        ul();
    },
    ll = (e) => {
      if (!Ko || !Jo) return;
      const t = ji(Ko, `[data-sbc-row="${e}"]`),
        n = Jo.entries[e];
      if (!t || !n) return;
      const r = ji(t, "[data-sbc-max]");
      if (!!r !== ("missing" === n.state || "failed" === n.state)) {
        const r = document.createElement("tbody");
        return (r.innerHTML = il(n, e)), t.replaceWith(r.firstElementChild), void ul();
      }
      (t.className = `is-${n.state}`),
        (ji(t, "[data-sbc-state]").textContent = tl[n.state] || n.state),
        (ji(t, "[data-sbc-note]").textContent = n.note || (n.source && "owned" === n.state ? n.source : ""));
      const a = qo(n);
      if (
        ((ji(t, "[data-sbc-price]").textContent = a ? B(a) : "—"),
        (ji(t, "[data-sbc-age]").textContent = Vo(n)),
        r && document.activeElement !== r)
      ) {
        const e = Co(Object.assign({}, n, { manual: !1 }));
        r.placeholder = e ? String(e) : "à saisir";
      }
      ul();
    },
    ul = () => {
      if (!Ko) return;
      const e = ji(Ko, "[data-sbc-summary]"),
        t = ji(Ko, "[data-sbc-apply]"),
        n = ji(Ko, "[data-sbc-buy]"),
        r = ji(Ko, "[data-sbc-stop]");
      if (!Jo) return (e.textContent = ""), (t.disabled = !0), void (n.disabled = !0);
      const a = jo(Jo);
      (e.innerHTML =
        `<b>${a.placed}/${a.total}</b> disponibles · <b>${a.missing}</b> à acheter` +
        (a.missing ? ` · budget max <b>${B(a.budget)}</b>${a.unknown ? ` (+${a.unknown} sans prix)` : ""}` : "") +
        (a.coins ? ` · tu as ${B(a.coins)}` : "")),
        e.classList.toggle("is-short", !!(a.coins && a.budget > a.coins));
      const s = !!Qo;
      (t.disabled = s), (n.disabled = s || !a.missing), (r.hidden = !s), (ji(Ko, "[data-sbc-load]").disabled = s);
    },
    cl = () => {
      Qo
        ? sl("Achat en cours : clique sur Stop avant de fermer.", "warn")
        : (Ko && (Ko.remove(), (Ko = null)), Uo(Jo), (Jo = null), Yo && (Yo(), (Yo = null)));
    },
    dl = () => {
      if (Ko) return;
      const e = Go;
      if (!nl(e)) return;
      var t;
      ku(),
        (Ko = document.createElement("div")),
        (Ko.id = "uts-sbc"),
        setTimeout(() => { try { utsApplyTheme(); } catch (e) {} }, 0),
        (Ko.innerHTML =
          ((t = e._challenge && e._challenge.name),
          `\n  <div class="uts-sbc-backdrop" data-sbc-close></div>\n  <div class="uts-sbc-dialog" role="dialog" aria-modal="true" aria-label="Solution FUTBIN">\n    <header class="uts-sbc-head">\n      <div><strong>⚡ Solution FUTBIN</strong><small>${Li(t || "Défi")}</small></div>\n      <button type="button" class="uts-sbc-x" data-sbc-close aria-label="Fermer">×</button>\n    </header>\n    <div class="uts-sbc-url">\n      <input type="url" data-sbc-url placeholder="https://www.futbin.com/27/squad/…" autocomplete="off" spellcheck="false" aria-label="Lien FUTBIN" />\n      <button type="button" class="uts-sbc-btn is-primary" data-sbc-load>Charger</button>\n    </div>\n    <p class="uts-sbc-status" data-sbc-status>Colle le lien FUTBIN d'une solution de ce défi (page de l'équipe), puis « Charger ».</p>\n    <div class="uts-sbc-body" data-sbc-body></div>\n    <footer class="uts-sbc-foot">\n      <span class="uts-sbc-summary" data-sbc-summary></span>\n      <button type="button" class="uts-sbc-btn" data-sbc-apply disabled>Placer dans l'équipe</button>\n      <button type="button" class="uts-sbc-btn is-primary" data-sbc-buy disabled>Acheter les manquants</button>\n      <button type="button" class="uts-sbc-btn is-danger" data-sbc-stop hidden>Stop</button>\n    </footer>\n  </div>`)),
        ["pointerdown", "mousedown", "touchstart", "touchend", "mouseup", "pointerup", "keydown", "keyup"].forEach(
          (e) => Ko.addEventListener(e, (e) => e.stopPropagation()),
        ),
        Ko.addEventListener("click", fl),
        Ko.addEventListener("change", bl),
        Ko.addEventListener("keydown", (e) => {
          "Escape" === e.key
            ? cl()
            : "Enter" === e.key && e.target.matches("[data-sbc-url]")
              ? pl()
              : "Enter" === e.key && e.target.matches("[data-sbc-max]") && e.target.blur();
        }),
        document.body.appendChild(Ko),
        (Ko.__ctrl = e);
      const n = el.get(rl(e)),
        r = ji(Ko, "[data-sbc-url]");
      n && (r.value = n),
        r.focus(),
        (Yo = lr(() => {
          Zo ||
            (Zo = setTimeout(() => {
              (Zo = null), Jo && Jo.entries.forEach((e, t) => ll(t));
            }, 250));
        }));
    },
    pl = async () => {
      if (!Ko || Qo || Xo) return;
      const e = ji(Ko, "[data-sbc-url]").value.trim();
      if (!e) return void sl("Colle d'abord un lien FUTBIN.", "warn");
      const t = Ko.__ctrl;
      el.set(rl(t), e),
        Uo(Jo),
        (Jo = null),
        ol(),
        sl("Lecture de la page FUTBIN et recherche dans ton club…"),
        (ji(Ko, "[data-sbc-load]").disabled = !0),
        (Xo = !0);
      try {
        const n = await Ro(t, e);
        if (!Ko) return void (n.session && Uo(n.session));
        if (!n.ok) return void sl(n.message, "error");
        if (((Jo = n.session), ol(), Jo.ownedErrors.length))
          return void sl(
            `Recherche dans le club incomplète (${Jo.ownedErrors[0].label}) : vérifie la liste puis clique sur « Placer dans l'équipe ».`,
            "warn",
          );
        const r = (Jo.slots || []).filter((e) => !e.brick).length;
        if (!("json" === Jo.source || Jo.entries.length >= Math.min(11, r || 11)))
          return void sl(
            `Seulement ${Jo.entries.length} joueur(s) lus sur la page FUTBIN : vérifie la liste puis clique sur « Placer dans l'équipe ».`,
            "warn",
          );
        sl("Placement des joueurs de ton club dans l'équipe…");
        const a = await Oo(Jo);
        if (!Ko) return;
        ol();
        const s = jo(Jo);
        a.ok
          ? sl(
              s.missing
                ? `Équipe remplie : ${s.placed}/${s.total} joueurs placés. Vérifie les prix max des ${s.missing} manquant(s) puis « Acheter les manquants ».`
                : "Équipe remplie avec tes joueurs. Vérifie les exigences puis envoie le défi toi-même.",
              "ok",
            )
          : sl(a.message, "error");
      } catch (e) {
        sl(`Erreur : ${Ze(e)}`, "error");
      } finally {
        (Xo = !1), Ko && ((ji(Ko, "[data-sbc-load]").disabled = !1), ul());
      }
    },
    ml = async () => {
      if (!Jo || Qo) return;
      if (Is()) return void sl("Arrête d'abord le bot (panneau UT Sniper) : un seul automatisme à la fois.", "warn");
      const e = jo(Jo);
      if (e.unknown)
        return void sl(
          "Certains manquants n'ont pas de prix FUTBIN en direct : indique un prix max pour chacun (champ « à saisir »).",
          "warn",
        );
      if (e.coins && e.budget > e.coins)
        return void sl(
          `Budget max ${B(e.budget)} supérieur à tes coins (${B(e.coins)}) : baisse des prix max ou libère des coins.`,
          "warn",
        );
      const t = us("achat DCE");
      if (!t) {
        const e = ls();
        return void sl(`Une autre tâche est en cours (${e ? e.label : "?"}).`, "warn");
      }
      let n;
      (Qo = t),
        ul(),
        sl("Achat des joueurs manquants… (tu peux arrêter à tout moment)"),
        Ge(`DCE : achat de ${e.missing} joueur(s) manquant(s), budget max ${B(e.budget)}.`);
      try {
        await Oo(Jo),
          ol(),
          (n = await (async (e, { token: t, onUpdate: n = () => {} }) => {
            const r = { bought: 0, spent: 0, failed: 0, stopped: "" },
              a = e.entries.filter((e) => "missing" === e.state || "failed" === e.state);
            a.forEach((e) => {
              e.frozenMax = Co(e);
            });
            for (let s = 0; s < a.length; s += 1) {
              const i = a[s];
              if (t.cancelled) {
                r.stopped = "arrêt demandé";
                break;
              }
              let o;
              (i.state = "searching"), n(i);
              try {
                o = await Wo(i, t, n);
              } catch (e) {
                (o = { ok: !1 }), (i.note = Ze(e));
              }
              if (o.fatal) {
                (i.state = "failed"),
                  (i.note = zo[o.fatal.kind] || o.fatal.label),
                  (r.stopped = i.note),
                  n(i),
                  Qe(`Achat DCE arrêté : ${i.note}.`);
                break;
              }
              if (!o.ok) {
                (i.state = t.cancelled ? "missing" : "failed"),
                  t.cancelled ||
                    ((i.note = i.note && /inconnu/.test(i.note) ? i.note : "aucune offre sous ton prix max"),
                    (r.failed += 1)),
                  n(i);
                continue;
              }
              (r.bought += 1),
                (r.spent += o.price),
                (i.boughtPrice = o.price),
                Xe(`DCE : ${i.player.name} ${i.player.rating || ""} acheté ${B(o.price)}.`),
                We({ type: "achat DCE", name: i.player.name, rating: i.player.rating, price: o.price, filter: "DCE" }),
                Ce({ coins: m() });
              const l = await ia(o.item, "CLUB");
              l.ok || Je(`${i.player.name} acheté mais pas envoyé au club (${l.error.label}) : place-le à la main.`),
                (i.item = o.item),
                (i.source = "acheté"),
                (i.state = "bought"),
                (i.note = `acheté ${B(o.price)}`),
                n(i);
              const u = await Oo(e);
              u.ok || ((i.note += ` · ${u.message}`), n(i)),
                s < a.length - 1 && !t.cancelled && (await Dr(1e3 * (Ra(he().sbc.wait, "S") || 4), t));
            }
            return r;
          })(Jo, { token: t.token, onUpdate: (e) => ll(Jo.entries.indexOf(e)) }));
      } catch (e) {
        n = { bought: 0, spent: 0, failed: 0, stopped: Ze(e) };
      } finally {
        cs(t), (Qo = null);
      }
      if (!Ko) return;
      ol();
      const r =
        `${n.bought} acheté(s) pour ${B(n.spent)}` +
        (n.failed ? ` · ${n.failed} non trouvé(s) sous ton prix max` : "") +
        (n.stopped ? ` · arrêt : ${n.stopped}` : "") +
        ". Vérifie l'équipe puis envoie le défi toi-même.";
      sl(r, n.stopped || n.failed ? "warn" : "ok"), Ge(`DCE terminé : ${r}`);
    };
  function fl(e) {
    const t = e.target;
    t.closest("[data-sbc-close]")
      ? cl()
      : t.closest("[data-sbc-load]")
        ? pl()
        : t.closest("[data-sbc-apply]")
          ? (async () => {
              if (!Jo || Qo) return;
              sl("Placement des joueurs et enregistrement du défi…");
              const e = await Oo(Jo);
              Ko &&
                (ol(),
                sl(
                  e.ok ? "Équipe enregistrée. Vérifie les exigences puis envoie le défi toi-même." : e.message,
                  e.ok ? "ok" : "error",
                ));
            })()
          : t.closest("[data-sbc-buy]")
            ? ml()
            : t.closest("[data-sbc-stop]") && (ds(), sl("Arrêt demandé : fin de la requête en cours…", "warn"));
  }
  function bl(e) {
    const t = e.target.closest("[data-sbc-max]");
    if (!t || !Jo) return;
    const n = Jo.entries[Number(t.dataset.sbcMax)];
    if (!n) return;
    const r = A(w(t.value));
    (n.manual = r > 0), (n.maxPrice = r), (t.value = r ? String(r) : ""), ul();
  }
  const hl = { definitionId: 231747, name: "Mbappé", rating: 0 },
    gl = { idle: "prêt", fetching: "lecture en cours", queued: "file d'attente", blocked: "ralenti (FUTBIN bloque)" },
    yl = (e) => {
      if (!e) return "jamais";
      const t = Math.max(0, Math.round((Date.now() - e) / 1e3));
      return t < 60 ? `il y a ${t} s` : `il y a ${Math.round(t / 60)} min`;
    },
    xl = () => {
      const e = Object.assign({ queue: Jn.size, tracked: Kn.size }, Zn),
        t = (e, t) => `<div>${e}<b>${t}</b></div>`,
        n = e.blockedUntil > Date.now();
      return `<div class="uts-stats-list">\n      ${t("État", Li(gl[e.state] || e.state))}\n      ${t("Plateforme", "pc" === ir() ? "PC" : "Console")}\n      ${t("Cartes suivies", e.tracked)}\n      ${t("En attente", e.queue)}\n      ${t("Dernier prix lu", yl(e.lastSuccessAt))}\n      ${t("Requêtes FUTBIN", kn)}\n    </div>${e.lastError || n ? `<div class="uts-note is-warn" style="margin-top:8px">${Li(e.lastError || "FUTBIN ralenti")}${n ? ` · reprise dans ${Math.ceil((e.blockedUntil - Date.now()) / 1e3)} s` : ""}</div>` : ""}`;
    },
    vl = () => {
      const e = Pt(),
        t = e.loadedAt ? yl(e.loadedAt) : "jamais";
      return e.error && !e.loaded
        ? `<div class="uts-note is-warn">fut.gg indisponible : ${Li(e.error)}${e.loading ? " · nouvel essai en cours…" : ""}</div>`
        : `<div class="uts-note">${e.loaded ? `fut.gg : <b>${e.count.toLocaleString("fr-FR")}</b> prix chargés (${"pc" === e.platform ? "PC" : "console"}), mis à jour ${t}` : e.loading ? "fut.gg : chargement des prix…" : "fut.gg : pas encore chargé"}${e.error ? ` · dernier essai : ${Li(e.error)}` : ""}</div>`;
    },
    wl = (e) => {
      const t = ji(e, "[data-futbin-status]");
      t && _i(t, xl());
      const n = ji(e, "[data-futgg-status]");
      n && _i(n, vl());
    },
    $l = (e) => {
      e.addEventListener("click", async (t) => {
        const n = t.target.closest("[data-futbin-action]");
        if (n)
          if ("sbc" !== n.dataset.futbinAction)
            if ("futgg" !== n.dataset.futbinAction)
              if ("open" !== n.dataset.futbinAction)
                if ("clear" !== n.dataset.futbinAction) {
                  if ("test" === n.dataset.futbinAction) {
                    n.disabled = !0;
                    try {
                      await (async (e) => {
                        const t = Date.now();
                        e.innerHTML =
                          '<div class="uts-note" style="margin-top:8px">Test en cours (recherche puis page joueur)…</div>';
                        const n = await qn(hl, { forceDirect: !0 });
                        if (!n.ok) {
                          const t = n.blocked
                            ? "FUTBIN demande une vérification (Cloudflare). Clique sur « Ouvrir futbin.com », passe la vérification si elle s'affiche, puis reteste."
                            : n.notFound
                              ? "FUTBIN répond, mais la carte de test est introuvable : le format de la recherche FUTBIN a peut-être changé."
                              : `FUTBIN ne répond pas${n.status ? ` (${n.status})` : ""}.`;
                          return (
                            (e.innerHTML = `<div class="uts-note is-warn" style="margin-top:8px">✗ ${Li(t)}</div>`),
                            void Je(`Test FUTBIN : ${t}`)
                          );
                        }
                        const r = ir(),
                          a = await Rn(n.link, r, { forceDirect: !0 }),
                          s = ((Date.now() - t) / 1e3).toFixed(1).replace(".", ",");
                        if (!a.ok) {
                          const t = a.blocked
                            ? "la page joueur est bloquée par Cloudflare"
                            : a.noPrice
                              ? "la page joueur est lue mais le prix est introuvable (format FUTBIN changé ?)"
                              : "la page joueur ne répond pas" + (a.status ? ` (${a.status})` : "");
                          return (
                            (e.innerHTML = `<div class="uts-note is-warn" style="margin-top:8px">✗ Recherche OK, mais ${Li(t)}.</div>`),
                            void Je(`Test FUTBIN : ${t}.`)
                          );
                        }
                        const i = "iframe" === a.via ? "page cachée (secours)" : "requête directe",
                          o = a.updatedAgoSec
                            ? ` · mis à jour par FUTBIN il y a ${Math.round(a.updatedAgoSec / 60)} min`
                            : "";
                        (e.innerHTML = `<div class="uts-note" style="margin-top:8px">✓ FUTBIN accessible (${Li(i)}) : ${Li(n.link.name || hl.name)} = <b>${B(a.price)}</b> (${"pc" === r ? "PC" : "console"})${o} · ${s} s</div>`),
                          Ke(`Test FUTBIN réussi (${i}) : ${n.link.name || hl.name} = ${B(a.price)}.`);
                      })(ji(e, "[data-futbin-test]"));
                    } finally {
                      (n.disabled = !1), wl(e);
                    }
                  }
                } else
                  utsConfirm("Vider le cache des prix et des liens FUTBIN ?") &&
                    ((() => {
                      (Vn = {}), Gn.clear();
                      const e = Array.from(Jn.keys());
                      Jn.clear(), e.forEach((e) => gr(e)), j(Ln, Vn), j(jn, {}), Kn.forEach((e, t) => or(t));
                    })(),
                    Ge("Cache FUTBIN vidé."),
                    wl(e));
              else window.open("https://www.futbin.com/", "_blank", "noopener");
            else {
              n.disabled = !0;
              try {
                await Tt(ir(), !0);
                const t = Pt();
                t.loaded && !t.error
                  ? Ke(`fut.gg : ${t.count} prix chargés.`)
                  : Je(`fut.gg : ${t.error || "chargement impossible"}.`);
              } finally {
                (n.disabled = !1), wl(e);
              }
            }
          else al() || Je("Aucun défi affiché : ouvre l'écran d'équipe d'un DCE dans EA, puis reclique.");
      });
    };
  let kl = null,
    Al = null;
  const Sl = (e) =>
      String(e || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim(),
    Il = (e) => Sl(e).split(" ").filter(Boolean),
    Nl = () => {
      const e = n();
      return `${(e && e.fut_resourceRoot) || vt("fut_resourceRoot", "https://www.ea.com")}${(e && e.fut_resourceBase) || vt("fut_resourceBase", "/ea-sports-fc/ultimate-team/web-app/content/")}${(e && e.fut_guid) || vt("fut_guid", "27A3C9F1-6B2E-4D7A-8C1F-2E9B5A4D6C7E")}/${(e && e.fut_year) || wt()}/fut/items/web/players.json`;
    },
    Ml = (e) => {
      const t = [];
      return e && "object" == typeof e
        ? (Object.keys(e).forEach((n) => {
            const r = e[n];
            Array.isArray(r) &&
              r.forEach((e) => {
                const n = ((e) => {
                  if (!e || null == e.id) return null;
                  const t = e.f || e.firstName || "",
                    n = e.l || e.lastName || "",
                    r = e.c || e.commonName || "",
                    a = r || `${t} ${n}`.trim();
                  return {
                    eaId: Number(e.id) || 0,
                    name: a,
                    firstName: t,
                    lastName: n,
                    commonName: r,
                    rating: Number(e.r || e.rating) || 0,
                  };
                })(e);
                n && n.eaId && t.push(n);
              });
          }),
          t)
        : t;
    },
    El = (e) => {
      if (!e) return [];
      if ("object" == typeof e) return Ml(e);
      const t = String(e),
        n = t.indexOf("{");
      if (n < 0) return [];
      try {
        return Ml(JSON.parse(t.slice(n)));
      } catch (e) {
        return [];
      }
    },
    Bl = (e, t) => Promise.race([e, new Promise((e, n) => setTimeout(() => n(new Error("timeout")), t))]),
    Tl = async (e) => {
      if (Al && !e) return Al;
      if (kl && !e) return kl;
      kl = (async () => {
        const e = Nl();
        let t = [];
        try {
          t = El(
            await (async (e) => {
              const t = n(),
                r = (t && t.fetch) || fetch;
              if ("function" != typeof r) return null;
              const a = await Bl(r.call(t || window, e, { credentials: "include", cache: "force-cache" }), 1e4);
              return a && a.ok ? Bl(a.json(), 1e4) : null;
            })(e),
          );
        } catch (e) {}
        if (!t.length)
          try {
            t = El(
              await Bl(
                ((e, t, n, r) =>
                  new Promise((a, s) => {
                    kt({
                      method: t,
                      identifier: n,
                      url: e,
                      headers: r,
                      onload: (e) => {
                        const t = e.responseText || e.response || "";
                        200 === e.status ? a(t) : s({ status: e.status, response: t });
                      },
                    });
                  }))(e, "GET", `eaPlayers_${Date.now()}`),
                12e3,
              ),
            );
          } catch (e) {}
        return (Al = t), Al;
      })();
      try {
        return await kl;
      } finally {
        (Al && Al.length) || (kl = null);
      }
    },
    Pl = [
      ["any", "Toutes"],
      ["bronze", "Bronze"],
      ["silver", "Argent"],
      ["gold", "Or"],
      ["SP", "Spéciale"],
    ],
    Fl = [
      ["any", "Tous les postes"],
      ["130", "Zone : défense"],
      ["131", "Zone : milieu"],
      ["132", "Zone : attaque"],
      ["GK", "G (gardien)"],
      ["RB", "DD"],
      ["RWB", "DLD"],
      ["CB", "DC"],
      ["LB", "DG"],
      ["LWB", "DLG"],
      ["CDM", "MDC"],
      ["CM", "MC"],
      ["CAM", "MOC"],
      ["RM", "MD"],
      ["LM", "MG"],
      ["RW", "AD"],
      ["LW", "AG"],
      ["CF", "AT"],
      ["ST", "BU"],
    ];
  let Dl = null,
    Cl = null,
    ql = { key: 0, untrack: null },
    Rl = null,
    Ul = null;
  const Ll = 3e5,
    jl = (e) => /^(nouveau filtre|mon filtre|filtre)( \(copie\))?$/i.test(String(e || "").trim()),
    Ol = () => {
      const e = Y();
      if (!e || "futbin" !== e.priceMode) return "";
      const t = W(e);
      if (!t)
        return '<div class="uts-note is-warn">Choisis un joueur (ou un ID de version) : le prix FUTBIN est celui de cette carte.</div>';
      const n = cr(t),
        r = mr(t, Ll);
      if (!r) {
        const e =
          n && "miss" === n.status
            ? "Carte introuvable sur FUTBIN : indique un ID de version exacte ou passe en prix fixe."
            : n && "error" === n.status
              ? "FUTBIN ne répond pas pour l'instant (onglet FUTBIN pour tester l'accès)."
              : "Lecture du prix FUTBIN…";
        return `<div class="uts-note${n && n.status && "ok" !== n.status ? " is-warn" : ""}">${e}</div>`;
      }
      const a = A((mr(t, Ll, "buy") * e.futbinPercent) / 100),
        s = e.maxBuy ? Math.min(e.maxBuy, a) : a,
        i = Math.round((Date.now() - n.fetchedAt) / 1e3),
        o = i < 60 ? `${i} s` : `${Math.round(i / 60)} min`;
      return `<div class="uts-note uts-live">FUTBIN <b>${B(r)}</b>${n.suspect ? " ⚠" : ""} · lu il y a ${o}\n    → achat max <b>${B(s)}</b>${e.maxBuy && e.maxBuy < a ? " (plafond)" : ""}\n    <button type="button" class="uts-link" data-target-action="futbin-refresh">actualiser</button></div>`;
    },
    zl = () => {
      const e = Y(),
        t = e && "futbin" === e.priceMode ? W(e) : 0;
      t !== ql.key &&
        (ql.untrack && ql.untrack(),
        (ql = {
          key: t,
          untrack: t
            ? br(t, { name: e.player ? e.player.name : "", rating: e.player ? e.player.rating : 0 }, "visible")
            : null,
        }));
    },
    _l = () => {
      const e = Y(),
        t = X();
      return Q()
        .map(
          (n) =>
            `\n      <div class="uts-filter-item${e && e.id === n.id ? " is-active" : ""}" data-filter-id="${n.id}" role="button" tabindex="0">\n        ${t.enabled ? `<button type="button" class="uts-check" role="checkbox" aria-checked="${n.enabled}" data-filter-toggle="${n.id}" aria-label="Inclure ${Li(n.name)} dans la rotation">${n.enabled ? "✓" : ""}</button>` : ""}\n        <div class="uts-filter-main">\n          <b>${Li(n.name)}</b>\n          <small>${Li(ae(n))}</small>\n        </div>\n        <button type="button" class="uts-auto" role="checkbox" aria-checked="${n.dynamicFloor}" data-floor-toggle="${n.id}" title="Prix plancher dynamique : achat max calculé sur le prix le plus bas du marché">${n.dynamicFloor ? "✓ " : ""}Auto</button>\n        <span class="uts-price-tag">${Li(
              ((e) => {
                const t = [];
                return (
                  e.explorer
                    ? t.push(e.explorer.invalid ? "Explorer · désactivé" : `${B(e.minBuy)} → ${B(e.maxBuy)}`)
                    : e.dynamicFloor
                    ? t.push(ufTag(e))
                    : "futbin" === e.priceMode
                      ? t.push(`≤ ${e.futbinPercent} % FUTBIN`)
                      : e.maxBuy && t.push(`≤ ${B(e.maxBuy)}`),
                  "fixed" === e.sellMode && e.sellPrice
                    ? t.push(`→ ${B(e.sellPrice)}`)
                    : "futbin" === e.sellMode && t.push(`→ ${e.sellPercent || he().sell.futbinPercent} %`),
                  t.join(" ")
                );
              })(n),
            )}</span>\n      </div>`,
        )
        .join("");
    },
    Hl = () => {
      const e = Y(),
        t = e && e.player;
      return t
        ? `<span class="uts-chip"><span>${Li(t.name || "Joueur")}${t.rating ? ` · ${t.rating}` : ""} · id ${t.id}</span><button type="button" data-player-clear aria-label="Retirer le joueur">×</button></span>`
        : '<span class="uts-empty">Aucun joueur : le filtre porte sur tous les joueurs correspondant aux critères.</span>';
    },
    Wl = () => {
      const e = Y();
      return !e || re(e)
        ? ""
        : '<div class="uts-note is-warn" style="margin-top:8px">Ni joueur ni critère : ce filtre est ignoré par le bot (sécurité, sinon il achèterait n\'importe quel joueur sous ton prix max). Choisis un joueur, ou une qualité / rareté / note.</div>';
    },
    Vl = () => {
      const e = G.lastEaSearch;
      if (!e)
        return "Règle ta recherche dans Transferts → Marché des transferts d'EA (rareté, poste, style, nation…), puis clique sur « Importer » pendant que l'écran est affiché.";
      const t = new Date(e.capturedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
        n = e.player && e.player.name ? e.player.name : e.player ? `joueur ${e.player.id}` : "tous les joueurs";
      return `Dernière recherche EA importée à ${t} : ${Li(n)}${e.maxBuy ? ` · achat max ${B(e.maxBuy)}` : ""}.`;
    };
  let Gl = null;
  const Kl = () => {
      const { list: e, fromEa: t } = (() => {
        try {
          const e = s() && s().Rarity,
            t = (e && "function" == typeof e.values ? Array.from(e.values() || []) : [])
              .filter((e) => e && Number.isFinite(Number(e.id)) && !1 !== e.tradeable)
              .map((e) => ({ id: Number(e.id), name: F(e.id) }));
          if (t.length) {
            const e = new Set();
            return {
              fromEa: !0,
              list: t.filter((t) => !e.has(t.id) && e.add(t.id)).sort((e, t) => e.name.localeCompare(t.name, "fr")),
            };
          }
        } catch (e) {}
        return {
          fromEa: !1,
          list: T.map(([e]) => ({ id: e, name: F(e) })).sort((e, t) => e.name.localeCompare(t.name, "fr")),
        };
      })();
      Gl = t;
      const n = Y(),
        r = n ? n.rarities : [],
        a = [["any", "Tous les types"]].concat(e.map((e) => [String(e.id), `${e.name} (${e.id})`]));
      return (
        1 !== r.length || e.some((e) => e.id === r[0]) || a.push([String(r[0]), `${F(r[0])} (${r[0]})`]),
        r.length > 1 && a.push(["multi", `Plusieurs : ${D(r)}`]),
        a.map(([e, t]) => `<option value="${Li(e)}">${Li(t)}</option>`).join("")
      );
    },
    Jl = {
      positionChoice: {
        read: (e) => (e.zone > 0 ? String(e.zone) : e.position || "any"),
        write: (e) => (/^13[0-2]$/.test(e) ? { zone: Number(e), position: "any" } : { zone: -1, position: e || "any" }),
      },
      rarityChoice: {
        read: (e) => (e.rarities.length ? (1 === e.rarities.length ? String(e.rarities[0]) : "multi") : "any"),
        write: (e) => {
          if ("multi" === e) return {};
          const t = parseInt(e, 10);
          return { rarities: "any" !== e && Number.isFinite(t) ? [t] : [] };
        },
      },
      raritiesText: {
        read: (e) => e.rarities.join(", "),
        write: (e) => ({
          rarities: String(e || "")
            .split(/[\s,;]+/)
            .map((e) => parseInt(e, 10))
            .filter((e) => Number.isFinite(e) && e >= 0),
        }),
      },
      nationField: { read: (e) => (e.nation > 0 ? e.nation : 0), write: (e) => ({ nation: v(e) || -1 }) },
      leagueField: { read: (e) => (e.league > 0 ? e.league : 0), write: (e) => ({ league: v(e) || -1 }) },
      clubField: { read: (e) => (e.club > 0 ? e.club : 0), write: (e) => ({ club: v(e) || -1 }) },
      playStyleField: { read: (e) => (e.playStyle > 0 ? e.playStyle : 0), write: (e) => ({ playStyle: v(e) || -1 }) },
    };
  var Ql;
  (Ql = Jl), Object.assign(Wi, Ql);
  const Xl = (e, t) => {
      const n = ji(e, "[data-filter-list]"),
        r = ji(e, "[data-player-chip]"),
        a = ji(e, "[data-player-input]"),
        s = ji(e, "[data-player-results]"),
        i = ji(e, "[data-catalog-status]"),
        o = ji(e, "[data-last-ea]"),
        l = ji(e, "[data-preview]");
      let u = [],
        c = -1;
      const m = ji(e, "[data-target-warning]"),
        f = ji(e, "[data-futbin-live]"),
        b = () => _i(f, Ol()),
        h = ji(e, "[data-rarity-select]"),
        g = ji(e, "[data-rarity-status]"),
        y = () => {
          if (!h || document.activeElement === h) return;
          const e = Kl();
          h.__utsHtml !== e && ((h.__utsHtml = e), (h.innerHTML = e));
          const t = Y(),
            n = t ? Jl.rarityChoice.read(t) : "any";
          h.value !== n && (h.value = n), g && (g.textContent = Gl ? "" : "liste EA au chargement…");
        };
      clearInterval(Ul),
        (Ul = setInterval(() => {
          y(), Gl && clearInterval(Ul);
        }, 2e3));
      Dl && Dl(),
        (Dl = J(() => {
          y(), _i(n, _l()), _i(r, Hl()), _i(m, Wl()), _i(o, Vl()), zl(), b(), t();
        })),
        Cl && Cl(),
        (Cl = lr((e) => {
          e === ql.key && (b(), t());
        })),
        zl(),
        clearInterval(Rl),
        (Rl = setInterval(b, 15e3));
      const x = () => {
          (s.hidden = !0), a.setAttribute("aria-expanded", "false"), (c = -1);
        },
        w = (e) => {
          const t = Y();
          if (!t || !e) return;
          const n = { player: { id: e.eaId, name: e.name, rating: e.rating }, definitionId: 0 };
          jl(t.name) && (n.name = `${e.name}${e.rating ? ` ${e.rating}` : ""}`), ee(t.id, n), (a.value = ""), x();
        },
        $ = () => {
          if (!u.length)
            return (
              (s.innerHTML = '<div class="uts-hit"><small>Aucun joueur trouvé.</small></div>'), void (s.hidden = !1)
            );
          (s.innerHTML = u
            .map(
              (e, t) =>
                `<button type="button" class="uts-hit${t === c ? " is-focus" : ""}" role="option" data-hit="${t}">\n          <span class="uts-hit-rating">${e.rating || "—"}</span>\n          <span><b>${Li(e.name)}</b><small>${Li(`${e.firstName || ""} ${e.lastName || ""}`.trim())} · id ${e.eaId}</small></span>\n        </button>`,
            )
            .join("")),
            (s.hidden = !1),
            a.setAttribute("aria-expanded", "true");
        },
        k = ((e, t) => {
          let n = null;
          return (...r) => {
            clearTimeout(n), (n = setTimeout(() => e(...r), t));
          };
        })(async () => {
          const e = a.value.trim();
          e.length < 2
            ? x()
            : ((i.textContent = "recherche…"),
              (u = await (async (e, t = 12) => {
                const n = await Tl(),
                  r = Sl(e);
                if (!n.length || !r || r.length < 2) return [];
                const a = Il(e);
                return n
                  .map((e) => {
                    const t = Sl(e.name),
                      n = Sl(e.lastName),
                      s = Sl(e.firstName),
                      i = Sl(e.commonName);
                    let o = 0;
                    return (
                      t === r || i === r || n === r
                        ? (o += 16)
                        : t.startsWith(r) || n.startsWith(r) || i.startsWith(r)
                          ? (o += 10)
                          : (t.includes(r) || n.includes(r) || i.includes(r)) && (o += 6),
                      a.every((e) => t.includes(e) || n.includes(e) || s.includes(e)) && (o += 4),
                      { row: e, score: o }
                    );
                  })
                  .filter((e) => e.score >= 4)
                  .sort((e, t) => t.score - e.score || t.row.rating - e.row.rating)
                  .slice(0, t)
                  .map((e) => e.row);
              })(e, 12)),
              (i.textContent = u.length ? "" : "catalogue EA indisponible ?"),
              (c = u.length ? 0 : -1),
              $());
        }, 180);
      a.addEventListener("input", k),
        a.addEventListener("focus", () => {
          Tl().then((e) => {
            i.textContent = e && e.length ? `${e.length.toLocaleString("fr-FR")} joueurs` : "catalogue indisponible";
          });
        }),
        a.addEventListener("keydown", (e) => {
          !s.hidden &&
            u.length &&
            ("ArrowDown" === e.key || "ArrowUp" === e.key
              ? (e.preventDefault(), (c = (c + ("ArrowDown" === e.key ? 1 : -1) + u.length) % u.length), $())
              : "Enter" === e.key
                ? (e.preventDefault(), w(u[Math.max(0, c)]))
                : "Escape" === e.key && x());
        }),
        s.addEventListener("mousedown", (e) => e.preventDefault()),
        s.addEventListener("click", (e) => {
          const t = e.target.closest("[data-hit]");
          t && w(u[Number(t.dataset.hit)]);
        }),
        a.addEventListener("blur", () => setTimeout(x, 120)),
        e.addEventListener("click", async (e) => {
          const t = e.target,
            n = t.closest("[data-filter-toggle]"),
            uf = t.closest("[data-floor-toggle]");
          if (uf) {
            e.stopPropagation();
            const t = Q().find((e) => e.id === uf.dataset.floorToggle);
            return void (t && ee(t.id, { dynamicFloor: !t.dynamicFloor }));
          }
          if (n) {
            e.stopPropagation();
            const t = Q().find((e) => e.id === n.dataset.filterToggle);
            return void (t && ee(t.id, { enabled: !t.enabled }));
          }
          const r = t.closest("[data-filter-id]");
          if (r) return Z(r.dataset.filterId), void (l.innerHTML = "");
          if (t.closest("[data-player-clear]")) {
            const e = Y();
            return void (e && ee(e.id, { player: null }));
          }
          const a = t.closest("[data-filter-action]");
          if (a) {
            const e = Y();
            return (
              "add" === a.dataset.filterAction
                ? te({ name: "Nouveau filtre" })
                : "duplicate" === a.dataset.filterAction && e
                  ? ((e) => {
                      const t = G.list.find((t) => t.id === e);
                      t && te(Object.assign({}, t, { name: `${t.name} (copie)` }));
                    })(e.id)
                  : "delete" === a.dataset.filterAction &&
                    e &&
                    utsConfirm(`Supprimer le filtre « ${e.name} » ?`) &&
                    ((e) => {
                      let t = G.list.filter((t) => t.id !== e);
                      t.length || (t = [H({ name: "Mon filtre" })]);
                      const n = t.some((e) => e.id === G.activeId) ? G.activeId : t[0].id;
                      (G = Object.assign({}, G, { list: t, activeId: n })), K();
                    })(e.id),
              void (l.innerHTML = "")
            );
          }
          const s = t.closest("[data-target-action]");
          if (s)
            if ("futbin-refresh" !== s.dataset.targetAction)
              if ("import" !== s.dataset.targetAction && "import-new" !== s.dataset.targetAction) {
                if ("preview" === s.dataset.targetAction) {
                  if (Is())
                    return void (l.innerHTML =
                      '<div class="uts-note is-warn" style="margin-top:8px">Le bot tourne déjà : regarde le journal.</div>');
                  (s.disabled = !0),
                    (l.innerHTML = '<div class="uts-note" style="margin-top:8px">Recherche en cours…</div>');
                  try {
                    const e = Y(),
                      t = await (async (e) => {
                        if (Ss) return { ok: !1, message: "Arrête le bot pour lancer une recherche de test." };
                        if (!d() || !p()) return { ok: !1, message: "Connecte-toi au web app EA d'abord." };
                        const t = "futbin" === e.priceMode ? W(e) : 0;
                        if (t && !qs(e) && (await qr(hr(t, Cs(e)), 2e4), !qs(e)))
                          return {
                            ok: !1,
                            message: "Prix FUTBIN indisponible : vérifie l'accès dans l'onglet FUTBIN (bouton Tester).",
                          };
                        const n = qs(e),
                          r = se(e, { maxBuy: n }),
                          a = await ra(r, 1);
                        return a.ok
                          ? {
                              ok: !0,
                              rows: a.items
                                .map((t) => {
                                  const n = Zr(t) || {};
                                  return {
                                    name: ta(t),
                                    rating: ea(t),
                                    definitionId: Number(t.definitionId) || 0,
                                    bin: v(n.buyNowPrice),
                                    bid: v(n.currentBid) || v(n.startingBid),
                                    expires: Number(n.expires) || 0,
                                    own: !!n.tradeOwner,
                                    match: Us(t, e),
                                  };
                                })
                                .sort((e, t) => e.bin - t.bin),
                              latency: a.latency,
                              maxBuy: n,
                              futbinPrice: t ? mr(t, ks) : 0,
                            }
                          : { ok: !1, message: `Recherche refusée : ${a.error.label} (${a.error.code})` };
                      })(e);
                    l.innerHTML = ((e) => {
                      if (!e.ok) return `<div class="uts-note is-warn" style="margin-top:8px">${Li(e.message)}</div>`;
                      if (!e.rows.length)
                        return `<div class="uts-note" style="margin-top:8px">Aucune carte trouvée${e.maxBuy ? ` à ${B(e.maxBuy)} ou moins` : ""} (${Math.round(e.latency)} ms). C'est normal si ton prix max est sous le marché : le bot attend qu'une affaire apparaisse.</div>`;
                      const t = e.rows
                          .slice(0, 21)
                          .map((t) => {
                            const n = e.maxBuy && t.bin && t.bin <= e.maxBuy && t.match && !t.own,
                              r = Math.floor(t.expires / 60),
                              a = t.expires >= 3600 ? `${Math.floor(t.expires / 3600)} h` : `${r} min`;
                            return `<tr class="${n ? "is-deal" : t.match ? "" : "is-muted"}">\n        <td>${Li(t.name)} ${t.rating}${t.own ? " (toi)" : ""}</td>\n        <td class="is-num">${t.bin ? B(t.bin) : "—"}</td>\n        <td class="is-num">${t.bid ? B(t.bid) : "—"}</td>\n        <td class="is-num">${a}</td>\n      </tr>`;
                          })
                          .join(""),
                        n = e.rows.find((e) => e.bin && e.match && !e.own),
                        r = e.futbinPrice ? ` · FUTBIN ${B(e.futbinPrice)} → achat max ${B(e.maxBuy)}` : "";
                      return `<div class="uts-preview">\n      <table>\n        <thead><tr><th>Carte</th><th class="is-num">Achat imm.</th><th class="is-num">Enchère</th><th class="is-num">Fin</th></tr></thead>\n        <tbody>${t}</tbody>\n      </table>\n    </div>\n    <p class="uts-hint">${e.rows.length} résultat(s) · ${Math.round(e.latency)} ms${n ? ` · moins cher : ${B(n.bin)}` : ""}${r}. En vert : ce que le bot achèterait.</p>`;
                    })(t);
                  } catch (e) {
                    l.innerHTML = `<div class="uts-note is-warn" style="margin-top:8px">${Li(e.message || e)}</div>`;
                  } finally {
                    s.disabled = !1;
                  }
                }
              } else {
                const e = (() => {
                    const e = ko(
                      (e) =>
                        (e.viewmodel && e.viewmodel.searchCriteria) ||
                        e._searchCriteria ||
                        (e.searchCriteria && "maskedDefId" in e.searchCriteria),
                    );
                    return e
                      ? {
                          ctrl: e,
                          criteria:
                            (e.viewmodel && e.viewmodel.searchCriteria) || e._searchCriteria || e.searchCriteria,
                          playerData: (e.viewmodel && e.viewmodel.playerData) || null,
                        }
                      : null;
                  })(),
                  t = e
                    ? ((e, t) => {
                        if (!e) return null;
                        const n = (t, n) => {
                            try {
                              const r = e[t];
                              return null == r ? n : r;
                            } catch (e) {
                              return n;
                            }
                          },
                          r = n("defId", []),
                          a = n("rarities", []);
                        let s = null;
                        try {
                          if (t) {
                            const e = Array.isArray(t) ? t[0] : t,
                              n = v(e && (e.id || e.databaseId || e.assetId || e.definitionId));
                            n &&
                              (s = {
                                id: 16777215 & n,
                                name:
                                  (e.commonName || e.knownAs || "").trim() ||
                                  `${e.firstName || ""} ${e.lastName || ""}`.trim() ||
                                  e.name ||
                                  "",
                                rating: v(e.rating),
                              });
                          }
                        } catch (e) {}
                        const i = v(n("maskedDefId", 0));
                        !s && i && (s = { id: 16777215 & i, name: "", rating: 0 });
                        const o = (e) => {
                          const t = parseInt(n(e, -1), 10);
                          return Number.isFinite(t) && t > 0 ? t : -1;
                        };
                        return {
                          type: "any" === n("type", "player") ? "player" : n("type", "player"),
                          category: n("category", "any"),
                          level: n("level", "any"),
                          rarities: Array.from(a || []).map(Number),
                          position: n("position", "any"),
                          zone: o("zone"),
                          nation: o("nation"),
                          league: o("league"),
                          club: o("club"),
                          playStyle: o("playStyle"),
                          definitionId: r && r.length ? v(r[0]) : 0,
                          player: s,
                          minBuy: v(n("minBuy", 0)),
                          maxBuy: v(n("maxBuy", 0)),
                          maxBid: v(n("maxBid", 0)),
                          capturedAt: Date.now(),
                        };
                      })(e.criteria, e.playerData)
                    : null;
                if (!t)
                  return void (l.innerHTML =
                    '<div class="uts-note is-warn" style="margin-top:8px">Aucun écran de recherche du marché EA affiché. Ouvre Transferts → Marché des transferts, règle tes critères (sans forcément lancer la recherche), puis reclique ici.</div>');
                ((e) => {
                  (G = Object.assign({}, G, { lastEaSearch: e })), K();
                })(t),
                  Yl(t, { asNew: "import-new" === s.dataset.targetAction });
                const n = Y();
                l.innerHTML = `<div class="uts-note" style="margin-top:8px">Recherche EA importée dans « ${Li(n ? n.name : "le filtre")} ». Vérifie le prix d'achat max.</div>`;
              }
            else {
              const e = Y(),
                t = e ? W(e) : 0;
              t && hr(t, { name: e.player ? e.player.name : "", rating: e.player ? e.player.rating : 0 }).then(b);
            }
        }),
        e.addEventListener("keydown", (e) => {
          const t = e.target.closest && e.target.closest("[data-filter-id]");
          !t || ("Enter" !== e.key && " " !== e.key) || (e.preventDefault(), Z(t.dataset.filterId));
        });
    },
    Yl = (e, { asNew: t = !1 } = {}) => {
      if (!e) return null;
      const n = {
        type: e.type,
        category: e.category,
        level: e.level,
        rarities: e.rarities,
        position: e.position,
        zone: e.zone,
        nation: e.nation,
        league: e.league,
        club: e.club,
        playStyle: e.playStyle,
        definitionId: e.definitionId,
        player: e.player,
      };
      e.maxBuy && (n.maxBuy = e.maxBuy), e.minBuy && (n.minBuy = e.minBuy), e.maxBid && (n.maxBid = e.maxBid);
      const r =
          e.player && e.player.name
            ? `${e.player.name}${e.player.rating ? ` ${e.player.rating}` : ""}`
            : "Recherche EA",
        a = Y();
      return t || !a
        ? te(Object.assign({ name: r }, n))
        : ((jl(a.name) || /^Recherche EA/.test(a.name)) && (n.name = r), ee(a.id, n), H(Object.assign({}, a, n)));
    },
    Zl = () => {
      const e = Y();
      if (!e) return "";
      const t = he().sell;
      let n = 0,
        r = "";
      if ("futbin" === e.sellMode || ("global" === e.sellMode && "futbin" === t.priceMode)) {
        const a = W(e),
          s = a ? mr(a, Ll, "sell") : 0;
        if (!s) return "";
        const i = za("futbin" === e.sellMode && e.sellPercent ? e.sellPercent : t.futbinPercent);
        (n = k((s * (i.min + i.max)) / 200)), (r = `≈ ${B(n)} · `);
      } else n = ("fixed" === e.sellMode && v(e.sellPrice)) || v(t.defaultPrice);
      if (!n) return "";
      const a = ((e) => {
          if ("futbin" !== e.priceMode) return v(e.maxBuy);
          const t = W(e),
            n = t ? mr(t, Ll, "buy") : 0;
          if (!n) return 0;
          const r = A((n * e.futbinPercent) / 100);
          return e.maxBuy ? Math.min(e.maxBuy, r) : r;
        })(e),
        s = M(n),
        i = a ? E(a, n) : 0;
      return `${r}net ${B(s)}${a ? ` · bénéfice ${i >= 0 ? "+" : ""}${B(i)}` : ""}`;
    },
    eu = "ut-sniper-backup",
    tu = ["settings", "filters", "ledger", "futbinLinks"],
    nu = (e, t) => {
      const n = ((e, t) => {
          try {
            xe(), dt();
          } catch (e) {}
          const n = {};
          return (
            tu.forEach((e) => {
              const t = L(e, null);
              null != t && (n[e] = t);
            }),
            { format: eu, from: e, version: t, exportedAt: new Date().toISOString(), data: n }
          );
        })(e, t),
        r = new Blob([JSON.stringify(n, null, 1)], { type: "application/json" }),
        a = URL.createObjectURL(r),
        s = document.createElement("a");
      return (
        (s.href = a),
        (s.download = `ut-sniper-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`),
        document.body.appendChild(s),
        s.click(),
        s.remove(),
        setTimeout(() => URL.revokeObjectURL(a), 1e4),
        Object.keys(n.data)
      );
    },
    ru = (e) => {
      let t;
      try {
        t = JSON.parse(String(e || ""));
      } catch (e) {
        throw new Error("fichier illisible (JSON attendu)");
      }
      if (!t || t.format !== eu || !t.data || "object" != typeof t.data)
        throw new Error("ce fichier n'est pas une sauvegarde UT Sniper / UT Sniper");
      const n = [];
      if (
        (tu.forEach((e) => {
          const r = t.data[e];
          null != r &&
            "object" == typeof r &&
            ("settings" === e &&
              r.ui &&
              (["safeMode", "quickList", "marketBar", "nativeTab", "sbcButton", "cardPrices"].forEach(
                (e) => delete r.ui[e],
              ),
              (r.ui.panelOpen = !0)),
            ((e, t) => {
              const n = q;
              q = !1;
              const r = j(e, t);
              return (q = n), r;
            })(e, r) && n.push(e));
        }),
        !n.length)
      )
        throw new Error("aucune donnée à restaurer dans ce fichier");
      return (q = !0), n;
    },
    au = (e) => `${e > 0 ? "+" : e < 0 ? "−" : ""}${B(Math.abs(Math.round(e || 0)))}`,
    su = (e, t = "") => `<td class="is-num${t ? ` ${t}` : ""}">${e}</td>`,
    iu = (e) => su(au(e), e < 0 ? "is-neg" : e > 0 ? "is-pos" : ""),
    ou = (e) => (e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0),
    lu = (e) => {
      if (!(e > 0)) return "—";
      const t = Math.round(e / 6e4);
      return t < 60 ? `${t} min` : `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, "0")}`;
    },
    uu = (e, t, n) =>
      t.length
        ? `<div class="uts-preview is-scroll"><table><thead><tr>${e.map(([e, t]) => `<th${t ? ' class="is-num"' : ""}>${e}</th>`).join("")}</tr></thead><tbody>${t.join("")}</tbody></table></div>`
        : `<p class="uts-empty">${n}</p>`,
    cu = (e) => {
      const t = e
          .filter((e) => e.auctions.length)
          .map((e) => {
            const t = e.auctions,
              n = t.filter((e) => null != e.margin),
              r = (e) => t.filter((t) => t.outcome === e).length,
              a = ((e) => {
                const t = e.filter((e) => null != e.margin);
                if (t.length < 5) return { text: "pas assez de données", cls: "" };
                const n = ou(t.map((e) => e.margin)),
                  r = t.filter((e) => e.margin > 0).length / t.length;
                return n > 0 && r >= 0.5
                  ? { text: "rentable", cls: "is-pos" }
                  : n > 0
                    ? { text: "rentable de justesse", cls: "" }
                    : { text: "à revoir ou retirer", cls: "is-neg" };
              })(t);
            return `<tr><td>${Li(e.name)}</td>${su(t.length)}${su(r("gagnée"))}${su(r("perdue"))}${su(r("abandonnée"))}${su(B(ou(t.map((e) => e.finalPrice))))}${n.length ? iu(ou(n.map((e) => e.margin))) : su("—")}${su(n.length ? `${Math.round((n.filter((e) => e.margin > 0).length / n.length) * 100)} %` : "—")}<td class="${a.cls}">${a.text}</td></tr>`;
          }),
        n = ct()
          .auctions.slice(-15)
          .reverse()
          .map(
            (e) =>
              `<tr><td>${Li(e.name || "Carte")}${e.rating ? ` ${e.rating}` : ""}</td><td>${Li(e.outcome)}</td>${su(B(e.finalPrice))}${su(e.max ? B(e.max) : "—")}${su(e.resaleNet ? B(e.resaleNet) : "—")}${null == e.margin ? su("—") : iu(e.margin)}</tr>`,
          );
      return (
        uu(
          [
            ["Filtre"],
            ["Suivies", 1],
            ["Gagnées", 1],
            ["Perdues", 1],
            ["Abandon.", 1],
            ["Prix final moy.", 1],
            ["Marge moy.", 1],
            ["Rentables", 1],
            ["Verdict"],
          ],
          t,
          "Aucune enchère terminée enregistrée.",
        ) +
        "<p class=\"uts-hint\">Marge = revente nette estimée à la clôture (après taxe) − prix final de l'enchère, gagnée ou non. Une enchère abandonnée reste suivie jusqu'à la fin pour connaître son prix final.</p>" +
        (n.length
          ? `<div style="margin-top:8px">${uu([["Carte"], ["Issue"], ["Prix final", 1], ["Ton max", 1], ["Revente nette", 1], ["Marge", 1]], n, "")}</div>`
          : "")
      );
    },
    du = () => {
      const e = (() => {
          const e = ct(),
            t = {},
            n = (e, n) => {
              const r = e || "inconnu";
              return (
                t[r] || (t[r] = { id: r, name: n || "Filtre", counters: null, sales: [], pending: 0, auctions: [] }),
                n && (t[r].name = n),
                t[r]
              );
            };
          return (
            Object.keys(e.filters).forEach((t) => {
              n(t, e.filters[t].name).counters = e.filters[t];
            }),
            Object.values(e.purchases).forEach((e) => {
              const t = n(e.filterId, e.filterName);
              e.soldAt ? t.sales.push(e) : (t.pending += 1);
            }),
            e.auctions.forEach((e) => n(e.filterId, e.filterName).auctions.push(e)),
            Object.values(t)
          );
        })(),
        t = ct().since;
      return `\n    ${Qi(
        "Bilan par filtre",
        ((e) =>
          uu(
            [
              ["Filtre"],
              ["Recherches", 1],
              ["Affaires", 1],
              ["Achats", 1],
              ["Ratés", 1],
              ["Profit raté", 1],
              ["Vendues", 1],
              ["Profit réel", 1],
            ],
            e
              .filter((e) => e.counters || e.sales.length)
              .map((e) => {
                const t = e.counters || {},
                  n = e.sales.reduce((e, t) => e + yt(t), 0),
                  r = t.missedKnown ? au(t.missedProfit) : t.missed ? "—" : "0";
                return `<tr><td>${Li(e.name)}</td>${su(B(t.searches || 0))}${su(t.deals || 0)}${su(t.won || 0)}${su(t.missed || 0)}${su(r, t.missedProfit > 0 ? "is-neg" : "")}${su(e.sales.length)}${iu(n)}</tr>`;
              }),
            "Aucune donnée pour l'instant : les compteurs se remplissent pendant que le bot tourne.",
          ))(e),
      )}\n    ${Qi(
        "Ventes : profit réel vs estimé",
        (() => {
          const e = Object.values(ct().purchases),
            t = e.filter((e) => e.soldAt).sort((e, t) => t.soldAt - e.soldAt),
            n = t.filter((e) => e.estNet),
            r = t.reduce((e, t) => e + yt(t), 0),
            a = ou(n.map((e) => yt(e) - (e.estNet - e.buyPrice))),
            s = t.filter((e) => e.listedAt).map((e) => e.soldAt - e.listedAt),
            i = (e, t) => `<div>${e}<b>${t}</b></div>`,
            o = `<div class="uts-stats-list">\n    ${i("Cartes achetées suivies", e.length)}\n    ${i("Vendues / en attente", `${t.length} / ${e.length - t.length}`)}\n    ${i("Profit réel total", au(r))}\n    ${i("Profit réel moyen", t.length ? au(r / t.length) : "—")}\n    ${i("Écart réel − estimé", n.length ? `${au(a)} / carte` : "—")}\n    ${i("Délai de vente moyen", lu(ou(s)))}\n  </div>`,
            l = t.slice(0, 15).map((e) => {
              const t = e.estNet ? e.estNet - e.buyPrice : null;
              return `<tr><td>${Li(e.name || "Carte")}${e.rating ? ` ${e.rating}` : ""}<small> · ${Li(e.source || "")}</small></td>${su(B(e.buyPrice))}${su(B(e.soldPrice))}${iu(yt(e))}${null == t ? su("—") : iu(t)}${su(lu(e.listedAt ? e.soldAt - e.listedAt : 0))}</tr>`;
            });
          return (
            o +
            `<div style="margin-top:8px">${uu([["Carte"], ["Achat", 1], ["Vendue", 1], ["Profit réel", 1], ["Estimé", 1], ["Délai", 1]], l, "Aucune vente enregistrée : une carte achetée par le bot apparaît ici quand elle est vendue (vue dans la liste des transferts).")}</div>`
          );
        })(),
      )}\n    ${Qi("Enchères : rentabilité au prix final", cu(e))}\n    <p class="uts-hint">Données depuis le ${((n = t), n ? new Date(n).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—")} · enregistrées d'une session à l'autre.</p>`;
      var n;
    },
    pu = (e) => {
      const t = ji(e, "[data-stats-body]");
      t && _i(t, du());
    },
    mu = (e, t) => {
      const n = t.map((e) => e.map((e) => `"${String(null == e ? "" : e).replace(/"/g, '""')}"`).join(";")).join("\n"),
        r = document.createElement("a");
      (r.href = `data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(n)}`),
        (r.download = `ut-sniper-${e}-${new Date().toISOString().slice(0, 10)}.csv`),
        document.body.appendChild(r),
        r.click(),
        r.remove();
    };
  let fu = null,
    bu = null;
  const hu = (t, n) => {
      if (!t) return;
      t.addEventListener("click", (n) => {
        const r = n.target.closest("[data-stats-action]");
        if (r)
          if ("csv-sales" === r.dataset.statsAction)
            (() => {
              const e = [
                [
                  "achetée le",
                  "carte",
                  "note",
                  "origine",
                  "filtre",
                  "prix d'achat",
                  "revente nette estimée",
                  "mise en vente",
                  "vendue le",
                  "prix de vente",
                  "profit réel",
                ],
              ];
              Object.values(ct().purchases)
                .sort((e, t) => e.boughtAt - t.boughtAt)
                .forEach((t) =>
                  e.push([
                    new Date(t.boughtAt).toLocaleString("fr-FR"),
                    t.name,
                    t.rating || "",
                    t.source,
                    t.filterName,
                    t.buyPrice,
                    t.estNet || "",
                    t.listedPrice || "",
                    t.soldAt ? new Date(t.soldAt).toLocaleString("fr-FR") : "",
                    t.soldPrice || "",
                    t.soldAt ? yt(t) : "",
                  ]),
                ),
                mu("achats", e);
            })();
          else if ("csv-auctions" === r.dataset.statsAction)
            (() => {
              const e = [
                [
                  "clôture",
                  "carte",
                  "note",
                  "filtre",
                  "issue",
                  "prix final",
                  "ta dernière enchère",
                  "ton max",
                  "revente nette estimée",
                  "marge",
                ],
              ];
              ct().auctions.forEach((t) =>
                e.push([
                  new Date(t.time).toLocaleString("fr-FR"),
                  t.name,
                  t.rating || "",
                  t.filterName,
                  t.outcome,
                  t.finalPrice,
                  t.lastBid || "",
                  t.max || "",
                  t.resaleNet || "",
                  null == t.margin ? "" : t.margin,
                ]),
              ),
                mu("encheres", e);
            })();
          else if ("backup" === r.dataset.statsAction) {
            const n = nu("UT Sniper", e);
            _i(
              ji(t, "[data-stats-backup-msg]"),
              `<div class="uts-note" style="margin-top:8px">Sauvegarde exportée (${n.length} parties).</div>`,
            );
          } else if ("restore" === r.dataset.statsAction) {
            if (Is())
              return void _i(
                ji(t, "[data-stats-backup-msg]"),
                '<div class="uts-note is-warn" style="margin-top:8px">Arrête d\'abord le bot.</div>',
              );
            const e = ji(t, "[data-stats-file]");
            e && ((e.value = ""), e.click());
          } else
            "reset" === r.dataset.statsAction &&
              utsConfirm("Remettre toutes les stats à zéro (achats suivis, enchères, compteurs) ?") &&
              ((st = at()), lt(), pu(t));
      });
      const r = ji(t, "[data-stats-file]");
      r &&
        r.addEventListener("change", () => {
          const e = r.files && r.files[0],
            n = ji(t, "[data-stats-backup-msg]");
          if (!e) return;
          if (
            !utsConfirm(
              "Remplacer la configuration actuelle (réglages, filtres, stats) par celle du fichier ? La page sera rechargée.",
            )
          )
            return;
          const a = new FileReader();
          (a.onload = () => {
            try {
              const e = ru(a.result);
              _i(n, `<div class="uts-note" style="margin-top:8px">Restauré : ${e.join(", ")}. Rechargement…</div>`),
                setTimeout(() => window.location.reload(), 800);
            } catch (e) {
              _i(
                n,
                `<div class="uts-note is-warn" style="margin-top:8px">Import impossible : ${Li(e.message || String(e))}</div>`,
              );
            }
          }),
            a.readAsText(e);
        }),
        fu && fu(),
        (fu = ((e) => (it.add(e), () => it.delete(e)))(() => {
          !bu &&
            n() &&
            (bu = setTimeout(() => {
              (bu = null), pu(t);
            }, 1e3));
        }));
    },
    // ======================================================================
    // Explorer (v2.0.0) : recherche de filtres « sans intrus ».
    // Une fenêtre de recherche [achat min, achat max] est retenue seulement si TOUTE carte du groupe
    // que les règles EA (fourchette de prix de chaque carte) autorisent à être vendue dans cette
    // fenêtre est rentable au prix max. Cartes et prix : fut.gg ; fourchettes : web app EA
    // (marketdata/pricelimits par numéro de carte), mises en cache 24 h.
    // ======================================================================
    xp = (() => {
      const LIMITS_KEY = "priceLimits",
        LAST_KEY = "explorerLast",
        LIMITS_TTL = 864e5,
        POS_EA = { 0: "GK", 2: "RWB", 3: "RB", 5: "CB", 7: "LB", 8: "LWB", 10: "CDM", 12: "RM", 14: "CM", 16: "LM", 18: "CAM", 21: "CF", 23: "RW", 25: "ST", 27: "LW" },
        POS_FR = { GK: "G", RB: "DD", RWB: "DLD", CB: "DC", LB: "DG", LWB: "DLG", CDM: "MDC", CM: "MC", CAM: "MOC", RM: "MD", LM: "MG", RW: "AD", LW: "AG", CF: "AT", ST: "BU" },
        SCOPES = {
          special: { label: "cartes spéciales", query: "excluded_rarity_id=0&show_holographics=true" },
          gold: { label: "or", query: "rarity_id=0&overall__gte=75" },
          silver: { label: "argent", query: "rarity_id=0&overall__gte=65&overall__lte=74" },
        };
      let limitsCache = null,
        run = { running: !1, cancel: !1, progress: "", error: "", stats: null },
        lastResults = null,
        pageEl = null;
      const sleepMs = (ms) => new Promise((res) => setTimeout(res, ms)),
        limitsMap = () => limitsCache || (limitsCache = L(LIMITS_KEY, {}) || {}),
        saveLimits = () => j(LIMITS_KEY, limitsCache || {}),
        cfg = () =>
          Object.assign(
            {
              budgetMin: 5e3,
              budgetMax: 6e4,
              minProfit: 500,
              minPct: 5,
              scopeSpecial: !0,
              scopeGold: !0,
              scopeSilver: !1,
              dimLeague: !0,
              dimNation: !0,
              dimClub: !0,
              dimPos: !0,
              combos: !0,
              allowUnpriced: !1,
              recheckHours: 2,
            },
            he().explorer || {},
          ),
        // Prix d'achat max qui garde le profit minimum (coins et %) sur une carte de prix fut.gg `price`.
        boundFor = (price, conf) =>
          price > 0
            ? Math.min(M(price) - v(conf.minProfit), Math.floor(M(price) / (1 + (Number(conf.minPct) || 0) / 100)))
            : conf.allowUnpriced
              ? 1 / 0
              : -1 / 0,
        rangeOf = (id) => {
          const lim = limitsMap()[id];
          return lim && lim[0] > 0 && lim[1] > 0 ? { min: lim[0], max: lim[1], known: !0 } : { min: 150, max: x(), known: !1 };
        },
        getJson = (url) =>
          new Promise((resolve, reject) =>
            kt({
              method: "GET",
              url,
              headers: { Accept: "application/json" },
              timeout: 2e4,
              onload: (res) => {
                const status = Number(res && res.status) || 0;
                if (200 !== status)
                  return reject(
                    new Error(
                      403 === status
                        ? "fut.gg refuse l'accès (403) : ouvre www.fut.gg une fois dans un onglet de ce navigateur, puis relance"
                        : `fut.gg HTTP ${status || "sans réponse"}`,
                    ),
                  );
                try {
                  resolve(JSON.parse(String(res.responseText || res.response || "")));
                } catch (e) {
                  reject(new Error("fut.gg : réponse illisible"));
                }
              },
            }),
          ),
        // Cartes vendables d'une catégorie (fut.gg, 30 par page).
        fetchScope = async (key, onPage) => {
          const out = [];
          let page = 1,
            fails = 0;
          for (; page; ) {
            if (run.cancel) throw new Error("analyse arrêtée");
            let data;
            try {
              data = await getJson(
                `https://www.fut.gg/api/fut/players/v2/${$t()}/definitions/?market_players=true&${SCOPES[key].query}&page=${page}`,
              );
            } catch (e) {
              if (++fails > 3 || /403/.test(e.message)) throw e;
              await sleepMs(3e3);
              continue;
            }
            fails = 0;
            (data.data || []).forEach((def) => {
              if (def.isUntradeable) return;
              out.push({
                id: Number(def.eaId),
                name: def.commonName || def.nickname || def.lastName || def.firstName || "?",
                ovr: Number(def.overall) || 0,
                rar: Number(def.rarityEaId) || 0,
                rarName: (def.rarity && def.rarity.name) || "",
                lg: Number(def.leagueEaId) || 0,
                lgName: (def.league && def.league.name) || "",
                nat: Number(def.nationEaId) || 0,
                natName: (def.nation && def.nation.name) || "",
                club: Number(def.clubEaId) || 0,
                clubName: (def.club && def.club.name) || "",
                pos: POS_EA[def.position] || "",
                holo: !!def.holographicType,
              });
            });
            onPage(page, Number(data.total) || 0);
            page = data.next;
            await sleepMs(350);
          }
          return out;
        },
        transfersDao = () => {
          try {
            const ao = r("accessobjects");
            if (!ao) return null;
            if (ao.Transfers && "function" == typeof ao.Transfers.getItemMarketDataByDefId) return ao.Transfers;
            for (const key of Object.keys(ao)) {
              const dao = ao[key];
              if (dao && "function" == typeof dao.getItemMarketDataByDefId) return dao;
            }
          } catch (e) {}
          return null;
        },
        // Fourchettes EA (prix de vente min / max) par numéro de carte, par paquets, avec pause.
        fetchLimits = async (ids, onProgress, { quiet = !1 } = {}) => {
          const dao = transfersDao();
          if (!dao) throw new Error("fonction EA des fourchettes de prix introuvable (web app pas prêt ?)");
          const cache = limitsMap(),
            now = Date.now(),
            todo = Array.from(new Set(ids)).filter((id) => !cache[id] || now - cache[id][2] > LIMITS_TTL);
          let size = 50,
            pos = 0,
            done = ids.length - todo.length,
            firstLogged = quiet;
          for (; pos < todo.length; ) {
            if (run.cancel && !quiet) throw new Error("analyse arrêtée");
            const batch = todo.slice(pos, pos + size),
              ask = (wrap) => Yr("fourchettes de prix", () => dao.getItemMarketDataByDefId(wrap(batch)), 15e3);
            // Firefox : la liste doit appartenir à la page (cloneInto) ; repli sur l'autre méthode si refusé.
            let res = await ask(f);
            !res.ok && res.error && -1 === res.error.code && /permission/i.test(res.error.label || "") && (res = await ask(b));
            if (!res.ok) {
              const code = res.error && res.error.code;
              if ([400, 413, 414, 431].includes(code) && size > 5) {
                size = Math.max(5, Math.floor(size / 2));
                continue;
              }
              throw new Error(`EA refuse la demande de fourchettes (${res.error ? res.error.label : "erreur"}, code ${code || "?"})`);
            }
            const list = Array.from((res.response && res.response.response && res.response.response.marketData) || []),
              found = new Set();
            list.forEach((entry, idx) => {
              const band = (entry && entry.priceLimits) || {},
                lo = Number(band.minimum),
                hi = Number(band.maximum);
              let id = Number(entry && entry.defId);
              batch.includes(id) || list.length !== batch.length || (id = batch[idx]);
              lo > 0 && hi > 0 && batch.includes(id) && ((cache[id] = [lo, hi, Date.now()]), found.add(id));
            });
            batch.forEach((id) => found.has(id) || (cache[id] = [0, 0, Date.now()]));
            firstLogged ||
              ((firstLogged = !0),
              Ge(`Explorer : EA renvoie ${list.length} fourchette(s) pour ${batch.length} carte(s) demandée(s) (paquet de ${size}).`));
            pos += batch.length;
            done += batch.length;
            onProgress && onProgress(done, ids.length);
            pos % 500 < size && saveLimits();
            pos < todo.length && (await sleepMs(1800 + 1200 * Math.random()));
          }
          saveLimits();
        },
        levelOf = (card) => (card.rar ? "SP" : card.ovr >= 75 ? "gold" : card.ovr >= 65 ? "silver" : "bronze"),
        // Fenêtre optimale d'un groupe : renvoie { a, b, targets } ou null.
        bestWindow = (members, conf, minLow = 150) => {
          const budgetMax = A(conf.budgetMax),
            budgetMin = v(conf.budgetMin);
          if (!budgetMax) return null;
          const rel = members.filter((m) => m.min <= budgetMax);
          if (!rel.length) return null;
          const lows = new Set([150]);
          rel.forEach((m) => {
            m.min <= budgetMax && lows.add(S(m.min));
            m.max < budgetMax && lows.add(I(m.max));
          });
          let best = null;
          Array.from(lows)
            .filter((low) => low >= Math.max(150, minLow) && low <= budgetMax)
            .sort((p1, p2) => p1 - p2)
            .forEach((low) => {
              const cand = rel.filter((m) => m.max >= low).sort((m1, m2) => m1.min - m2.min);
              if (!cand.length) return;
              const prefix = [];
              cand.forEach((m, idx) => prefix.push(Math.min(idx ? prefix[idx - 1] : 1 / 0, m.bnd)));
              const highs = new Set([budgetMax]);
              cand.forEach((m) => {
                Number.isFinite(m.bnd) && m.bnd > 0 && highs.add(A(Math.min(m.bnd, budgetMax)));
                m.min > low && highs.add(A(Math.min(m.min - 1, budgetMax)));
              });
              const floorHigh = Math.max(low, budgetMin);
              const sorted = Array.from(highs)
                .filter((high) => high >= floorHigh && high >= 150)
                .sort((p1, p2) => p2 - p1);
              for (const high of sorted) {
                let lo = 0,
                  hi = cand.length;
                for (; lo < hi; ) {
                  const mid = (lo + hi) >> 1;
                  cand[mid].min <= high ? (lo = mid + 1) : (hi = mid);
                }
                if (!lo) continue;
                if (prefix[lo - 1] < high) continue;
                const targets = cand.slice(0, lo),
                  gains = targets.map((t) => (t.price > 0 ? M(t.price) - high : 0)),
                  score = gains.reduce((s, g) => s + Math.max(0, g), 0);
                (!best || score > best.score || (score === best.score && low < best.a)) &&
                  (best = { a: low, b: high, targets, score, minGain: Math.min(...gains), avgGain: gains.reduce((s, g) => s + g, 0) / gains.length });
                break;
              }
            });
          return best;
        },
        analyze = (cards, conf) => {
          const prepared = cards.map((card) => {
              const range = rangeOf(card.id),
                price = pr(card.id);
              return Object.assign({}, card, { level: levelOf(card), price, min: range.min, max: range.max, known: range.known, bnd: boundFor(price, conf) });
            }),
            dims = [[]];
          conf.dimLeague && dims.push(["lg"]),
            conf.dimNation && dims.push(["nat"]),
            conf.dimClub && dims.push(["club"]),
            conf.dimPos && dims.push(["pos"]),
            conf.combos && conf.dimPos && (conf.dimLeague && dims.push(["lg", "pos"]), conf.dimNation && dims.push(["nat", "pos"]), conf.dimClub && dims.push(["club", "pos"]));
          const groups = new Map();
          prepared.forEach((card) => {
            const base = card.rar ? `r${card.rar}` : card.level;
            dims.forEach((dim) => {
              if (dim.some((k) => !card[k])) return;
              const key = [base].concat(dim.map((k) => `${k}${card[k]}`)).join("|");
              groups.has(key) || groups.set(key, { key, dim, sample: card, members: [] });
              groups.get(key).members.push(card);
            });
          });
          const found = [];
          // Plusieurs fenêtres par groupe : la meilleure, puis celles des tranches de prix plus basses et plus hautes.
          groups.forEach((group) => {
            const push = (win) => found.push(Object.assign({ key: group.key, dim: group.dim, sample: group.sample, size: group.members.length }, win)),
              first = bestWindow(group.members, conf);
            if (!first) return;
            push(first);
            let cap = N(first.a);
            for (let k = 0; k < 2 && cap >= Math.max(150, v(conf.budgetMin)); k++) {
              const win = bestWindow(group.members, Object.assign({}, conf, { budgetMax: cap }));
              if (!win) break;
              push(win), (cap = N(win.a));
            }
            let low = I(first.b);
            for (let k = 0; k < 2 && low < A(conf.budgetMax); k++) {
              const win = bestWindow(group.members, conf, low);
              if (!win) break;
              push(win), (low = I(win.b));
            }
          });
          found.sort((g1, g2) => g2.score - g1.score);
          const chosen = [];
          for (const res of found) {
            const ids = new Set(res.targets.map((t) => t.id));
            if (chosen.some((c) => c.a <= res.a && c.b >= res.b && res.targets.every((t) => c.ids.has(t.id)))) continue;
            if (chosen.length >= 40) break;
            chosen.push(Object.assign(res, { ids }));
          }
          return {
            results: chosen.map((res) => {
              const s = res.sample,
                crit = {
                  level: s.rar ? "any" : s.level,
                  rarities: s.rar ? [s.rar] : [],
                  league: res.dim.includes("lg") ? s.lg : -1,
                  nation: res.dim.includes("nat") ? s.nat : -1,
                  club: res.dim.includes("club") ? s.club : -1,
                  position: res.dim.includes("pos") ? s.pos : "any",
                },
                parts = [s.rar ? s.rarName || `Rareté ${s.rar}` : { gold: "Or", silver: "Argent", bronze: "Bronze" }[s.level]];
              return (
                res.dim.includes("lg") && parts.push(s.lgName || `Ligue ${s.lg}`),
                res.dim.includes("nat") && parts.push(s.natName || `Nation ${s.nat}`),
                res.dim.includes("club") && parts.push(s.clubName || `Club ${s.club}`),
                res.dim.includes("pos") && parts.push(POS_FR[s.pos] || s.pos),
                {
                  label: parts.join(" · "),
                  crit,
                  a: res.a,
                  b: res.b,
                  size: res.size,
                  minGain: Math.round(res.minGain),
                  avgGain: Math.round(res.avgGain),
                  score: Math.round(res.score),
                  targets: res.targets
                    .slice()
                    .sort((t1, t2) => t2.price - t1.price)
                    .map((t) => ({ id: t.id, name: t.name, ovr: t.ovr, pos: t.pos, price: t.price, min: t.min, max: t.max, known: t.known, holo: t.holo })),
                }
              );
            }),
            stats: {
              cards: prepared.length,
              known: prepared.filter((c) => c.known).length,
              priced: prepared.filter((c) => c.price > 0).length,
              groups: groups.size,
            },
          };
        },
        short = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K` : String(n)),
        setProgress = (text) => {
          run.progress = text;
          const el = pageEl && ji(pageEl, "[data-xp-progress]");
          el && (el.textContent = text);
        },
        cacheInfo = () => {
          const all = Object.values(limitsMap()),
            fresh = all.filter((l) => Date.now() - l[2] < LIMITS_TTL).length;
          return all.length ? `Fourchettes EA en cache : ${all.length} carte(s), ${fresh} de moins de 24 h.` : "Aucune fourchette EA en cache.";
        },
        resultsHtml = () => {
          if (run.error) return `<div class="uts-note is-warn" style="margin-top:8px">${Li(run.error)}</div>`;
          if (!lastResults) return '<p class="uts-empty" style="margin-top:8px">Aucune analyse pour l\'instant.</p>';
          const { results, stats, at } = lastResults,
            head = `<p class="uts-hint" style="margin:8px 0 6px">Analyse du ${new Date(at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} : ${stats.cards} cartes, fourchettes EA connues pour ${stats.known}, prix fut.gg pour ${stats.priced}, ${stats.groups} groupes testés.</p>`;
          return results.length
            ? head +
                results
                  .map(
                    (res, idx) => `
      <div class="uts-xp-item">
        <div class="uts-xp-head"><b>${Li(res.label)}</b><span class="uts-price-tag">${B(res.a)} → ${B(res.b)}</span></div>
        <small>${res.targets.length} carte(s) peuvent apparaître, toutes rentables · profit garanti ≥ ${B(res.minGain)} · moyen ${B(res.avgGain)}</small>
        <details><summary>Voir les ${res.targets.length} carte(s)</summary>
          <div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th class="is-num">Prix fut.gg</th><th class="is-num">Fourchette EA</th><th class="is-num">Profit au max</th></tr></thead><tbody>${res.targets
            .map(
              (t) =>
                `<tr><td>${Li(t.name)} ${t.ovr} ${Li(POS_FR[t.pos] || t.pos || "")}${t.holo ? " (holo)" : ""}</td><td class="is-num">${t.price ? B(t.price) : "?"}</td><td class="is-num">${t.known ? `${short(t.min)}–${short(t.max)}` : "inconnue"}</td><td class="is-num">${t.price ? B(M(t.price) - res.b) : "?"}</td></tr>`,
            )
            .join("")}</tbody></table></div>
        </details>
        <div class="uts-row" style="margin-top:6px">
          <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-xp-test="${idx}">Tester la recherche</button>
          <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-xp-create="${idx}">Créer le filtre</button>
        </div>
        <div data-xp-out="${idx}"></div>
      </div>`,
                  )
                  .join("")
            : head + '<div class="uts-note" style="margin-top:8px">Aucune fenêtre sans intrus avec ces réglages. Élargis le budget, baisse le profit minimum ou ajoute des catégories.</div>';
        },
        render = () => {
          if (!pageEl) return;
          const out = ji(pageEl, "[data-xp-results]");
          out && _i(out, resultsHtml());
          const info = ji(pageEl, "[data-xp-cache]");
          info && (info.textContent = cacheInfo());
          const start = ji(pageEl, '[data-xp-action="run"]'),
            stop = ji(pageEl, '[data-xp-action="stop"]');
          start && (start.disabled = run.running), stop && (stop.hidden = !run.running);
          setProgress(run.progress);
        },
        analyseNow = async () => {
          if (run.running) return;
          if (Is()) return (run.error = "Arrête le bot avant de lancer l'analyse."), void render();
          if (!d() || !p()) return (run.error = "Connecte-toi au web app EA (page d'accueil) avant de lancer l'analyse."), void render();
          const conf = cfg(),
            scopes = [conf.scopeSpecial && "special", conf.scopeGold && "gold", conf.scopeSilver && "silver"].filter(Boolean);
          if (!scopes.length) return (run.error = "Choisis au moins une catégorie de cartes."), void render();
          if (!(v(conf.budgetMax) >= 150)) return (run.error = "Indique un budget (achat max) valide."), void render();
          (run = { running: !0, cancel: !1, progress: "Préparation…", error: "", stats: null }), render();
          try {
            setProgress("Prix fut.gg…"), await Tt(ir());
            const byId = new Map();
            for (const key of scopes) {
              const list = await fetchScope(key, (page, total) =>
                setProgress(`Cartes fut.gg (${SCOPES[key].label}) : page ${page}/${Math.max(1, Math.ceil(total / 30))}`),
              );
              list.forEach((card) => byId.set(card.id, card));
            }
            const cards = Array.from(byId.values());
            Ge(`Explorer : ${cards.length} cartes vendables récupérées sur fut.gg.`);
            await fetchLimits(
              cards.map((c) => c.id),
              (done, total) => setProgress(`Fourchettes de prix EA : ${done}/${total}`),
            );
            setProgress("Calcul des fenêtres…"), await sleepMs(30);
            const out = analyze(cards, conf);
            (lastResults = Object.assign({ at: Date.now() }, out)),
              j(LAST_KEY, lastResults),
              setProgress(`Terminé : ${out.results.length} filtre(s) sans intrus.`),
              Ke(`Explorer : ${out.results.length} filtre(s) sans intrus trouvé(s) sur ${out.stats.cards} cartes.`);
          } catch (e) {
            (run.error = `Analyse interrompue : ${e && e.message ? e.message : e}`), Qe(`Explorer : ${run.error}`), setProgress("");
          } finally {
            (run.running = !1), render();
          }
        },
        criteriaFilter = (res) =>
          H(
            Object.assign({ name: res.label, type: "player", zone: -1 }, res.crit, {
              minBuy: res.a,
              maxBuy: res.b,
              priceMode: "fixed",
              dynamicFloor: !1,
            }),
          ),
        testResult = async (idx) => {
          const res = lastResults && lastResults.results[idx],
            out = pageEl && ji(pageEl, `[data-xp-out="${idx}"]`);
          if (!res || !out) return;
          if (Is()) return void _i(out, '<div class="uts-note is-warn" style="margin-top:6px">Arrête le bot pour tester.</div>');
          _i(out, '<div class="uts-note" style="margin-top:6px">Recherche en cours…</div>');
          const crit = se(criteriaFilter(res), { minBuy: res.a, maxBuy: res.b }),
            found = await ra(crit, 1);
          if (!found.ok) return void _i(out, `<div class="uts-note is-warn" style="margin-top:6px">Recherche refusée : ${Li(found.error.label)} (${found.error.code})</div>`);
          const ids = new Set(res.targets.map((t) => t.id)),
            rows = found.items.map((item) => {
              const auc = Zr(item) || {};
              return { name: ta(item), ovr: ea(item), bin: v(auc.buyNowPrice), target: ids.has(Number(item.definitionId)) };
            }),
            intrus = rows.filter((row) => !row.target).length;
          _i(
            out,
            rows.length
              ? `<div class="uts-note${intrus ? " is-warn" : ""}" style="margin-top:6px">${rows.length} annonce(s) dans la fenêtre${intrus ? ` dont ${intrus} hors liste (le bot les ignorera)` : ", toutes de la liste"} :<br>${rows
                  .slice(0, 12)
                  .map((row) => `${row.target ? "✓" : "⚠"} ${Li(row.name)} ${row.ovr} à ${B(row.bin)}`)
                  .join("<br>")}</div>`
              : `<div class="uts-note" style="margin-top:6px">Aucune annonce dans la fenêtre pour l'instant (${Math.round(found.latency)} ms) : normal, les erreurs de prix sont rares.</div>`,
          );
        },
        createResult = (idx) => {
          const res = lastResults && lastResults.results[idx],
            out = pageEl && ji(pageEl, `[data-xp-out="${idx}"]`);
          if (!res) return;
          const conf = cfg(),
            filter = te(
              Object.assign(criteriaFilter(res), {
                id: "",
                explorer: {
                  targets: res.targets.map((t) => t.id),
                  a: res.a,
                  b: res.b,
                  minProfit: v(conf.minProfit),
                  minPct: Number(conf.minPct) || 0,
                  createdAt: Date.now(),
                  checkedAt: Date.now(),
                },
              }),
              !1,
            );
          Ke(`Filtre « ${filter.name} » créé : ${B(res.a)} → ${B(res.b)}, ${res.targets.length} carte(s) ciblée(s).`),
            out && _i(out, '<div class="uts-note" style="margin-top:6px">Filtre créé dans l\'onglet Cible (prix fixe, « Auto » décoché). Coche-le pour la rotation.</div>');
        },
        targetSets = new WeakMap(),
        isTarget = (filter, item) => {
          const meta = filter.explorer;
          if (!meta || !Array.isArray(meta.targets)) return !0;
          let set = targetSets.get(meta);
          set || ((set = new Set(meta.targets.map(Number))), targetSets.set(meta, set));
          return set.has(Number(item && item.definitionId));
        },
        // Au moment d'acheter : la carte doit encore rapporter le profit minimum d'après fut.gg.
        tooDear = (filter, item, bin) => {
          const meta = filter.explorer,
            defId = Number(item && item.definitionId) || 0,
            price = phCap(defId, pr(defId));
          return !price || bin > boundFor(price, { minProfit: meta.minProfit, minPct: meta.minPct, allowUnpriced: !1 });
        },
        // Revérification périodique d'un filtre créé : fourchettes des cartes ciblées et prix fut.gg du moment.
        revalidate = async (filter) => {
          const meta = filter.explorer,
            conf = cfg();
          if (!meta || !Array.isArray(meta.targets) || meta.invalid) return null;
          if (Date.now() - (meta.checkedAt || 0) < 36e5 * Math.max(0.25, Number(conf.recheckHours) || 2)) return null;
          try {
            await fetchLimits(meta.targets, null, { quiet: !0 });
          } catch (e) {
            Je(`${filter.name} : revérification des fourchettes impossible (${e.message}), nouvel essai plus tard.`);
          }
          await Tt(ir());
          const low = v(filter.minBuy),
            high0 = v(filter.maxBuy),
            limits = { minProfit: meta.minProfit, minPct: meta.minPct, allowUnpriced: !1 };
          let high = high0;
          meta.targets.forEach((id) => {
            const range = rangeOf(id);
            if (range.min > high || range.max < low) return;
            const bnd = boundFor(pr(id), limits);
            bnd < high && (high = A(Math.max(0, bnd)));
          });
          const now = Date.now();
          if (high < low || high < 150)
            return (
              ee(filter.id, { enabled: !1, explorer: Object.assign({}, meta, { checkedAt: now, invalid: !0 }) }),
              Je(`${filter.name} : une carte ciblée n'est plus rentable dans la fenêtre ${B(low)} → ${B(high0)}. Filtre désactivé ; relance l'Explorer.`),
              { disabled: !0 }
            );
          return (
            ee(filter.id, Object.assign({ explorer: Object.assign({}, meta, { checkedAt: now }) }, high < high0 ? { maxBuy: high } : {})),
            high < high0 && Je(`${filter.name} : prix en baisse, achat max abaissé de ${B(high0)} à ${B(high)}.`),
            { maxBuy: high }
          );
        },
        html = () => `
  ${Qi(
    "Explorer : filtres sans intrus",
    `<p class="uts-hint" style="margin:0 0 8px">Cherche des fenêtres [achat min → achat max] où toute carte que les fourchettes de prix EA autorisent à être vendue est rentable. Cartes et prix : fut.gg ; fourchettes : ton web app EA (gardées 24 h). À lancer bot arrêté.</p>` +
      Xi(
        Zi({ bind: "s:explorer.budgetMin", label: "Achat max : de", min: 150, max: 15e6, hint: "crédits" }),
        Zi({ bind: "s:explorer.budgetMax", label: "à", min: 150, max: 15e6, hint: "crédits" }),
        Zi({ bind: "s:explorer.minProfit", label: "Profit garanti min.", min: 0, max: 1e6, hint: "crédits, après taxe 5 %" }),
        Zi({ bind: "s:explorer.minPct", label: "et au moins", float: !0, min: 0, max: 100, hint: "% du prix d'achat" }),
        no({ bind: "s:explorer.scopeSpecial", label: "Cartes spéciales", hint: "≈ 1 000 cartes (holos compris)" }),
        no({ bind: "s:explorer.scopeGold", label: "Cartes or", hint: "≈ 2 600 cartes" }),
        no({ bind: "s:explorer.scopeSilver", label: "Cartes argent", wide: !0, hint: "≈ 9 900 cartes : analyse longue (≈ 15 min la première fois)" }),
        no({ bind: "s:explorer.dimLeague", label: "Par ligue" }),
        no({ bind: "s:explorer.dimNation", label: "Par nation" }),
        no({ bind: "s:explorer.dimClub", label: "Par club" }),
        no({ bind: "s:explorer.dimPos", label: "Par poste" }),
        no({ bind: "s:explorer.combos", label: "Combinaisons avec le poste", wide: !0, hint: "ligue + poste, nation + poste, club + poste" }),
        no({ bind: "s:explorer.allowUnpriced", label: "Accepter les cartes sans prix", wide: !0, hint: "cartes « extinct » : valeur de revente inconnue, désactivé par défaut" }),
        Zi({ bind: "s:explorer.recheckHours", label: "Revérifier les filtres créés toutes les", float: !0, min: 0.25, max: 48, wide: !0, hint: "heures, pendant que le bot tourne" }),
      ) +
      `<div class="uts-row" style="margin-top:8px">
         <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-xp-action="run">Lancer l'analyse</button>
         <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-xp-action="stop" hidden>Arrêter</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-xp-action="clear">Vider le cache des fourchettes</button>
       </div>
       <p class="uts-hint" data-xp-progress></p>
       <p class="uts-hint" data-xp-cache>${cacheInfo()}</p>`,
  )}
  ${Qi("Résultats", `<div data-xp-results>${resultsHtml()}</div>`)}`,
        bind = (el) => {
          (pageEl = el), lastResults || (lastResults = L(LAST_KEY, null));
          el &&
            (el.addEventListener("click", (ev) => {
              const btn = ev.target.closest("[data-xp-action], [data-xp-test], [data-xp-create]");
              if (!btn) return;
              if (btn.dataset.xpTest != null) return void testResult(Number(btn.dataset.xpTest));
              if (btn.dataset.xpCreate != null) return void createResult(Number(btn.dataset.xpCreate));
              const act = btn.dataset.xpAction;
              "run" === act
                ? analyseNow()
                : "stop" === act
                  ? ((run.cancel = !0), setProgress("Arrêt demandé…"))
                  : "clear" === act && ((limitsCache = {}), saveLimits(), render(), Ge("Explorer : cache des fourchettes vidé."));
            }),
            render());
        };
      const hasLimit = (id) => {
          const c = limitsMap()[id];
          return !!c && Date.now() - c[2] < LIMITS_TTL;
        },
        floorOf = (id) => {
          const c = limitsMap()[id];
          return c && c[0] > 0 ? c[0] : 0;
        };
      return { html, bind, isTarget, tooDear, revalidate, analyze, bestWindow, fetchLimits, hasLimit, floorOf, fetchScope };
    })(),
    // ======================================================================
    // Galerie (v3.0.0) : achète les cartes manquantes qui font monter le score de galerie FUT
    // (collections de clubs uniquement : ni raretés, ni ligues), avec un bénéfice minimum, puis les revend.
    // État de la collection : web app EA (recherche « concept » par club, drapeau isCollected,
    // gradingScore). Données des collections et formule du score : Paletools 27.2.1.
    // Prix d'achat : fut.gg (plafonné par la médiane FUTBIN si l'historique est en mémoire).
    // ======================================================================
    gal = (() => {
      const DATA_KEY = "galleryData",
        BOUGHT_KEY = "galleryBought",
        LOG_KEY = "galleryLog",
        TTL = 12 * 36e5,
        GAL_CATS = UTS_DATA.GAL_CATS,
        GAL_LEAGUES = UTS_DATA.GAL_LEAGUES,
        GAL_TAGS = UTS_DATA.GAL_TAGS,
        GAL_SETS = UTS_DATA.GAL_SETS,
        GAL_RSETS = UTS_DATA.GAL_RSETS,
        RATING = { 99: 1e5, 98: 9e4, 97: 85e3, 96: 55e3, 95: 4e4, 94: 3e4, 93: 25e3, 92: 2e4, 91: 19e3, 90: 14e3, 89: 11e3, 88: 8300, 87: 5500, 86: 4100, 85: 2100, 84: 830, 83: 410, 82: 340, 81: 280, 80: 180, 79: 160, 78: 140, 77: 120, 76: 100, 75: 90 },
        WOMEN_LEAGUES = [2215, 2216, 2218, 2222, 2221],
        SET_BY_ID = new Map(),
        sleepMs = (ms) => new Promise((res) => setTimeout(res, ms));
      GAL_SETS.forEach((s) => SET_BY_ID.set(s[0], { id: s[0], name: s[1], club: s[2], req: s[3], kind: s[4], cat: s[5], grades: s[6].map((g) => ({ name: g[0], score: g[1], tokens: g[2] })).sort((a, b) => a.score - b.score) }));
      // Raretés : cartes repérées sur fut.gg (nom de rareté, ligue Icônes, holo), état lu dans le web app EA.
      GAL_RSETS.forEach((s) => SET_BY_ID.set(s[0], { id: s[0], name: s[1], club: 0, req: s[2], kind: 3, cat: 7, rule: s[3], grades: s[4].map((g) => ({ name: g[0], score: g[1], tokens: g[2] })).sort((a, b) => a.score - b.score) }));
      let building = null,
        limitsBusy = null,
        data = null,
        bought = null,
        log = null,
        load = { running: !1, cancel: !1, progress: "", error: "", done: 0, total: 0, promise: null },
        lastQueue = null,
        pageEl = null,
        inspectId = 0,
        renderTimer = 0,
        poolCache = null;
      const cfg = () => Object.assign({ minPct: 5, maxPrice: 4e5, tries: 2, minGain: 1 }, he().gallery || {}),
        getData = () => (data || (data = L(DATA_KEY, null)), data && data.v === 2 ? data : null),
        boughtSet = () => bought || (bought = new Map(L(BOUGHT_KEY, []) || [])),
        saveBought = () => j(BOUGHT_KEY, Array.from(boughtSet().entries()).slice(-3e3)),
        getLog = () => log || (log = L(LOG_KEY, []) || []),
        saveLog = () => j(LOG_KEY, getLog().slice(-500)),
        short = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K` : String(Math.round(n))),
        pts = (n) => Math.round(n).toLocaleString("fr-FR"),
        // Carte compacte : [id, note, rareté, score EA, nation, club, ligue, id de base, holo, mauvais pied, gestes, postes, collectée, nom]
        unpack = (a) => ({ id: a[0], r: a[1], rare: a[2], sc: a[3], nat: a[4], team: a[5], lg: a[6], base: a[7], foil: a[8], wf: a[9], sm: a[10], pos: a[11] ? a[11].split(",") : [], col: !!a[12], name: a[13] || "Carte", fo: !!a[14] }),
        pack = (c) => [c.id, c.r, c.rare, c.sc, c.nat, c.team, c.lg, c.base, c.foil, c.wf, c.sm, c.pos.join(","), c.col ? 1 : 0, c.name, c.fo ? 1 : 0],
        isCollected = (c) => c.col || boughtSet().has(c.id),
        scoreOf = (c) => (c.sc > 0 ? c.sc : RATING[c.r] || (c.r >= 65 ? 35 : c.r >= 45 ? 20 : 0)),
        attrOf = (c, a) => {
          switch (a) {
            case "NATION":
              return c.nat;
            case "CLUB":
              return c.team;
            case "LEAGUEID":
              return c.lg;
            case "RARE":
              return c.rare;
            case "BASE_DEF_ID":
              return c.base;
            case "LEVEL":
              return c.r < 65 ? "bronze" : c.r < 75 ? "silver" : "gold";
            case "FIRST_OWNED":
              return c.fo ? 1 : 0; // carte achetée = jamais premier détenteur ; ignoré aussi pour les cartes déjà collectées
            case "HYPER_COSMETIC_TYPE":
              return c.foil;
            case "WEAK_FOOT":
              return c.wf;
            case "SKILL_MOVES":
              return c.sm;
            case "POSSIBLE_POSITIONS":
              return c.pos;
            default:
              return;
          }
        },
        sumScore = (list) => list.reduce((s, c) => s + scoreOf(c), 0),
        // Règle d'un bonus (formule Paletools).
        applyRule = (items, rule) => {
          const [type, attr, values] = rule,
            vals = values.map(String);
          if ("MAX_COUNT_ALL_SAME" === type || "COUNT_DIFF" === type) {
            const groups = new Map();
            for (const c of items) {
              const val = attrOf(c, attr);
              if (null == val || Number(val) < 0) continue;
              const key = String(val);
              groups.has(key) || groups.set(key, []), groups.get(key).push(c);
            }
            return "COUNT_DIFF" === type
              ? Array.from(groups.values()).map((g) => g.slice().sort((a, b) => scoreOf(b) - scoreOf(a))[0])
              : Array.from(groups.values()).sort((a, b) => b.length - a.length || sumScore(b) - sumScore(a))[0] || [];
          }
          return items.filter((c) => {
            const val = attrOf(c, attr);
            return null != val && ("MIN_COUNT" === type ? Number(val) >= Number(values[0]) : (Array.isArray(val) ? val : [val]).some((x) => vals.includes(String(x))));
          });
        },
        // Score d'une collection : les meilleures cartes (autant que demandé) + bonus.
        setScore = (set, items) => {
          const seen = new Set(),
            by = (a, b) => scoreOf(b) - scoreOf(a) || b.r - a.r || a.id - b.id,
            uniq = items.filter((c) => !seen.has(c.id) && seen.add(c.id)).sort(by),
            fo = uniq.filter((c) => c.fo),
            other = uniq.filter((c) => !c.fo);
          // Premier détenteur : on essaie chaque nombre de cartes 1er détenteur gardées (les meilleures),
          // complété par les meilleures autres cartes, et on garde la sélection au plus haut score.
          let best = evalSel(set, uniq.slice(0, set.req));
          for (let k = 1; k <= Math.min(fo.length, set.req); k += 1) {
            const r = evalSel(set, fo.slice(0, k).concat(other.slice(0, set.req - k)));
            r.total > best.total && (best = r);
          }
          return best;
        },
        // Score d'une sélection donnée telle quelle (bonus compris, premier détenteur inclus).
        evalSel = (set, sel) => {
          const base = sumScore(sel),
            bonus = GAL_TAGS.reduce((tot, tag) => {
              let m = sel;
              for (const rule of tag[1]) m = applyRule(m, rule);
              const tier = tag[2].filter((t) => m.length >= t[0]).pop();
              return tot + (tier ? Math.floor((sumScore(m) * tier[1]) / 100) : 0);
            }, 0),
            total = base + bonus,
            complete = sel.length >= set.req,
            reached = set.grades.filter((g) => total >= g.score);
          return {
            total,
            count: sel.length,
            complete,
            grade: reached.length ? reached[reached.length - 1].name : "–",
            tokens: complete ? reached.reduce((s, g) => s + g.tokens, 0) : 0,
            next: set.grades.find((g) => g.score > total) || null,
          };
        },
        // Clubs d'une collection : club + équipe liée (hommes / femmes) selon la description EA.
        // null : collection féminine dont l'équipe n'a pas pu être trouvée (mieux vaut l'ignorer que lire l'équipe masculine).
        pageList = (x) => {
          if (!x) return [];
          try {
            const PA = r("Array");
            if (PA && "function" == typeof PA.from) return Array.from(PA.from(x));
          } catch (e) {}
          try {
            return Array.from(x);
          } catch (e) {
            return [];
          }
        },
        // Cartes spéciales fut.gg (toutes, échangeables ou non), gardées 6 h.
        specialPool = async (isCancelled) => {
          if (poolCache && Date.now() - poolCache.at < 6 * 36e5) return poolCache.list;
          const ggJson = (url) =>
            new Promise((resolve, reject) =>
              kt({
                method: "GET",
                url,
                headers: { Accept: "application/json" },
                timeout: 2e4,
                onload: (res) => {
                  const st = Number(res && res.status) || 0;
                  if (200 !== st)
                    return reject(new Error(403 === st ? "fut.gg refuse l'accès (403) : ouvre www.fut.gg une fois dans un onglet de ce navigateur, puis relance" : `fut.gg HTTP ${st || "sans réponse"}`));
                  try {
                    resolve(JSON.parse(String(res.responseText || res.response || "")));
                  } catch (e) {
                    reject(new Error("fut.gg : réponse illisible"));
                  }
                },
                onerror: () => reject(new Error("fut.gg : pas de réponse")),
                ontimeout: () => reject(new Error("fut.gg : pas de réponse")),
              }),
            );
          const list = [];
          let page = 1,
            total = 0,
            fails = 0;
          for (; page && page <= 250; ) {
            if (isCancelled()) throw new Error("lecture arrêtée");
            let d;
            try {
              d = await ggJson(`https://www.fut.gg/api/fut/players/v2/${$t()}/definitions/?excluded_rarity_id=0&show_holographics=true&page=${page}`);
            } catch (e) {
              if (++fails > 3 || /403/.test(e.message)) throw e;
              await sleepMs(3e3);
              continue;
            }
            (fails = 0), (total = Number(d.total) || total);
            (d.data || []).forEach((x) =>
              list.push({ id: Number(x.eaId) || 0, rar: Number(x.rarityEaId) || 0, rn: String((x.rarity && x.rarity.name) || "").toLowerCase(), lg: Number(x.leagueEaId) || 0, holo: !!x.holographicType }),
            );
            setProgress(`Cartes spéciales fut.gg : page ${page}/${Math.max(page, Math.ceil(total / 30))}`);
            (page = d.next), await sleepMs(300);
          }
          return (poolCache = { at: Date.now(), list }), list;
        },
        ruleMatch = (rule, d) => {
          switch (rule) {
            case "icon":
              return 2118 === d.lg || /\bicons?\b/.test(d.rn);
            case "hero":
              return /\bhero(es)?\b/.test(d.rn);
            case "totw":
              return 3 === d.rar || /^totw\b|team of the week/.test(d.rn);
            case "holo":
              return d.holo;
            default:
              return "string" == typeof rule && rule.startsWith("name:") && d.rn.includes(rule.slice(5).toLowerCase());
          }
        },
        // Cartes d'une rareté dans le web app EA (recherche « concept » par numéros de carte, 25 à la fois).
        searchRarity = async (set, isCancelled) => {
          const svc = a();
          if (!svc || !svc.Item || "function" != typeof svc.Item.searchConceptItems)
            throw new Error("fonction EA de la collection introuvable (web app pas prêt ?)");
          const ids = Array.from(new Set((await specialPool(isCancelled)).filter((d) => d.id > 0 && ruleMatch(set.rule, d)).map((d) => d.id))),
            out = [];
          for (let k = 0; k < ids.length; k += 25) {
            if (isCancelled()) throw new Error("lecture arrêtée");
            setProgress(`Lecture de la galerie EA : ${set.name} (${Math.min(ids.length, k + 25)}/${ids.length})`);
            let res = null;
            for (let attempt = 0; attempt < 3; attempt += 1) {
              res = await ba("galerie", (crit) => svc.Item.searchConceptItems(crit), ids.slice(k, k + 25));
              if (res.ok) break;
              if (isCancelled()) throw new Error("lecture arrêtée");
              await sleepMs(3e3 * (attempt + 1));
            }
            if (!res.ok) throw new Error(`collection ${set.name} illisible (${res.error ? res.error.label : "erreur EA"})`);
            res.items.forEach((it) => out.push(toCard(it)));
            await sleepMs(400 + 400 * Math.random());
          }
          return { ids: ids.length, cards: out };
        },
        clubsFor = (set) => {
          if (3 === set.kind) return null;
          let ids = [set.club];
          if (!set.kind) return ids;
          try {
            const fac = r("factories"),
              links = [];
            pageList(fac.DataProvider.teamConfigRepo.getTeamLinks()).forEach((pair) => {
              const x = Number(pair[0]),
                y = Number(pair[1]);
              x === set.club ? links.push(y) : y === set.club && links.push(x);
            });
            if (1 === set.kind) ids = ids.concat(links);
            else {
              const women = new Set();
              WOMEN_LEAGUES.forEach((lg) => pageList(fac.DataProvider.getTeamDP(lg)).forEach((t) => Number(t.id) > 0 && women.add(Number(t.id))));
              const w = ids.concat(links).filter((id) => women.has(id));
              if (!w.length) return null;
              ids = w;
            }
          } catch (e) {
            if (2 === set.kind) return null;
          }
          return Array.from(new Set(ids.filter(Boolean)));
        },
        // Lecture d'une carte EA. Sous Firefox, le script voit les objets du web app à travers une « vitre »
        // (Xray) qui cache les accesseurs : on lit l'objet réel (wrappedJSObject) et on essaie plusieurs noms.
        toCard = (it) => {
          let w = it;
          try {
            w = it.wrappedJSObject || it;
          } catch (e) {}
          const g = (fn, d) => {
              try {
                const x = fn();
                return null == x ? d : x;
              } catch (e) {
                return d;
              }
            },
            num = (...names) => {
              for (const n of names) {
                const x = g(() => {
                  const val = w[n];
                  return "function" == typeof val ? val.call(w) : val;
                }, null);
                if (null != x && "" !== x && Number.isFinite(Number(x))) return Number(x);
              }
              return 0;
            },
            stat = g(() => ("function" == typeof w.getStaticData ? w.getStaticData() : w._staticData), null) || {},
            PP = r("PlayerPosition") || {},
            id = num("definitionId", "_definitionId", "id");
          const rating = num("rating", "_rating", "getRating") || Number(g(() => stat.rating, 0)) || 0,
            col = g(() => {
              const val = w.isCollected;
              return "function" == typeof val ? val.call(w) : null != val ? val : w._isCollected;
            }, !1);
          return {
            id,
            r: rating,
            rare: num("rareflag", "_rareflag", "rareFlag"),
            sc: num("gradingScore", "_gradingScore", "getGradingScore"),
            nat: num("nationId", "_nationId", "nation") || Number(g(() => stat.nationId, 0)) || 0,
            team: num("teamId", "_teamId", "clubId"),
            lg: num("leagueId", "_leagueId", "league"),
            base: num("databaseId", "_databaseId") || 16777215 & id,
            foil: g(() => ("function" == typeof w.getFoilSubtype ? Number(w.getFoilSubtype()) : -1), -1),
            wf: num("getWeakFoot", "_weakFoot", "weakFoot"),
            sm: num("getSkillMoves", "_skillMoves", "skillMoves"),
            pos: Array.from(g(() => w.possiblePositions || w._possiblePositions, null) || [g(() => w.preferredPosition, null)])
              .map((p) => ("number" == typeof p ? PP[p] : p))
              .filter((p) => "string" == typeof p && p),
            col: !!col,
            name: ta(w) || ta(it),
            owners: num("owners", "_owners"),
          };
        },
        // Toutes les cartes d'un club (collectées ou non), recherche « concept » du web app EA.
        searchClub = async (club, isCancelled) => {
          const svc = a();
          if (!svc || !svc.Item || "function" != typeof svc.Item.searchConceptItems)
            throw new Error("fonction EA de la collection introuvable (web app pas prêt ?)");
          const out = [];
          for (let offset = 0, page = 0; page < 8; page += 1) {
            if (isCancelled()) throw new Error("lecture arrêtée");
            const C = r("UTSearchCriteriaDTO");
            let crit;
            try {
              crit = "function" == typeof C ? new C() : {};
            } catch (e) {
              crit = {};
            }
            (crit.type = "player"), (crit.club = club), (crit.count = 200), (crit.offset = offset);
            try {
              const SST = r("SearchSortType"),
                SSO = r("SearchSortOrder");
              SST && null != SST.RATING && (crit.sortBy = SST.RATING), SSO && null != SSO.DESCENDING && (crit.sort = SSO.DESCENDING);
            } catch (e) {}
            let res = null;
            for (let attempt = 0; attempt < 3; attempt += 1) {
              res = await Yr("galerie", () => svc.Item.searchConceptItems(crit), 2e4);
              if (res.ok) break;
              if (isCancelled()) throw new Error("lecture arrêtée");
              await sleepMs(3e3 * (attempt + 1));
            }
            if (!res.ok) throw new Error(`collection du club ${club} illisible (${res.error ? res.error.label : "erreur EA"})`);
            const resp = (res.response && res.response.response) || (res.response && res.response.data) || {},
              items = Array.from(resp.items || []);
            items.forEach((it) => {
              const t = Number(it.teamId);
              (!t || t === club) && out.push(toCard(it));
            });
            if (resp.retrievedAll || items.length < 200) break;
            (offset += 200), await sleepMs(400 + 400 * Math.random());
          }
          return out;
        },
        setProgress = (text) => {
          load.progress = text;
          const el = pageEl && ji(pageEl, "[data-gal-progress]");
          el && (el.textContent = text);
        },
        // Lecture de toute la galerie (≈ 200 requêtes EA, quelques minutes). isCancelled : arrêt du bot ou bouton.
        readGallery = (isCancelled = () => load.cancel) =>
          load.promise ||
          (load.promise = (async () => {
            (load.running = !0), (load.error = ""), (load.cancel = !1);
            const sets = Array.from(SET_BY_ID.values()),
              out = {},
              skipped = [],
              noCards = [];
            (load.total = sets.length), (load.done = 0), render();
            try {
              setProgress("Lecture des premiers détenteurs (Paletools)…");
              let pt = { ok: !1, map: new Map(), error: "" };
              try {
                pt = await gx.owners();
              } catch (e) {
                pt = { ok: !1, map: new Map(), error: Ze(e) };
              }
              const foStats = { pt: 0, ea: 0 };
              for (const set of sets) {
                if (isCancelled()) throw new Error("lecture arrêtée");
                setProgress(`Lecture de la galerie EA : ${set.name} (${load.done + 1}/${sets.length})`);
                const cards = [];
                if (3 === set.kind) {
                  const rr = await searchRarity(set, isCancelled);
                  if (!rr.ids) {
                    noCards.push(set.name), (load.done += 1);
                    continue;
                  }
                  rr.cards.forEach((c) => cards.push(c));
                }
                const clubs = 3 === set.kind ? [] : clubsFor(set);
                if (!clubs) {
                  skipped.push(set.name), (load.done += 1);
                  continue;
                }
                for (const club of clubs) {
                  (await searchClub(club, isCancelled)).forEach((c) => cards.push(c));
                  await sleepMs(500 + 600 * Math.random());
                }
                const uniq = new Map();
                cards.forEach((c) => {
                  const o = uniq.get(c.id);
                  (!o || (c.col && !o.col)) && uniq.set(c.id, c);
                }),
                  (out[set.id] = Array.from(uniq.values()).map((c) => {
                    const own = pt.map.has(c.id) ? pt.map.get(c.id) : c.owners > 0 ? c.owners : 0;
                    return (c.fo = !!c.col && !boughtSet().has(c.id) && 1 === own), c.fo && (pt.map.get(c.id) === 1 ? (foStats.pt += 1) : (foStats.ea += 1)), pack(c);
                  })),
                  (load.done += 1);
              }
              (data = { v: 2, at: Date.now(), platform: ir(), sets: out, fo: 1 }), j(DATA_KEY, data);
              const n = Object.values(out).reduce((s, l) => s + l.length, 0);
              const nSets = Object.keys(out).length,
                zero = Object.values(out).reduce((s2, l) => s2 + l.filter((c) => !c[1]).length, 0);
              n && zero > n / 2 &&
                Je(`Galerie : note illisible pour ${zero} carte(s) sur ${n} : les points seront faux, signale-le.`);
              Ge(`Galerie : ${nSets} collections lues (${n} cartes).`),
                Ge(pt.ok ? `Galerie : ${foStats.pt + foStats.ea} carte(s) premier détenteur prise(s) en compte (base Paletools : ${foStats.pt}, données EA : ${foStats.ea}).` : `Galerie : base Paletools illisible (${pt.error || "?"}), premiers détenteurs lus dans les données EA seulement : ${foStats.ea}.`),
                noCards.length && Je(`Galerie : aucune carte trouvée sur fut.gg pour ${noCards.join(", ")} : rubrique ignorée.`),
                skipped.length && Je(`Galerie : ${skipped.length} collection(s) féminine(s) ignorée(s), équipe introuvable dans le web app : ${skipped.join(", ")}.`),
                setProgress(`Galerie lue : ${nSets} collections, ${n} cartes.`);
              lastQueue = null;
            } catch (e) {
              (load.error = Ze(e)), setProgress(`Lecture interrompue : ${load.error}`);
            } finally {
              (load.running = !1), (load.promise = null), render();
            }
          })()),
        dataFresh = () => {
          const d = getData();
          return !!d && Date.now() - d.at < TTL && (!d.platform || d.platform === ir());
        },
        setCards = (set) => ((getData() || {}).sets || {})[set.id],
        // Prix d'achat max rentable pour une carte, au moment présent. null : pas rentable / pas de prix / attente FUTBIN.
        liveBuy = (c, conf, warm) => {
          const price = pr(c.id);
          if (!(price > 0)) return null;
          const ph = phCfg();
          let ref = price;
          if (ph.on && ph.min > 0 && price >= ph.min) {
            const st = phStats(c.id);
            if (st) ref = Math.min(price, st.ref, st.moment);
            else if (!phFailed(c.id)) return warm && phBusy.size < 2 && phWarm(c.id, { name: c.name, rating: c.r }), null;
          }
          const buyMax = A(Math.floor(M(ref) / (1 + Math.max(0, Number(conf.minPct) || 0) / 100)));
          return buyMax >= 200 && buyMax >= floor(c.id, c.r) && buyMax <= v(conf.maxPrice) ? { price, ref, buyMax } : null;
        },
        // Prix minimum de vente d'une carte : fourchette EA (mise en cache), sinon argent 350 / or 650.
        floor = (id, rating) => {
          const lo = xp.floorOf(id);
          return lo > 0 ? lo : rating >= 75 ? 650 : rating >= 65 ? 350 : 0;
        },
        // Demande à EA les fourchettes manquantes (en arrière-plan, 400 cartes max à la fois).
        ensureLimits = (ids) => {
          if (limitsBusy) return limitsBusy;
          const miss = Array.from(new Set(ids)).filter((id) => id > 0 && !xp.hasLimit(id)).slice(0, 400);
          return miss.length
            ? (limitsBusy = xp
                .fetchLimits(miss, null, { quiet: !0 })
                .catch(() => {})
                .then(() => {
                  limitsBusy = null;
                }))
            : Promise.resolve();
        },
        // Gain de points d'une carte ajoutée à une collection, identique à setScore(have + carte) - setScore(have).
        // Les sélections de départ sont calculées une fois ; une carte trop faible pour y entrer ne change rien (gain 0).
        gainer = (set, have) => {
          const seen = new Set(),
            by = (a, b) => scoreOf(b) - scoreOf(a) || b.r - a.r || a.id - b.id,
            uniq = have.filter((c) => !seen.has(c.id) && seen.add(c.id)).sort(by),
            fo = uniq.filter((c) => c.fo),
            other = uniq.filter((c) => !c.fo),
            K = Math.min(fo.length, set.req),
            pick = (k, all, oth) => (k ? fo.slice(0, k).concat(oth.slice(0, set.req - k)) : all.slice(0, set.req)),
            base = [],
            rank = (list, c) => {
              let lo = 0,
                hi = list.length;
              while (lo < hi) {
                const mid = (lo + hi) >> 1;
                by(list[mid], c) < 0 ? (lo = mid + 1) : (hi = mid);
              }
              return lo;
            };
          for (let k = 0; k <= K; k += 1) base.push(evalSel(set, pick(k, uniq, other)).total);
          const cur = Math.max(...base),
            memo = new Map();
          return {
            cur,
            gain: (c) => {
              if (memo.has(c.id)) return memo.get(c.id);
              let g = 0;
              if (c.fo || seen.has(c.id)) g = setScore(set, have.concat(c)).total - cur;
              else {
                const rO = rank(other, c),
                  rU = rank(uniq, c);
                if (rO < set.req || rU < set.req) {
                  const top = (list, r) => list.slice(0, Math.min(r, set.req)).concat(c, list.slice(r, Math.max(r, set.req))),
                    oth = top(other, rO);
                  let best = cur;
                  for (let k = 0; k <= K; k += 1) {
                    if (k ? rO >= set.req - k : rU >= set.req) continue;
                    best = Math.max(best, evalSel(set, pick(k, k ? null : top(uniq, rU), oth)).total);
                  }
                  g = best - cur;
                }
              }
              return memo.set(c.id, g), g;
            },
          };
        },
        // Un calcul par collection, gardé tant que ni la galerie lue ni tes cartes collectées ne changent.
        gainCache = new Map(),
        gainsFor = (set, have) => {
          const d = getData(),
            key = `${d ? d.at : 0}|${have.length}`,
            old = gainCache.get(set.id);
          if (old && old.key === key) return old.g;
          const g = gainer(set, have);
          return gainCache.set(set.id, { key, g }), g;
        },
        // Verdict d'une carte d'une collection : cible ou raison de l'exclusion.
        judge = (set, c, gains, conf) => {
          if (isCollected(c)) return { st: "have" };
          const price = pr(c.id);
          if (!(price > 0)) return { st: "noprice" };
          const buyMax = A(Math.floor(M(price) / (1 + Math.max(0, Number(conf.minPct) || 0) / 100)));
          if (buyMax < 200) return { st: "cheap", price, buyMax };
          if (buyMax < floor(c.id, c.r)) return { st: "floor", price, buyMax };
          if (buyMax > v(conf.maxPrice)) return { st: "dear", price, buyMax };
          const gain = gains.gain(c);
          if (gain < Math.max(1, v(conf.minGain))) return { st: "nogain", price, buyMax, gain };
          return { st: "target", price, buyMax, gain };
        },
        STATUS = { have: "✓ collectée", noprice: "sans prix fut.gg", floor: "sous le prix min. EA", cheap: "trop bon marché", dear: "trop chère", nogain: "aucun gain", target: "cible" },
        // Cartes à chercher : manquantes, avec un prix fut.gg, dans le budget, qui font monter le score.
        // Rend la main à la page toutes les 12 ms. MessageChannel : pas ralenti quand l'onglet est en arrière-plan.
        breathe = () =>
          new Promise((ok) => {
            const ch = new MessageChannel();
            (ch.port1.onmessage = () => (ch.port1.close(), ok())), ch.port2.postMessage(0);
          }),
        buildQueue = () => building || (building = computeQueue().finally(() => (building = null))),
        visible = () => !!(vu && vu.classList.contains("is-open") && "galerie" === he().ui.activeTab),
        computeQueue = async () => {
          let slice = performance.now();
          const conf = cfg(),
            out = [],
            stats = { clubs: 0, cards: 0, missing: 0, priced: 0, eligible: 0, points: 0, noprice: 0, floor: 0, cheap: 0, dear: 0, nogain: 0 };
          for (const set of SET_BY_ID.values()) {
            const raw = setCards(set);
            if (!raw) continue;
            stats.clubs += 1;
            const cards = raw.map(unpack),
              have = cards.filter(isCollected),
              gains = gainsFor(set, have);
            stats.cards += cards.length;
            for (const c of cards) {
              if (performance.now() - slice > 12) await breathe(), (slice = performance.now());
              const jd = judge(set, c, gains, conf);
              if ("have" === jd.st) continue;
              stats.missing += 1;
              if ("noprice" !== jd.st) stats.priced += 1;
              if ("target" !== jd.st) {
                stats[jd.st] += 1;
                continue;
              }
              out.push({ id: c.id, name: c.name, r: c.r, lg: c.lg, set: set.id, club: set.name, gain: jd.gain, price: jd.price, buyMax: jd.buyMax });
            }
          }
          const merged = new Map();
          out.forEach((c) => {
            const m = merged.get(c.id);
            m ? ((m.gain += c.gain), (m.club += ` + ${c.club}`), c.gain > m.best && ((m.best = c.gain), (m.set = c.set))) : merged.set(c.id, Object.assign({}, c, { best: c.gain }));
          });
          out.length = 0;
          merged.forEach((c) => out.push(c));
          // Priorité : les cartes qui rapportent le plus de points d'abord, puis le plus de points par crédit.
          out.sort((a, b) => b.gain - a.gain || b.gain / b.price - a.gain / a.price);
          (stats.eligible = out.length), (stats.points = out.reduce((s, c) => s + c.gain, 0));
          return (lastQueue = { at: Date.now(), list: out, stats }), lastQueue;
        },
        // Détail d'un club : toutes les cartes lues et leur verdict (diagnostic).
        inspectHtml = () => {
          const d = getData();
          if (!d) return "";
          const opts = Array.from(SET_BY_ID.values())
            .filter((set) => d.sets[set.id])
            .sort((a, b) => a.name.localeCompare(b.name, "fr"))
            .map((set) => `<option value="${set.id}"${set.id === inspectId ? " selected" : ""}>${Li(set.name)} (${d.sets[set.id].length})</option>`)
            .join("");
          const set = SET_BY_ID.get(inspectId);
          let body = "";
          if (set && d.sets[set.id]) {
            const conf = cfg(),
              cards = d.sets[set.id].map(unpack),
              have = cards.filter(isCollected),
              sc = setScore(set, have),
              teams = new Map();
            cards.forEach((c) => teams.set(c.team, (teams.get(c.team) || 0) + 1));
            const rows = cards
              .map((c) => Object.assign({ c }, judge(set, c, gainsFor(set, have), conf)))
              .sort((x, y) => scoreOf(y.c) - scoreOf(x.c) || y.c.r - x.c.r);
            body = `<p class="uts-hint" style="margin:6px 0">Équipes lues : ${Array.from(teams.entries())
              .map(([t, n]) => `n° ${t} (${n})`)
              .join(", ")} · ${have.length} collectée(s) · dont ${have.filter((c) => c.fo).length} premier détenteur · score ${pts(sc.total)} (note ${sc.grade}, ${sc.count}/${set.req}) · prix fut.gg chargés : ${Pt().count || 0} cartes.</p>
      <div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th class="is-num">Points</th><th class="is-num">Prix fut.gg</th><th>Verdict</th></tr></thead><tbody>${rows
        .map(
          (x) =>
            `<tr><td>${Li(x.c.name)} ${x.c.r}<br><small>n° ${x.c.id}</small></td><td class="is-num">${pts(scoreOf(x.c))}</td><td class="is-num">${x.price ? B(x.price) : "–"}</td><td>${"have" === x.st && x.c.fo ? "✓ collectée · 1er détenteur" : STATUS[x.st]}${"target" === x.st ? ` +${pts(x.gain)}` : ""}</td></tr>`,
        )
        .join("")}</tbody></table></div>`;
          }
          return `<div class="uts-row" style="margin-top:4px"><select class="uts-input" data-gal-inspect><option value="">Choisir une collection…</option>${opts}</select></div>${body}`;
        },
        newRun = () => ({ startedAt: Date.now(), queue: null, tried: new Set(), cur: null, passes: 0, triedInPass: 0, dirty: !1, poorWarnAt: 0, buys: 0, gain: 0 }),
        packFilter = (e, c) => {
          const f = H({ id: "galerie", name: `Galerie · ${c.name} ${c.r}`, definitionId: c.id, maxBuy: c.buyMax, priceMode: "fixed", sellMode: "futbin" });
          return (
            (f.gallery = { id: c.id, set: c.set, club: c.club, gain: c.gain, price: c.price, name: c.name, r: c.r, lg: c.lg }),
            e.currentFilterId !== `gal-${c.id}` && ((e.currentFilterId = `gal-${c.id}`), (e.page = 1), Ce({ filterName: `${f.name} (${c.club})` }), scheduleRender()),
            { filter: f, maxBuy: c.buyMax }
          );
        },
        // Moteur : prochaine carte à chercher (appelé à la place de la rotation des filtres).
        next = (e, t) => {
          const g = e.gallery;
          if (!dataFresh()) return load.running || readGallery(() => e.token.cancelled || e.stopping), null;
          if (!Pt().loaded) return Tt(ir()), null;
          const conf = cfg(),
            tries = Math.max(1, Math.min(10, v(conf.tries) || 2));
          if (!g.queue || g.dirty) {
            // Calcul en arrière-plan : la recherche reprend dès qu'il est prêt.
            g.building ||
              ((g.building = !0),
              (g.dirty = !1),
              buildQueue()
                .then((q) => ((g.queue = q.list), ensureLimits(g.queue.map((c) => c.id))))
                .catch((e) => ((g.dirty = !0), Qe(`Galerie : calcul des cartes visées impossible (${Ze(e)}).`)))
                .finally(() => (g.building = !1)));
            return null;
          }
          if (g.building) return null;
          if (g.cur && g.cur.tries < tries && !boughtSet().has(g.cur.id)) {
            const live = liveBuy(g.cur, conf, !0);
            if (live) return (g.cur.tries += 1), (g.cur.buyMax = live.buyMax), packFilter(e, g.cur);
          }
          g.cur = null;
          const avail = m() ? m() - v(t.buy.coinsReserve) : 1 / 0;
          g.poor = !1;
          for (let round = 0; round < 2; round += 1) {
            for (const c of g.queue) {
              if (g.tried.has(c.id) || boughtSet().has(c.id)) continue;
              const live = liveBuy(c, conf, !0);
              if (!live) continue;
              if (live.buyMax > avail) {
                g.poor = !0;
                continue;
              }
              return g.tried.add(c.id), (g.triedInPass += 1), (g.cur = Object.assign({}, c, live, { tries: 1 })), packFilter(e, g.cur);
            }
            if (!g.triedInPass) break;
            (g.passes += 1),
              Date.now() - (g.passLogAt || 0) > 9e5 &&
                ((g.passLogAt = Date.now()), Ge(`Galerie : tour ${g.passes} terminé (${g.triedInPass} carte(s) cherchée(s)), nouveau tour avec les prix à jour.`)),
              g.tried.clear(),
              (g.triedInPass = 0),
              (g.dirty = !0);
            return null;
          }
          return null;
        },
        // Moteur : aucune carte disponible pour l'instant.
        idle = (e, t) => {
          const g = e.gallery;
          if (load.running) return Ce({ detail: load.progress }), void Ts(e, Date.now() + 3e3, "wait");
          if (load.error && !dataFresh()) return void Ks(`galerie illisible : ${load.error}`, { alert: !0 });
          if (!Pt().loaded) return Ce({ detail: "Galerie : chargement des prix fut.gg…" }), void Ts(e, Date.now() + 5e3, "wait");
          if (g.building || g.dirty || !g.queue) return void Ts(e, Date.now() + 400, "wait");
          if (g.queue && !g.queue.length)
            return void Ks("galerie : aucune carte manquante rentable dans tes limites (prix max, marge, points)");
          const now = Date.now();
          now - g.poorWarnAt > 6e5 &&
            ((g.poorWarnAt = now),
            Je(
              g.poor
                ? `Galerie : crédits insuffisants pour les cartes restantes (${B(m())}, réserve ${B(v(t.buy.coinsReserve))}). Nouvel essai dans 30 s (reventes en cours).`
                : "Galerie : cartes chères en attente de l'historique FUTBIN ou plus rentables pour l'instant, nouvel essai dans 30 s.",
            )),
            Ts(e, now + 3e4, "wait");
        },
        // Après un achat : carte collectée, récap, scores recalculés.
        onBought = (e, filter, item, price) => {
          const info = filter.gallery,
            set = SET_BY_ID.get(info.set);
          if (!set) return;
          const cards = (setCards(set) || []).map(unpack),
            have = cards.filter(isCollected),
            before = setScore(set, have);
          boughtSet().set(info.id, Date.now()), saveBought();
          const card = cards.find((c) => c.id === info.id) || { id: info.id, r: info.r, sc: 0, pos: [], name: info.name },
            after = setScore(set, have.concat(card)),
            gain = after.total - before.total;
          getLog().push({ at: Date.now(), id: info.id, name: info.name, r: info.r, set: set.id, club: set.name, lg: info.lg || card.lg || 0, price, gain, before: before.total, after: after.total, gradeBefore: before.grade, gradeAfter: after.grade, count: after.count, req: set.req, tokensBefore: before.tokens, tokensAfter: after.tokens, listed: 0, profit: 0 }),
            saveLog();
          const g = e && e.gallery;
          g && ((g.dirty = !0), g.cur && g.cur.id === info.id && (g.cur.tries = 1 / 0), (g.buys += 1), (g.gain += gain));
          Ke(
            `Galerie : ${info.name} ${info.r} collecté pour ${set.name} · +${pts(gain)} pts (score ${pts(before.total)} → ${pts(after.total)}` +
              (after.grade !== before.grade ? `, note ${before.grade} → ${after.grade}` : "") +
              `, ${after.count}/${set.req}).`,
          ),
            scheduleRender();
        },
        onListed = (filter, price, profit) => {
          const id = filter.gallery.id,
            entry = getLog()
              .slice()
              .reverse()
              .find((x) => x.id === id && !x.listed);
          entry && ((entry.listed = price), (entry.profit = profit), saveLog(), scheduleRender());
        },
        // Prix de revente minimum : achat + marge, taxe EA comprise.
        sellFloor = (buyPrice) => S(Math.ceil((v(buyPrice) * (1 + Math.max(0, Number(cfg().minPct) || 0) / 100)) / 0.95)),
        // ---------- Onglet ----------
        recapHtml = () => {
          const entries = getLog();
          if (!entries.length) return '<p class="uts-empty" style="margin-top:8px">Aucun achat Galerie pour l\'instant.</p>';
          const bySet = new Map(),
            byLeague = new Map();
          entries.forEach((x) => {
            const o = bySet.get(x.set) || { club: x.club, cards: [], gain: 0, before: x.before, after: x.after, gradeBefore: x.gradeBefore, gradeAfter: x.gradeAfter, count: x.count, req: x.req, tokensBefore: x.tokensBefore, tokensAfter: x.tokensAfter };
            o.cards.push(`${x.name} ${x.r}`), (o.gain += x.gain), (o.after = x.after), (o.gradeAfter = x.gradeAfter), (o.count = x.count), (o.tokensAfter = x.tokensAfter), bySet.set(x.set, o);
            x.lg && byLeague.set(x.lg, (byLeague.get(x.lg) || 0) + 1);
          });
          const spent = entries.reduce((s, x) => s + x.price, 0),
            gain = entries.reduce((s, x) => s + x.gain, 0),
            listed = entries.filter((x) => x.listed),
            profit = listed.reduce((s, x) => s + x.profit, 0),
            rows = Array.from(bySet.values())
              .sort((a, b) => b.gain - a.gain)
              .map(
                (o) =>
                  `<tr><td><b>${Li(o.club)}</b><br><small>${Li(o.cards.join(", "))}</small></td><td class="is-num">+${pts(o.gain)}</td><td class="is-num">${pts(o.before)} → ${pts(o.after)}</td><td class="is-num">${Li(o.gradeBefore)} → ${Li(o.gradeAfter)}</td><td class="is-num">${o.count}/${o.req}${o.tokensAfter > o.tokensBefore ? `<br><small>+${o.tokensAfter - o.tokensBefore} jetons</small>` : ""}</td></tr>`,
              )
              .join(""),
            leagues = Array.from(byLeague.entries())
              .map(([lg, n]) => `${Li(GAL_LEAGUES[lg] || `ligue ${lg}`)} : ${n} carte(s)`)
              .join(" · ");
          return `
      <div class="uts-stats-list">
        <div>Cartes collectées<b>${entries.length}</b></div>
        <div>Points de galerie gagnés<b>+${pts(gain)}</b></div>
        <div>Dépensé<b>${B(spent)}</b></div>
        <div>Bénéfice estimé (${listed.length} mise(s) en vente)<b>${B(profit)}</b></div>
      </div>
      <p class="uts-hint" style="margin:8px 0 4px">Clubs à parcourir dans la galerie pour placer les cartes :</p>
      <div class="uts-preview is-scroll"><table><thead><tr><th>Club et cartes</th><th class="is-num">Points</th><th class="is-num">Score</th><th class="is-num">Note</th><th class="is-num">Cartes</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${leagues ? `<p class="uts-hint" style="margin-top:6px">Collections de ligues améliorées au passage : ${leagues}.</p>` : ""}
      <div class="uts-row" style="margin-top:6px"><button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gal-action="clearlog">Vider le récap (cartes placées)</button></div>`;
        },
        queueHtml = () => {
          const d = getData();
          if (!d) return '<p class="uts-empty" style="margin-top:8px">Galerie pas encore lue : clique sur « Lire ma galerie » (bot arrêté) ou démarre le mode Galerie.</p>';
          const q = lastQueue && Date.now() - lastQueue.at < 3e5 ? lastQueue : null;
          if (!q) {
            if (!Pt().loaded) return '<p class="uts-empty" style="margin-top:8px">Prix fut.gg en cours de chargement…</p>';
            visible() && buildQueue().then(scheduleRender, (e) => console.warn("[UT Sniper] points rentables", e));
            return '<p class="uts-empty" style="margin-top:8px">Calcul des cartes visées…</p>';
          }
          const s = q.stats,
            when = new Date(d.at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
            cur = Ss && Ss.gallery && Ss.gallery.cur;
          return `
      ${d.fo ? "" : `<p class="uts-note is-warn" style="margin:8px 0 6px">Relis ta galerie : les premiers détenteurs ne sont pas encore pris en compte.</p>`}
      <p class="uts-hint" style="margin:8px 0 6px">Galerie lue le ${when} : ${s.clubs} collections, ${s.cards} cartes, ${s.missing} manquantes, <b>${s.eligible} cibles</b> · jusqu'à +${pts(s.points)} points. Écartées : ${s.noprice} sans prix fut.gg, ${s.dear} au-dessus du prix max, ${s.nogain} ne font pas monter le score, ${s.floor || 0} sous le prix minimum EA (bénéfice impossible), ${s.cheap} trop bon marché.${cur ? ` En cours : <b>${Li(cur.name)} ${cur.r}</b> (${Li(cur.club)}), achat max ${B(cur.buyMax)}.` : ""}</p>
      ${
        q.list.length
          ? `<div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th>Collection</th><th class="is-num">Points</th><th class="is-num">Prix fut.gg</th><th class="is-num">Achat max</th></tr></thead><tbody>${q.list
              .slice(0, 40)
              .map((c) => `<tr><td>${Li(c.name)} ${c.r}</td><td>${Li(c.club)}</td><td class="is-num">+${pts(c.gain)}</td><td class="is-num">${B(c.price)}</td><td class="is-num">${B(c.buyMax)}</td></tr>`)
              .join("")}</tbody></table></div>${q.list.length > 40 ? `<p class="uts-hint">… et ${q.list.length - 40} autre(s).</p>` : ""}`
          : '<div class="uts-note" style="margin-top:8px">Aucune carte manquante rentable avec ces réglages.</div>'
      }`;
        },
        render = () => {
          if (!pageEl || !visible()) return;
          Pt().loaded || Tt(ir()).then(() => Pt().loaded && scheduleRender());
          const q = ji(pageEl, "[data-gal-queue]"),
            rc = ji(pageEl, "[data-gal-recap]");
          const ins = ji(pageEl, "[data-gal-inspector]");
          q && _i(q, queueHtml()), rc && _i(rc, recapHtml()), ins && _i(ins, inspectHtml());
          const readBtn = ji(pageEl, '[data-gal-action="read"]'),
            stopBtn = ji(pageEl, '[data-gal-action="stopread"]'),
            startBtn = ji(pageEl, '[data-gal-action="start"]');
          readBtn && (readBtn.disabled = load.running), stopBtn && (stopBtn.hidden = !load.running), startBtn && (startBtn.disabled = Is());
          setProgress(load.progress || (load.error ? `Dernière lecture interrompue : ${load.error}` : ""));
        },
        scheduleRender = () => {
          clearTimeout(renderTimer), (renderTimer = setTimeout(render, 300));
        },
        html = () => `
  ${Qi(
    "Mode Galerie",
    `<p class="uts-hint" style="margin:0 0 8px">Cherche les cartes manquantes des collections de clubs (toutes les ligues) et des raretés (Icônes, TOTW, Héros, Holographiques, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) qui font monter ton score de galerie, les achète avec un bénéfice minimum selon le prix fut.gg, puis les remet en vente aussitôt (carte achetée puis revendue = collectée). Les collections de ligues avancent toutes seules. Quelques recherches par carte, puis la suivante.</p>` +
      Xi(
        Zi({ bind: "s:gallery.minPct", label: "Bénéfice min.", float: !0, min: 0, max: 100, hint: "% du prix d'achat, après taxe EA 5 %" }),
        Yi({ bind: "s:gallery.maxPrice", label: "Prix d'achat max par carte", hint: "aucune carte au-dessus" }),
        Zi({ bind: "s:gallery.tries", label: "Recherches par carte", min: 1, max: 10, hint: "puis carte suivante" }),
        Zi({ bind: "s:gallery.minGain", label: "Points gagnés min.", min: 1, max: 1e6, hint: "ignore les cartes qui rapportent moins" }),
      ) +
      `<div class="uts-row" style="margin-top:8px">
         <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-gal-action="start">Démarrer le mode Galerie</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gal-action="read">Lire ma galerie</button>
         <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-gal-action="stopread" hidden>Arrêter la lecture</button>
       </div>
       <p class="uts-hint" data-gal-progress></p>
       <p class="uts-hint">Le bouton Stop du bot arrête aussi le mode Galerie. Les réglages Timing, Achat (réserve de crédits) et Vente (durée, % FUTBIN) s'appliquent ; les cartes de 20 000 crédits et plus attendent l'historique FUTBIN, comme dans l'onglet Vente.</p>`,
  )}
  ${Qi("Cartes visées", `<div data-gal-queue>${queueHtml()}</div>`)}
  ${Qi("Récap des achats Galerie", `<div data-gal-recap>${recapHtml()}</div>`)}
  ${Qi("Détail d'une collection", `<p class="uts-hint" style="margin:0">Toutes les cartes lues dans le web app EA pour une collection, et pourquoi chacune est visée ou non.</p><div data-gal-inspector>${inspectHtml()}</div>`)}`,
        bind = (el) => {
          (pageEl = el),
            el &&
              (el.addEventListener("change", (ev) => {
                const sel = ev.target.closest("[data-gal-inspect]");
                sel && ((inspectId = Number(sel.value) || 0), render());
              }),
              el.addEventListener("click", (ev) => {
                const btn = ev.target.closest("[data-gal-action]");
                if (!btn) return;
                const act = btn.dataset.galAction;
                if ("start" === act) return void (Gs({ gallery: !0 }) && Ge("Mode Galerie démarré."), render());
                if ("read" === act) {
                  if (Is()) return void setProgress("Arrête le bot avant de relire la galerie (le mode Galerie la relit seul toutes les 12 h).");
                  if (!d() || !p()) return void setProgress("Connecte-toi au web app EA (page d'accueil) avant de lire la galerie.");
                  return void readGallery();
                }
                if ("stopread" === act) return (load.cancel = !0), void setProgress("Arrêt demandé…");
                "clearlog" === act && ((log = []), saveLog(), render(), Ge("Galerie : récap vidé."));
              }),
              Nt.add(scheduleRender),
              render());
        };
      // Toutes les cartes lues (pour le mode Gemmes) : points EA exacts, sans doublon.
      const allCards = () => {
        const d = getData();
        if (!d) return [];
        const seen = new Map();
        Object.values(d.sets).forEach((l) => l.forEach((a) => seen.has(a[0]) || seen.set(a[0], unpack(a))));
        return Array.from(seen.values()).map((c) => Object.assign(c, { pts: scoreOf(c) }));
      };
      return { sets: () => Array.from(SET_BY_ID.values()), CATS: GAL_CATS, allCards, scoreOf, toCard, evalSel, searchClub, floor, ensureLimits, html, bind, refresh: render, next, idle, onBought, onListed, sellFloor, newRun, readGallery, setScore, buildQueue };
    })(),
    // ======================================================================
    // Scan du marché (v4.3.0) : achat-revente très court terme, carte par carte, sur toutes les cartes.
    // Les prix fut.gg (déjà chargés toutes les 5 min) sont gardés 3 h : le script en tire la vitesse de
    // chaque carte, les hausses (annonces encore à l'ancien prix) et les décrochages isolés.
    // Sortie : 1 h en vente au prix du marché, puis baisse par étapes jusqu'à la perte acceptée.
    // ======================================================================
    sc = (() => {
      const HIST_KEY = "scanHist",
        SEEN_KEY = "scanSeen",
        POS_KEY = "scanPos",
        STATE_KEY = "scanState",
        POOL_KEY = "scanPool2",
        MIN = 6e4,
        HOUR = 36e5,
        DAY = 864e5,
        KEEP = 190 * MIN, // durée des relevés
        DENSE = 66 * MIN, // au-delà : un relevé tous les 15 min
        WARM = 25 * MIN, // recul minimum avant d'acheter
        BANDS = [5e3, 1e4, 2e4, 6e4, 2e5],
        RISE_CAP = 1.25, // une hausse n'est jamais comptée au-delà de +25 % de l'ancien prix
        SIGNALS = { rise: "hausse", drop: "décrochage", flat: "stable" };
      let snaps = null, // [{ t, p: Map(id → prix) }], du plus ancien au plus récent
        histPlatform = "",
        savedAt = 0,
        seen = null, // { since, last: Set, neu: { id: t }, old: Set }
        pos = null,
        state = null, // { used, block: { id: t }, buys: [[id, t]], obs: [] }
        pool = null, // { at, m: Map(id → [nom, note, rareté, holo]) }
        poolBusy = !1,
        cache = { t: 0, list: null, stats: null },
        bandMove = [],
        lastTried = new Map(),
        stale = new Map(),
        pageEl = null,
        loaded = !1,
        loading = null,
        rawHist = null,
        moving = null,
        capMemo = { at: 0, v: 0 },
        renderTimer = 0;
      const cfg = () =>
          Object.assign({ minPct: 5, minPrice: 5e3, maxShare: 50, lossPct: 5, freshH: 48, maxFall: 12, risePct: 6, dropPct: 10, list: 60, tries: 2, dayCap: 3, maxGap: 60, dry: !1 }, he().scan || {}),
        num = (x, d = 0) => (Number.isFinite(Number(x)) ? Number(x) : d),
        med = (a) => {
          if (!a.length) return 0;
          const s = a.slice().sort((x, y) => x - y),
            k = s.length >> 1;
          return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
        },
        getState = () => state || (state = Object.assign({ used: !1, block: {}, buys: [], obs: [] }, L(STATE_KEY, null) || {})),
        saveState = () => {
          const s = getState(),
            now = Date.now();
          Object.keys(s.block).forEach((id) => s.block[id] < now && delete s.block[id]);
          s.buys = s.buys.filter((b) => now - b[1] < DAY);
          s.obs = s.obs.slice(-200);
          j(STATE_KEY, s);
        },
        // ---------- Démarrage ----------
        // Rien n'est lu ni calculé avant l'ouverture de la session EA : l'écran de connexion reste fluide.
        online = () => !!Ss || !!(d() && !Wu() && document.querySelector(".ut-tab-bar, .ut-tab-bar-view")),
        // Relevés et noms de cartes (plus de 1 Mo) : IndexedDB, car Tampermonkey recharge tout son stockage à chaque page.
        idb = () =>
          new Promise((ok, ko) => {
            const q = window.indexedDB.open("ut-sniper", 1);
            (q.onupgradeneeded = () => q.result.createObjectStore("kv")), (q.onsuccess = () => ok(q.result)), (q.onerror = q.onblocked = () => ko(q.error));
          }),
        idbDo = async (mode, fn) => {
          const db = await idb();
          try {
            return await new Promise((ok, ko) => {
              const q = fn(db.transaction("kv", mode).objectStore("kv"));
              (q.onsuccess = () => ok(q.result)), (q.onerror = () => ko(q.error));
            });
          } finally {
            db.close();
          }
        },
        idbGet = (k2) => Promise.race([idbDo("readonly", (o) => o.get(k2)).catch(() => null), new Promise((ok) => setTimeout(ok, 4e3, null))]),
        idbSet = (k2, val) => idbDo("readwrite", (o) => o.put(val, k2)).catch(() => {}),
        setPool = (raw) => {
          raw && Array.isArray(raw.list) && (pool = { at: raw.at, m: new Map(raw.list.map((x) => [x[0], [x[1], x[2], x[3], x[4]]])) });
        },
        // Anciennes copies (4.3.0 et 4.3.1) : déplacées dès l'ouverture, elles alourdissaient le chargement de la page.
        moveOld = async () => {
          for (const [from, to] of [[HIST_KEY, "hist"], [POOL_KEY, "pool"], ["scanPool", ""]]) {
            const raw = L(from, null);
            raw && (j(from, null), to && (await Promise.race([idbSet(to, raw), new Promise((ok) => setTimeout(ok, 4e3))])));
          }
        },
        load = () =>
          loading ||
          (loading = (async () => {
            try {
              await moving;
              rawHist = await idbGet("hist");
              setPool(await idbGet("pool"));
            } catch (e) {
              console.warn("[UT Sniper] scan", e);
            }
            loaded = !0;
            It.prices && utsDiag.mark("scan : relevé des prix", onPrices);
            scheduleRender();
          })()),
        // ---------- Relevés de prix ----------
        getSnaps = () => {
          if (snaps && histPlatform === ir()) return snaps;
          const raw = rawHist,
            now = Date.now();
          histPlatform = ir();
          snaps = [];
          raw &&
            raw.platform === histPlatform &&
            Array.isArray(raw.list) &&
            raw.list.forEach(([t, a]) => {
              if (!(now - t < KEEP) || t > now) return;
              const p = new Map();
              for (let k = 0; k + 1 < a.length; k += 2) p.set(a[k], a[k + 1]);
              snaps.push({ t, p });
            });
          return snaps;
        },
        thin = (list, now) => {
          let last = -1 / 0;
          return list.filter((s, k) => {
            const age = now - s.t;
            if (age > KEEP) return !1;
            if (age <= DENSE || k === list.length - 1) return !0;
            return s.t - last >= 14 * MIN && ((last = s.t), !0);
          });
        },
        saveHist = () => {
          savedAt = Date.now();
          const list = getSnaps().map((s) => {
            const a = new Int32Array(2 * s.p.size);
            let k2 = 0;
            s.p.forEach((v2, id) => ((a[k2++] = id), (a[k2++] = v2)));
            return [s.t, a];
          });
          rawHist = { platform: histPlatform, list };
          idbSet("hist", rawHist);
        },
        // Date de première apparition des cartes : sert à écarter les sorties récentes.
        getSeen = () => {
          if (seen) return seen;
          const raw = L(SEEN_KEY, null);
          if (raw && Array.isArray(raw.ids)) {
            let n = 0;
            seen = { since: raw.since, last: new Set(raw.ids.map((d2) => (n += d2))), neu: raw.neu || {}, old: new Set(raw.old || []) };
          }
          return seen;
        },
        saveSeen = () => {
          if (!seen) return;
          let n = 0;
          const ids = Array.from(seen.last)
            .sort((x, y) => x - y)
            .map((id) => {
              const d2 = id - n;
              return (n = id), d2;
            });
          j(SEEN_KEY, { since: seen.since, ids, neu: seen.neu, old: Array.from(seen.old) });
        },
        noteSeen = (ids, now) => {
          if (!ids || !ids.length) return;
          if (!getSeen()) return (seen = { since: now, last: new Set(ids), neu: {}, old: new Set() }), saveSeen();
          let changed = !1;
          ids.forEach((id) => {
            seen.last.has(id) || (seen.last.add(id), (seen.neu[id] = now), (changed = !0));
          });
          Object.keys(seen.neu).forEach((id) => now - seen.neu[id] > 30 * DAY && (delete seen.neu[id], (changed = !0)));
          changed && saveSeen();
        },
        // "old" : sortie depuis assez longtemps · "new" : trop récente · "ask" : inconnu, l'historique FUTBIN tranche.
        age = (id) => {
          const lim = HOUR * Math.max(0, num(cfg().freshH, 48));
          if (!lim) return "old";
          const s = getSeen(),
            now = Date.now();
          if (!s) return "ask";
          if (s.old.has(id)) return "old";
          const h = phMap.get(id),
            first = h && h.pts && h.pts.length ? h.pts[0][0] : 0;
          if (first) {
            if (now - first >= lim) return s.old.add(id), saveSeenSoon(), "old";
            return "new";
          }
          if (s.neu[id]) return now - s.neu[id] >= lim ? "old" : "new";
          if (now - s.since >= lim) return "old";
          const c = pool && pool.m.get(id);
          return c && !c[2] ? "old" : "ask"; // une carte or normale n'est pas une sortie promo
        },
        saveSeenSoon = (() => {
          let t = 0;
          return () => {
            clearTimeout(t), (t = setTimeout(saveSeen, 5e3));
          };
        })(),
        onPrices = () => {
          if (!It.prices || !active() || !online()) return;
          if (!loaded) return void load();
          const list = getSnaps(),
            now = It.loadedAt || Date.now();
          if (list.length && now - list[list.length - 1].t < 2 * MIN) return;
          const low = 0.6 * Math.max(200, v(cfg().minPrice)),
            p = new Map();
          It.prices.forEach((price, id) => price >= low && p.set(id, price));
          list.push({ t: now, p });
          snaps = thin(list, now);
          noteSeen(It.ids, now);
          measureBands();
          followObs(now);
          cache.t = 0;
          saveHist();
          scheduleRender();
        },
        active = () => !!((Ss && Ss.gallery && Ss.gallery.scan) || getState().used),
        bandOf = (price) => {
          let k = 0;
          while (k < BANDS.length && price >= BANDS[k]) k += 1;
          return k;
        },
        // Mouvement du groupe de prix entre les deux derniers relevés : distingue une carte qui décroche d'un marché qui tombe.
        measureBands = () => {
          const list = getSnaps(),
            a = list[list.length - 2],
            b = list[list.length - 1],
            buckets = Array.from({ length: BANDS.length + 1 }, () => []);
          let changed = 0,
            n = 0;
          a &&
            b &&
            b.p.forEach((price, id) => {
              const old = a.p.get(id);
              old && ((n += 1), price !== old && (changed += 1), buckets[bandOf(old)].push(price / old - 1));
            });
          bandMove = buckets.map((x) => (x.length ? x.reduce((s, y) => s + Math.max(-0.3, Math.min(0.3, y)), 0) / x.length : 0));
          bandMove.changed = n ? changed / n : 0;
        },
        span = () => {
          const l = getSnaps();
          return l.length > 1 ? l[l.length - 1].t - l[0].t : 0;
        },
        // Relevés exploitables : au moins 25 min de recul, 4 relevés, dernier relevé récent.
        ready = () => {
          const l = getSnaps();
          return l.length >= 4 && Date.now() - l[l.length - 1].t < 12 * MIN && l[l.length - 1].t - l[0].t >= WARM && recent().length >= 4;
        },
        recent = () => {
          const l = getSnaps(),
            t = l.length ? l[l.length - 1].t : 0;
          return l.filter((s) => t - s.t <= 80 * MIN);
        },
        // ---------- Lecture d'une carte ----------
        // { now, base, rate (% par heure), sig, ref, act } ou null.
        read = (id, rec = recent()) => {
          const pts = [];
          rec.forEach((s) => {
            const p = s.p.get(id);
            p && pts.push([s.t, p]);
          });
          const n = pts.length;
          if (n < 4 || pts[n - 1][0] !== rec[rec.length - 1].t) return null;
          const c = cfg(),
            now = pts[n - 1][1],
            prev = pts[n - 2][1],
            older = pts.slice(0, n - 2),
            base = med(older.map((x) => x[1])),
            speed = (a) => {
              const k = Math.min(3, a.length >> 1),
                A1 = a.slice(0, k),
                B1 = a.slice(-k),
                h = (med(B1.map((x) => x[0])) - med(A1.map((x) => x[0]))) / HOUR,
                p0 = med(A1.map((x) => x[1]));
              return h > 0.1 && p0 ? (100 * (med(B1.map((x) => x[1])) / p0 - 1)) / h : 0;
            },
            rate = speed(pts),
            up = 1 + num(c.risePct, 6) / 100,
            down = 1 - num(c.dropPct, 10) / 100;
          let act = 0;
          for (let k = 1; k < n; k += 1) pts[k][1] !== pts[k - 1][1] && (act += 1);
          let sig = "flat",
            ref = Math.min(now, prev);
          // Hausse confirmée par deux relevés de suite : des annonces traînent encore à l'ancien prix.
          if (now >= base * up && prev >= base * up) (sig = "rise"), (ref = Math.min(now, prev, base * RISE_CAP));
          // Décrochage isolé : premier relevé bas, carte stable avant, groupe de prix immobile.
          else if (now <= base * down && prev > base * (1 - (1 - down) / 2) && (older.length < 3 || speed(pts.slice(0, n - 1)) > -4) && (bandMove[bandOf(base)] || 0) > -0.03)
            (sig = "drop"), (ref = (now + base) / 2);
          return { now, prev, base, rate, sig, ref, act };
        },
        // Verdict : prix d'achat max ou raison de l'exclusion. `warm` : demande l'historique FUTBIN s'il manque.
        judge = (id, warm, rec) => {
          const r = read(id, rec);
          if (!r) return { st: "nodata" };
          const c = cfg(),
            sst = getState(),
            nowT = Date.now(),
            hint = { name: nameOf(id), rating: ratingOf(id) },
            out = (s) => Object.assign({ st: s }, r);
          if (r.now < v(c.minPrice)) return out("low");
          if (sst.block[id] > nowT) return out("block");
          if (sst.buys.filter((b) => b[0] === id && nowT - b[1] < DAY).length >= Math.max(1, num(c.dayCap, 3))) return out("cap");
          if ("rise" !== r.sig && "drop" !== r.sig && r.rate <= -Math.max(1, num(c.maxFall, 12))) return out("crash");
          const s = stale.get(id);
          if (s && nowT - s < 10 * MIN) return out("stale");
          const a = age(id);
          if ("new" === a) return out("new");
          // Un exemplaire à la fois : pas de rachat tant que le précédent n'est pas vendu.
          if (held(id)) return out("held");
          const ph = phCfg(),
            maxGap = Math.max(0, num(c.maxGap, 60)),
            holo = isHolo(id);
          maxGap && ph.on && psWant.add(id);
          // FUTBIN muet depuis un moment : on n'attend plus les ventes des cartes ordinaires (valeur réduite à la place).
          const down = maxGap > 0 && psDown();
          const sales = maxGap ? salesOf(id) : null,
            needHist = ph.on && ("ask" === a || (maxGap > 0 && (!down || holo)) || (ph.min > 0 && r.now >= ph.min)),
            stt = ph.on ? phStats(id) : null;
          down && !sales && warm && phBusy.size < 1 && !phFailed(id) && phWarm(id, hint);
          if (needHist && (!stt || (maxGap && !sales && (!down || holo)))) {
            if ((down || phFailed(id)) && maxGap && holo && !sales) return out("nosales");
            if ("ask" === a && !phMap.has(id) && phFailed(id)) return out("noage");
            if (!phFailed(id)) return warm && phBusy.size < 2 && phWarm(id, hint), out("wait");
          }
          if ("ask" === a && "old" !== age(id)) return out(ph.on ? "wait" : "noage");
          // Liquidité : la carte doit se vendre souvent. Une holo sans vente connue n'est jamais achetée.
          if (maxGap && !sales && holo) return out("nosales");
          if (sales && (sales.n < 4 || sales.gap > maxGap || sales.age > 6 * HOUR || (sales.unsold >= 8 && sales.unsold > sales.n))) return Object.assign(out("illiq"), { sales });
          warm && sales && nowT - phMap.get(id).salesAt > 45 * MIN && phBusy.size < 2 && phWarm(id, hint);
          let ref = r.ref;
          // Le prix affiché est celui d'une annonce ; la valeur retenue est le prix auquel la carte se vend vraiment.
          if (sales) ref = Math.min(ref, "rise" === r.sig ? 1.05 * sales.top : sales.med);
          else ref *= cal(id);
          // L'historique de 3 jours est en retard sur une hausse : il ne plafonne que les autres cas.
          stt && "rise" !== r.sig && (ref = Math.min(ref, stt.ref, stt.moment));
          const margin = Math.max(0, num(c.minPct, 5)) + ("flat" === r.sig ? Math.max(0, -r.rate) : 0),
            buyMax = A(Math.floor(M(ref) / (1 + margin / 100))),
            minEa = xp.floorOf(id);
          if (buyMax < 200 || (minEa && buyMax < minEa)) return out("floor");
          if (buyMax > capNow()) return Object.assign(out("dear"), { buyMax });
          return Object.assign(out("ok"), { ref, margin, buyMax, sales });
        },
        REASON = { illiq: "peu vendues", nosales: "holos sans vente connue", held: "déjà en stock", low: "sous le prix minimum", block: "invendues récemment", cap: "déjà achetées aujourd'hui", crash: "en chute libre", new: "sorties récentes", noage: "date de sortie inconnue", wait: "en attente de FUTBIN", dear: "au-dessus de la part max", floor: "sous le prix minimum EA", stale: "prix fut.gg dépassé" },
        // ---------- Crédits engagés ----------
        getPos = () => pos || (pos = L(POS_KEY, {}) || {}),
        savePos = () => j(POS_KEY, getPos()),
        prunePos = () => {
          const p = getPos();
          let ch = !1;
          Object.keys(p).forEach((k) => {
            const l = ht(k);
            ((l && l.soldAt) || Date.now() - p[k].at > 14 * DAY) && (delete p[k], (ch = !0));
          });
          ch && savePos();
          return p;
        },
        held = (id) => Object.values(getPos()).some((x) => x.id === id),
        engaged = () => Object.values(prunePos()).reduce((s, x) => s + v(x.buy), 0),
        // Une seule lecture des crédits par seconde (le calcul passe sur des milliers de cartes).
        capNow = () => {
          const now = Date.now();
          return now - capMemo.at < 1e3 ? capMemo.v : ((capMemo.at = now), (capMemo.v = Math.floor(((m() + engaged()) * Math.max(1, Math.min(100, num(cfg().maxShare, 50)))) / 100)));
        },
        // ---------- Noms des cartes (fut.gg, 24 h) ----------
        nameOf = (id) => ((pool && pool.m.get(id)) || [`n° ${id}`])[0],
        ratingOf = (id) => ((pool && pool.m.get(id)) || ["", 0])[1],
        isHolo = (id) => !!((pool && pool.m.get(id)) || [])[3],
        labelOf = (id) => `${nameOf(id)}${ratingOf(id) ? ` ${ratingOf(id)}` : ""}${isHolo(id) ? " holo" : ""}`,
        // ---------- Liquidité : ventes réelles (FUTBIN) ----------
        // { gap : minutes entre deux ventes, med : prix de vente médian, top : plus haut des 5 dernières, age, unsold } ou null (pas lu).
        salesOf = (id) => {
          const h = phMap.get(id);
          if (!h || !h.salesAt || h.platform !== ir() || Date.now() - h.salesAt > 3 * HOUR) return null;
          const rows = (h.sales || []).slice().sort((a, b) => b[0] - a[0]),
            sold = rows.filter((x) => x[1] > 0);
          if (!sold.length) return { n: 0, gap: 1 / 0, med: 0, top: 0, age: 1 / 0, unsold: rows.length };
          const k2 = Math.min(7, sold.length - 1),
            bin = sold.filter((x) => x[3] && sold[0][0] - x[0] < DAY).slice(0, 9),
            use = (bin.length >= 3 ? bin : sold.slice(0, 9)).map((x) => x[1]);
          return {
            n: sold.length,
            gap: k2 ? Math.max(1, (sold[0][0] - sold[k2][0]) / k2 / MIN) : 1 / 0,
            med: med(use),
            top: Math.max(...use.slice(0, 5)),
            age: h.salesAt - sold[0][0] - psShift(),
            unsold: rows.slice(0, 20).filter((x) => !x[1]).length,
          };
        },
        // Sans ventes lisibles : rapport entre prix de vente réel et valeur estimée, mesuré sur les ventes du scan.
        calib = { at: 0, all: 1, holo: 1, other: 1 },
        cal = (id) => {
          if (Date.now() - calib.at > 5 * MIN) {
            const rows = Object.values(st.purchases || {}).filter((x) => "scan" === x.filterId && x.soldAt && x.estNet > 0 && !x.proof && Date.now() - x.soldAt < 14 * DAY),
              ratio = (a, d2) => (a.length >= 8 ? Math.max(0.8, Math.min(1, med(a.map((x) => (0.95 * x.soldPrice) / x.estNet)))) : d2);
            calib.at = Date.now();
            calib.all = ratio(rows, 1);
            calib.holo = ratio(rows.filter((x) => isHolo(x.defId)), calib.all);
            calib.other = ratio(rows.filter((x) => !isHolo(x.defId)), calib.all);
          }
          return isHolo(id) ? calib.holo : calib.other;
        },
        every = (g) => (g < 90 ? `${Math.max(1, Math.round(g))} min` : g < 2880 ? `${Math.round(g / 60)} h` : `${Math.round(g / 1440)} j`),
        loadPool = async () => {
          if (!loaded) return void load();
          if (poolBusy || (pool && Date.now() - pool.at < DAY)) return;
          poolBusy = !0;
          try {
            const list = [];
            for (const key of ["special", "gold"])
              (await xp.fetchScope(key, (page, total) => setProgress(`Scan : noms des cartes fut.gg, page ${page}/${Math.max(page, Math.ceil(total / 30))}`))).forEach((c) => list.push([c.id, c.name, c.ovr, c.rar || (c.holo ? 1 : 0), c.holo ? 1 : 0]));
            list.length && ((pool = { at: Date.now(), m: new Map(list.map((x) => [x[0], [x[1], x[2], x[3], x[4]]])) }), idbSet("pool", { at: pool.at, list }));
            setProgress(`Scan : ${list.length} noms de cartes chargés.`);
          } catch (e) {
            // Nouvel essai dans 30 min ; les cartes restent achetables sous leur numéro.
            pool ? (pool.at = Date.now() - DAY + 30 * MIN) : (pool = { at: Date.now() - DAY + 30 * MIN, m: new Map() });
            Je(`Scan : noms des cartes indisponibles (${e && e.message ? e.message : e}), nouvel essai dans 30 min.`);
          } finally {
            (poolBusy = !1), (cache.t = 0), scheduleRender();
          }
        },
        // ---------- Liste courte ----------
        build = () => {
          const l = getSnaps(),
            last = l[l.length - 1];
          if (!last) return { list: [], stats: {} };
          if (cache.t === last.t && cache.list && Date.now() - cache.at < 2 * MIN) return cache;
          const rec = recent(),
            stats = { cards: 0, ok: 0, rise: 0, drop: 0 },
            rates = [],
            out = [],
            nowT = Date.now();
          last.p.forEach((price, id) => {
            const jd = judge(id, !1, rec);
            if ("nodata" === jd.st || "low" === jd.st) return;
            stats.cards += 1;
            rates.push(jd.rate);
            if ("ok" !== jd.st && "wait" !== jd.st) return void (stats[jd.st] = (stats[jd.st] || 0) + 1);
            "wait" === jd.st ? (stats.wait = (stats.wait || 0) + 1) : (stats.ok += 1);
            "flat" !== jd.sig && (stats[jd.sig] += 1);
            const tried = lastTried.get(id) || 0;
            // Hausses d'abord (écart avec l'ancien prix), puis décrochages, puis cartes dont le prix bouge souvent.
            const score =
              "rise" === jd.sig
                ? 3e3 + 1e3 * (jd.ref / jd.base - 1)
                : "drop" === jd.sig
                  ? 2e3 + 1e3 * (1 - jd.now / jd.base)
                  : 20 * jd.act + 5 * Math.log10(jd.now) + (jd.sales ? 60 * Math.max(0, 1 - jd.sales.gap / 60) : isHolo(id) ? -40 : 0) - 3 * Math.max(0, -jd.rate) - (nowT - tried < 20 * MIN ? 200 : 0);
            out.push(Object.assign({ id, score }, jd));
          });
          out.sort((a, b) => b.score - a.score);
          stats.rate = med(rates);
          cache = { t: last.t, at: nowT, list: out.slice(0, Math.max(10, Math.min(300, num(cfg().list, 60)))), stats };
          return cache;
        },
        newRun = () => ({ scan: !0, startedAt: Date.now(), queue: null, queueT: 0, tried: new Set(), cur: null, triedInPass: 0, poor: !1, warnAt: 0 }),
        packFilter = (e, c) => {
          const f = H({ id: "scan", name: `Scan · ${labelOf(c.id)}`, definitionId: c.id, maxBuy: c.buyMax, priceMode: "fixed", sellMode: "futbin" });
          f.gallery = { scan: !0, id: c.id, name: nameOf(c.id), r: ratingOf(c.id), sig: c.sig, ref: Math.round(c.ref), rate: c.rate, base: Math.round(c.base), proof: !!c.sales };
          e.currentFilterId !== `scan-${c.id}` && ((e.currentFilterId = `scan-${c.id}`), (e.page = 1), Ce({ filterName: `${f.name} (${SIGNALS[c.sig]})` }), scheduleRender());
          return { filter: f, maxBuy: c.buyMax };
        },
        // Moteur : prochaine carte à chercher.
        next = (e, t) => {
          const g = e.gallery;
          if (psDown() && num(cfg().maxGap, 60) > 0 && Date.now() - (g.salesWarn || 0) > HOUR)
            (g.salesWarn = Date.now()), Je("Scan : ventes FUTBIN illisibles, les holos sont écartées et la valeur des autres cartes est réduite d'après tes ventes passées.");
          if (!getState().used) (getState().used = !0), saveState(), onPrices();
          load();
          Tt(ir());
          pool && Date.now() - pool.at < DAY ? 0 : loadPool();
          if (!loaded || !ready()) return null;
          const tries = Math.max(1, Math.min(10, num(cfg().tries, 2))),
            avail = Math.max(0, m() - v(t.buy.coinsReserve)),
            b = build();
          if (g.cur && g.cur.tries < tries) {
            const jd = judge(g.cur.id, !0);
            if ("ok" === jd.st && jd.buyMax <= avail) return (g.cur = Object.assign({}, g.cur, jd, { tries: g.cur.tries + 1 })), packFilter(e, g.cur);
          }
          g.cur = null;
          if (g.queueT !== b.t) {
            // Nouveaux prix : les hausses et décrochages sont cherchés à nouveau tout de suite.
            g.queueT = b.t;
            b.list.forEach((c) => "flat" !== c.sig && g.tried.delete(c.id));
            gal.ensureLimits(b.list.map((c) => c.id));
          }
          g.poor = !1;
          for (let round = 0; round < 2; round += 1) {
            for (const c of build().list) {
              if (g.tried.has(c.id)) continue;
              const jd = judge(c.id, !0);
              if ("ok" !== jd.st) continue;
              if (jd.buyMax > avail) {
                g.poor = !0;
                continue;
              }
              g.tried.add(c.id), lastTried.set(c.id, Date.now()), (g.triedInPass += 1);
              return (g.cur = Object.assign({}, c, jd, { tries: 1 })), packFilter(e, g.cur);
            }
            if (!g.triedInPass) break;
            g.tried.clear(), (g.triedInPass = 0), (cache.t = 0);
          }
          return null;
        },
        // Pendant l'attente : historique FUTBIN des cartes qui en auront besoin, les plus actives d'abord.
        warmList = { t: 0, ids: [] },
        prewarm = () => {
          const l = recent(),
            last = l[l.length - 1],
            ph = phCfg();
          if (!last || !ph.on || !pool) return;
          if (warmList.t !== last.t) {
            const lo = v(cfg().minPrice),
              hi = 1.2 * capNow(),
              rows = [];
            last.p.forEach((price, id) => {
              if (price < lo || price > hi || !(cfg().maxGap > 0 || "ask" === age(id) || (ph.min > 0 && price >= ph.min))) return;
              let act = 0;
              for (let k2 = 1; k2 < l.length; k2 += 1) l[k2].p.get(id) !== l[k2 - 1].p.get(id) && (act += 1);
              rows.push([id, 20 * act + 5 * Math.log10(price) - (isHolo(id) ? 40 : 0)]);
            });
            warmList.t = last.t;
            warmList.ids = rows.sort((x, y) => y[1] - x[1]).map((x) => x[0]);
          }
          while (phBusy.size < 2 && warmList.ids.length) {
            const id = warmList.ids.shift();
            cfg().maxGap > 0 && psWant.add(id);
            (phStats(id) && (!(cfg().maxGap > 0) || salesOf(id))) || phFailed(id) || phWarm(id, { name: nameOf(id), rating: ratingOf(id) });
          }
        },
        // Moteur : rien à chercher pour l'instant.
        idle = (e) => {
          const g = e.gallery,
            now = Date.now();
          if (!ready()) {
            const l = recent(),
              left = Math.max(1, Math.ceil(Math.max(WARM - (l.length > 1 ? l[l.length - 1].t - l[0].t : 0), (4 - l.length) * St) / MIN));
            Ce({ detail: `Scan : relevé des prix, encore ${left} min environ` });
            now - g.warnAt > 6e5 && ((g.warnAt = now), Ge(It.error && !It.prices ? `Scan : prix fut.gg illisibles (${It.error}), nouvel essai automatique.` : `Scan : relevé des prix en cours (${l.length} relevé(s)), premiers achats dans ${left} min environ.`));
            prewarm();
            return void Ts(e, now + 1e4, "wait");
          }
          now - g.warnAt > 6e5 &&
            ((g.warnAt = now),
            Je(
              g.poor
                ? `Scan : crédits insuffisants pour les cibles restantes (${B(m())}). Nouvel essai dans 15 s (reventes en cours).`
                : "Scan : aucune cible achetable pour l'instant (historique FUTBIN en lecture, ou prix en chute). Nouvel essai dans 15 s.",
            ));
          Ts(e, now + 15e3, "wait");
        },
        // Beaucoup d'annonces sous le prix max (seuil plus haut pour une hausse) : le marché a déjà baissé, le prix fut.gg est dépassé.
        blocked = (filter, deals) => {
          const g = filter.gallery;
          if (!g || !g.scan || deals.length < ("rise" === g.sig ? 8 : 4)) return !1;
          stale.set(g.id, Date.now());
          Je(`Scan : ${deals.length} annonces de ${g.name} sous ${B(filter.maxBuy)}, le prix fut.gg est dépassé. Aucun achat, carte mise de côté 10 min.`);
          return !0;
        },
        // ---------- Observation ----------
        dry = () => !!cfg().dry,
        observe = (filter, deal) => {
          const g = filter.gallery;
          getState().obs.push({ id: g.id, name: `${ta(deal.item)} ${deal.rating}`, buy: deal.bin, ref: g.ref, sig: g.sig, at: Date.now(), after: 0 });
          saveState();
          Ke(`Observation : ${ta(deal.item)} ${deal.rating} à ${B(deal.bin)} aurait été acheté (${SIGNALS[g.sig]}, valeur ${B(g.ref)}). Rien n'a été dépensé.`);
          scheduleRender();
        },
        followObs = (now) => {
          let ch = !1;
          getState().obs.forEach((o) => {
            if (o.after || now - o.at < 30 * MIN) return;
            // Relevé trop tardif (web app fermé entre-temps) : résultat inconnu, pas compté.
            (o.after = now - o.at < 60 * MIN ? It.prices.get(o.id) || -1 : -1), (ch = !0);
          });
          ch && saveState();
        },
        // ---------- Achat et vente ----------
        onBought = (e, filter, item, price) => {
          const g = filter.gallery;
          getPos()[String(item.id)] = { id: g.id, name: `${ta(item)} ${ea(item) || ""}`.trim(), buy: v(price), at: Date.now(), n: 0, listed: 0, ref: g.ref, sig: g.sig };
          savePos();
          const led = ht(item.id);
          led && ((led.proof = !!g.proof), lt());
          getState().buys.push([g.id, Date.now()]), saveState();
          e && e.gallery && e.gallery.cur && e.gallery.cur.id === g.id && (e.gallery.cur.tries = 1 / 0);
          cache.t = 0;
          scheduleRender();
        },
        // Prix de vente minimum : équilibre à la 1re mise en vente, moitié de la perte acceptée à la 2e, perte complète ensuite.
        minSale = (buy, n) => {
          const loss = Math.max(0, num(cfg().lossPct, 5)) * Math.min(1, n / 2);
          return S(Math.ceil((v(buy) * (1 - loss / 100)) / 0.95));
        },
        price = async (e, item, name, buy, n, ref = 0) => {
          const id = Number(item && item.definitionId) || 0,
            gg = pr(id),
            mk = await ki(e, item, name, !0),
            r = read(id);
          const bins = mk.bins || [];
          // Une annonce seule nettement sous la suivante est un oubli, pas le prix du marché.
          let base = bins.length > 1 && bins[0] < 0.95 * bins[1] ? as(bins[1]) : mk.price;
          let p = base || gg;
          if (!p) return { price: n ? minSale(buy, n) : 0, why: "aucun prix" };
          // Marché presque vide : une annonce très au-dessus de fut.gg ne fait pas le prix.
          const top = 1.15 * Math.max(gg, ref);
          top && p > top && (p = k(top));
          // Ventes connues : inutile d'afficher plus haut que ce que la carte se vend.
          const sales = salesOf(id);
          sales && sales.n >= 4 && !(r && "rise" === r.sig) && sales.age < 6 * HOUR && sales.med < p && (p = k(sales.med));
          // Prix en baisse : un palier sous le marché pour partir en premier.
          (n > 0 || (r && r.rate < -2)) && (p = N(p) || p);
          const min = minSale(buy, n);
          return { price: Math.max(p, min), why: `marché ${B(base || gg)}${p < min ? `, minimum ${B(min)}` : ""}` };
        },
        sell = async (e, t) => {
          const p = await price(e, t.item, t.name, t.buyPrice, 0, t.filter.gallery.ref);
          if (!p.price) return { price: 0, reason: "aucun prix de revente" };
          Ge(`Scan : ${t.name}, ${p.why} → vente à ${B(p.price)}.`);
          return { price: p.price, reason: "", source: "" };
        },
        onListed = (filter, listed) => {
          const o = Object.values(getPos())
            .filter((x) => x.id === filter.gallery.id && !x.n)
            .sort((a, b) => b.at - a.at)[0];
          o && ((o.n = 1), (o.listed = listed), savePos(), scheduleRender());
        },
        // Invendues du scan : nouveau prix, quel que soit le réglage « Relister les invendus ». Renvoie { done, left }.
        relist = async (e, items) => {
          const p = prunePos(),
            mine = items.filter((it) => p[String(it.id)] && "expired" === wa(it)),
            res = { done: 0, left: 0 };
          for (const it of mine) {
            if (Fs(e) || res.done >= 5) break;
            const o = p[String(it.id)],
              name = o.name || ta(it);
            getState().block[o.id] = Date.now() + DAY;
            const n = Math.max(1, o.n),
              q = await price(e, it, name, o.buy, n);
            if (Fs(e)) break;
            const g = await Ga(it, q.price),
              a = await sa(it, g.start, g.buyNow, 3600);
            if (!a.ok) {
              Je(`Scan : ${name} n'a pas pu être remise en vente : ${a.error.label}.`), await Ri(e, a.error, "list", name, { quiet: !0 });
              break;
            }
            res.done += 1;
            (o.n = n + 1), (o.listed = g.buyNow), savePos(), gt(it.id, g.buyNow);
            Ke(`Scan : ${name} invendue, remise en vente à ${B(g.buyNow)} (achetée ${B(o.buy)}, ${q.why}).`);
            await Dr(qa(700, 1500), e.token);
          }
          res.left = mine.length - res.done;
          res.done && (saveState(), (e.transferDirty = !0), scheduleRender());
          return res;
        },
        owns = (itemId) => !!getPos()[String(itemId)],
        resumeFilter = (l) => {
          const f = H({ id: "scan", name: l.filterName || "Scan", definitionId: l.defId, maxBuy: 0, priceMode: "fixed", sellMode: "futbin" });
          f.gallery = { scan: !0, id: l.defId, name: l.name, r: l.rating, sig: "flat", ref: 0 };
          return f;
        },
        // ---------- Onglet ----------
        pct = (x) => `${x > 0 ? "+" : ""}${x.toFixed(1).replace(".", ",")} %`,
        setProgress = (t) => {
          const el = pageEl && ji(pageEl, "[data-scan-progress]");
          el && (el.textContent = t);
        },
        OFFLINE = '<p class="uts-empty" style="margin-top:8px">Disponible une fois connecté au web app.</p>',
        listHtml = () => {
          if (!online() || !loaded) return OFFLINE;
          const l = getSnaps();
          if (!l.length) return '<p class="uts-empty" style="margin-top:8px">Aucun relevé de prix : démarre le scan, il commence par observer les prix pendant 25 min environ.</p>';
          if (!ready()) return `<p class="uts-empty" style="margin-top:8px">Relevés en cours : ${l.length} relevé(s) sur ${Math.round(span() / MIN)} min. Il en faut 4 sur 25 min, dont un récent.</p>`;
          const b = build(),
            s = b.stats,
            excl = Object.keys(REASON)
              .filter((k2) => s[k2])
              .map((k2) => `${s[k2]} ${REASON[k2]}`)
              .join(", ");
          return `<div class="uts-stats-list">
        <div>Marché (médiane par heure)<b>${pct(s.rate || 0)}</b></div>
        <div>Cartes suivies<b>${s.cards}</b></div>
        <div>En hausse / en décrochage<b>${s.rise} / ${s.drop}</b></div>
        <div>Cartes dont les ventes sont lues<b>${Array.from(phMap.keys()).filter((id) => salesOf(id)).length}</b></div>
        <div>Prix changés au dernier relevé<b>${Math.round(100 * (bandMove.changed || 0))} %</b></div>
      </div>
      ${excl ? `<p class="uts-hint" style="margin:8px 0 4px">Écartées : ${excl}.</p>` : ""}
      ${
        b.list.length
          ? `<div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th>Signal</th><th class="is-num">Prix fut.gg</th><th class="is-num">Ventes</th><th class="is-num">Achat max</th></tr></thead><tbody>${b.list
              .slice(0, 40)
              .map((c) => `<tr><td>${Li(labelOf(c.id))}</td><td>${SIGNALS[c.sig]}<br><small>${"flat" === c.sig ? `${pct(c.rate)}/h` : pct(100 * (c.now / c.base - 1))}</small></td><td class="is-num">${B(c.now)}</td><td class="is-num">${c.sales ? `${B(c.sales.med)}<br><small>1 / ${every(c.sales.gap)}</small>` : "–"}</td><td class="is-num">${"wait" === c.st ? "attente FUTBIN" : B(c.buyMax)}</td></tr>`)
              .join("")}</tbody></table></div>`
          : '<div class="uts-note" style="margin-top:8px">Aucune cible avec ces réglages.</div>'
      }`;
        },
        posHtml = () => {
          if (!online() || !loaded) return OFFLINE;
          const list = Object.values(prunePos()).sort((a, b) => b.at - a.at);
          return `<div class="uts-stats-list"><div>Crédits engagés<b>${B(engaged())}</b></div><div>Maximum par carte en ce moment<b>${B(capNow())}</b></div></div>${
            list.length
              ? `<div class="uts-preview is-scroll" style="margin-top:8px"><table><thead><tr><th>Carte</th><th class="is-num">Achetée</th><th class="is-num">En vente à</th><th class="is-num">Mises en vente</th></tr></thead><tbody>${list
                  .map((o) => `<tr><td>${Li(o.name)}</td><td class="is-num">${B(o.buy)}</td><td class="is-num">${o.listed ? B(o.listed) : "–"}</td><td class="is-num">${o.n}</td></tr>`)
                  .join("")}</tbody></table></div>`
              : '<p class="uts-empty" style="margin-top:8px">Aucune carte du scan en attente de vente.</p>'
          }`;
        },
        obsHtml = () => {
          const o = getState().obs;
          if (!o.length) return '<p class="uts-empty">Aucune observation. Coche « Observer sans acheter » puis démarre le scan.</p>';
          const done = o.filter((x) => x.after > 0),
            net = (x) => M(x.after) - x.buy,
            win = done.filter((x) => net(x) > 0).length;
          return `<div class="uts-stats-list">
        <div>Achats simulés<b>${o.length}</b></div>
        <div>Gagnants 30 min après<b>${win} / ${done.length}</b></div>
        <div>Résultat estimé<b>${B(done.reduce((s, x) => s + net(x), 0))}</b></div>
      </div>
      <div class="uts-preview is-scroll" style="margin-top:8px"><table><thead><tr><th>Carte</th><th class="is-num">Achat</th><th class="is-num">Prix 30 min après</th><th class="is-num">Net</th></tr></thead><tbody>${o
        .slice(-40)
        .reverse()
        .map((x) => `<tr><td>${Li(x.name)}<br><small>${SIGNALS[x.sig] || ""}</small></td><td class="is-num">${B(x.buy)}</td><td class="is-num">${x.after > 0 ? B(x.after) : x.after ? "inconnu" : "en attente"}</td><td class="is-num">${x.after > 0 ? B(net(x)) : "–"}</td></tr>`)
        .join("")}</tbody></table></div>
      <div class="uts-row" style="margin-top:6px"><button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-scan-action="clearobs">Vider les observations</button></div>`;
        },
        render = () => {
          if (!pageEl || !vu || !vu.classList.contains("is-open")) return;
          online() && !loaded && load();
          const q = ji(pageEl, "[data-scan-list]"),
            p = ji(pageEl, "[data-scan-pos]"),
            o = ji(pageEl, "[data-scan-obs]"),
            b = ji(pageEl, '[data-scan-action="start"]');
          q && _i(q, listHtml()), p && _i(p, posHtml()), o && _i(o, obsHtml()), b && (b.disabled = Is());
        },
        scheduleRender = () => {
          clearTimeout(renderTimer), (renderTimer = setTimeout(() => pageEl && "scan" === he().ui.activeTab && utsDiag.mark("scan : affichage", render), 300));
        },
        html = () => `
  ${Qi(
    "Scan du marché",
    `<p class="uts-hint" style="margin:0 0 8px">Achat-revente rapide sur toutes les cartes, avec un prix max calculé pour chacune. Priorité aux cartes en hausse (des vendeurs listent encore à l'ancien prix), puis à celles qui décrochent seules, puis à celles dont le prix bouge souvent.</p>` +
      Xi(
        Zi({ bind: "s:scan.minPct", label: "Bénéfice min.", float: !0, min: 0, max: 100, hint: "% après taxe EA ; augmente si la carte baisse" }),
        Yi({ bind: "s:scan.minPrice", label: "Prix minimum des cartes", hint: "les cartes moins chères sont ignorées" }),
        Zi({ bind: "s:scan.maxShare", label: "Part max par carte", min: 1, max: 100, hint: "% de tes crédits, cartes du scan comprises" }),
        Zi({ bind: "s:scan.maxGap", label: "Une vente au moins toutes les", min: 0, max: 1440, hint: "minutes, d'après les ventes FUTBIN (0 = pas de contrôle)" }),
        Zi({ bind: "s:scan.lossPct", label: "Perte acceptée", float: !0, min: 0, max: 50, hint: "% net, pour une carte invendue après 2 h" }),
        no({ bind: "s:scan.dry", label: "Observer sans acheter", wide: !0, hint: "Note les achats qu'il aurait faits et leur prix 30 min après. Rien n'est dépensé." }),
      ) +
      `<div class="uts-row" style="margin-top:8px">
         <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-scan-action="start">Démarrer le scan</button>
       </div>
       <p class="uts-hint" data-scan-progress></p>
       <p class="uts-hint">Le scan tourne seul : tes filtres ne sont pas cherchés pendant ce temps. Chaque carte est mise en vente 1 h ; invendue, elle repart au prix du marché et n'est plus rachetée pendant 24 h.</p>`,
  )}
  ${QAdv(
    "Avancé",
      Xi(
        Zi({ bind: "s:scan.freshH", label: "Exclure les sorties de moins de", min: 0, max: 336, hint: "heures (0 = ne rien exclure)" }),
        Zi({ bind: "s:scan.maxFall", label: "Exclure les chutes de plus de", float: !0, min: 1, max: 100, hint: "% par heure" }),
        Zi({ bind: "s:scan.risePct", label: "Hausse à partir de", float: !0, min: 2, max: 50, hint: "% sur 1 h, confirmée par 2 relevés" }),
        Zi({ bind: "s:scan.dropPct", label: "Décrochage à partir de", float: !0, min: 4, max: 50, hint: "% d'un coup, groupe de prix stable" }),
        Zi({ bind: "s:scan.list", label: "Cartes surveillées", min: 10, max: 300, hint: "les meilleures du moment" }),
        Zi({ bind: "s:scan.tries", label: "Recherches par carte", min: 1, max: 10, hint: "puis carte suivante" }),
        Zi({ bind: "s:scan.dayCap", label: "Achats max par carte", min: 1, max: 20, hint: "par 24 h" }),
      ),
  )}
  ${Qi("Cibles du moment", `<div data-scan-list>${listHtml()}</div>`)}
  ${Qi("Cartes en attente de vente", `<div data-scan-pos>${posHtml()}</div>`)}
  ${Qi("Observations", `<div data-scan-obs>${obsHtml()}</div>`)}`,
        bind = (el) => {
          (pageEl = el),
            el &&
              el.addEventListener("click", (ev) => {
                const btn = ev.target.closest("[data-scan-action]");
                if (!btn) return;
                "start" === btn.dataset.scanAction && (Gs({ gallery: "scan" }) && Ge(dry() ? "Scan démarré en observation : aucun achat." : "Scan du marché démarré."), render());
                "clearobs" === btn.dataset.scanAction && ((getState().obs = []), saveState(), render());
              });
        },
        init = () => {
          moving = utsDiag.mark("scan : anciens relevés", moveOld).catch(() => {});
          Nt.add(() => utsDiag.mark("scan : relevé des prix", onPrices));
          // Une fois le scan utilisé, les relevés continuent tant que le web app est ouvert : plus d'attente au démarrage suivant.
          setInterval(() => {
            try {
              if (!utsDiag.mark("scan : session ouverte ?", online)) return;
              active() && (loaded ? Tt(ir()) : load());
              // Première ouverture de session : l'onglet affiché avant la connexion se remplit.
              loaded && pageEl && ji(pageEl, "[data-scan-list] .uts-empty") && scheduleRender();
            } catch (e) {}
          }, 15e3);
          window.addEventListener("pagehide", () => active() && loaded && snaps && snaps.length && saveHist());
        };
      /futbin|^signin\./i.test(location.hostname) || setTimeout(init, 0);
      return { html, bind, refresh: render, next, idle, newRun, onBought, onListed, sellFloor: (b) => minSale(b, 0), sell, relist, owns, resumeFilter, blocked, dry, observe, build, judge, read, salesOf, cal, onPrices, ready, minSale, capNow, getState, getPos, recent };
    })(),
    // ======================================================================
    // Gemmes (v3.1.0) : SBC à points (« streamline », jauge de gemmes).
    // Gemmes d'une carte = score de galerie EA. Solution la moins chère : doublons du stockage SBC
    // d'abord (gratuits), puis cartes du marché au meilleur prix par gemme (prix fut.gg), plusieurs fois
    // le même joueur possible mais jamais deux fois dans un même envoi (30 cartes max par envoi).
    // Le script achète un envoi à la fois et le place dans le défi ; le joueur valide lui-même.
    // ======================================================================
    gm = (() => {
      const RATING = { 99: 1e5, 98: 9e4, 97: 85e3, 96: 55e3, 95: 4e4, 94: 3e4, 93: 25e3, 92: 2e4, 91: 19e3, 90: 14e3, 89: 11e3, 88: 8300, 87: 5500, 86: 4100, 85: 2100, 84: 830, 83: 410, 82: 340, 81: 280, 80: 180, 79: 160, 78: 140, 77: 120, 76: 100, 75: 90 },
        st = {
          target: 0,
          current: 0,
          readFrom: "",
          storage: null, // doublons du stockage : [{ item, id, base, pts, r, name, tradable, price }]
          plan: null,
          envoi: null, // envoi en cours : { index, cards: [{ ...carte, state, item, paid, note }] }
          busy: "",
          cancel: !1,
          msg: "",
        };
      let pageEl = null,
        renderTimer = 0;
      const cfg = () => Object.assign({ minRating: 45, perSubmit: 30, maxSubmits: 10, margin: 5, snipeTries: 2, tries: 4, maxCardPrice: 5e4 }, he().gems || {}),
        ptsOf = (c) => (c.sc > 0 ? c.sc : RATING[c.r] || 0),
        nb = (x) => Math.round(x).toLocaleString("fr-FR"),
        parseNum = (t) => Number(String(t || "").replace(/[^\d]/g, "")) || 0,
        setMsg = (t, kind = "") => {
          (st.msg = t), (st.msgKind = kind);
          const el = pageEl && ji(pageEl, "[data-gm-msg]");
          el && ((el.textContent = t), (el.className = `uts-note${kind ? ` is-${kind}` : ""}`), (el.hidden = !t));
        },
        need = () => Math.max(0, st.target - st.current),
        // ---------- Avancement : lu sur la page du défi ouverte (texte « 12 345/200 000 ») ----------
        readProgress = () => {
          const found = [];
          try {
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const t = (n.nodeValue || "").trim();
              if (t.length > 40 || !/\//.test(t)) continue;
              const m2 = t.match(/^([\d\s.,  ]+)\s*\/\s*([\d\s.,  ]+)$/);
              if (!m2) continue;
              const cur = parseNum(m2[1]),
                tot = parseNum(m2[2]);
              if (!(tot >= 1e3) || cur > tot) continue;
              const el = n.parentElement;
              if (!el || el.closest("#uts-root")) continue;
              const rect = el.getBoundingClientRect();
              rect.width && rect.height && found.push({ cur, tot });
            }
          } catch (e) {}
          if (!found.length) return null;
          found.sort((a, b) => b.tot - a.tot);
          return found[0];
        },
        // ---------- Doublons du stockage SBC ----------
        readStorage = async () => {
          const svc = i();
          if (!svc || "function" != typeof svc.searchStorageItems) throw new Error("stockage SBC introuvable dans le web app");
          const out = [];
          for (let offset = 0, page = 0; page < 10; page += 1) {
            const C = r("UTSearchCriteriaDTO");
            let crit;
            try {
              crit = "function" == typeof C ? new C() : {};
            } catch (e) {
              crit = {};
            }
            (crit.type = "player"), (crit.count = 100), (crit.offset = offset);
            const res = await Yr("stockage", () => svc.searchStorageItems(crit), 15e3);
            if (!res.ok) throw new Error(`stockage SBC illisible (${res.error ? res.error.label : "erreur EA"})`);
            const resp = (res.response && res.response.response) || (res.response && res.response.data) || {},
              items = Array.from(resp.items || []);
            items.forEach((it) => {
              if (So(it, "isLimitedUse")) return;
              const c = gal.toCard(it),
                tradable = !!(it.tradable || (it.wrappedJSObject && it.wrappedJSObject.tradable));
              c.id && out.push(Object.assign(c, { item: it, pts: ptsOf(c), tradable, price: tradable ? pr(c.id) : 0, src: "stockage" }));
            });
            if (resp.retrievedAll || items.length < 100) break;
            (offset += 100), await Dr(600, null);
          }
          return out;
        },
        // ---------- Calcul de la solution la moins chère ----------
        // Options : chaque carte du stockage (1 exemplaire, coût 0 ou valeur de revente si échangeable) et
        // chaque carte du marché (exemplaires illimités, au plus un par envoi et par joueur).
        solve = (gems, storage, market, per, maxS = 40) => {
          if (gems <= 0) return { S: 0, cost: 0, cards: [], envois: [] };
          const free = storage.map((c) => Object.assign({}, c, { cost: c.tradable && c.price ? M(c.price) : 0, src: "stockage" })),
            minCards = Math.ceil(gems / Math.max(1, ...market.map((c) => c.pts), ...free.map((c) => c.pts))),
            sMin = Math.max(1, Math.ceil(minCards / per));
          let best = null;
          for (let S = sMin; S <= Math.max(sMin, maxS); S += 1) {
            const res = solveFor(gems, free, market, per, S);
            if (!res) continue;
            if (!best || res.cost < best.cost * 0.995) best = res;
            if (best && S > best.S + 12) break;
          }
          return best && Object.assign(best, { envois: distribute(best.cards, best.S, per) });
        },
        solveFor = (gems, free, market, per, S) => {
          const opts = free
            .map((c) => ({ c, copies: 1 }))
            .concat(market.map((c) => ({ c, copies: 1 / 0 })))
            .sort((a, b) => a.c.cost / a.c.pts - b.c.cost / b.c.pts || b.c.pts - a.c.pts),
            perBase = new Map(),
            used = new Map(),
            cards = [];
          let total = 0,
            cost = 0;
          const room = (o) => (used.get(o) || 0) < o.copies && (perBase.get(o.c.base) || 0) < S,
            take = (o) => {
              used.set(o, (used.get(o) || 0) + 1), perBase.set(o.c.base, (perBase.get(o.c.base) || 0) + 1), cards.push(o.c), (total += o.c.pts), (cost += o.c.cost);
            };
          for (const o of opts) {
            while (total < gems && cards.length < per * S && room(o)) {
              const left = gems - total;
              if (o.c.pts >= left) {
                // Dernière carte : la moins chère de toutes celles qui suffisent à finir.
                let fin = null;
                for (const x of opts) x.c.pts >= left && room(x) && (!fin || x.c.cost < fin.c.cost) && (fin = x);
                take(fin || o);
                break;
              }
              take(o);
            }
            if (total >= gems || cards.length >= per * S) break;
          }
          return total >= gems ? { S, cost, total, cards } : null;
        },
        // Répartition en envois : un même joueur jamais deux fois dans un envoi, 30 cartes max.
        distribute = (cards, S, per) => {
          const envois = Array.from({ length: S }, () => []),
            groups = new Map();
          cards.forEach((c) => (groups.has(c.base) ? groups.get(c.base).push(c) : groups.set(c.base, [c])));
          Array.from(groups.values())
            .sort((a, b) => b.length - a.length)
            .forEach((g) => {
              const order = envois
                .map((e, idx) => idx)
                .sort((x, y) => envois[x].length - envois[y].length)
                .slice(0, g.length);
              g.forEach((c, k) => envois[order[k]].push(c));
            });
          return envois.filter((e) => e.length).sort((a, b) => b.reduce((s, c) => s + c.pts, 0) - a.reduce((s, c) => s + c.pts, 0));
        },
        marketPool = () => {
          const conf = cfg(),
            cap = v(conf.maxCardPrice) || 1 / 0,
            pool = [];
          gal.allCards().forEach((c) => {
            if (c.r < v(conf.minRating) || !(c.pts > 0)) return;
            const price = pr(c.id);
            price > 0 && price <= cap && pool.push({ id: c.id, base: c.base, r: c.r, name: c.name, pts: c.pts, price, cost: price, src: "marché" });
          });
          // Par joueur, seule la version la moins chère par gemme sert.
          const byBase = new Map();
          pool.forEach((c) => {
            const o = byBase.get(c.base);
            (!o || c.cost / c.pts < o.cost / o.pts) && byBase.set(c.base, c);
          });
          return Array.from(byBase.values());
        },
        compute = async () => {
          if (st.busy) return;
          if (Is()) return setMsg("Arrête le bot avant (les deux feraient des requêtes EA en même temps).", "warn");
          if (!d() || !p()) return setMsg("Connecte-toi au web app EA avant.", "warn");
          if (!(st.target > 0)) return setMsg("Indique l'objectif de gemmes (ou ouvre le défi et clique « Lire l'avancement »).", "warn");
          if (!gal.allCards().length) return setMsg("Lis d'abord ta galerie (onglet Galerie, « Lire ma galerie ») : elle donne les gemmes exactes de chaque carte.", "warn");
          if (st.envoi && st.envoi.cards.some((c) => "bought" === c.state))
            return setMsg("Un envoi acheté attend d'être validé : valide-le dans le web app, puis « Lire l'avancement » et « Envoi suivant ».", "warn");
          st.busy = "calcul";
          render();
          try {
            Pt().loaded || (await Tt(ir()));
            setMsg("Lecture du stockage SBC…");
            const conf = cfg();
            st.storage = (await readStorage()).filter((c) => c.r >= v(conf.minRating) && c.pts > 0);
            const per = Math.max(1, Math.min(30, v(conf.perSubmit) || 30)),
              plan = solve(need(), st.storage, marketPool(), per, Math.max(1, v(conf.maxSubmits) || 10));
            if (!plan) throw new Error("pas de solution avec ces réglages (prix max par carte trop bas ?)");
            (st.plan = Object.assign(plan, { at: Date.now(), gems: need() })), (st.envoi = null), nextEnvoi();
            const buy = plan.cards.filter((c) => "marché" === c.src);
            setMsg(
              `Solution : ${plan.envois.length} envoi(s), ${plan.cards.length} cartes (${plan.cards.length - buy.length} du stockage, ${buy.length} à acheter) pour ${nb(plan.total)} gemmes · coût estimé ${B(buy.reduce((s, c) => s + c.price, 0))}.`,
              "ok",
            );
          } catch (e) {
            setMsg(`Calcul impossible : ${Ze(e)}`, "warn");
          } finally {
            (st.busy = ""), render();
          }
        },
        nextEnvoi = () => {
          const plan = st.plan;
          if (!plan || !plan.envois.length) return void (st.envoi = null);
          const idx = st.envoi ? st.envoi.index + 1 : 0;
          st.envoi =
            idx < plan.envois.length
              ? { index: idx, cards: plan.envois[idx].map((c) => Object.assign({}, c, { state: "stockage" === c.src ? "owned" : "todo", paid: 0, note: "" })) }
              : null;
        },
        // ---------- Achat d'un envoi ----------
        // Rythme identique au bot de snipe (onglet Timing) : attente entre recherches, max par minute,
        // pause toutes les N recherches, attente après achat ; pause de sécurité si EA limite (onglet Alertes/erreurs).
        pacer = { last: 0, stamps: [], count: 0, pauseAt: 0, cooldowns: 0 },
        status = (t) => {
          const env = st.envoi,
            c = env && env.cards.find((x) => "searching" === x.state);
          c && ((c.note = t), scheduleRender());
        },
        pace = async (token) => {
          const tm = he().timing,
            now = () => Date.now();
          pacer.pauseAt || (pacer.pauseAt = Ua(tm.pauseEvery));
          if (pacer.pauseAt > 0 && pacer.count >= pacer.pauseAt) {
            const ms = 1e3 * (Ra(tm.pauseFor, "S") || 60);
            status(`pause ${Math.round(ms / 1e3)} s (toutes les ${pacer.pauseAt} recherches)`);
            if (!(await Dr(ms, token))) return !1;
            (pacer.count = 0), (pacer.pauseAt = Ua(tm.pauseEvery));
          }
          const gap = 1e3 * (Ra(tm.wait, "S") || 5) - (now() - pacer.last);
          if (gap > 0 && !(await Dr(gap, token))) return !1;
          const perMin = v(tm.maxPerMinute);
          if (perMin > 0) {
            pacer.stamps = pacer.stamps.filter((x) => now() - x < 6e4);
            if (pacer.stamps.length >= perMin) {
              const ms = 6e4 - (now() - pacer.stamps[0]) + 500;
              status(`limite de ${perMin} recherches/min, attente ${Math.round(ms / 1e3)} s`);
              if (!(await Dr(ms, token))) return !1;
            }
          }
          return (pacer.last = now()), pacer.stamps.push(pacer.last), (pacer.count += 1), !0;
        },
        // EA limite / bloque : pause de sécurité puis reprise (au plus « pauses max » fois), sinon arrêt.
        isLimit = (err) => err && (err.kind === Or || err.kind === zr),
        coolDown = async (err, token) => {
          const errs = he().errors || {};
          if ((pacer.cooldowns += 1) > Math.max(1, v(errs.maxCooldowns) || 3)) return !1;
          const ms = 6e4 * (Ra(errs.cooldown, "M") || 5);
          Je(`Gemmes : EA limite les requêtes (${err.label || err.kind}), pause de sécurité ${Math.round(ms / 6e4)} min puis reprise.`);
          setMsg(`EA limite les requêtes : pause de sécurité de ${Math.round(ms / 6e4)} min, reprise automatique.`, "warn");
          const ok = await Dr(ms, token);
          return ok && ((pacer.last = Date.now()), (pacer.stamps = []), (pacer.count = 0)), ok;
        },
        buyOne = async (c, token) => {
          const conf = cfg(),
            tries = Math.max(1, Math.min(10, v(conf.tries) || 4)),
            snipe = Math.max(0, Math.min(tries, v(conf.snipeTries) || 0)),
            tm = he().timing;
          for (let s = 0; s < tries && !token.cancelled; s += 1) {
            if (!(await pace(token))) return { ok: !1 };
            const price = pr(c.id) || c.price,
              lo = gal.floor(c.id, c.r);
            s < snipe && A(Math.floor(0.9 * price)) < lo && (s = snipe);
            const max = Math.max(lo, s < snipe ? A(Math.floor(0.9 * price)) : A(Math.floor((price * (100 + Math.max(0, Number(conf.margin) || 0))) / 100)));
            (c.note = `${s < snipe ? "snipe" : "prix le plus bas"} ${s + 1}/${tries} ≤ ${B(max)}`), scheduleRender();
            const f = H({ name: c.name, definitionId: c.id, maxBuy: max }),
              cb = ie(tm.cacheBuster, pacer.stamps.length + s, { maxBuy: max, minBuy: 0, maxBid: 0, cap: tm.cacheBusterMax }),
              res = await ra(se(f, { maxBuy: max, minBuy: cb.minBuy, maxBid: cb.maxBid, minBid: cb.minBid }), 1);
            if (token.cancelled) return { ok: !1 };
            if (res.ok) {
              pacer.cooldowns = 0;
              for (const x of Ho(res.items, { player: { eaId: c.id } }, max).slice(0, 2)) {
                const coins = m();
                if (coins && coins < x.bin) return { ok: !1, fatal: { kind: Hr, label: "coins insuffisants" } };
                const b2 = await aa(x.item, x.bin);
                if (b2.ok) {
                  const after = 1e3 * (Ra(tm.afterBuy, "S") || 0);
                  return after > 0 && (await Dr(after, token)), { ok: !0, item: x.item, price: x.bin };
                }
                if (isLimit(b2.error)) {
                  if (!(await coolDown(b2.error, token))) return { ok: !1, fatal: b2.error };
                  break;
                }
                if (_o(b2.error)) return { ok: !1, fatal: b2.error };
                if (b2.error.kind !== _r) break;
              }
            } else if (isLimit(res.error)) {
              if (!(await coolDown(res.error, token))) return { ok: !1, fatal: res.error };
              s -= 1;
            } else if (_o(res.error)) return { ok: !1, fatal: res.error };
          }
          return { ok: !1 };
        },
        // Carte de remplacement si une carte reste introuvable : meilleure gemme/prix d'un autre joueur de l'envoi.
        substitute = (c) => {
          const bases = new Set(st.envoi.cards.map((x) => x.base)),
            alt = marketPool()
              .filter((x) => !bases.has(x.base) && x.pts >= c.pts)
              .sort((a, b) => a.cost - b.cost)[0];
          return alt ? Object.assign({}, alt, { state: "todo", paid: 0, note: `remplace ${c.name} ${c.r}` }) : null;
        },
        buyEnvoi = async () => {
          if (st.busy) return;
          if (Is()) return setMsg("Arrête le bot avant d'acheter l'envoi.", "warn");
          if (!st.envoi) return setMsg("Calcule d'abord la solution.", "warn");
          const token = Fr();
          (st.busy = "achat"), (st.token = token), render();
          await gal.ensureLimits(st.envoi.cards.map((c) => c.id));
          let fatal = null;
          try {
            for (let k = 0; k < st.envoi.cards.length && !token.cancelled; k += 1) {
              const c = st.envoi.cards[k];
              if ("todo" !== c.state && "failed" !== c.state) continue;
              (c.state = "searching"), scheduleRender();
              const res = await buyOne(c, token);
              if (res.ok) {
                (c.state = "bought"), (c.item = res.item), (c.paid = res.price), (c.note = "");
                const mv = await ia(res.item, "CLUB");
                mv.ok || (c.note = "reste dans « non attribués »");
                Ke(`Gemmes : ${c.name} ${c.r} acheté ${B(res.price)} (+${nb(c.pts)} gemmes, envoi ${st.envoi.index + 1}).`);
              } else if (res.fatal) {
                (c.state = "todo"), (c.note = ""), (fatal = res.fatal);
                break;
              } else if (!token.cancelled) {
                const alt = substitute(c);
                alt ? ((c.state = "dropped"), (c.note = `introuvable, remplacée par ${alt.name} ${alt.r}`), st.envoi.cards.push(alt)) : ((c.state = "failed"), (c.note = "introuvable"));
              } else c.state = "todo";
              scheduleRender();
            }
          } finally {
            (st.busy = ""), (st.token = null), render();
          }
          const ready = st.envoi.cards.filter((c) => "owned" === c.state || "bought" === c.state),
            spent = st.envoi.cards.reduce((s, c) => s + (c.paid || 0), 0);
          if (fatal) return setMsg(`Achat arrêté : ${zo[fatal.kind] || fatal.label}.`, "warn");
          if (token.cancelled) return setMsg("Achat arrêté.", "warn");
          setMsg(
            `Envoi ${st.envoi.index + 1} prêt : ${ready.length} cartes, ${nb(ready.reduce((s, c) => s + c.pts, 0))} gemmes, ${B(spent)} dépensés. Ouvre le défi puis « Placer dans le défi » (ou place-les toi-même), et valide.`,
            "ok",
          ),
            Ge(`Gemmes : envoi ${st.envoi.index + 1} prêt (${ready.length} cartes, ${B(spent)} dépensés).`);
        },
        // ---------- Placement dans le défi ouvert ----------
        place = async () => {
          if (!st.envoi) return setMsg("Aucun envoi à placer.", "warn");
          const items = st.envoi.cards.filter((c) => ("owned" === c.state || "bought" === c.state) && c.item).map((c) => c.item);
          if (!items.length) return setMsg("Aucune carte prête dans cet envoi.", "warn");
          const ctrl = ko((e) => !!e._challenge);
          if (!nl(ctrl)) return setMsg("Ouvre le défi (écran « Work Area ») puis réessaie.", "warn");
          const challenge = ctrl._challenge,
            squad = ctrl._squad || (challenge && challenge.squad);
          try {
            let size = 30;
            try {
              const cur = squad && (squad._players || squad.players);
              cur && cur.length && (size = Math.max(cur.length, items.length));
            } catch (e) {}
            const arr = new Array(Math.max(size, items.length)).fill(null);
            items.forEach((it, k) => (arr[k] = it)), squad.setPlayers(b(arr), !0);
          } catch (e) {
            return setMsg(`Placement impossible (${Ze(e)}) : utilise « Auto-Select » de Paletools ou place les cartes à la main.`, "warn");
          }
          const svc = a();
          let ok = !1;
          try {
            const res = svc && svc.SBC && "function" == typeof svc.SBC.saveChallenge ? await Cr(svc.SBC.saveChallenge(challenge), 15e3) : null;
            ok = !!(res && res.success);
            try {
              ctrl.getView().updateChallenge(challenge);
            } catch (e) {}
          } catch (e) {}
          setMsg(
            ok
              ? `${items.length} cartes placées dans le défi. Vérifie la jauge puis valide l'envoi dans le web app.`
              : `${items.length} cartes placées, mais EA n'a pas confirmé l'enregistrement : vérifie l'écran du défi avant de valider.`,
            ok ? "ok" : "warn",
          );
        },
        after = () => {
          // Après validation : relire la jauge, passer à l'envoi suivant (recalcul si l'avancement a bougé autrement).
          const pr2 = readProgress();
          if (!pr2) return setMsg("Jauge introuvable : ouvre le défi (écran avec « x / 200 000 ») ou saisis l'avancement.", "warn");
          (st.target = pr2.tot), (st.current = pr2.cur);
          if (st.current >= st.target) return (st.plan = null), (st.envoi = null), setMsg("Objectif atteint, défi terminé. 🎉", "ok"), void render();
          st.envoi && st.envoi.cards.forEach((c) => "bought" === c.state && (c.state = "sent"));
          setMsg(`Avancement lu : ${nb(st.current)} / ${nb(st.target)}. Clique « Calculer la solution » pour l'envoi suivant (le stockage a changé).`, "ok");
          (st.plan = null), (st.envoi = null), render();
        },
        // ---------- Onglet ----------
        stateLabel = { owned: "stockage", todo: "à acheter", searching: "recherche…", bought: "acheté", failed: "échec", dropped: "remplacée", sent: "envoyé" },
        planHtml = () => {
          const plan = st.plan;
          if (!plan) return '<p class="uts-empty" style="margin-top:8px">Pas encore de solution calculée.</p>';
          const rows = plan.envois
            .map((e, k) => {
              const buy = e.filter((c) => "marché" === c.src);
              return `<tr${st.envoi && st.envoi.index === k ? ' class="is-current"' : ""}><td>Envoi ${k + 1}</td><td class="is-num">${e.length}</td><td class="is-num">${e.length - buy.length}</td><td class="is-num">${nb(e.reduce((s, c) => s + c.pts, 0))}</td><td class="is-num">${B(buy.reduce((s, c) => s + c.price, 0))}</td></tr>`;
            })
            .join("");
          const env = st.envoi,
            cur = env
              ? `<p class="uts-hint" style="margin:10px 0 4px"><b>Envoi ${env.index + 1}</b> : ${env.cards.filter((c) => "dropped" !== c.state).length} cartes.</p>
      <div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th class="is-num">Gemmes</th><th class="is-num">Prix</th><th>État</th></tr></thead><tbody>${env.cards
        .map(
          (c) =>
            `<tr><td>${Li(c.name)} ${c.r}</td><td class="is-num">${nb(c.pts)}</td><td class="is-num">${c.paid ? B(c.paid) : "marché" === c.src ? `≈ ${B(c.price)}` : c.tradable ? "échangeable" : "–"}</td><td>${stateLabel[c.state] || c.state}${c.note ? `<br><small>${Li(c.note)}</small>` : ""}</td></tr>`,
        )
        .join("")}</tbody></table></div>`
              : "";
          return `<div class="uts-preview"><table><thead><tr><th>Envoi</th><th class="is-num">Cartes</th><th class="is-num">Stockage</th><th class="is-num">Gemmes</th><th class="is-num">À acheter ≈</th></tr></thead><tbody>${rows}</tbody></table></div>${cur}`;
        },
        render = () => {
          if (!pageEl) return;
          const t = ji(pageEl, "[data-gm-target]"),
            c = ji(pageEl, "[data-gm-current]"),
            pl = ji(pageEl, "[data-gm-plan]"),
            bar = ji(pageEl, "[data-gm-need]");
          t && document.activeElement !== t && (t.value = st.target ? nb(st.target) : ""),
            c && document.activeElement !== c && (c.value = st.target ? nb(st.current) : ""),
            bar && (bar.textContent = st.target ? `Reste ${nb(need())} gemmes.` : ""),
            pl && _i(pl, planHtml());
          const busy = !!st.busy;
          pageEl.querySelectorAll("[data-gm-action]").forEach((btn) => {
            const act = btn.dataset.gmAction;
            "stop" === act ? (btn.hidden = !busy) : (btn.disabled = busy || ("buy" === act && !st.envoi) || ("place" === act && !st.envoi));
          });
          setMsg(st.msg, st.msgKind);
        },
        scheduleRender = () => {
          clearTimeout(renderTimer), (renderTimer = setTimeout(render, 200));
        },
        html = () => `
  ${Qi(
    "SBC à gemmes",
    `<p class="uts-hint" style="margin:0 0 8px">Pour les défis à jauge de points (« 0/200 000 »). Les gemmes d'une carte sont son score de galerie. Le script prend d'abord tes doublons du stockage SBC, puis calcule les cartes du marché les moins chères par gemme (un même joueur plusieurs fois, mais une seule fois par envoi), achète un envoi à la fois (snipe puis prix le plus bas) et le place dans le défi : tu valides toi-même. Les cartes de ton club ne sont pas utilisées.</p>
     <div class="uts-grid">
       <div class="uts-field"><label class="uts-label"><span>Objectif (gemmes)</span></label><input class="uts-input" data-gm-target inputmode="numeric" placeholder="ex. 200 000" /></div>
       <div class="uts-field"><label class="uts-label"><span>Avancement actuel</span></label><input class="uts-input" data-gm-current inputmode="numeric" placeholder="0" /><p class="uts-hint" data-gm-need></p></div>
     </div>` +
      Xi(
        Zi({ bind: "s:gems.minRating", label: "Note min.", min: 1, max: 99, hint: "exigence du défi" }),
        Zi({ bind: "s:gems.perSubmit", label: "Cartes max par envoi", min: 1, max: 30 }),
        Zi({ bind: "s:gems.maxSubmits", label: "Envois max", min: 1, max: 40, hint: "plus d'envois = plus de copies des cartes les moins chères" }),
        Yi({ bind: "s:gems.maxCardPrice", label: "Prix max par carte", hint: "cartes plus chères ignorées" }),
        Zi({ bind: "s:gems.margin", label: "Marge au-dessus du prix fut.gg", float: !0, min: 0, max: 50, hint: "% accepté pour le prix le plus bas" }),
        Zi({ bind: "s:gems.snipeTries", label: "Recherches en snipe", min: 0, max: 10, hint: "à 90 % du prix fut.gg" }),
        Zi({ bind: "s:gems.tries", label: "Recherches max par carte", min: 1, max: 10, hint: "puis carte de remplacement" }),
      ) +
      `<div class="uts-row" style="margin-top:8px">
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gm-action="read">Lire l'avancement</button>
         <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-gm-action="compute">Calculer la solution</button>
         <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-gm-action="buy">Acheter l'envoi</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gm-action="place">Placer dans le défi</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gm-action="after">J'ai validé l'envoi</button>
         <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-gm-action="stop" hidden>Arrêter</button>
       </div>
       <div class="uts-note" data-gm-msg hidden style="margin-top:8px"></div>
       <p class="uts-hint">Rythme identique au bot (onglet Timing : attente, max par minute, pauses, attente après achat) et pauses de sécurité si EA limite les requêtes. Le bot de snipe doit être arrêté.</p>`,
  )}
  ${Qi("Solution", `<div data-gm-plan>${planHtml()}</div>`)}`,
        bind = (el) => {
          (pageEl = el),
            el &&
              (el.addEventListener("change", (ev) => {
                const t = ev.target;
                t.matches("[data-gm-target]") && ((st.target = parseNum(t.value)), render()),
                  t.matches("[data-gm-current]") && ((st.current = parseNum(t.value)), render());
              }),
              el.addEventListener("click", (ev) => {
                const btn = ev.target.closest("[data-gm-action]");
                if (!btn) return;
                const act = btn.dataset.gmAction;
                if ("read" === act) {
                  const x = readProgress();
                  return x
                    ? ((st.target = x.tot), (st.current = x.cur), setMsg(`Jauge lue : ${nb(x.cur)} / ${nb(x.tot)}.`, "ok"), void render())
                    : void setMsg("Jauge introuvable : ouvre le défi dans le web app (écran avec « x / 200 000 ») ou saisis les valeurs.", "warn");
                }
                "compute" === act && compute(),
                  "buy" === act && buyEnvoi(),
                  "place" === act && place(),
                  "after" === act && after(),
                  "stop" === act && st.token && (st.token.cancel(), setMsg("Arrêt demandé…"));
              }),
              render());
        };
      return { html, bind, refresh: render, solve, readProgress };
    })(),
    // ======================================================================
    // Collection (v4) : complétion d'une rubrique de la galerie (ex-Galerie+, étendu à toutes les rubriques).
    // Paliers et jetons : pages fut.gg de chaque club (relevés le 06/12/2026). Cartes et état :
    // web app EA (recherche concept). Premier détenteur : base Paletools (album) + données EA.
    // But : pour chaque club, le palier le plus haut atteignable (B minimum), au moindre coût,
    // achat ≤ prix fut.gg puis revente immédiate (perte max réglable, 5 % = taxe EA).
    // ======================================================================
    gx = (() => {
      const DATA_KEY = "galleryExtData",
        LOG_KEY = "galleryExtLog",
        TTL = 12 * 36e5,
        LEAGUES = UTS_DATA.GX_LEAGUES,
        GRADES = ["D", "C", "B", "A", "S"],
        GX_SETS = UTS_DATA.GX_SETS,
        // Une rubrique = un grand championnat de la galerie (données du mode Points rentables) ou une autre ligue.
        GX_OWN = GX_SETS.map((x) => ({ id: x[0], club: x[0], name: x[1], league: x[2], rub: `l${x[2]}`, req: 15, grades: x[3].map((sc, k) => ({ name: GRADES[k], score: sc, tokens: x[4][k] })) })),
        ALL_SETS = gal.sets().filter((st) => 3 !== st.kind && st.cat <= 10).map((st) => Object.assign({}, st, { id: 1e7 + st.id, galId: st.id, rub: `c${st.cat}` })).concat(GX_OWN),
        RUBS = Object.entries(gal.CATS)
          .map(([k, n]) => ({ key: `c${k}`, name: n }))
          .concat(Object.entries(LEAGUES).map(([k, n]) => ({ key: `l${k}`, name: n })))
          .map((r) => Object.assign(r, { n: ALL_SETS.filter((st) => st.rub === r.key).length }))
          .filter((r) => r.n > 0),
        rubKey = () => {
          const k = String((he().galx || {}).rubrique || "");
          return RUBS.some((r) => r.key === k) ? k : "l308";
        },
        rubName = (k) => (RUBS.find((r) => r.key === k) || { name: "?" }).name,
        curSets = () => ALL_SETS.filter((st) => st.rub === rubKey()),
        SET_BY_ID = new Map(ALL_SETS.map((st) => [st.id, st])),
        sleepMs = (ms) => new Promise((res) => setTimeout(res, ms));
      let data = null,
        log = null,
        plans = null,
        load = { running: !1, cancel: !1, progress: "", error: "", promise: null },
        pageEl = null,
        inspectId = 0,
        renderTimer = 0,
        deadline = 0,
        slice = 0,
        building = null;
      const cfg = () => Object.assign({ lossPct: 5, tries: 2, target: "max", budget: 0 }, he().galx || {}),
        targetMode = () => (["B", "A", "S"].includes(cfg().target) ? cfg().target : "max"),
        budgetCap = () => Math.max(0, v(cfg().budget) || 0),
        nb = (x) => Math.round(x).toLocaleString("fr-FR"),
        getData = () => (data || (data = L(DATA_KEY, null)), data && 1 === data.v ? data : null),
        saveData = () => j(DATA_KEY, data),
        getLog = () => log || (log = L(LOG_KEY, []) || []),
        saveLog = () => j(LOG_KEY, getLog().slice(-800)),
        pack = (c) => [c.id, c.r, c.rare, c.sc, c.nat, c.team, c.lg, c.base, c.foil, c.wf, c.sm, c.pos.join(","), c.col ? 1 : 0, c.name, c.fo ? 1 : 0, c.bought ? 1 : 0],
        unpack = (a) => ({ id: a[0], r: a[1], rare: a[2], sc: a[3], nat: a[4], team: a[5], lg: a[6], base: a[7], foil: a[8], wf: a[9], sm: a[10], pos: a[11] ? a[11].split(",") : [], col: !!a[12], name: a[13] || "Carte", fo: !!a[14], bought: !!a[15] }),
        setCards = (set) => (((getData() || {}).sets || {})[set.id] || []).map(unpack),
        rubAt = (d = getData()) => (d ? (d.rubAt || { l308: d.at, l341: d.at, l68: d.at })[rubKey()] || 0 : 0),
        dataFresh = () => {
          const d = getData();
          return !!d && Date.now() - rubAt(d) < TTL && (!d.platform || d.platform === ir());
        },
        lossPct = () => Math.max(0, Math.min(50, Number(cfg().lossPct) || 0)),
        // Achat max : revente au prix fut.gg (taxe 5 %) avec au plus lossPct % de perte.
        buyMaxFor = (price) => A(Math.floor(M(price) / (1 - lossPct() / 100))),
        sellFloor = (buyPrice) => S(Math.ceil((v(buyPrice) * (1 - lossPct() / 100)) / 0.95)),
        gradeIdx = (name) => GRADES.indexOf(name),
        // ---------- Premier détenteur : base IndexedDB « paletools », table trackedPlayers {definitionId, owners} ----------
        // Lecture d'une fabrique IndexedDB donnée. page = fabrique de la page (unsafeWindow) : sous Firefox,
        // les fonctions de rappel doivent alors être exportées vers la page (exportFunction).
        readOwnersWith = (idb, page) =>
          new Promise((resolve) => {
            let done = !1;
            const finish = (x) => (done || ((done = !0), resolve(x)), void 0),
              cb = (fn) => (page && "function" == typeof exportFunction && "undefined" != typeof unsafeWindow ? exportFunction(fn, unsafeWindow) : fn),
              field = (row, k) => {
                try {
                  const x = row[k];
                  if (null != x) return x;
                } catch (e) {}
                try {
                  return row.wrappedJSObject ? row.wrappedJSObject[k] : void 0;
                } catch (e) {
                  return;
                }
              },
              timer = setTimeout(() => finish({ ok: !1, map: new Map(), error: "base Paletools sans réponse" }), 8e3);
            try {
              const req = idb.open("paletools");
              (req.onupgradeneeded = cb((ev) => {
                // La base n'existe pas : on annule pour ne rien créer à la place de Paletools.
                try {
                  ev.target.transaction.abort();
                } catch (e) {}
              })),
                (req.onerror = cb(() => (clearTimeout(timer), finish({ ok: !1, map: new Map(), error: "base Paletools introuvable" })))),
                (req.onsuccess = cb(() => {
                  const db = req.result;
                  try {
                    if (!Array.from(db.objectStoreNames).includes("trackedPlayers"))
                      return db.close(), clearTimeout(timer), finish({ ok: !1, map: new Map(), error: "pas de table trackedPlayers" });
                    const q = db.transaction("trackedPlayers", "readonly").objectStore("trackedPlayers").getAll();
                    (q.onsuccess = cb(() => {
                      const map = new Map();
                      let rows = [];
                      try {
                        rows = Array.from(q.result || []);
                      } catch (e) {
                        try {
                          rows = Array.from(q.result.wrappedJSObject || []);
                        } catch (e2) {}
                      }
                      rows.forEach((row) => {
                        const id = Number(field(row, "definitionId")),
                          o = Number(field(row, "owners"));
                        id > 0 && Number.isFinite(o) && map.set(id, o);
                      });
                      db.close(), clearTimeout(timer), finish({ ok: !0, map });
                    })),
                      (q.onerror = cb(() => (db.close(), clearTimeout(timer), finish({ ok: !1, map: new Map(), error: "lecture trackedPlayers impossible" }))));
                  } catch (e) {
                    try {
                      db.close();
                    } catch (e2) {}
                    clearTimeout(timer), finish({ ok: !1, map: new Map(), error: Ze(e) });
                  }
                }));
            } catch (e) {
              clearTimeout(timer), finish({ ok: !1, map: new Map(), error: Ze(e) });
            }
          }),
        // Essaie d'abord l'IndexedDB du script (même site, sans passer par la page), puis celle de la page.
        readPaletoolsOwners = async () => {
          const facs = [];
          try {
            "undefined" != typeof indexedDB && indexedDB && facs.push(indexedDB);
          } catch (e) {}
          try {
            "undefined" != typeof unsafeWindow && unsafeWindow.indexedDB && !facs.includes(unsafeWindow.indexedDB) && facs.push(unsafeWindow.indexedDB);
          } catch (e) {}
          // Chaque fabrique : d'abord rappels normaux, puis rappels exportés vers la page (Firefox).
          const tries = [];
          facs.forEach((f) => tries.push([f, !1], [f, !0]));
          let last = { ok: !1, map: new Map(), error: "IndexedDB indisponible" };
          for (const [idb, page] of tries) {
            if (page && "function" != typeof exportFunction) continue;
            const res = await readOwnersWith(idb, page);
            if (res.ok) return res;
            last = res;
          }
          return last;
        },
        setProgress = (t) => {
          load.progress = t;
          const el = pageEl && ji(pageEl, "[data-gx-progress]");
          el && (el.textContent = t);
        },
        // ---------- Lecture : 54 clubs (EA) + premiers détenteurs (Paletools) ----------
        read = (isCancelled = () => load.cancel) =>
          load.promise ||
          (load.promise = (async () => {
            (load.running = !0), (load.error = ""), (load.cancel = !1), render();
            try {
              setProgress("Lecture des premiers détenteurs (Paletools)…");
              const pt = await readPaletoolsOwners(),
                prev = getData(),
                prevBought = new Set();
              prev &&
                Object.values(prev.sets || {}).forEach((l) => l.forEach((a) => a[15] && prevBought.add(a[0])));
              const out = {},
                stats = { cards: 0, collected: 0, foPaletools: 0, foEA: 0, ownersSeen: 0 };
              let k = 0;
              for (const set of curSets()) {
                if (isCancelled()) throw new Error("lecture arrêtée");
                setProgress(`Lecture EA : ${set.name} (${++k}/${curSets().length})`);
                const cards = await gal.searchClub(set.club, isCancelled),
                  uniq = new Map();
                cards.forEach((c) => {
                  const o = uniq.get(c.id);
                  (!o || (c.col && !o.col)) && uniq.set(c.id, c);
                });
                out[set.id] = Array.from(uniq.values()).map((c) => {
                  const own = pt.map.has(c.id) ? pt.map.get(c.id) : c.owners > 0 ? c.owners : 0;
                  c.owners > 0 && (stats.ownersSeen += 1);
                  const bought = prevBought.has(c.id);
                  c.col = c.col || bought;
                  c.fo = c.col && !bought && 1 === own;
                  c.fo && (pt.map.get(c.id) === 1 ? (stats.foPaletools += 1) : (stats.foEA += 1));
                  return (stats.cards += 1), c.col && (stats.collected += 1), (c.bought = bought), pack(c);
                });
                await sleepMs(500 + 600 * Math.random());
              }
              (data = (() => {
                const old = prev && (!prev.platform || prev.platform === ir()) ? prev : null,
                  now = Date.now();
                return {
                  v: 1,
                  at: now,
                  platform: ir(),
                  sets: Object.assign({}, old ? old.sets : {}, out),
                  rubAt: Object.assign({}, old ? old.rubAt || { l308: old.at, l341: old.at, l68: old.at } : {}, { [rubKey()]: now }),
                  rubStats: Object.assign({}, old ? old.rubStats || {} : {}, { [rubKey()]: stats }),
                  stats,
                  paletools: pt.ok ? pt.map.size : -1,
                  paletoolsError: pt.ok ? "" : pt.error,
                };
              })()),
                saveData(),
                (plans = null);
              Ge(
                `Collection (${rubName(rubKey())}) : ${curSets().length} clubs lus (${stats.cards} cartes, ${stats.collected} collectées, ${stats.foPaletools + stats.foEA} premier détenteur).` +
                  (pt.ok ? "" : ` Base Paletools illisible : ${pt.error}.`),
              ),
                setProgress(`Lu : ${stats.cards} cartes, ${stats.collected} collectées, ${stats.foPaletools + stats.foEA} premier détenteur.`);
            } catch (e) {
              (load.error = Ze(e)), setProgress(`Lecture interrompue : ${load.error}`);
            } finally {
              (load.running = !1), (load.promise = null), render();
            }
          })()),
        // Relit seulement la base Paletools (premiers détenteurs), sans requête EA.
        refreshOwners = async () => {
          const d = getData();
          if (!d) return;
          setProgress("Lecture des premiers détenteurs (Paletools)…");
          const pt = await readPaletoolsOwners();
          if (!pt.ok) return (d.paletools = -1), (d.paletoolsError = pt.error), saveData(), void setProgress(`Base Paletools illisible : ${pt.error}`);
          let n = 0;
          Object.values(d.sets || {}).forEach((l) =>
            l.forEach((a) => {
              a[12] && !a[15] && 1 === pt.map.get(a[0]) && (a[14] = 1), a[14] && (n += 1);
            }),
          );
          (d.paletools = pt.map.size), (d.paletoolsError = ""), d.stats && ((d.stats.foPaletools = n), (d.stats.foEA = 0)), saveData();
          setProgress(`Base Paletools lue : ${pt.map.size} cartes suivies, ${n} premier détenteur dans ces clubs.`);
        },
        // ---------- Optimisation d'un club ----------
        // Score exact d'une sélection (sans tri automatique) : base + bonus, premier détenteur compris.
        evalSel = (set, sel) => gal.evalSel(set, sel).total,
        // Recherche locale : meilleure sélection (≤ 15) d'un ensemble de cartes, en maximisant le score.
        // Rend la main à la page toutes les 25 ms (pas de gel) ; true si le plafond de 8 s par club est dépassé.
        late = async () => (Date.now() > slice && (await sleepMs(0), (slice = Date.now() + 25)), Date.now() > deadline),
        maximize = async (set, pool, start) => {
          let sel = start.slice(0, set.req),
            best = evalSel(set, sel);
          for (let it = 0; it < 40 && !(await late()); it += 1) {
            let move = null,
              gain = 0;
            const inSel = new Set(sel.map((c) => c.id));
            for (const c of pool) {
              if (inSel.has(c.id)) continue;
              if (sel.length < set.req) {
                const sc = evalSel(set, sel.concat(c)) - best;
                sc > gain && ((gain = sc), (move = [-1, c]));
                continue;
              }
              for (let i = 0; i < sel.length; i += 1) {
                const t2 = sel.slice();
                t2[i] = c;
                const sc = evalSel(set, t2) - best;
                sc > gain && ((gain = sc), (move = [i, c]));
              }
            }
            if (!move) break;
            move[0] < 0 ? sel.push(move[1]) : (sel[move[0]] = move[1]), (best += gain);
          }
          return { sel, score: best };
        },
        bestOf = async (set, pool) => {
          const byScore = pool.slice().sort((a, b) => gal.scoreOf(b) - gal.scoreOf(a)),
            foFirst = pool.filter((c) => c.fo).concat(byScore.filter((c) => !c.fo)),
            a1 = await maximize(set, pool, byScore),
            a2 = await maximize(set, pool, foFirst);
          return a2.score > a1.score ? a2 : a1;
        },
        // Sélection la moins chère (en crédits) atteignant le score T avec 15 cartes.
        cheapest = async (set, owned, buyable, T, startSel) => {
          let sel = startSel.slice(),
            score = evalSel(set, sel);
          const cost = (c) => (c.col ? 0 : c.price),
            all = owned.concat(buyable);
          for (let it = 0; it < 80 && (score < T || sel.length < set.req); it += 1) {
            if ((await late()) && score < T) return null;
            const inSel = new Set(sel.map((c) => c.id));
            let best = null;
            for (const c of all) {
              if (inSel.has(c.id)) continue;
              const opts = sel.length < set.req ? [-1] : [];
              if (!opts.length) for (let i = 0; i < sel.length; i += 1) opts.push(i);
              for (const i of opts) {
                const t2 = sel.slice();
                i < 0 ? t2.push(c) : (t2[i] = c);
                const ds = evalSel(set, t2) - score,
                  dc = cost(c) - (i < 0 ? 0 : cost(sel[i]));
                let val;
                if (score < T) {
                  if (ds <= 0) continue;
                  val = dc <= 0 ? 1e12 + ds - dc : Math.min(ds, T - score) / dc;
                } else {
                  if (i >= 0 || evalSel(set, t2) < T) continue;
                  val = -dc;
                }
                (!best || val > best.val) && (best = { val, i, c, ds });
              }
            }
            if (!best) return null;
            best.i < 0 ? sel.push(best.c) : (sel[best.i] = best.c), (score += best.ds);
          }
          if (score < T || sel.length < set.req) return null;
          // Réduction du coût : remplacer une carte achetée par une moins chère tant que T reste atteint.
          for (let it = 0; it < 40 && !(await late()); it += 1) {
            const inSel = new Set(sel.map((c) => c.id));
            let best = null;
            sel.forEach((x, i) => {
              if (x.col) return;
              for (const c of all) {
                if (inSel.has(c.id) || cost(c) >= cost(x)) continue;
                const t2 = sel.slice();
                t2[i] = c;
                const sc = evalSel(set, t2);
                sc >= T && (!best || cost(x) - cost(c) > best.save) && (best = { save: cost(x) - cost(c), i, c, sc });
              }
            });
            if (!best) break;
            (sel[best.i] = best.c), (score = best.sc);
          }
          return { sel, score, cost: sel.reduce((s, c) => s + cost(c), 0) };
        },
        // Ne garde que les cartes qui peuvent compter : meilleurs scores, meilleur rapport score/prix, moins chères.
        prune = (list, n, withPrice) => {
          const keep = new Map(),
            add = (arr) => arr.slice(0, n).forEach((c) => keep.set(c.id, c));
          list.filter((c) => c.fo).forEach((c) => keep.set(c.id, c));
          add(list.slice().sort((a, b) => gal.scoreOf(b) - gal.scoreOf(a)));
          withPrice &&
            (add(list.slice().sort((a, b) => gal.scoreOf(b) / b.price - gal.scoreOf(a) / a.price)), add(list.slice().sort((a, b) => a.price - b.price)));
          return Array.from(keep.values());
        },
        planCache = new Map(),
        planSet = async (set, budget) => {
          const cards = setCards(set),
            owned0 = cards.filter((c) => c.col),
            buyable0 = cards
              .filter((c) => !c.col)
              .map((c) => Object.assign(c, { price: pr(c.id) > 0 ? Math.max(pr(c.id), gal.floor(c.id, c.r)) : 0 }))
              .filter((c) => c.price > 0 && buyMaxFor(c.price) <= budget),
            key = `${targetMode()}|${lossPct()}|${owned0.map((c) => c.id + (c.fo ? "f" : "")).join(",")}|${buyable0.map((c) => c.id + ":" + c.price).join(",")}`,
            hit = planCache.get(set.id);
          if (hit && hit.key === key) return hit.plan;
          (deadline = Date.now() + 8e3), (slice = Date.now() + 25);
          const owned = owned0.length > 30 ? prune(owned0, 25, !1) : owned0,
            buyable = buyable0.length > 30 ? prune(buyable0, 15, !0) : buyable0,
            cur = await bestOf(set, owned),
            curGrade = owned.length >= set.req ? gal.evalSel(set, cur.sel) : null,
            max = await bestOf(set, owned.concat(buyable)),
            reach = max.sel.length >= set.req ? set.grades.filter((g) => max.score >= g.score) : [],
            out = {
              set,
              cards: cards.length,
              owned: owned.length,
              fo: owned.filter((c) => c.fo).length,
              curScore: cur.score,
              curCount: cur.sel.length,
              curGrade: curGrade && cur.sel.length >= set.req ? curGrade.grade : "–",
              maxScore: max.score,
              target: null,
              sel: cur.sel,
              buys: [],
              cost: 0,
            };
          const want = targetMode(),
            minIdx = gradeIdx("max" === want ? "B" : want);
          for (let g = reach.length - 1; g >= 0; g -= 1) {
            if (gradeIdx(reach[g].name) < minIdx) break;
            if ("max" !== want && gradeIdx(reach[g].name) > minIdx) continue;
            // Deux départs : tes cartes actuelles, puis la meilleure sélection trouvée (toujours valable) réduite en coût.
            let res = await cheapest(set, owned, buyable, reach[g].score, cur.sel);
            const alt = max.sel.length >= set.req && max.score >= reach[g].score ? await cheapest(set, owned, buyable, reach[g].score, max.sel) : null;
            alt && (!res || alt.cost < res.cost) && (res = alt);
            if (res) {
              Object.assign(out, { target: reach[g], sel: res.sel, score: res.score, buys: res.sel.filter((c) => !c.col), cost: res.cost });
              break;
            }
          }
          out.reason = out.target ? "" : reach.length && gradeIdx(reach[reach.length - 1].name) >= 0 ? `palier max ${reach[reach.length - 1].name}` : `moins de ${set.req} cartes disponibles`;
          out.done = !!out.target && !out.buys.length;
          out.tokensGain = out.target ? set.grades.filter((g) => gradeIdx(g.name) <= gradeIdx(out.target.name) && g.score > (out.curGrade !== "–" ? cur.score : -1)).reduce((s, g) => s + g.tokens, 0) : 0;
          out.owned = owned0.length;
          out.fo = owned0.filter((c) => c.fo).length;
          return planCache.set(set.id, { key, plan: out }), out;
        },
        budgetNow = () => (m() ? Math.max(0, m() - v(he().buy.coinsReserve)) : 1 / 0),
        buildPlans = () =>
          building ||
          (building = (async () => {
            try {
              if (!getData()) return void (plans = null);
              const budget = budgetNow(),
                list = [];
              for (const set of curSets()) list.push(await planSet(set, budget)), await sleepMs(0);
              const cap = budgetCap();
              let used = 0;
              list
                .filter((p) => p.target && p.buys.length)
                .sort((a, b) => a.cost - b.cost)
                .forEach((p) => {
                  const need = p.buys.reduce((s2, c) => s2 + buyMaxFor(c.price), 0);
                  (p.overBudget = !!cap && used + need > cap), p.overBudget || (used += need);
                });
              plans = { at: Date.now(), rub: rubKey(), budget, list };
            } catch (e) {
              Je(`Collection : calcul du plan impossible (${Ze(e)}).`);
            } finally {
              (building = null), scheduleRender();
            }
          })()),
        planFor = (id) => (plans && plans.list.find((p) => p.set.id === id)) || null,
        // ---------- Moteur ----------
        newRun = () => ({ ext: !0, startedAt: Date.now(), tried: new Set(), cur: null, passes: 0, triedInPass: 0, poorWarnAt: 0, poor: !1, buys: 0 }),
        queue = () => {
          const q = [];
          (plans ? plans.list : [])
            .filter((p) => p.target && p.buys.length && !p.overBudget)
            .sort((a, b) => a.cost - b.cost)
            .forEach((p) => p.buys.forEach((c) => q.push({ id: c.id, name: c.name, r: c.r, lg: c.lg, set: p.set.id, club: p.set.name, price: c.price })));
          return gal.ensureLimits(q.map((c) => c.id)), q;
        },
        live = (c) => {
          const price = pr(c.id) || c.price;
          if (!(price > 0)) return null;
          const ph = phCfg();
          let ref = price;
          if (ph.on && ph.min > 0 && price >= ph.min) {
            const st = phStats(c.id);
            if (st) ref = Math.min(price, Math.max(st.ref, st.moment));
            else if (!phFailed(c.id)) return phBusy.size < 2 && phWarm(c.id, { name: c.name, rating: c.r }), null;
          }
          return { price, buyMax: Math.max(buyMaxFor(ref), gal.floor(c.id, c.r)) };
        },
        packFilter = (e, c) => {
          const f = H({ id: "galerie", name: `Collection · ${c.name} ${c.r}`, definitionId: c.id, maxBuy: c.buyMax, priceMode: "fixed", sellMode: "futbin" });
          return (
            (f.gallery = { ext: !0, id: c.id, set: c.set, club: c.club, price: c.price, name: c.name, r: c.r, lg: c.lg }),
            e.currentFilterId !== `gx-${c.id}` && ((e.currentFilterId = `gx-${c.id}`), (e.page = 1), Ce({ filterName: `${f.name} (${c.club})` }), scheduleRender()),
            { filter: f, maxBuy: c.buyMax }
          );
        },
        next = (e, t) => {
          const g = e.gallery;
          if (!dataFresh()) return load.running || read(() => e.token.cancelled || e.stopping), null;
          if (!Pt().loaded) return Tt(ir()), null;
          if (!plans) return buildPlans(), null;
          const tries = Math.max(1, Math.min(10, v(cfg().tries) || 2));
          if (g.cur && g.cur.tries < tries) {
            const lv = live(g.cur);
            if (lv && lv.buyMax <= budgetNow()) return (g.cur.tries += 1), (g.cur.buyMax = lv.buyMax), packFilter(e, g.cur);
          }
          (g.cur = null), (g.poor = !1);
          const avail = budgetNow();
          for (let round = 0; round < 2; round += 1) {
            for (const c of queue()) {
              if (g.tried.has(c.id)) continue;
              const lv = live(c);
              if (!lv) continue;
              if (lv.buyMax > avail) {
                g.poor = !0;
                continue;
              }
              return g.tried.add(c.id), (g.triedInPass += 1), (g.cur = Object.assign({}, c, lv, { tries: 1 })), packFilter(e, g.cur);
            }
            if (!g.triedInPass) break;
            (g.passes += 1), g.tried.clear(), (g.triedInPass = 0), buildPlans();
          }
          return null;
        },
        idle = (e, t) => {
          const g = e.gallery;
          if (load.running) return Ce({ detail: load.progress }), void Ts(e, Date.now() + 3e3, "wait");
          if (building || !plans) return buildPlans(), Ce({ detail: "Collection : calcul du plan…" }), void Ts(e, Date.now() + 2e3, "wait");
          if (load.error && !dataFresh()) return void Ks(`Collection illisible : ${load.error}`, { alert: !0 });
          if (!Pt().loaded) return Ce({ detail: "Collection : chargement des prix fut.gg…" }), void Ts(e, Date.now() + 5e3, "wait");
          if (plans && !queue().length) {
            const ok = plans.list.filter((p) => p.done).length;
            return void Ks(`Collection terminée : ${ok} club(s) au palier visé, rien d'autre à acheter`);
          }
          const now = Date.now();
          g.poor && now - (g.planAt || 0) > 3e5 && ((g.planAt = now), buildPlans());
          now - g.poorWarnAt > 6e5 &&
            ((g.poorWarnAt = now),
            Je(
              g.poor
                ? `Collection : crédits insuffisants pour les cartes restantes (${B(m())}, réserve ${B(v(t.buy.coinsReserve))}). Nouvel essai dans 30 s, les reventes vont rendre des crédits.`
                : "Collection : cartes en attente de l'historique FUTBIN, nouvel essai dans 30 s.",
            )),
            Ts(e, now + 3e4, "wait");
        },
        onBought = async (e, filter, item, price) => {
          const info = filter.gallery,
            set = SET_BY_ID.get(info.set),
            d = getData();
          if (!set || !d) return;
          const list = d.sets[set.id] || [],
            row = list.find((a) => a[0] === info.id);
          row && ((row[12] = 1), (row[14] = 0), (row[15] = 1)), saveData();
          const g = e && e.gallery;
          g && (g.cur && g.cur.id === info.id && (g.cur.tries = 1 / 0), (g.buys += 1));
          getLog().push({ at: Date.now(), id: info.id, name: info.name, r: info.r, set: set.id, club: set.name, price, listed: 0, profit: 0 }), saveLog();
          const before = planFor(set.id),
            after = await planSet(set, budgetNow());
          plans && (plans.list = plans.list.map((p) => (p.set.id === set.id ? after : p)));
          const left = after.buys.length;
          Ke(
            `Collection : ${info.name} ${info.r} collecté pour ${set.name} (${B(price)})` +
              (after.target ? ` · objectif ${after.target.name} : ${left ? `${left} carte(s) restante(s)` : "atteint, pense à placer les cartes"}` : "") +
              ".",
          ),
            before && before.target && after.target && after.target.name !== before.target.name && Ge(`Collection : ${set.name}, objectif revu ${before.target.name} → ${after.target.name}.`),
            scheduleRender();
        },
        onListed = (filter, price, profit) => {
          const id = filter.gallery.id,
            entry = getLog()
              .slice()
              .reverse()
              .find((x) => x.id === id && !x.listed);
          entry && ((entry.listed = price), (entry.profit = profit), saveLog(), scheduleRender());
        },
        // ---------- Onglet ----------
        planHtml = () => {
          const d = getData();
          if (!d || !rubAt(d)) return `<p class="uts-empty" style="margin-top:8px">${Li(rubName(rubKey()))} pas encore lue : clique sur « Lire la rubrique » (bot arrêté).</p>`;
          if (!Pt().loaded) return '<p class="uts-empty" style="margin-top:8px">Prix fut.gg en cours de chargement…</p>';
          if (!plans || plans.rub !== rubKey()) return building || ((plans = null), buildPlans()), '<p class="uts-empty" style="margin-top:8px">Calcul du plan en cours…</p>';
          const st = (d.rubStats || {})[rubKey()] || d.stats || {},
            when = new Date(rubAt(d)).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
            todo = plans.list.filter((p) => p.target && p.buys.length && !p.overBudget),
            over = plans.list.filter((p) => p.overBudget),
            done = plans.list.filter((p) => p.done),
            skip = plans.list.filter((p) => !p.target),
            capital = todo.reduce((s, p) => s + p.buys.reduce((s2, c) => s2 + buyMaxFor(c.price), 0), 0),
            maxLoss = todo.reduce((s, p) => s + p.buys.reduce((s2, c) => s2 + Math.max(0, buyMaxFor(c.price) - Math.floor(0.95 * c.price)), 0), 0),
            tokens = plans.list.filter((p) => !p.overBudget).reduce((s, p) => s + p.tokensGain, 0),
            cur = Ss && Ss.gallery && Ss.gallery.ext && Ss.gallery.cur,
            rows = plans.list
              .slice()
              .sort((a, b) => (b.target ? 1 : 0) - (a.target ? 1 : 0) || a.cost - b.cost)
              .map(
                (p) =>
                  `<tr${p.set.id === inspectId ? ' class="is-current"' : ""}><td><b>${Li(p.set.name)}</b></td><td class="is-num">${nb(p.curScore)}<br><small>${p.curCount}/${p.set.req} · ${p.curGrade}${p.fo ? ` · ${p.fo} 1er dét.` : ""}</small></td><td class="is-num">${
                    p.target ? `<b>${p.target.name}</b><br><small>${nb(p.score)}</small>` : `–<br><small>${Li(p.reason)}</small>`
                  }</td><td class="is-num">${p.target ? (p.buys.length ? `${p.buys.length} · ${B(p.cost)}${p.overBudget ? "<br><small>hors budget</small>" : ""}` : "rien, à placer") : "–"}</td><td class="is-num">${p.tokensGain ? `+${p.tokensGain}` : "–"}</td></tr>`,
              )
              .join("");
          return `
      <p class="uts-hint" style="margin:8px 0 6px">Lu le ${when} · ${st.collected || 0} cartes collectées dont ${(st.foPaletools || 0) + (st.foEA || 0)} premier détenteur (${d.paletools >= 0 ? `base Paletools : ${d.paletools} cartes suivies` : `base Paletools illisible : ${Li(d.paletoolsError || "?")}`}). Budget pris en compte : ${plans.budget === 1 / 0 ? "crédits inconnus" : B(plans.budget)}.</p>
      <div class="uts-stats-list">
        <div><span>Clubs à compléter</span><b>${todo.length}</b></div>
        <div><span>Déjà au palier visé</span><b>${done.length}</b></div>
        ${over.length ? `<div><span>Hors budget</span><b>${over.length}</b></div>` : ""}
        <div><span>Ignorés (palier visé impossible)</span><b>${skip.length}</b></div>
        <div><span>Crédits à avancer (total)</span><b>${B(capital)}</b></div>
        <div><span>Perte max (taxe comprise)</span><b>${B(maxLoss)}</b></div>
        <div><span>Jetons à gagner</span><b>+${tokens}</b></div>
      </div>
      ${cur ? `<p class="uts-hint" style="margin-top:6px">En cours : <b>${Li(cur.name)} ${cur.r}</b> (${Li(cur.club)}), achat max ${B(cur.buyMax)}.</p>` : ""}
      <div class="uts-preview is-scroll" style="margin-top:8px"><table><thead><tr><th>Club</th><th class="is-num">Actuel</th><th class="is-num">Visé</th><th class="is-num">À acheter</th><th class="is-num">Jetons</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        },
        detailHtml = () => {
          if (!getData() || !plans) return "";
          const opts = curSets().slice()
              .sort((a, b) => a.name.localeCompare(b.name, "fr"))
              .map((s) => `<option value="${s.id}"${s.id === inspectId ? " selected" : ""}>${Li(s.name)}</option>`)
              .join(""),
            p = planFor(inspectId);
          let body = "";
          if (p) {
            const ids = new Set(p.sel.map((c) => c.id)),
              rest = setCards(p.set)
                .filter((c) => !ids.has(c.id))
                .sort((a, b) => gal.scoreOf(b) - gal.scoreOf(a)),
              row = (c, inSel) =>
                `<tr${inSel ? ' class="is-current"' : ""}><td>${Li(c.name)} ${c.r}<br><small>n° ${c.id}</small></td><td class="is-num">${nb(gal.scoreOf(c))}</td><td>${c.col ? (c.fo ? "collectée · 1er détenteur" : c.bought ? "achetée (collectée)" : "collectée") : inSel ? "à acheter" : "manquante"}</td><td class="is-num">${c.col ? "–" : pr(c.id) ? B(pr(c.id)) : "sans prix"}</td></tr>`;
            body = `<p class="uts-hint" style="margin:6px 0">${p.target ? `Objectif <b>${p.target.name}</b> (${nb(p.target.score)}) : sélection à ${nb(p.score)} points. Les lignes en gras sont les 15 cartes à placer dans la galerie.` : `Pas d'objectif : ${Li(p.reason)} (meilleur score possible ${nb(p.maxScore)}).`} Paliers : ${p.set.grades.map((g) => `${g.name} ${nb(g.score)}${g.tokens ? ` (${g.tokens} jetons)` : ""}`).join(" · ")}.</p>
      <div class="uts-preview is-scroll"><table><thead><tr><th>Carte</th><th class="is-num">Points</th><th>État</th><th class="is-num">Prix fut.gg</th></tr></thead><tbody>${p.sel.map((c) => row(c, !0)).join("")}${rest.map((c) => row(c, !1)).join("")}</tbody></table></div>`;
          }
          return `<div class="uts-row" style="margin-top:4px"><select class="uts-input" data-gx-inspect><option value="">Choisir un club…</option>${opts}</select></div>${body}`;
        },
        recapHtml = () => {
          const entries = getLog();
          if (!entries.length) return '<p class="uts-empty" style="margin-top:8px">Aucun achat de complétion pour l\'instant.</p>';
          const by = new Map();
          entries.forEach((x) => {
            const o = by.get(x.set) || { club: x.club, n: 0, spent: 0, profit: 0, listed: 0 };
            (o.n += 1), (o.spent += x.price), x.listed && ((o.listed += 1), (o.profit += x.profit)), by.set(x.set, o);
          });
          const rows = Array.from(by.entries())
            .map(([id, o]) => {
              const p = planFor(id);
              return `<tr><td><b>${Li(o.club)}</b>${p && p.target ? `<br><small>${p.done ? `palier ${p.target.name} prêt : place les cartes (Détail d'un club)` : `objectif ${p.target.name}, ${p.buys.length} carte(s) restante(s)`}</small>` : ""}</td><td class="is-num">${o.n}</td><td class="is-num">${B(o.spent)}</td><td class="is-num">${o.listed ? B(o.profit) : "–"}</td></tr>`;
            })
            .join(""),
            spent = entries.reduce((s, x) => s + x.price, 0),
            profit = entries.filter((x) => x.listed).reduce((s, x) => s + x.profit, 0);
          return `<p class="uts-hint" style="margin:8px 0 4px">${entries.length} carte(s) achetée(s), ${B(spent)} dépensés, résultat estimé des reventes ${B(profit)}. Clubs à parcourir :</p>
      <div class="uts-preview is-scroll"><table><thead><tr><th>Club</th><th class="is-num">Cartes</th><th class="is-num">Dépensé</th><th class="is-num">Résultat</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="uts-row" style="margin-top:6px"><button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gx-action="clearlog">Vider le récap</button></div>`;
        },
        render = () => {
          if (!pageEl || !vu || !vu.classList.contains("is-open") || "galx" !== he().ui.activeTab) return;
          Pt().loaded || Tt(ir()).then(() => Pt().loaded && scheduleRender());
          const a1 = ji(pageEl, "[data-gx-plan]"),
            a2 = ji(pageEl, "[data-gx-detail]"),
            a3 = ji(pageEl, "[data-gx-recap]");
          a1 && _i(a1, planHtml()), a2 && _i(a2, detailHtml()), a3 && _i(a3, recapHtml());
          const rb = ji(pageEl, '[data-gx-action="read"]'),
            sb = ji(pageEl, '[data-gx-action="stopread"]'),
            gb = ji(pageEl, '[data-gx-action="start"]');
          rb && (rb.disabled = load.running), sb && (sb.hidden = !load.running), gb && (gb.disabled = Is());
          setProgress(load.progress || (load.error ? `Dernière lecture interrompue : ${load.error}` : ""));
        },
        scheduleRender = () => {
          clearTimeout(renderTimer), (renderTimer = setTimeout(render, 300));
        },
        html = () => `
  ${Qi(
    "",
    `<p class="uts-hint" style="margin:0 0 10px">Complète une rubrique de la Galerie FUT club par club : le script vise le palier choisi au moindre coût, en comptant tes cartes premier détenteur (badge Paletools) et tous les bonus. Il achète au plus au prix fut.gg et revend aussitôt : la perte est limitée à la taxe EA, au plus la perte max réglée.</p>` +
      Xi(
        ro({ bind: "s:galx.rubrique", label: "Rubrique à compléter", wide: !0, options: RUBS.map((r) => [r.key, `${r.name} · ${r.n} clubs`]) }),
        ro({ bind: "s:galx.target", label: "Palier visé", options: [["max", "Le plus haut"], ["B", "B"], ["A", "A"], ["S", "S"]] }),
        Yi({ bind: "s:galx.budget", label: "Budget (crédits à avancer)", placeholder: "illimité", hint: "clubs les moins chers d'abord" }),
        Zi({ bind: "s:galx.lossPct", label: "Perte max.", float: !0, min: 0, max: 50, hint: "% du prix d'achat, taxe EA comprise" }),
        Zi({ bind: "s:galx.tries", label: "Recherches par carte", min: 1, max: 10, hint: "puis carte suivante, en boucle" }),
      ) +
      `<div class="uts-row" style="margin-top:10px">
         <button type="button" class="uts-btn uts-btn-primary" data-gx-action="start">Lancer la complétion</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gx-action="read">Lire la rubrique</button>
         <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-gx-action="plan" title="Relit aussi les premiers détenteurs de Paletools">Recalculer</button>
         <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-gx-action="stopread" hidden>Arrêter la lecture</button>
       </div>
       <p class="uts-hint" data-gx-progress></p>`,
  )}
  ${Qi("Plan par club", `<div data-gx-plan>${planHtml()}</div>`)}
  ${Qi("Détail d'un club (cartes à placer)", `<div data-gx-detail>${detailHtml()}</div>`)}
  ${Qi("Récap des achats", `<div data-gx-recap>${recapHtml()}</div>`)}`,
        bind = (el) => {
          (pageEl = el),
            el &&
              (el.addEventListener("change", (ev) => {
                const bd = ev.target.closest('[data-bind^="s:galx."]');
                if (bd) return void setTimeout(() => (planCache.clear(), (plans = null), (inspectId = 0), buildPlans(), render()), 60);
                const sel = ev.target.closest("[data-gx-inspect]");
                sel && ((inspectId = Number(sel.value) || 0), render());
              }),
              el.addEventListener("click", (ev) => {
                const btn = ev.target.closest("[data-gx-action]");
                if (!btn) return;
                const act = btn.dataset.gxAction;
                if ("start" === act) return void (Gs({ gallery: "ext" }) && Ge("Complétion démarrée."), render());
                if ("read" === act) {
                  if (Is()) return void setProgress("Arrête le bot avant de relire (la complétion relit seule toutes les 12 h).");
                  if (!d() || !p()) return void setProgress("Connecte-toi au web app EA avant.");
                  return void read();
                }
                if ("plan" === act) return void refreshOwners().then(() => (planCache.clear(), buildPlans(), render()));
                if ("stopread" === act) return (load.cancel = !0), void setProgress("Arrêt demandé…");
                "clearlog" === act && ((log = []), saveLog(), render());
              }),
              Nt.add(scheduleRender),
              render());
        };
      return { html, bind, refresh: render, next, idle, onBought, onListed, sellFloor, newRun, read, buildPlans, planSet, SETS: ALL_SETS, owners: readPaletoolsOwners };
    })(),
    gu = [
      {
        id: "target",
        label: "Cible",
        html: () =>
          `\n  ${Qi("Filtres de snipe", `<div class="uts-filter-list" data-filter-list>${_l()}</div>\n     <div class="uts-row" style="margin-top:8px">\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-filter-action="add">+ Nouveau</button>\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-filter-action="duplicate">Dupliquer</button>\n       <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-filter-action="delete">Supprimer</button>\n     </div>\n     <div style="margin-top:8px">${Xi(no({ bind: "r:enabled", label: "Rotation entre filtres", hint: "Alterne entre les filtres cochés." }), Zi({ bind: "r:every", label: "Changer toutes les", hint: "recherches", min: 1, max: 50 }), no({ bind: "r:random", label: "Ordre aléatoire", wide: !0 }))}</div>`)}\n  ${Qi("Cible", Xi(to({ bind: "f:name", label: "Nom du filtre", wide: !0 }), `<div class="uts-field is-wide">\n        <label class="uts-label" for="uts-player-input"><span>Joueur</span><em data-catalog-status></em></label>\n        <div class="uts-player-search">\n          <input id="uts-player-input" class="uts-input" type="search" autocomplete="off" spellcheck="false" placeholder="Nom du joueur (ex. Mbappé)" data-player-input aria-autocomplete="list" aria-controls="uts-player-results" />\n          <div class="uts-results" id="uts-player-results" role="listbox" data-player-results hidden></div>\n        </div>\n        <div style="margin-top:8px" data-player-chip>${Hl()}</div>\n        <div data-target-warning>${Wl()}</div>\n        <p class="uts-hint">Toutes les versions du joueur sont recherchées. Pour une carte précise (TOTW, promo…), indique son ID de version ou filtre par note / rareté.</p>\n      </div>`, ro({ bind: "f:level", label: "Qualité", options: Pl }), `<div class="uts-field">\n        <label class="uts-label" for="uts-rarity-select"><span>Type de carte</span><em data-rarity-status></em></label>\n        <select id="uts-rarity-select" class="uts-input" data-bind="f:rarityChoice" data-kind="select" data-rarity-select aria-label="Type de carte">${Kl()}</select>\n        <p class="uts-hint">Comme le filtre « Rareté » du marché EA (ex. Héros).</p>\n      </div>`, ro({ bind: "f:positionChoice", label: "Poste", options: Fl }), Zi({ bind: "f:minRating", label: "Note min", placeholder: "—", max: 99 }), Zi({ bind: "f:maxRating", label: "Note max", placeholder: "—", max: 99 })))}\n  ${Qi(
            "Prix d'achat",
            Xi(
              no({
                bind: "f:dynamicFloor",
                label: "Prix plancher dynamique (Auto)",
                wide: !0,
                hint: "Le bot mesure le prix le plus bas du marché pour ce filtre (toutes les 15 min par défaut) et achète sous ce plancher, taxe et marge déduites. Le « Prix d'achat max » ci-dessous devient un plafond (vide = aucun). Marge et fréquence : onglet Achat.",
              }),
              ro({
                bind: "f:priceMode",
                label: "Mode",
                wide: !0,
                options: [
                  ["fixed", "Prix fixe"],
                  ["futbin", "% du prix FUTBIN (suivi en direct)"],
                ],
              }),
              Zi({
                bind: "f:futbinPercent",
                label: "% du prix FUTBIN",
                float: !0,
                min: 10,
                max: 150,
                key: !0,
                showIf: "f:priceMode=futbin",
                hint: "ex. 90 = achète jusqu'à 90 % du prix FUTBIN. Relu toutes les 60 à 120 s pendant le bot.",
              }),
              Yi({
                bind: "f:maxBuy",
                label: "Prix d'achat max (achat immédiat)",
                key: !0,
                wide: !0,
                hint: "Mode fixe : le bot achète toute carte à ce prix ou moins. Mode FUTBIN : plafond absolu optionnel (vide = aucun).",
              }),
              `<div class="uts-field is-wide" data-show-if="f:priceMode=futbin"><div data-futbin-live>${Ol()}</div></div>`,
              ro({
                bind: "f:bidMode",
                label: "Enchère max",
                wide: !0,
                options: [
                  ["fixed", "Montant fixe"],
                  ["futbin", "% du prix FUTBIN de la carte"],
                  ["margin", "Revente nette − marge"],
                ],
              }),
              Yi({
                bind: "f:maxBid",
                label: "Montant max",
                wide: !0,
                showIf: "f:bidMode=fixed",
                hint: "Utilisé seulement si les enchères sont activées (Achat & enchères).",
              }),
              Zi({
                bind: "f:bidFutbinPercent",
                label: "% du prix FUTBIN",
                float: !0,
                wide: !0,
                placeholder: "ex. 75",
                max: 150,
                showIf: "f:bidMode=futbin",
                hint: "ex. 75 : enchérit jusqu'à 75 % du prix FUTBIN de la carte. Limite : tes crédits (réserve déduite).",
              }),
              Yi({
                bind: "f:bidMinMargin",
                label: "Marge (crédits)",
                wide: !0,
                placeholder: "ex. 10000 ou 10k",
                showIf: "f:bidMode=margin",
                hint: "Enchérit jusqu'à la revente nette estimée (prix de la carte × % de Vente, taxe déduite) moins cette marge. Garde-fou : prix estimé > 130 % des prix réels vus → le prix réel sert de base.",
              }),
              Yi({ bind: "f:minBuy", label: "Achat min (filtre)", hint: "Optionnel." }),
            ),
          )}\n  ${Qi(
            "Revente",
            Xi(
              ro({
                bind: "f:sellMode",
                label: "Prix de revente",
                wide: !0,
                options: [
                  ["global", "Comme l'onglet Vente"],
                  ["fixed", "Prix fixe pour ce filtre"],
                  ["futbin", "% du prix FUTBIN pour ce filtre"],
                ],
              }),
              Yi({ bind: "f:sellPrice", label: "Prix de revente", wide: !0, showIf: "f:sellMode=fixed" }),
              eo({
                bind: "f:sellPercent",
                label: "% du prix FUTBIN",
                unit: null,
                optional: !0,
                wide: !0,
                placeholder: "ex. 98-100 (vide = onglet Vente)",
                showIf: "f:sellMode=futbin",
                hint: "Prix FUTBIN de la version achetée, relu juste après l'achat.",
              }),
            ),
          )}\n  ${QAdv("Avancé : critères EA (IDs)", Xi(Zi({ bind: "f:definitionId", label: "ID de version exacte", placeholder: "ex. 50565123" }), to({ bind: "f:raritiesText", label: "IDs de rareté (plusieurs possibles)", placeholder: "ex. 72 ou 3, 72" }), Zi({ bind: "f:nationField", label: "Nation (ID)", placeholder: "—" }), Zi({ bind: "f:leagueField", label: "Ligue (ID)", placeholder: "—" }), Zi({ bind: "f:clubField", label: "Club (ID)", placeholder: "—" }), Zi({ bind: "f:playStyleField", label: "Style de jeu (ID)", placeholder: "—" })) + '<p class="uts-hint">Le plus simple : règle ta recherche dans le marché EA puis clique sur « Importer ».</p>')}\n  ${Qi("Import & test", `<div class="uts-note" data-last-ea>${Vl()}</div>\n     <div class="uts-row" style="margin-top:8px">\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-target-action="import">Importer la recherche EA affichée</button>\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-target-action="import-new">… dans un nouveau filtre</button>\n       <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-target-action="preview">Tester la recherche (sans acheter)</button>\n     </div>\n     <div data-preview></div>`)}\n`,
      },
      {
        id: "buy",
        label: "Achat",
        html: () =>
          `\n  ${Qi("Achat immédiat", Xi(Zi({ bind: "s:buy.maxPerSearch", label: "Achats max par recherche", min: 1, max: 5, hint: "1 conseillé : seule la première affaire est tentée (la plus récente ou la moins chère, selon le réglage plus bas)." }), Zi({ bind: "s:buy.stopAfterPurchases", label: "Arrêter après", placeholder: "illimité", hint: "achats (0 = illimité)" }), Yi({ bind: "s:buy.coinsReserve", label: "Réserve de coins", hint: "Le bot ne descend jamais sous ce solde." }), Zi({ bind: "s:buy.maxResults", label: "Seuil de résultats", placeholder: "désactivé", hint: "N'achète pas si la recherche renvoie plus de N cartes (prix max trop haut)." }), no({ bind: "s:buy.skipGk", label: "Ignorer les gardiens", wide: !0 }), no({ bind: "s:buy.freshFirst", label: "Annonces les plus récentes d'abord", wide: !0, hint: "Parmi les affaires d'une recherche, tente d'abord celle mise en vente le plus récemment (moins de bots l'ont vue), au lieu de la moins chère. Décoche pour revenir à la moins chère d'abord." })))}\n  ${Qi("Prix plancher dynamique (filtres « Auto »)", Xi(Zi({ bind: "s:floor.marginPercent", label: "Marge (% du plancher)", float: !0, min: 0, max: 50, hint: "ex. 5 : plancher 1 000 → marge 50" }), Zi({ bind: "s:floor.minMargin", label: "Marge minimale (coins)", min: 0, max: 1000000, hint: "la plus grande des deux marges s'applique" }), Zi({ bind: "s:floor.refreshMin", label: "Mesure du plancher toutes les", min: 5, max: 240, hint: "minutes (1 à 8 recherches par mesure, intégrées au rythme normal)" })) + `<p class="uts-hint">Achat max = plancher − taxe EA 5 % − marge. Plancher = 3e prix le plus bas des annonces du filtre. Chaque carte trouvée est aussi comparée à son prix fut.gg : si elle ne rapporte pas la marge, elle est ignorée.</p>`)}\n  <div class="uts-note">Acheter à un pourcentage du prix FUTBIN (suivi en direct pendant le bot) : choisis « % du prix FUTBIN » dans le bloc Prix de l'onglet Cible, filtre par filtre.</div>\n  ${Qi("Enchères", Xi(no({ bind: "s:bid.enabled", label: "Enchérir aussi", wide: !0, hint: "Enchérit sur les cartes qui expirent bientôt, jusqu'à l'« Enchère max » du filtre." }), eo({ bind: "s:bid.expiresWithin", label: "Si fin dans moins de", unit: "M", placeholder: "5M", hint: "S, M ou H (ex. 90S, 5M)" }), Zi({ bind: "s:bid.maxPerSearch", label: "Enchères par recherche", min: 1, max: 5 }), Zi({ bind: "s:bid.searchEvery", label: "Recherche d'enchères toutes les", min: 2, max: 20, hint: "recherches, quand le filtre a aussi un prix d'achat max" }), Zi({ bind: "s:bid.maxActive", label: "Enchères actives max", min: 1, max: 50 }), no({ bind: "s:bid.exact", label: "Enchérir directement au max" }), no({ bind: "s:bid.rebid", label: "Surenchérir si dépassé" }), no({ bind: "s:bid.clearLost", label: "Retirer les enchères perdues du suivi", wide: !0 })))}\n`,
      },
      {
        id: "sell",
        label: "Vente",
        html: () =>
          `\n  ${Qi(
            "Après un achat",
            Xi(
              ro({
                bind: "s:sell.mode",
                label: "Que faire de la carte ?",
                wide: !0,
                options: [
                  ["list", "La mettre en vente automatiquement"],
                  ["transfer", "L'envoyer dans la liste des transferts"],
                  ["none", "La laisser dans les non attribués"],
                ],
              }),
              ro({
                bind: "s:sell.duration",
                label: "Durée de l'annonce",
                options: [
                  ["1H", "1 heure"],
                  ["3H", "3 heures"],
                  ["6H", "6 heures"],
                  ["12H", "12 heures"],
                  ["1D", "1 jour"],
                  ["3D", "3 jours"],
                ],
              }),
              Yi({
                bind: "s:sell.minProfit",
                label: "Bénéfice minimum",
                hint: "Après taxe EA de 5 %. Sinon la carte n'est pas mise en vente.",
              }),
              ro({
                bind: "s:sell.resumeUnassigned",
                label: "Au démarrage, cartes restées dans les non attribués",
                wide: !0,
                options: [
                  ["bot", "Remettre en vente celles achetées par le bot"],
                  ["market", "… et aussi celles achetées sur le marché"],
                  ["off", "Ne rien faire"],
                ],
                hint: "Jamais les cartes de packs ni les non échangeables. Le prix d'achat sert au bénéfice minimum.",
              }),
              Zi({ bind: "s:sell.maxRating", label: "Ne pas vendre au-dessus de la note", placeholder: "désactivé" }),
            ),
          )}\n  ${Qi(
            "Prix de revente",
            Xi(
              ro({
                bind: "s:sell.priceMode",
                label: "Prix de revente",
                wide: !0,
                options: [
                  ["fixed", "Prix fixe"],
                  ["futbin", "% du prix FUTBIN de la carte achetée"],
                ],
                hint: "Chaque filtre peut avoir son propre réglage (onglet Cible).",
              }),
              Yi({
                bind: "s:sell.defaultPrice",
                label: "Prix de revente par défaut",
                wide: !0,
                showIf: "s:sell.priceMode=fixed",
              }),
              eo({
                bind: "s:sell.futbinPercent",
                label: "% du prix FUTBIN",
                unit: null,
                placeholder: "99-100",
                wide: !0,
                showIf: "s:sell.priceMode=futbin",
                hint: "Valeur tirée au hasard dans la plage. Le prix FUTBIN de la version achetée est relu juste après l'achat.",
              }),
              ro({
                bind: "s:sell.marketFallback",
                label: "Si FUTBIN n'a pas de prix",
                wide: !0,
                options: [
                  ["min", "Vendre au prix minimum actuel du marché"],
                  ["under", "Vendre un palier sous le minimum du marché"],
                  ["off", "Ne pas lister (liste des transferts)"],
                ],
                hint: "Recherche les annonces de la version exacte (1 à 4 recherches EA) et prend la moins chère, hors tes propres annonces. Aussi utilisé pour le relist FUTBIN et « Lister au prix FUTBIN ». Le bénéfice minimum reste appliqué.",
              }),
            ),
          )}\n  ${Qi("Historique des prix (FUTBIN)", Xi(no({ bind: "s:history.enabled", label: "Utiliser l'historique des prix", wide: !0, hint: "Page FUTBIN de la carte (prix heure par heure). Achats et enchères : le plus bas entre la référence et le prix du moment. Vente : prix du marché, ou prix moyen si l'écart est trop grand." }), Zi({ bind: "s:history.threshold", label: "Cartes à partir de", min: 0, max: 15e6, hint: "crédits ; en dessous, fonctionnement habituel (0 = désactivé)" }), Zi({ bind: "s:history.refDays", label: "Référence : médiane sur", min: 1, max: 13, hint: "jours" }), Zi({ bind: "s:history.trendPct", label: "Tendance rapide si écart de", float: !0, min: 1, max: 50, hint: "% entre les 3 dernières heures et les 24 h : le prix du moment passe alors sur 3 h" }), Zi({ bind: "s:history.sellGapPct", label: "Vente : écart max marché / moyenne", float: !0, min: 1, max: 50, hint: "% ; au-delà, vente au prix moyen au lieu du prix du marché" })))}\n  <div class="uts-note">La mise en vente passe par le service EA (la carte est d'abord déplacée dans la liste des transferts). Les limites de prix EA sont respectées automatiquement.</div>\n`,
      },
      {
        id: "timing",
        label: "Timing",
        html: () =>
          `\n  ${Qi("Profil", `<div class="uts-presets" data-presets>${fo()}</div>`)}\n  ${Qi("Rythme des recherches", Xi(eo({ bind: "s:timing.wait", label: "Temps entre deux recherches", unit: "S", placeholder: "5-9", key: !0, wide: !0, hint: "En secondes (décimales acceptées, ex. 4.5-7). Mesuré d'une recherche à la suivante." }), Zi({ bind: "s:timing.maxPerMinute", label: "Recherches max / minute", placeholder: "illimité", hint: "Garde-fou anti-blocage." }), eo({ bind: "s:timing.afterBuy", label: "Délai après un achat", unit: "S", optional: !0, placeholder: "2-4S" })))}\n  ${Qi("Pauses & arrêt", Xi(eo({ bind: "s:timing.pauseEvery", label: "Pause toutes les", unit: null, optional: !0, placeholder: "15-25", hint: "recherches (vide = jamais)" }), eo({ bind: "s:timing.pauseFor", label: "Durée de la pause", unit: "S", optional: !0, placeholder: "40-80S" }), eo({ bind: "s:timing.stopAfter", label: "Arrêt automatique après", unit: "H", optional: !0, placeholder: "2-3H", hint: "vide = jamais", wide: !0 })))}\n  ${Qi(
            "Fraîcheur des résultats",
            Xi(
              ro({
                bind: "s:timing.cacheBuster",
                label: "Anti-cache EA",
                wide: !0,
                options: [
                  ["auto", "Automatique (conseillé, ne rate aucune annonce)"],
                  ["minBuy", "Achat min variable"],
                  ["minBid", "Enchère min variable"],
                  ["off", "Désactivé"],
                ],
                hint: "Chaque recherche est différente pour qu'EA renvoie des résultats frais et non une page en cache.",
              }),
              Zi({
                bind: "s:timing.maxPages",
                label: "Pages parcourues",
                min: 1,
                max: 5,
                hint: "1 suffit avec un prix max serré.",
              }),
              Yi({ bind: "s:timing.cacheBusterMax", label: "Plafond anti-cache", hint: "Modes achat/enchère min." }),
              no({
                bind: "s:timing.keepAlive",
                label: "Garder l'onglet actif en arrière-plan",
                wide: !0,
                hint: "Signal audio inaudible pour que Chrome ne ralentisse pas le bot (icône haut-parleur sur l'onglet).",
              }),
            ),
          )}\n  ${QAdv("Avancé : erreurs EA", Xi(eo({ bind: "s:errors.cooldown", label: "Pause si EA limite (429/512/521)", unit: "M", placeholder: "4-8M", wide: !0 }), Zi({ bind: "s:errors.maxCooldowns", label: "Arrêt après N limitations", min: 0, max: 20 }), Zi({ bind: "s:errors.maxConsecutiveFailures", label: "Arrêt après N échecs", min: 1, max: 20 }), to({ bind: "s:errors.stopCodes", label: "Codes d'arrêt personnalisés", placeholder: "ex. 470, 473", wide: !0 })) + '<div class="uts-note is-warn" style="margin-top:8px">Captcha (458), compte bloqué et marché verrouillé (494) arrêtent toujours le bot immédiatement.</div>')}\n  ${Qi("Rechargement automatique", Xi(no({ bind: "s:recovery.autoReload", label: "Recharger la page et relancer le bot si le web app se bloque", wide: !0, hint: "Recherches en échec d'affilée, erreurs internes, session perdue : la page est rechargée, puis le bot repart seul avec ses enchères en cours." }), no({ bind: "s:recovery.reloadOnStuckBid", label: "Aussi pour une enchère bloquée", wide: !0, hint: "Quand une surenchère est encore refusée après la relecture (3 refus d'affilée)." }), no({ bind: "s:recovery.autoLogin", label: "Cliquer sur « Connexion » de l'accueil EA", wide: !0, hint: "Seulement après un rechargement automatique. Si EA demande tes identifiants ou un code, le bot t'alerte et ne relance pas." }), Zi({ bind: "s:recovery.maxPerHour", label: "Rechargements max par heure", min: 1, max: 10, hint: "au-delà : arrêt comme avant (avec alerte)" }), Zi({ bind: "s:recovery.preventiveHours", label: "Rafraîchissement préventif", float: !0, min: 0, max: 12, hint: "toutes les N heures (0 = jamais), jamais pendant une fin d'enchère" })))}\n  ${Qi("Reconnexion au compte EA", '<div class="uts-note is-warn" style="margin-bottom:8px"><b>À lire avant d\'activer.</b> L\'e-mail et le mot de passe restent sur cet ordinateur, dans le stockage Tampermonkey réservé à ce script. Ils ne sont envoyés qu\'au formulaire de connexion EA (signin.ea.com) : jamais dans l\'export de configuration, jamais dans les alertes Discord ou Telegram, nulle part ailleurs. Ils ne sont pas chiffrés : quelqu\'un qui a accès à ta session sur ce PC, ou à une sauvegarde Tampermonkey qui inclut les données des scripts, peut les lire. Option désactivée par défaut.</div>' + Xi(no({ bind: "s:recovery.autoSignin", label: "Se reconnecter avec e-mail et mot de passe", wide: !0, hint: "Seulement pendant une relance automatique du bot : si EA affiche son écran de connexion, UT Sniper saisit l'e-mail, puis le mot de passe. Code de vérification ou captcha : alerte, connexion à la main." }), no({ bind: "s:recovery.autoSigninAlways", label: "À chaque écran de connexion EA", wide: !0, hint: "Aussi quand ce n'est pas le bot qui a rechargé la page (session expirée, web app rouvert…). Désactivé : seulement pendant une relance automatique." })) + `<div class="uts-grid" style="margin-top:8px"><div class="uts-field is-wide"><label class="uts-label"><span>E-mail du compte EA</span></label><input class="uts-input" data-cred-email type="email" autocomplete="off" spellcheck="false" placeholder="ex. nom@exemple.com" /></div><div class="uts-field is-wide"><label class="uts-label"><span>Mot de passe EA</span></label><input class="uts-input" data-cred-password type="password" autocomplete="new-password" placeholder="••••••••" /></div></div><div class="uts-row" style="margin-top:8px"><button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-cred-save>Enregistrer</button><button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-cred-clear>Effacer les identifiants</button></div><div data-cred-status>${usStatusHtml()}</div><p class="uts-hint">Au plus 3 tentatives par heure ; après un refus d'EA, plus aucune tentative tant que tu ne les ressaisis pas.</p>`)}\n`,
      },
      {
        id: "transfer",
        label: "Transferts",
        html: () =>
          `\n  ${Qi("Liste des transferts", `<div data-transfer-stats>${ho()}</div>\n    <div class="uts-row" style="margin-top:8px">\n      <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-transfer-action="refresh">Actualiser</button>\n      <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-transfer-action="relist">Relister les invendus (même prix)</button>\n      <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-transfer-action="clear">Vider les vendus</button>\n    </div>`)}\n  ${Qi("Mise en vente au prix FUTBIN", '<p class="uts-hint">Liste les cartes disponibles et invendues de ta liste des transferts au prix FUTBIN du moment (% et durée de l\'onglet Vente). Sans prix FUTBIN : prix minimum actuel du marché (réglage de l\'onglet Vente).</p>\n     <div class="uts-row" style="margin-top:8px">\n       <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-transfer-action="futbin">Lister au prix FUTBIN</button>\n       <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-transfer-action="futbin-stop" hidden>Arrêter</button>\n     </div>\n     <div data-transfer-futbin></div>')}\n  ${Qi(
            "Automatique pendant le bot",
            Xi(
              no({
                bind: "s:transfer.relistExpired",
                label: "Relister les invendus",
                wide: !0,
                hint: "Attention : concerne TOUTES les cartes expirées de la liste.",
              }),
              ro({
                bind: "s:transfer.relistMode",
                label: "Prix du relist",
                wide: !0,
                showIf: "s:transfer.relistExpired=true",
                options: [
                  ["same", "Au même prix"],
                  ["futbin", "Au prix FUTBIN du moment (% de l'onglet Vente)"],
                ],
                hint: "Au prix FUTBIN : 5 cartes par passage. Sans prix FUTBIN : prix minimum du marché (réglage de l'onglet Vente), et en dernier recours relist au même prix après 3 min.",
              }),
              Zi({
                bind: "s:transfer.clearSoldAt",
                label: "Vider les vendus dès",
                placeholder: "jamais",
                hint: "cartes vendues (0 = jamais). Liste pleine : vidés tout de suite.",
              }),
              Zi({ bind: "s:transfer.checkEvery", label: "Vérifier toutes les", min: 1, max: 100, hint: "recherches" }),
              no({ bind: "s:transfer.stopWhenFull", label: "Arrêter si la liste est pleine", wide: !0 }),
            ),
          )}\n`,
      },
      {
        id: "futbin",
        label: "FUTBIN",
        html: () =>
          `\n  ${Qi(
            "Source des prix",
            Xi(
              ro({
                bind: "s:prices.source",
                label: "Prix utilisés par le bot",
                wide: !0,
                options: [
                  ["futgg-first", "fut.gg (instantané), FUTBIN en secours — conseillé"],
                  ["futbin-first", "FUTBIN, fut.gg en secours"],
                  ["futgg", "fut.gg uniquement"],
                  ["futbin", "FUTBIN uniquement"],
                ],
                hint: "fut.gg : tous les prix en un téléchargement toutes les 5 min (même source que Paletools), disponibles tout de suite. FUTBIN : lu carte par carte, plus lent et parfois bloqué.",
              }),
            ) +
              `<div data-futgg-status style="margin-top:8px">${vl()}</div>\n       <div class="uts-row" style="margin-top:8px"><button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-futbin-action="futgg">Recharger fut.gg</button></div>`,
          )}\n  ${Qi("Accès FUTBIN", `<div data-futbin-status>${xl()}</div>\n     <div class="uts-row" style="margin-top:8px">\n       <button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-futbin-action="test">Tester FUTBIN</button>\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-futbin-action="open">Ouvrir futbin.com</button>\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-futbin-action="clear">Vider le cache des prix</button>\n     </div>\n     <div data-futbin-test></div>\n     <p class="uts-hint">Les prix sont lus sur les pages FUTBIN (comme dans ton navigateur). Une seule requête à la fois, espacées, et ralentissement automatique si FUTBIN bloque.</p>`)}\n  ${Qi(
            "Rafraîchissement des prix",
            Xi(
              ro({
                bind: "s:prices.platform",
                label: "Plateforme des prix",
                wide: !0,
                options: [
                  ["auto", "Automatique (plateforme de ton compte)"],
                  ["console", "Console (PlayStation / Xbox)"],
                  ["pc", "PC"],
                ],
              }),
              Zi({
                bind: "s:prices.hotInterval",
                label: "Cibles du bot et achats DCE",
                min: 60,
                max: 120,
                hint: "relus toutes les N secondes (60 à 120)",
              }),
              Zi({
                bind: "s:prices.visibleInterval",
                label: "Cartes affichées",
                min: 60,
                max: 600,
                hint: "secondes ; moins souvent si le prix ne bouge pas",
              }),
              Zi({
                bind: "s:prices.jumpGuard",
                label: "Saut de prix suspect",
                min: 5,
                max: 90,
                hint: "% d'écart : revérifié avant que le bot l'utilise",
              }),
              Zi({
                bind: "s:prices.minGap",
                label: "Écart entre requêtes",
                float: !0,
                min: 0.8,
                max: 10,
                hint: "secondes entre deux pages FUTBIN",
              }),
              no({
                bind: "s:prices.iframeFallback",
                label: "Secours : page FUTBIN cachée",
                wide: !0,
                hint: "Si FUTBIN refuse la requête directe (Cloudflare), la page est chargée dans une iframe invisible.",
              }),
            ),
          )}\n  ${Qi("DCE : solutions FUTBIN", Xi(Zi({ bind: "s:sbc.margin", label: "Marge sur le prix FUTBIN", min: 0, max: 50, hint: "% ajoutés au prix FUTBIN pour le prix max des manquants" }), Zi({ bind: "s:sbc.triesPerPlayer", label: "Recherches par joueur", min: 1, max: 30 }), eo({ bind: "s:sbc.wait", label: "Pause entre recherches", unit: "S", placeholder: "3-5", wide: !0 })) + '<div class="uts-row" style="margin-top:8px"><button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-futbin-action="sbc">⚡ Importer une solution dans le défi affiché</button></div>\n       <p class="uts-hint">Ouvre l\'équipe d\'un défi dans EA, puis clique ici et colle le lien de la solution FUTBIN. Le défi n\'est jamais envoyé automatiquement.</p>')}\n`,
      },
      {
        id: "alerts",
        label: "Alertes",
        html: () =>
          `\n  ${Qi("Son & bureau", Xi(no({ bind: "s:notify.sound", label: "Sons", hint: "Achat, captcha, arrêt." }), Zi({ bind: "s:notify.volume", label: "Volume (0 à 1)", float: !0, min: 0, max: 1 }), no({ bind: "s:notify.desktop", label: "Notifications du navigateur", wide: !0, hint: "Pratique quand l'onglet est en arrière-plan." })) + '<div class="uts-row" style="margin-top:8px">\n        <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-sound="buy">Tester : achat</button>\n        <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-sound="alert">Tester : alerte</button>\n      </div>')}\n  ${Qi("Badge flottant", '<p class="uts-hint">Le badge (panneau fermé) se déplace en maintenant le clic et en le faisant glisser ; sa position est mémorisée.</p>\n     <div class="uts-row" style="margin-top:8px"><button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-hud-reset>Remettre le badge en bas à droite</button></div>')}\n  ${Qi("Discord & Telegram", Xi(to({ bind: "s:notify.discordWebhook", label: "Webhook Discord", placeholder: "https://discord.com/api/webhooks/…", secret: !0, wide: !0 }), to({ bind: "s:notify.telegramToken", label: "Token du bot Telegram", placeholder: "123456:ABC…", secret: !0, wide: !0 }), to({ bind: "s:notify.telegramChatId", label: "Chat ID Telegram", placeholder: "ex. 123456789", wide: !0 })) + '<div class="uts-row" style="margin-top:8px"><button type="button" class="uts-btn uts-btn-primary uts-btn-sm" data-notify-test>Envoyer un message de test</button><span class="uts-hint" data-notify-result></span></div>')}\n  ${Qi("Quand prévenir ?", Xi(no({ bind: "s:notify.onBuy", label: "Achat réussi" }), no({ bind: "s:notify.onFail", label: "Achat raté" }), no({ bind: "s:notify.onList", label: "Mise en vente" }), no({ bind: "s:notify.onStop", label: "Arrêt du bot" })) + '<p class="uts-hint">Captcha et blocages EA sont toujours signalés.</p>')}\n`,
      },
      { id: "galerie", label: "Points rentables", html: () => gal.html() },
      { id: "scan", label: "Scan", html: () => sc.html() },
      { id: "galx", label: "Complétion", html: () => gx.html() },
      { id: "gemmes", label: "Gemmes", html: () => gm.html() },
      { id: "explorer", label: "Explorer", html: () => xp.html() },
      {
        id: "stats",
        label: "Stats",
        html: () =>
          `\n  <div data-stats-body>${du()}</div>\n  <div class="uts-row" style="margin-top:8px">\n    <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-stats-action="csv-sales">Exporter les achats (CSV)</button>\n    <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-stats-action="csv-auctions">Exporter les enchères (CSV)</button>\n    <button type="button" class="uts-btn uts-btn-danger uts-btn-sm" data-stats-action="reset">Remettre les stats à zéro</button>\n  </div>\n  ${Qi("Sauvegarde de la configuration", '<p class="uts-hint">Réglages, filtres, statistiques et liens FUTBIN dans un fichier JSON (il contient aussi tes webhooks Discord / Telegram). Sert aussi à reprendre les données de UT Sniper 6.2.1.</p>\n     <div class="uts-row">\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-stats-action="backup">Exporter la configuration</button>\n       <button type="button" class="uts-btn uts-btn-ghost uts-btn-sm" data-stats-action="restore">Importer une sauvegarde…</button>\n       <input type="file" accept=".json,application/json" data-stats-file hidden>\n     </div>\n     <div data-stats-backup-msg></div>')}`,
      },
    ],
    yu = { search: "·", buy: "+", success: "✓", warning: "!", error: "×", info: "·" },

    // Navigation v4 : groupes (rail) → sous-onglets (pages historiques, ids inchangés).
    UTS_ICONS = {"target": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/><path d=\"M12 2v4M12 18v4M2 12h4M18 12h4\"/></svg>", "tag": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12V4h8l10 10-8 8z\"/><circle cx=\"7.5\" cy=\"8.5\" r=\"1.3\"/></svg>", "grid": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/></svg>", "tool": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 5.5a4 4 0 0 0 4.9 4.9l-9 9a2 2 0 0 1-2.8-2.8l9-9a4 4 0 0 0-2.1-2.1\"/></svg>", "chart": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20V11M10 20V5M16 20v-7M21 20H3\"/></svg>", "gear": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z\"/></svg>", "theme": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4a8 8 0 0 1 0 16z\" fill=\"currentColor\"/></svg>", "close": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>", "lang": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18\"/></svg>"},
    utsGroups = [
      { id: "snipe", label: "Snipe", icon: "target", tabs: [["target", "Filtres"], ["scan", "Scan du marché"], ["buy", "Achat & enchères"]] },
      { id: "sale", label: "Vente", icon: "tag", tabs: [["sell", "Vente"], ["transfer", "Liste des transferts"]] },
      { id: "collection", label: "Collection", icon: "grid", tabs: [["galx", "Complétion"], ["galerie", "Points rentables"]] },
      { id: "tools", label: "Outils", icon: "tool", tabs: [["explorer", "Explorer"], ["gemmes", "Gemmes"]] },
      { id: "stats", label: "Bilan", icon: "chart", tabs: [["stats", "Bilan"]] },
      { id: "settings", label: "Réglages", icon: "gear", bottom: !0, tabs: [["timing", "Rythme & reprise"], ["futbin", "FUTBIN & DCE"], ["alerts", "Alertes"]] },
    ],
    utsLastTab = {},
    utsTabGroup = (id) => utsGroups.find((g) => g.tabs.some((t) => t[0] === id)) || utsGroups[0],
    utsRailBtn = (g) => `<button type="button" class="uts-rail-btn" data-group="${g.id}" aria-label="${g.label}">${UTS_ICONS[g.icon]}${g.label}</button>`,
    utsThemeMode = () => {
      const m = (he().ui || {}).theme;
      return "light" === m || "dark" === m ? m : "auto";
    },
    utsIsLight = () => {
      const m = utsThemeMode();
      if ("auto" !== m) return "light" === m;
      try {
        return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
      } catch (e) {
        return !1;
      }
    },
    utsApplyTheme = () => {
      const l = utsIsLight();
      ["uts-root", "uts-hud", "uts-sbc", "uts-toast"].forEach((id) => {
        const el = document.getElementById(id);
        el && el.classList.contains("uts-light") !== l && el.classList.toggle("uts-light", l);
      });
      const pref = (he().ui || {}).lang || "auto";
      utsI18n.setPref(pref);
      const ll = vu && ji(vu, "[data-lang-label]"),
        lt = "auto" === pref ? `Auto·${utsI18n.lang().toUpperCase()}` : pref.toUpperCase();
      ll && ll.textContent !== lt && (ll.textContent = lt);
      const lb = vu && ji(vu, "[data-theme-label]");
      lb && zi(lb, { auto: "Auto", light: "Clair", dark: "Sombre" }[utsThemeMode()]);
    },
    xu = [
      ["all", "Tout"],
      ["quiet", "Sans recherches"],
      ["buys", "Achats"],
      ["alerts", "Alertes"],
    ];
  let vu = null,
    wu = null,
    $u = [];
  const ku = () => {
      if (document.getElementById("uts-styles")) return;
      const e = document.createElement("style");
      (e.id = "uts-styles"),
        (e.textContent =
          "\n/* ================= UT Sniper 4 : thème (sombre par défaut, .uts-light = clair) ================= */\n#uts-root, #uts-hud, #uts-sbc, #uts-toast {\n  --uts-bg: #111317;\n  --uts-bg-2: #16191e;\n  --uts-surface: #1a1d23;\n  --uts-card: #1a1d23;\n  --uts-card-2: #23272f;\n  --uts-line: #2a2e36;\n  --uts-line-2: #363b45;\n  --uts-text: #e8eaee;\n  --uts-muted: #9aa1ac;\n  --uts-faint: #6d7480;\n  --uts-input: #0f1114;\n  --uts-rail: #0b0c0f;\n  --uts-rail-text: #9aa1ac;\n  --uts-rail-active: #23272f;\n  --uts-accent: #f3b562;\n  --uts-accent-fill: #f0a23b;\n  --uts-accent-ink: #1b1d21;\n  --uts-accent-soft: rgba(240,162,59,0.14);\n  --uts-accent-2: #f3b562;\n  --uts-gold: #f3b562;\n  --uts-ok: #4ed38a;\n  --uts-ok-soft: rgba(78,211,138,0.12);\n  --uts-warn: #f3b562;\n  --uts-warn-soft: rgba(243,181,98,0.12);\n  --uts-err: #ff7a7a;\n  --uts-err-soft: rgba(255,122,122,0.12);\n  --uts-info: #7ea8ff;\n  --uts-info-soft: rgba(126,168,255,0.12);\n  --uts-shadow: 0 18px 50px rgba(0,0,0,0.5);\n  --uts-radius: 10px;\n  --uts-width: 520px;\n  color-scheme: dark;\n}\n#uts-root.uts-light, #uts-hud.uts-light, #uts-sbc.uts-light, #uts-toast.uts-light {\n  --uts-bg: #f7f7f5;\n  --uts-bg-2: #f1f1ee;\n  --uts-surface: #ffffff;\n  --uts-card: #ffffff;\n  --uts-card-2: #efefeb;\n  --uts-line: #e4e4e0;\n  --uts-line-2: #d5d5d0;\n  --uts-text: #1b1d21;\n  --uts-muted: #5e646e;\n  --uts-faint: #80868f;\n  --uts-input: #ffffff;\n  --uts-rail: #1b1d21;\n  --uts-rail-text: #a9aeb6;\n  --uts-rail-active: #2c2f35;\n  --uts-accent: #8f5300;\n  --uts-accent-fill: #d9820b;\n  --uts-accent-ink: #1b1d21;\n  --uts-accent-soft: #fcefd9;\n  --uts-accent-2: #8f5300;\n  --uts-gold: #8f5300;\n  --uts-ok: #1f7a45;\n  --uts-ok-soft: #e3f4ea;\n  --uts-warn: #8f5300;\n  --uts-warn-soft: #fcefd9;\n  --uts-err: #b42f35;\n  --uts-err-soft: #fbe6e7;\n  --uts-info: #2f5fc4;\n  --uts-info-soft: #e6eefc;\n  --uts-shadow: 0 18px 50px rgba(20,22,26,0.18);\n  color-scheme: light;\n}\n#uts-root, #uts-hud {\n  font-family: Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif !important;\n  letter-spacing: 0 !important;\n  color: var(--uts-text);\n  font-size: 13px;\n}\n#uts-root *, #uts-hud * {\n  box-sizing: border-box;\n  font-family: inherit !important;\n  letter-spacing: 0 !important;\n}\n#uts-root [hidden], #uts-hud [hidden] { display: none !important; }\n#uts-root {\n  position: fixed;\n  top: 0;\n  right: 0;\n  bottom: 0;\n  width: min(var(--uts-width), 100vw);\n  z-index: 2147483000;\n  transform: translateX(105%);\n  transition: transform 0.2s ease;\n  pointer-events: none;\n}\n#uts-root.is-open { transform: translateX(0); pointer-events: auto; }\n#uts-root .uts-panel {\n  height: 100%;\n  display: flex;\n  background: var(--uts-bg);\n  border-left: 1px solid var(--uts-line);\n  box-shadow: var(--uts-shadow);\n  overflow: hidden;\n}\n#uts-root button, #uts-hud button {\n  font: inherit;\n  cursor: pointer;\n  border: 0;\n  margin: 0;\n  line-height: 1.2;\n  text-transform: none;\n  -webkit-appearance: none;\n  appearance: none;\n}\n#uts-root button:focus-visible, #uts-root input:focus-visible, #uts-root select:focus-visible, #uts-root summary:focus-visible, #uts-hud button:focus-visible {\n  outline: 2px solid var(--uts-accent-fill);\n  outline-offset: 2px;\n}\n#uts-root button:disabled { opacity: 0.45; cursor: not-allowed; }\n#uts-root svg { flex: 0 0 auto; }\n/* ---------------- rail de navigation */\n#uts-root .uts-rail {\n  width: 64px;\n  flex: 0 0 64px;\n  background: var(--uts-rail);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 4px;\n  padding: 12px 0;\n}\n#uts-root .uts-logo {\n  width: 34px;\n  height: 34px;\n  border-radius: 9px;\n  display: grid;\n  place-items: center;\n  font-weight: 700;\n  font-size: 12px;\n  color: var(--uts-accent-ink);\n  background: var(--uts-accent-fill);\n  margin-bottom: 12px;\n}\n#uts-root .uts-rail-btn {\n  width: 56px;\n  padding: 8px 0 7px;\n  border-radius: 9px;\n  background: transparent;\n  color: var(--uts-rail-text);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 4px;\n  font-size: 10.5px;\n  font-weight: 500;\n}\n#uts-root .uts-rail-btn:hover { color: #ffffff; background: rgba(255,255,255,0.06); }\n#uts-root .uts-rail-btn.is-active { color: #ffffff; background: var(--uts-rail-active); }\n#uts-root .uts-rail-btn.is-active svg { color: var(--uts-accent-fill); }\n#uts-root .uts-rail-spacer { flex: 1; }\n/* ---------------- colonne principale */\n#uts-root .uts-main {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n#uts-root .uts-head {\n  padding: 14px 16px 12px;\n  background: var(--uts-surface);\n  border-bottom: 1px solid var(--uts-line);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n#uts-root .uts-bar { display: flex; align-items: center; gap: 8px; }\n#uts-root .uts-state { flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; }\n#uts-root .uts-dot { width: 9px; height: 9px; flex: 0 0 9px; border-radius: 50%; background: var(--uts-faint); }\n#uts-root [data-status=\"running\"] .uts-dot { background: var(--uts-ok); box-shadow: 0 0 0 4px var(--uts-ok-soft); animation: uts-pulse 1.6s infinite; }\n#uts-root [data-status=\"starting\"] .uts-dot { background: var(--uts-info); }\n#uts-root [data-status=\"paused\"] .uts-dot, #uts-root [data-status=\"auto-pause\"] .uts-dot { background: var(--uts-warn); }\n#uts-root [data-status=\"cooldown\"] .uts-dot { background: var(--uts-err); }\n@keyframes uts-pulse { 50% { box-shadow: 0 0 0 7px transparent; } }\n#uts-root .uts-state-text { min-width: 0; display: flex; flex-direction: column; }\n#uts-root .uts-state-text b { font-size: 15px; font-weight: 700; }\n#uts-root .uts-state-text small { font-size: 11.5px; color: var(--uts-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-icon-btn {\n  width: 32px;\n  height: 32px;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--uts-muted);\n  font-size: 15px;\n  display: grid;\n  place-items: center;\n}\n#uts-root .uts-icon-btn:hover { background: var(--uts-card-2); color: var(--uts-text); }\n/* ---------------- boutons */\n#uts-root .uts-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  min-height: 36px;\n  padding: 8px 13px;\n  border-radius: 9px;\n  font-size: 13px;\n  font-weight: 600;\n  white-space: nowrap;\n  color: var(--uts-text);\n  background: var(--uts-card-2);\n  border: 1px solid transparent !important;\n}\n#uts-root .uts-btn:hover { filter: brightness(1.06); }\n#uts-root .uts-btn-start, #uts-root .uts-btn-primary { background: var(--uts-accent-fill); color: var(--uts-accent-ink); }\n#uts-root .uts-btn-pause, #uts-root .uts-btn-ghost { background: var(--uts-surface); color: var(--uts-text); border-color: var(--uts-line-2) !important; }\n#uts-root .uts-btn-stop { background: var(--uts-text); color: var(--uts-bg); }\n#uts-root .uts-btn-danger { background: var(--uts-err-soft); color: var(--uts-err); }\n#uts-root .uts-btn-sm { min-height: 30px; padding: 5px 10px; font-size: 12px; border-radius: 8px; }\n/* ---------------- compteurs */\n#uts-root .uts-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }\n#uts-root .uts-kpi { padding: 7px 10px; border-radius: 9px; background: var(--uts-bg); min-width: 0; }\n#uts-root .uts-kpi span { display: block; font-size: 11px; color: var(--uts-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-kpi strong { display: block; margin-top: 1px; font-size: 15px; font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-kpi.is-good strong { color: var(--uts-ok); }\n#uts-root .uts-kpi.is-bad strong { color: var(--uts-err); }\n#uts-root .uts-next { position: relative; height: 18px; border-radius: 6px; background: var(--uts-bg); overflow: hidden; }\n#uts-root .uts-next-fill { position: absolute; inset: 0 auto 0 0; width: 0; background: var(--uts-accent-soft); }\n#uts-root .uts-next-label { position: relative; display: block; text-align: center; font-size: 11px; line-height: 18px; color: var(--uts-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px; }\n/* ---------------- sous-onglets */\n#uts-root .uts-tabs {\n  display: flex;\n  gap: 16px;\n  padding: 0 16px;\n  border-bottom: 1px solid var(--uts-line);\n  background: var(--uts-surface);\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n#uts-root .uts-tabs::-webkit-scrollbar { display: none; }\n#uts-root .uts-tabs:empty { display: none; }\n#uts-root .uts-tab {\n  flex: 0 0 auto;\n  padding: 10px 0 9px;\n  font-size: 12.5px;\n  font-weight: 500;\n  color: var(--uts-muted);\n  background: transparent;\n  border-bottom: 2px solid transparent !important;\n  border-radius: 0;\n}\n#uts-root .uts-tab:hover { color: var(--uts-text); }\n#uts-root .uts-tab.is-active { color: var(--uts-text); font-weight: 650; border-bottom-color: var(--uts-accent-fill) !important; }\n#uts-root .uts-body { flex: 1; min-height: 90px; overflow-y: auto; padding: 14px 16px 16px; }\n#uts-root .uts-page { display: none; }\n#uts-root .uts-page.is-active { display: block; }\n/* ---------------- sections et champs */\n#uts-root .uts-section { margin: 0 0 16px; }\n#uts-root .uts-section > h4, #uts-root .uts-adv > summary {\n  margin: 0 0 8px;\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--uts-text);\n}\n#uts-root .uts-adv { border-top: 1px solid var(--uts-line); padding-top: 10px; }\n#uts-root .uts-adv > summary { cursor: pointer; color: var(--uts-muted); list-style: none; }\n#uts-root .uts-adv > summary::-webkit-details-marker { display: none; }\n#uts-root .uts-adv > summary::before { content: \"›\"; display: inline-block; width: 14px; transition: transform 0.15s; }\n#uts-root .uts-adv[open] > summary::before { transform: rotate(90deg); }\n#uts-root .uts-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }\n#uts-root .uts-field {\n  min-width: 0;\n  padding: 10px 11px;\n  border-radius: var(--uts-radius);\n  background: var(--uts-card);\n  border: 1px solid var(--uts-line);\n}\n#uts-root .uts-field.is-wide { grid-column: 1 / -1; }\n#uts-root .uts-field.is-key { border-color: var(--uts-accent-fill); }\n#uts-root .uts-field label, #uts-root .uts-label {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 6px;\n  margin: 0 0 6px;\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--uts-text);\n}\n#uts-root .uts-label em { font-style: normal; font-size: 11px; font-weight: 600; color: var(--uts-accent); white-space: nowrap; }\n#uts-root .uts-hint { margin: 6px 0 0; font-size: 11.5px; line-height: 1.4; color: var(--uts-muted); }\n#uts-root .uts-hint.is-error { color: var(--uts-err); }\n#uts-root input.uts-input, #uts-root select.uts-input, #uts-root textarea.uts-input {\n  display: block;\n  width: 100%;\n  height: 34px;\n  padding: 0 10px !important;\n  margin: 0 !important;\n  border-radius: 8px !important;\n  border: 1px solid var(--uts-line-2) !important;\n  background: var(--uts-input) !important;\n  color: var(--uts-text) !important;\n  font-size: 13.5px !important;\n  font-weight: 600;\n  outline: none;\n  box-shadow: none !important;\n  -webkit-appearance: none;\n  appearance: none;\n  opacity: 1 !important;\n}\n#uts-root select.uts-input {\n  padding-right: 26px !important;\n  background-image: linear-gradient(45deg, transparent 50%, var(--uts-muted) 50%), linear-gradient(135deg, var(--uts-muted) 50%, transparent 50%) !important;\n  background-position: calc(100% - 14px) 15px, calc(100% - 9px) 15px !important;\n  background-size: 5px 5px, 5px 5px !important;\n  background-repeat: no-repeat !important;\n}\n#uts-root select.uts-input option { color: var(--uts-text); background: var(--uts-input); }\n#uts-root input.uts-input::placeholder { color: var(--uts-faint) !important; font-weight: 500; }\n#uts-root input.uts-input.is-invalid { border-color: var(--uts-err) !important; color: var(--uts-err) !important; }\n#uts-root input.uts-input:focus, #uts-root select.uts-input:focus { border-color: var(--uts-accent-fill) !important; }\n#uts-root .uts-price { display: flex; gap: 6px; }\n#uts-root .uts-price .uts-input { flex: 1; min-width: 0; text-align: center; }\n#uts-root .uts-step { flex: 0 0 34px; height: 34px; border-radius: 8px; background: var(--uts-card-2); color: var(--uts-text); font-size: 17px; font-weight: 600; }\n#uts-root .uts-step:hover { background: var(--uts-line-2); }\n#uts-root .uts-switch { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 0; background: transparent; color: var(--uts-muted); font-size: 12px; font-weight: 600; }\n#uts-root .uts-switch::before { content: \"\"; width: 38px; height: 22px; border-radius: 999px; background: var(--uts-line-2); transition: background 0.15s; }\n#uts-root .uts-switch::after { content: \"\"; position: absolute; left: 3px; top: 50%; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; background: #ffffff; transition: transform 0.15s; }\n#uts-root .uts-switch[aria-checked=\"true\"] { color: var(--uts-text); }\n#uts-root .uts-switch[aria-checked=\"true\"]::before { background: var(--uts-accent-fill); }\n#uts-root .uts-switch[aria-checked=\"true\"]::after { transform: translateX(16px); }\n#uts-root .uts-toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n#uts-root .uts-toggle-row .uts-label { margin: 0; }\n#uts-root .uts-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }\n#uts-root .uts-note { padding: 9px 11px; border-radius: 9px; font-size: 12px; line-height: 1.45; background: var(--uts-info-soft); color: var(--uts-text); border-left: 0; }\n#uts-root .uts-note.is-warn { background: var(--uts-warn-soft); color: var(--uts-text); }\n#uts-root .uts-note.is-warn b, #uts-root .uts-note.is-warn strong { color: var(--uts-warn); }\n#uts-root .uts-presets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }\n#uts-root .uts-preset { padding: 9px 9px; border-radius: 9px; background: var(--uts-card); border: 1px solid var(--uts-line) !important; color: var(--uts-text); text-align: left; }\n#uts-root .uts-preset b { display: block; font-size: 13px; }\n#uts-root .uts-preset small { display: block; margin-top: 3px; font-size: 11px; line-height: 1.3; color: var(--uts-muted); }\n#uts-root .uts-preset.is-active { border-color: var(--uts-accent-fill) !important; background: var(--uts-accent-soft); }\n#uts-root .uts-seg { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 3px; padding: 3px; border-radius: 9px; background: var(--uts-card-2); }\n#uts-root .uts-seg button { height: 30px; border-radius: 7px; background: transparent; color: var(--uts-muted); font-size: 12.5px; font-weight: 500; }\n#uts-root .uts-seg button.is-active { background: var(--uts-surface); color: var(--uts-text); font-weight: 650; box-shadow: 0 1px 2px rgba(0,0,0,0.12); }\n/* ---------------- filtres */\n#uts-root .uts-filter-list { display: flex; flex-direction: column; gap: 6px; }\n#uts-root .uts-filter-item { display: flex; align-items: center; gap: 9px; padding: 10px 11px; border-radius: 10px; background: var(--uts-card); border: 1px solid var(--uts-line); cursor: pointer; }\n#uts-root .uts-filter-item.is-active { border-color: var(--uts-accent-fill); box-shadow: inset 0 0 0 1px var(--uts-accent-fill); }\n#uts-root .uts-filter-item .uts-filter-main { flex: 1; min-width: 0; }\n#uts-root .uts-filter-item b { display: block; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-filter-item small { display: block; font-size: 11.5px; color: var(--uts-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-filter-item .uts-price-tag { font-size: 12.5px; font-weight: 650; color: var(--uts-text); white-space: nowrap; font-variant-numeric: tabular-nums; }\n#uts-root .uts-check { width: 18px; height: 18px; flex: 0 0 18px; border-radius: 5px; border: 1.5px solid var(--uts-line-2) !important; background: transparent; display: grid; place-items: center; color: var(--uts-accent-ink); font-size: 12px; font-weight: 900; padding: 0; }\n#uts-root .uts-check[aria-checked=\"true\"] { background: var(--uts-accent-fill); border-color: var(--uts-accent-fill) !important; }\n#uts-root .uts-auto { flex: 0 0 auto; padding: 3px 8px; border-radius: 999px; border: 1px solid var(--uts-line-2) !important; background: transparent; color: var(--uts-muted); font-size: 11px; font-weight: 650; }\n#uts-root .uts-auto:hover { color: var(--uts-text); }\n#uts-root .uts-auto[aria-checked=\"true\"] { background: var(--uts-accent-soft); border-color: var(--uts-accent-fill) !important; color: var(--uts-accent); }\n#uts-root .uts-xp-item { margin-top: 8px; padding: 10px 11px; border-radius: 10px; background: var(--uts-card); border: 1px solid var(--uts-line); }\n#uts-root .uts-xp-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }\n#uts-root .uts-xp-head b { font-size: 13px; }\n#uts-root .uts-xp-item > small { display: block; margin-top: 3px; font-size: 11.5px; color: var(--uts-muted); }\n#uts-root .uts-xp-item details { margin-top: 6px; }\n#uts-root .uts-xp-item summary { cursor: pointer; font-size: 12px; color: var(--uts-accent); }\n#uts-root td { color: var(--uts-text); }\n#uts-root td small { color: var(--uts-muted); }\n#uts-root tr.is-current td { font-weight: 700; }\n#uts-root .uts-player-search { position: relative; }\n#uts-root .uts-results { position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 5; max-height: 260px; overflow-y: auto; border-radius: 10px; background: var(--uts-surface); border: 1px solid var(--uts-line-2); box-shadow: var(--uts-shadow); }\n#uts-root .uts-results[hidden] { display: none; }\n#uts-root .uts-hit { display: flex; width: 100%; align-items: center; gap: 10px; padding: 7px 10px; background: transparent; color: var(--uts-text); text-align: left; border-bottom: 1px solid var(--uts-line) !important; }\n#uts-root .uts-hit:hover, #uts-root .uts-hit.is-focus { background: var(--uts-accent-soft); }\n#uts-root .uts-hit-rating { flex: 0 0 34px; height: 26px; border-radius: 7px; display: grid; place-items: center; font-weight: 700; font-size: 13px; color: #1b1d21; background: #e9c46a; }\n#uts-root .uts-hit b { display: block; font-size: 13px; }\n#uts-root .uts-hit small { display: block; font-size: 11px; color: var(--uts-muted); }\n#uts-root .uts-chip { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; padding: 6px 8px 6px 10px; border-radius: 999px; background: var(--uts-accent-soft); font-size: 12.5px; font-weight: 600; }\n#uts-root .uts-chip span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#uts-root .uts-chip button { width: 20px; height: 20px; border-radius: 50%; background: var(--uts-card-2); color: var(--uts-text); font-size: 12px; padding: 0; }\n#uts-root .uts-empty { font-size: 12px; color: var(--uts-muted); }\n#uts-root .uts-preview { margin-top: 8px; border-radius: 10px; border: 1px solid var(--uts-line); overflow: hidden; background: var(--uts-card); }\n#uts-root .uts-preview table { width: 100%; border-collapse: collapse; font-size: 12px; }\n#uts-root .uts-preview th, #uts-root .uts-preview td { padding: 6px 9px; text-align: left; border-bottom: 1px solid var(--uts-line); white-space: nowrap; }\n#uts-root .uts-preview th { font-size: 11px; font-weight: 600; color: var(--uts-muted); background: var(--uts-bg-2); }\n#uts-root .uts-preview td.is-num, #uts-root .uts-preview th.is-num { text-align: right; font-variant-numeric: tabular-nums; }\n#uts-root .uts-preview tr.is-deal td { color: var(--uts-ok); font-weight: 700; }\n#uts-root .uts-preview tr.is-muted td { color: var(--uts-muted); }\n#uts-root .uts-preview.is-scroll { overflow-x: auto; }\n#uts-root .uts-preview td.is-neg { color: var(--uts-err); }\n#uts-root .uts-preview td.is-pos { color: var(--uts-ok); }\n#uts-root .uts-preview td small { font-size: 10.5px; }\n#uts-root .uts-stats-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }\n#uts-root .uts-stats-list div { padding: 9px 11px; border-radius: 10px; background: var(--uts-card); border: 1px solid var(--uts-line); font-size: 12px; color: var(--uts-muted); }\n#uts-root .uts-stats-list b { display: block; font-size: 15px; font-weight: 650; color: var(--uts-text); font-variant-numeric: tabular-nums; }\n#uts-root .uts-stats-list small { display: block; margin-top: 2px; font-size: 11px; line-height: 1.3; color: var(--uts-muted); }\n#uts-root .uts-stats-list.is-value div:last-child { border-color: var(--uts-accent-fill); }\n#uts-root .uts-stats-list.is-value div:last-child b { color: var(--uts-accent); }\n#uts-root .uts-link { padding: 0; margin-left: 6px; background: none; color: var(--uts-accent); font-size: 12px; text-decoration: underline; }\n#uts-root .uts-live b { color: var(--uts-accent); }\n/* ---------------- journal */\n#uts-root .uts-log { flex: 0 0 auto; height: var(--uts-log-h, 30vh); min-height: 90px; max-height: 70vh; display: flex; flex-direction: column; border-top: 1px solid var(--uts-line); background: var(--uts-surface); }\n#uts-root .uts-log.is-collapsed { height: 40px !important; min-height: 40px; }\n#uts-root .uts-log-resize { height: 6px; margin-top: -3px; cursor: ns-resize; }\n#uts-root .uts-log-head { display: flex; align-items: center; gap: 4px; padding: 2px 8px 6px 16px; }\n#uts-root .uts-log-head strong { flex: 1; font-size: 13px; font-weight: 700; }\n#uts-root .uts-log-filter { white-space: nowrap; padding: 4px 7px; border-radius: 7px; font-size: 11.5px; font-weight: 500; color: var(--uts-muted); background: transparent; }\n#uts-root .uts-log-filter.is-active { color: var(--uts-text); background: var(--uts-card-2); }\n#uts-root .uts-log-list { flex: 1; overflow-y: auto; list-style: none; margin: 0; padding: 0 10px 10px; font-size: 12px; }\n#uts-root .uts-log-entry { display: grid; grid-template-columns: 56px 16px 1fr; gap: 6px; align-items: start; padding: 4px 6px; border-radius: 6px; line-height: 1.35; }\n#uts-root .uts-log-entry time { color: var(--uts-faint); font-variant-numeric: tabular-nums; font-size: 11px; padding-top: 1px; }\n#uts-root .uts-log-entry i { font-style: normal; text-align: center; font-size: 11px; }\n#uts-root .uts-log-entry p { margin: 0; word-break: break-word; color: var(--uts-text); }\n#uts-root .uts-log-entry.t-search p { color: var(--uts-muted); }\n#uts-root .uts-log-entry.t-success p { color: var(--uts-ok); }\n#uts-root .uts-log-entry.t-buy { background: var(--uts-ok-soft); }\n#uts-root .uts-log-entry.t-buy p { color: var(--uts-ok); font-weight: 650; }\n#uts-root .uts-log-entry.t-warning p { color: var(--uts-warn); }\n#uts-root .uts-log-entry.t-error { background: var(--uts-err-soft); }\n#uts-root .uts-log-entry.t-error p { color: var(--uts-err); }\n/* ---------------- badge flottant */\n#uts-hud { position: fixed; right: 16px; bottom: 16px; z-index: 2147482999; display: flex; align-items: stretch; border-radius: 12px; background: var(--uts-surface); border: 1px solid var(--uts-line-2); box-shadow: var(--uts-shadow); overflow: hidden; user-select: none; touch-action: none; }\n#uts-hud.is-dragging { cursor: grabbing; opacity: 0.92; }\n#uts-hud.is-dragging * { cursor: grabbing !important; }\nbody.uts-open #uts-hud { display: none; }\n#uts-hud .uts-hud-main { display: flex; align-items: center; gap: 9px; padding: 7px 12px 7px 7px; background: transparent; color: var(--uts-text); }\n#uts-hud .uts-hud-logo { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: var(--uts-accent-ink); background: var(--uts-accent-fill); }\n#uts-hud .uts-hud-text { display: flex; flex-direction: column; text-align: left; }\n#uts-hud .uts-hud-text b { font-size: 12.5px; font-weight: 650; }\n#uts-hud .uts-hud-text small { font-size: 11px; color: var(--uts-muted); font-variant-numeric: tabular-nums; }\n#uts-hud .uts-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--uts-faint); }\n#uts-hud[data-status=\"running\"] .uts-dot { background: var(--uts-ok); }\n#uts-hud[data-status=\"paused\"] .uts-dot, #uts-hud[data-status=\"auto-pause\"] .uts-dot { background: var(--uts-warn); }\n#uts-hud[data-status=\"cooldown\"] .uts-dot { background: var(--uts-err); }\n#uts-hud .uts-hud-action { width: 40px; background: transparent; color: var(--uts-text); font-size: 14px; border-left: 1px solid var(--uts-line) !important; }\n#uts-hud .uts-hud-action:hover { background: var(--uts-card-2); }\n/* ---------------- DCE : fenêtre « Solution FUTBIN » */\n#uts-sbc { position: fixed; inset: 0; z-index: 2147483100; display: grid; place-items: center; padding: 16px; font: 13px/1.4 Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; letter-spacing: 0; color: var(--uts-text); }\n#uts-sbc * { box-sizing: border-box; letter-spacing: 0; }\n#uts-sbc [hidden] { display: none !important; }\n#uts-sbc .uts-sbc-backdrop { position: absolute; inset: 0; background: rgba(5,6,8,0.6); }\n#uts-sbc .uts-sbc-dialog { position: relative; width: min(760px, 100%); max-height: calc(100vh - 32px); display: flex; flex-direction: column; border-radius: 14px; overflow: hidden; background: var(--uts-surface); border: 1px solid var(--uts-line-2); box-shadow: var(--uts-shadow); }\n#uts-sbc .uts-sbc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--uts-line); }\n#uts-sbc .uts-sbc-head strong { display: block; font-size: 15px; color: var(--uts-text); }\n#uts-sbc .uts-sbc-head small { display: block; color: var(--uts-muted); font-size: 12px; }\n#uts-sbc button { font: inherit; cursor: pointer; border: 0; margin: 0; }\n#uts-sbc button:disabled { opacity: 0.45; cursor: not-allowed; }\n#uts-sbc .uts-sbc-x { width: 32px; height: 32px; border-radius: 8px; font-size: 18px; color: var(--uts-text); background: var(--uts-card-2); }\n#uts-sbc .uts-sbc-url { display: flex; gap: 8px; padding: 12px 16px 0; }\n#uts-sbc input { font: inherit; color: var(--uts-text); background: var(--uts-input); border: 1px solid var(--uts-line-2); border-radius: 8px; padding: 8px 10px; outline: none; }\n#uts-sbc input:focus { border-color: var(--uts-accent-fill); }\n#uts-sbc .uts-sbc-url input { flex: 1; min-width: 0; }\n#uts-sbc .uts-sbc-btn { padding: 8px 12px; border-radius: 8px; font-weight: 600; color: var(--uts-text); background: var(--uts-card-2); }\n#uts-sbc .uts-sbc-btn.is-primary { color: var(--uts-accent-ink); background: var(--uts-accent-fill); }\n#uts-sbc .uts-sbc-btn.is-danger { color: var(--uts-err); background: var(--uts-err-soft); }\n#uts-sbc .uts-sbc-status { margin: 10px 16px 0; color: var(--uts-muted); font-size: 12.5px; }\n#uts-sbc .uts-sbc-status[data-kind=\"ok\"] { color: var(--uts-ok); }\n#uts-sbc .uts-sbc-status[data-kind=\"warn\"] { color: var(--uts-warn); }\n#uts-sbc .uts-sbc-status[data-kind=\"error\"] { color: var(--uts-err); }\n#uts-sbc .uts-sbc-body { flex: 1; overflow: auto; padding: 8px 16px 12px; min-height: 60px; }\n#uts-sbc .uts-sbc-meta { margin: 4px 0 8px; font-size: 12px; color: var(--uts-muted); }\n#uts-sbc .uts-sbc-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }\n#uts-sbc .uts-sbc-table th { text-align: left; font-weight: 600; font-size: 11.5px; color: var(--uts-muted); padding: 6px; border-bottom: 1px solid var(--uts-line); }\n#uts-sbc .uts-sbc-table td { padding: 7px 6px; border-bottom: 1px solid var(--uts-line); vertical-align: middle; }\n#uts-sbc .uts-sbc-table .is-num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }\n#uts-sbc .uts-sbc-table small { display: block; font-size: 11px; color: var(--uts-muted); }\n#uts-sbc .uts-sbc-table a { color: var(--uts-accent); text-decoration: none; }\n#uts-sbc .uts-sbc-pos { font-weight: 700; color: var(--uts-accent); white-space: nowrap; }\n#uts-sbc .uts-sbc-rating { color: var(--uts-muted); }\n#uts-sbc tr.is-owned td[data-sbc-state], #uts-sbc tr.is-bought td[data-sbc-state] { color: var(--uts-ok); }\n#uts-sbc tr.is-missing td[data-sbc-state] { color: var(--uts-warn); }\n#uts-sbc tr.is-searching td[data-sbc-state] { color: var(--uts-info); }\n#uts-sbc tr.is-failed td[data-sbc-state] { color: var(--uts-err); }\n#uts-sbc .uts-sbc-max { width: 96px; text-align: right; padding: 6px 8px; }\n#uts-sbc .uts-sbc-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--uts-line); }\n#uts-sbc .uts-sbc-summary { flex: 1 1 220px; font-size: 12.5px; color: var(--uts-muted); }\n#uts-sbc .uts-sbc-summary b { color: var(--uts-text); }\n#uts-sbc .uts-sbc-summary.is-short b { color: var(--uts-err); }\n#uts-toast { position: fixed; left: 50%; bottom: 24px; z-index: 2147483001; transform: translate(-50%, 20px); opacity: 0; pointer-events: none; padding: 10px 16px; border-radius: 10px; background: var(--uts-surface); border: 1px solid var(--uts-line-2); box-shadow: var(--uts-shadow); color: var(--uts-text); font: 600 13px Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; transition: opacity 0.2s, transform 0.2s; }\n#uts-toast.is-visible { opacity: 1; transform: translate(-50%, 0); }\n@media (max-width: 720px) {\n  #uts-sbc .uts-sbc-table th:nth-child(3), #uts-sbc .uts-sbc-table td:nth-child(3) { display: none; }\n  #uts-root { --uts-width: 100vw; }\n  #uts-root .uts-grid { grid-template-columns: 1fr; }\n  #uts-hud { right: 10px; bottom: 70px; }\n}\n"),
        (document.head || document.documentElement).appendChild(e);
    },
    Au = (e, t) =>
      "quiet" === t
        ? "search" !== e.type
        : "buys" === t
          ? "buy" === e.type || "success" === e.type
          : "alerts" !== t || "warning" === e.type || "error" === e.type,
    Su = (e) => {
      return `<li class="uts-log-entry t-${e.type}" data-log-id="${e.id}"><time>${((t = e.time), new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }))}</time><i>${yu[e.type] || "•"}</i><p>${Li(e.text)}</p></li>`;
      var t;
    },
    Iu = () => {
      const e = ji(vu, "[data-log-list]"),
        t = he().ui.logFilter || "all";
      (e.innerHTML = je
        .filter((e) => Au(e, t))
        .slice(-250)
        .map(Su)
        .join("")),
        (e.scrollTop = e.scrollHeight),
        Oi(vu, "[data-log-filter]").forEach((e) => Hi(e, "is-active", e.dataset.logFilter === t));
    };
  let Nu = [],
    Mu = 0;
  const Eu = () => {
      if (((Mu = 0), !vu)) return void (Nu = []);
      const e = Nu;
      if (((Nu = []), e.includes(null))) return void Iu();
      const t = he().ui.logFilter || "all",
        n = e
          .filter((e) => Au(e, t))
          .map(Su)
          .join("");
      if (!n) return;
      const r = ji(vu, "[data-log-list]"),
        a = r.scrollHeight - r.scrollTop - r.clientHeight < 60;
      for (r.insertAdjacentHTML("beforeend", n); r.children.length > 250; ) r.removeChild(r.firstChild);
      a && (r.scrollTop = r.scrollHeight);
    },
    Bu = () => {
      const e = [["heure", "type", "carte", "note", "prix", "bénéfice", "filtre"]];
      He.forEach((t) =>
        e.push([
          new Date(t.time).toLocaleString("fr-FR"),
          t.type,
          t.name,
          t.rating || "",
          t.price || "",
          t.profit || "",
          t.filter || "",
        ]),
      );
      const t = De().stats;
      e.push([]), e.push(["recherches", t.searches, "achats", t.won, "dépensé", t.spent, "profit estimé", t.estProfit]);
      const n = e.map((e) => e.map((e) => `"${String(null == e ? "" : e).replace(/"/g, '""')}"`).join(";")).join("\n"),
        r = document.createElement("a");
      (r.href = `data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(n)}`),
        (r.download = `ut-sniper-journal-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.csv`),
        document.body.appendChild(r),
        r.click(),
        r.remove();
    },
    Tu = () => {
      if (!vu) return;
      utsApplyTheme();
      const e = De(),
        t = Date.now(),
        n = e.stats,
        r = ji(vu, "[data-state]");
      r.dataset.status !== e.status && (r.dataset.status = e.status),
        zi(ji(vu, "[data-state-label]"), Me[e.status] || e.status),
        zi(
          ji(vu, "[data-state-detail]"),
          ((e) => {
            if (e.status === ve || e.status === Ne) {
              if (e.detail) return e.detail;
              const t = ne();
              return t.length > 1 ? `${t.length} filtres prêts` : ae(Y());
            }
            return e.status === ke ? "Clique sur Reprendre pour continuer" : e.filterName || ae(Y());
          })(e),
        );
      const a = Is(),
        s = Ms(),
        i = ji(vu, '[data-action="start"]'),
        o = ji(vu, '[data-action="pause"]'),
        l = ji(vu, '[data-action="stop"]');
      (i.hidden = s || (a && !Ns())),
        zi(i, Ns() ? "▶ Reprendre" : "▶ Démarrer"),
        (o.hidden = !a || Ns() || s),
        (l.hidden = !a && !ws()),
        (l.disabled = s && !Es()),
        zi(ji(vu, '[data-kpi="searches"]'), n.searches),
        zi(
          ji(vu, '[data-kpi="rate"]'),
          (() => {
            const e = Date.now();
            return Ue.filter((t) => e - t <= 6e4).length;
          })(),
        ),
        zi(ji(vu, '[data-kpi="won"]'), n.won),
        zi(
          ji(vu, '[data-kpi="missed"]'),
          n.missed ? `${n.missed} · ${n.missedProfit >= 0 ? "" : "−"}${B(Math.abs(n.missedProfit || 0))}` : "0",
        ),
        zi(ji(vu, '[data-kpi="spent"]'), B(n.spent)),
        zi(ji(vu, '[data-kpi="profit"]'), `${n.estProfit > 0 ? "+" : ""}${B(n.estProfit)}`),
        zi(ji(vu, '[data-kpi="coins"]'), e.coins ? B(e.coins) : "—");
      const u = e.startedAt ? (a ? t : e.stoppedAt || t) - e.startedAt : 0;
      zi(ji(vu, '[data-kpi="time"]'), La(u));
      const c = ji(vu, "[data-next-fill]");
      let d = 0;
      e.nextSearchAt &&
        e.waitStartedAt &&
        e.nextSearchAt > e.waitStartedAt &&
        (d = Math.min(1, Math.max(0, (t - e.waitStartedAt) / (e.nextSearchAt - e.waitStartedAt)))),
        (e.status !== Ae && e.status !== Se) ||
          (d =
            1 - Math.min(1, Math.max(0, (e.nextSearchAt - t) / Math.max(1, e.nextSearchAt - (e.waitStartedAt || t)))));
      const p = `${Math.round(100 * d)}%`;
      c.style.width !== p && (c.style.width = p),
        zi(
          ji(vu, "[data-next-label]"),
          ((e, t) => {
            const n = Math.max(0, (e.nextSearchAt || 0) - t);
            return e.status === Ae
              ? `Pause automatique · reprise dans ${La(n)}`
              : e.status === Se
                ? `Pause de sécurité · reprise dans ${La(n)}`
                : e.status === ke
                  ? "En pause"
                  : e.status === Ie
                    ? Es()
                      ? "Mise en vente des cartes achetées… (Stop pour interrompre)"
                      : "Arrêt en cours (fin de la requête en cours)…"
                    : e.status === $e
                      ? e.nextSearchAt
                        ? `Prochaine recherche dans ${(n / 1e3).toFixed(1)} s`
                        : "Recherche en cours…"
                      : e.status === we
                        ? "Synchronisation avec EA…"
                        : "Prêt";
          })(e, t),
        );
    },
    Pu = (e) => {
      const t = gu.some((t) => t.id === e) ? e : "target",
        grp = utsTabGroup(t),
        sub = ji(vu, "[data-subnav]");
      (utsLastTab[grp.id] = t),
        Oi(vu, "[data-group]").forEach((b) => {
          const n = b.dataset.group === grp.id;
          Hi(b, "is-active", n), n ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
        }),
        sub &&
          (sub.innerHTML =
            grp.tabs.length > 1
              ? grp.tabs.map(([id, l]) => `<button type="button" class="uts-tab${id === t ? " is-active" : ""}" role="tab" aria-selected="${id === t}" data-tab="${id}">${l}</button>`).join("")
              : ""),
        Oi(vu, "[data-page]").forEach((e) => Hi(e, "is-active", e.dataset.page === t)),
        he().ui.activeTab !== t && ge("ui.activeTab", t),
        "transfer" === t && vo(ji(vu, "[data-body]")),
        "futbin" === t && wl(ji(vu, "[data-body]")),
        "stats" === t && pu(ji(vu, '[data-page="stats"]')),
        "galerie" === t && gal.refresh(),
        "scan" === t && sc.refresh(),
        "gemmes" === t && gm.refresh(),
        "galx" === t && gx.refresh();
    },
    Fu = () => {
      const e = ji(vu, "[data-body]"),
        t = () => lo(e);
      uo(e, {
        "f:maxBuy": (e) => (e ? B(e) : ""),
        "f:sellPrice": () => Zl(),
        "f:sellPercent": () => Zl(),
        "s:sell.defaultPrice": () => Zl(),
        "f:maxBid": (e) => (e ? B(e) : ""),
        "s:buy.coinsReserve": (e) => (e ? B(e) : ""),
        "s:gallery.maxPrice": (e) => (e ? B(e) : ""),
        "s:gems.maxCardPrice": (e) => (e ? B(e) : ""),
      }),
        (() => {
          try {
            const mq = window.matchMedia("(prefers-color-scheme: light)");
            mq.addEventListener ? mq.addEventListener("change", utsApplyTheme) : mq.addListener(utsApplyTheme);
          } catch (e) {}
        })(),
        Xl(ji(vu, '[data-page="target"]'), t),
        yo(e, t),
        $l(ji(vu, '[data-page="futbin"]')),
        xp.bind(ji(vu, '[data-page="explorer"]')),
        gal.bind(ji(vu, '[data-page="galerie"]')),
        gm.bind(ji(vu, '[data-page="gemmes"]')),
        sc.bind(ji(vu, '[data-page="scan"]')),
        gx.bind(ji(vu, '[data-page="galx"]')),
        hu(ji(vu, '[data-page="stats"]'), () => "stats" === he().ui.activeTab && vu.classList.contains("is-open")),
        $u.forEach((e) => e()),
        ($u = [ye(() => t()), J(() => Tu())]),
        vu.addEventListener("click", (e) => {
          const gb = e.target.closest("[data-group]");
          if (gb) {
            const g = utsGroups.find((x) => x.id === gb.dataset.group);
            return void (g && Pu(utsLastTab[g.id] || g.tabs[0][0]));
          }
          const t = e.target.closest("[data-tab]");
          if (t) return void Pu(t.dataset.tab);
          const n = e.target.closest("[data-log-filter]");
          if (n) return ge("ui.logFilter", n.dataset.logFilter), void Iu();
          const r = e.target.closest("[data-action]");
          if (r) {
            switch (r.dataset.action) {
              case "close":
                qu();
                break;
              case "lang":
                ge("ui.lang", { auto: "fr", fr: "en", en: "es", es: "auto" }[(he().ui || {}).lang || "auto"] || "auto"), utsApplyTheme();
                break;
              case "theme":
                ge("ui.theme", { auto: "light", light: "dark", dark: "auto" }[utsThemeMode()]), utsApplyTheme();
                break;
              case "start":
                Ns() ? Js() : Gs();
                break;
              case "pause":
                (() => {
                  const e = Ss;
                  !e ||
                    e.paused ||
                    e.stopping ||
                    ((e.paused = !0),
                    e.interrupt && e.interrupt.cancel(),
                    Ce({ status: ke, nextSearchAt: 0, pauseUntil: 0 }),
                    Ge("Pause manuelle : clique sur Reprendre pour continuer."));
                })();
                break;
              case "stop":
                Ks("arrêt manuel", { manual: !0 });
                break;
              case "clear-log":
                (je.length = 0),
                  Oe.forEach((e) => {
                    try {
                      e(null, je);
                    } catch (e) {}
                  });
                break;
              case "export":
                Bu();
                break;
              case "collapse-log": {
                const e = ji(vu, "[data-log]");
                e.classList.toggle("is-collapsed"), zi(r, e.classList.contains("is-collapsed") ? "▴" : "▾");
                break;
              }
            }
            Tu();
          }
        });
      const n = ji(vu, "[data-log]"),
        r = (e) => {
          const t = Math.max(12, Math.min(70, e));
          return vu.style.setProperty("--uts-log-h", `${t}vh`), t;
        };
      r(Number(he().ui.logHeight) || 34),
        ji(vu, "[data-log-resize]").addEventListener("pointerdown", (e) => {
          e.preventDefault();
          const t = (e) => {
              const t = ((window.innerHeight - e.clientY) / window.innerHeight) * 100;
              n.dataset.height = String(r(t));
            },
            a = () => {
              window.removeEventListener("pointermove", t),
                window.removeEventListener("pointerup", a),
                n.dataset.height && ge("ui.logHeight", Math.round(Number(n.dataset.height)));
            };
          window.addEventListener("pointermove", t), window.addEventListener("pointerup", a);
        }),
        $u.push(
          ((e) => (Oe.add(e), () => Oe.delete(e)))((e) =>
            ((e) => {
              Nu.push(e),
                Mu ||
                  (Mu =
                    "function" != typeof requestAnimationFrame || document.hidden
                      ? setTimeout(Eu, 50)
                      : requestAnimationFrame(Eu));
            })(e),
          ),
          Re(() => {
            Tu(), ji(vu, '[data-page="transfer"]').classList.contains("is-active") && vo(e);
          }),
        );
    },
    Du = () =>
      vu && document.body && document.body.contains(vu)
        ? vu
        : document.body
          ? (ku(),
            (vu = document.getElementById("uts-root")),
            vu ||
              ((vu = document.createElement("div")),
              (vu.id = "uts-root"),
              (vu.innerHTML = `
  <aside class="uts-panel" role="complementary" aria-label="UT Sniper">
    <nav class="uts-rail" aria-label="Sections">
      <div class="uts-logo" title="UT Sniper v${utsVersion}">UT</div>
      ${utsGroups.filter((g) => !g.bottom).map(utsRailBtn).join("")}
      <div class="uts-rail-spacer"></div>
      ${utsGroups.filter((g) => g.bottom).map(utsRailBtn).join("")}
      <button type="button" class="uts-rail-btn" data-action="theme" title="Thème : automatique (comme le système), clair ou sombre">${UTS_ICONS.theme}<span data-theme-label>Auto</span></button>
      <button type="button" class="uts-rail-btn" data-action="lang" title="Langue / Language / Idioma : Auto, FR, EN, ES">${UTS_ICONS.lang}<span data-lang-label>Auto</span></button>
      <button type="button" class="uts-rail-btn" data-action="close" title="Fermer le panneau">${UTS_ICONS.close}Fermer</button>
    </nav>
    <div class="uts-main">
      <header class="uts-head">
        <div class="uts-bar">
          <div class="uts-state" data-state data-status="idle">
            <span class="uts-dot"></span>
            <span class="uts-state-text"><b data-state-label>À l'arrêt</b><small data-state-detail></small></span>
          </div>
          <button type="button" class="uts-btn uts-btn-start" data-action="start">▶ Démarrer</button>
          <button type="button" class="uts-btn uts-btn-pause" data-action="pause" hidden>Pause</button>
          <button type="button" class="uts-btn uts-btn-stop" data-action="stop" hidden>Stop</button>
        </div>
        <div class="uts-kpis">
          <div class="uts-kpi"><span>Achats</span><strong data-kpi="won">0</strong></div>
          <div class="uts-kpi is-good"><span>Profit estimé</span><strong data-kpi="profit">0</strong></div>
          <div class="uts-kpi"><span>Crédits</span><strong data-kpi="coins">—</strong></div>
          <div class="uts-kpi" title="Recherches par minute (total dans la ligne d'état)"><span>Recherches / min</span><strong data-kpi="rate">0</strong></div>
          <div class="uts-kpi"><span>Durée</span><strong data-kpi="time">00:00:00</strong></div>
          <div class="uts-kpi" title="Achats immédiats ratés · profit estimé perdu (revente nette − prix de l'annonce)"><span>Ratés · profit</span><strong data-kpi="missed">0</strong></div>
        </div>
        <span hidden data-kpi="searches"></span><span hidden data-kpi="spent"></span>
        <div class="uts-next" aria-hidden="true"><div class="uts-next-fill" data-next-fill></div><span class="uts-next-label" data-next-label>Prêt</span></div>
      </header>
      <nav class="uts-tabs" role="tablist" data-subnav></nav>
      <div class="uts-body" data-body>
        ${gu.map((e) => `<div class="uts-page" role="tabpanel" data-page="${e.id}">${utsDiag.mark(`onglet ${e.id}`, () => e.html())}</div>`).join("")}
      </div>
      <section class="uts-log" data-log>
        <div class="uts-log-resize" data-log-resize title="Glisser pour redimensionner"></div>
        <div class="uts-log-head">
          <strong>Journal</strong>
          ${xu.map(([e, t]) => `<button type="button" class="uts-log-filter" data-log-filter="${e}">${t}</button>`).join("")}
          <button type="button" class="uts-icon-btn" data-action="export" title="Exporter les transactions (CSV)" aria-label="Exporter">⇩</button>
          <button type="button" class="uts-icon-btn" data-action="clear-log" title="Vider le journal" aria-label="Vider le journal">⌫</button>
          <button type="button" class="uts-icon-btn" data-action="collapse-log" title="Réduire / agrandir" aria-label="Réduire le journal">▾</button>
        </div>
        <ol class="uts-log-list" data-log-list aria-live="polite"></ol>
      </section>
    </div>
  </aside>
`),
              document.body.appendChild(vu),
              Fu(),
              Pu(he().ui.activeTab),
              Iu(),
              Tu(),
              (() => {
                if (wu) return;
                let e = 0;
                wu = setInterval(() => {
                  vu &&
                    vu.classList.contains("is-open") &&
                    (Tu(), (e += 1), e % 8 == 0 && "futbin" === he().ui.activeTab && wl(ji(vu, "[data-body]")));
                }, 250);
              })()),
            vu)
          : null,
    Cu = () => {
      const e = Du();
      e && (e.classList.add("is-open"), document.body.classList.add("uts-open"), ge("ui.panelOpen", !0), Tu(), ({ galerie: gal, galx: gx, scan: sc }[he().ui.activeTab] || { refresh() {} }).refresh());
    },
    qu = () => {
      vu && vu.classList.remove("is-open"),
        document.body && document.body.classList.remove("uts-open"),
        ge("ui.panelOpen", !1);
    },
    Ru = () => (vu && vu.classList.contains("is-open") ? qu() : Cu());
  let Uu = null,
    Lu = null;
  const ju = (e, t) => {
    const n = ((e, t) => {
      const n = Uu.offsetWidth || 200,
        r = Uu.offsetHeight || 44,
        a = Math.max(6, window.innerWidth - n - 6),
        s = Math.max(6, window.innerHeight - r - 6);
      return { left: Math.min(Math.max(6, e), a), top: Math.min(Math.max(6, t), s) };
    })(e, t);
    return (
      (Uu.style.left = `${Math.round(n.left)}px`),
      (Uu.style.top = `${Math.round(n.top)}px`),
      (Uu.style.right = "auto"),
      (Uu.style.bottom = "auto"),
      n
    );
  };
  let Ou = "";
  const zu = () => {
      if (!Uu) return;
      const e = he().ui.hudPos;
      if (
        ((Ou = `${JSON.stringify(e || null)}|${Uu.offsetWidth}`), !e || !Number.isFinite(e.x) || !Number.isFinite(e.y))
      )
        return void (Uu.style.left = Uu.style.top = Uu.style.right = Uu.style.bottom = "");
      const t = Uu.offsetWidth || 200,
        n = Uu.offsetHeight || 44;
      ju(e.x * Math.max(0, window.innerWidth - t), e.y * Math.max(0, window.innerHeight - n));
    },
    _u = () => {
      if (
        (Uu && utsApplyTheme(),
        Uu &&
          !Uu.classList.contains("is-dragging") &&
          `${JSON.stringify(he().ui.hudPos || null)}|${Uu.offsetWidth}` !== Ou &&
          zu(),
        !Uu)
      )
        return;
      const e = De(),
        t = Ns() ? "paused" : e.status;
      Uu.dataset.status !== t && (Uu.dataset.status = t);
      const n = Is(),
        r = e.stats;
      zi(ji(Uu, "[data-hud-label]"), n ? Me[t] || "En chasse" : ws() ? "Relance auto…" : "UT Sniper");
      const a = e.startedAt && n ? La(Date.now() - e.startedAt) : "";
      zi(
        ji(Uu, "[data-hud-detail]"),
        n || r.searches ? `${r.searches} rech. · ${r.won} achat${r.won > 1 ? "s" : ""}${a ? ` · ${a}` : ""}` : "Ouvrir UT Sniper",
      );
      const s = ji(Uu, "[data-hud-action]");
      s.disabled = Ms() && !Es();
      const i = !n && !!ws();
      zi(s, n || i ? "■" : "▶"),
        s.setAttribute("aria-label", n ? "Arrêter le bot" : "Démarrer le bot"),
        (s.title = n ? "Arrêter" : "Démarrer");
    },
    Hu = () =>
      Uu && document.body && document.body.contains(Uu)
        ? Uu
        : document.body
          ? ((Uu = document.getElementById("uts-hud")),
            Uu ||
              ((Uu = document.createElement("div")),
              (Uu.id = "uts-hud"),
              (Uu.dataset.status = "idle"),
              (Uu.innerHTML =
                '\n      <button type="button" class="uts-hud-main" data-hud-toggle aria-label="Ouvrir UT Sniper">\n        <span class="uts-hud-logo">UT</span>\n        <span class="uts-dot"></span>\n        <span class="uts-hud-text"><b data-hud-label>UT Sniper</b><small data-hud-detail>Ouvrir le sniper</small></span>\n      </button>\n      <button type="button" class="uts-hud-action" data-hud-action aria-label="Démarrer le bot">▶</button>'),
              (Uu.title = "Clic maintenu pour déplacer"),
              document.body.appendChild(Uu),
              (() => {
                let e = null,
                  t = !1;
                const n = (t) => {
                    if (e && t.pointerId === e.id)
                      if ("mouse" !== t.pointerType || 0 !== t.buttons) {
                        if (!e.moved) {
                          if (Math.abs(t.clientX - e.startX) < 5 && Math.abs(t.clientY - e.startY) < 5) return;
                          (e.moved = !0), Uu.classList.add("is-dragging");
                        }
                        t.preventDefault(), ju(t.clientX - e.dx, t.clientY - e.dy);
                      } else r(t, !0);
                  },
                  r = (a, s = !1) => {
                    if (!e || a.pointerId !== e.id) return;
                    window.removeEventListener("pointermove", n, !0),
                      window.removeEventListener("pointerup", r, !0),
                      window.removeEventListener("pointercancel", r, !0);
                    const i = e.moved;
                    if (((e = null), Uu.classList.remove("is-dragging"), !i)) return;
                    !0 !== s &&
                      a.target &&
                      Uu.contains(a.target) &&
                      ((t = !0),
                      setTimeout(() => {
                        t = !1;
                      }, 0));
                    const o = Uu.getBoundingClientRect(),
                      l = Math.max(1, window.innerWidth - o.width),
                      u = Math.max(1, window.innerHeight - o.height);
                    ge("ui.hudPos", {
                      x: Math.min(1, Math.max(0, o.left / l)),
                      y: Math.min(1, Math.max(0, o.top / u)),
                    });
                  };
                Uu.addEventListener("pointerdown", (t) => {
                  if (0 !== t.button) return;
                  e && r(t, !0);
                  const a = Uu.getBoundingClientRect();
                  (e = {
                    id: t.pointerId,
                    startX: t.clientX,
                    startY: t.clientY,
                    dx: t.clientX - a.left,
                    dy: t.clientY - a.top,
                    moved: !1,
                  }),
                    window.addEventListener("pointermove", n, !0),
                    window.addEventListener("pointerup", r, !0),
                    window.addEventListener("pointercancel", r, !0);
                }),
                  Uu.addEventListener(
                    "click",
                    (e) => {
                      t && ((t = !1), e.preventDefault(), e.stopImmediatePropagation());
                    },
                    !0,
                  ),
                  window.addEventListener("resize", zu);
              })(),
              Uu.addEventListener("click", (e) => {
                if (e.target.closest("[data-hud-action]"))
                  return Is() || ws() ? Ks("arrêt manuel", { manual: !0 }) : Gs() || Ru(), void _u();
                e.target.closest("[data-hud-toggle]") && Ru();
              }),
              Re(_u),
              Lu || (Lu = setInterval(_u, 1e3))),
            _u(),
            zu(),
            Uu)
          : null,
    Wu = () => document.querySelector(".ut-login"),
    Vu = (e) => {
      try {
        return !(!e || e.disabled || null === e.offsetParent);
      } catch (e) {
        return !1;
      }
    },
    Gu = () => {
      if (!gs()) return;
      let e = !1,
        t = null;
      const n = Date.now();
      let r = 0;
      const usSt = { clicks: 0, at: 0, dlg: 0, dlgAt: 0 };
      const o = {
        cancel: () => {
          (e = !0),
            clearTimeout(t),
            hs(),
            Ce({ status: Ne, detail: "relance automatique annulée" }),
            Ge("Relance automatique annulée.");
        },
        take: () => ((e = !0), clearTimeout(t), vs(null), hs()),
      };
      vs(o);
      try {
        const e = L("signinLog", null);
        e && e.at && Date.now() - e.at < 9e5 && (("error" === e.kind ? Qe : Ge)(`Connexion EA automatique : ${e.msg}.`), j("signinLog", null));
      } catch (e) {}
      const l = gs();
      Je(l.noReload ? `Reconnexion en cours (${l.reason}) : relance du bot dès que le web app est prêt…` : `Page rechargée automatiquement (${l.reason || "blocage"}) : relance du bot dès que le web app est prêt…`),
        Ce({ status: we, detail: "relance auto : attente du web app" });
      const u = (e) => {
          const t = gs(),
            n = (t && t.retries) || 0;
          if (t && he().recovery.autoReload && n < 6) {
            vs(null);
            const r = Date.now() + 6e5,
              a = new Date(r).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
            return (
              Je(`Relance automatique non aboutie (${e}) : nouvel essai ${n + 1}/6 à ${a} (rechargement de la page).`),
              Ta("fail", `⚠️ UT Sniper : relance non aboutie (${e}), nouvel essai à ${a}.`),
              Ce({ status: we, detail: `nouvel essai de relance à ${a}` }),
              void usSchedule(r, Object.assign({}, t, { retries: n + 1 }), !1)
            );
          }
          vs(null),
            hs(),
            Ce({ status: Ne, detail: `relance auto impossible : ${e}` }),
            Qe(`Relance automatique impossible : ${e}. Relance le bot à la main.`),
            Ta("alert", `⛔ UT Sniper : relance après rechargement impossible (${e}).`, { toast: !0, negative: !0 });
        },
        c = () => {
          if (e) return;
          if (Is()) return void vs(null);
          const l = Date.now();
          if (
            (() => {
              if (!d() || !p() || Wu()) return !1;
              if (document.querySelector(".ut-tab-bar, .ut-tab-bar-view")) return !0;
              try {
                const e = a() && a().Authentication;
                return !!(e && e.utasSession && e.utasSession.url);
              } catch (e) {
                return !1;
              }
            })()
          ) {
            if (((r = r || l), l - r >= 5e3)) {
              const e = o.take();
              if (!e) return;
              return e.stopAt && Date.now() >= e.stopAt
                ? (Ce({ status: Ne, detail: "durée maximale atteinte" }),
                  void Ge("Relance automatique : la durée maximale du bot est atteinte, pas de redémarrage."))
                : void (Gs({ resume: e }) || u("démarrage refusé (voir le journal)"));
            }
          } else {
            (r = 0), he().recovery.autoLogin && usClickLoginUi(usSt);
            if (l - n > 48e4)
              return void u(
                Wu()
                  ? he().recovery.autoSignin && ucGet()
                    ? "connexion EA non aboutie (code de vérification, captcha ou identifiants ?)"
                    : "connexion EA requise (active la reconnexion avec e-mail et mot de passe, onglet Timing)"
                  : "web app pas prêt après 8 min",
              );
          }
          t = setTimeout(() => utsDiag.mark("attente de la connexion", c), 2e3);
        };
      t = setTimeout(() => utsDiag.mark("attente de la connexion", c), 2e3);
    },
    usSchedule = (e, t, n) => {
      let r = null;
      const a = () => {
        vs(null);
        try {
          j(ps, Object.assign({ v: 1 }, t, { at: Date.now() })), n && j(ms, bs().concat(Date.now()));
        } catch (e) {}
        ys();
      };
      (r = setTimeout(a, Math.max(1500, e - Date.now()))),
        vs({
          cancel: () => {
            clearTimeout(r), Ce({ status: Ne, detail: "rechargement programmé annulé" }), Ge("Rechargement programmé annulé.");
          },
          take: () => (clearTimeout(r), vs(null), Object.assign({ v: 1 }, t, { at: Date.now() })),
        });
    },
    usDelayedReload = (e) => usSchedule(e.reloadAt, e.reloadPayload || {}, !0),
    usVisible = (e) => {
      try {
        return !!e && !e.disabled && e.getClientRects().length > 0;
      } catch (e) {
        return !1;
      }
    },
    // Les boutons du web app EA ignorent click() et, sous Firefox, les événements souris créés par le script.
    // 1) on retrouve l'objet bouton d'EA et on déclenche son appui directement ; 2) à défaut, appui souris
    //    construit dans la page ; 3) en dernier recours, click().
    usFindControl = (e) => {
      try {
        const t = r("getAppMain"),
          a = t && t();
        if (!a) return null;
        const s = [];
        try {
          s.push([a.getRootViewController(), 0]);
        } catch (e) {}
        s.push([a, 0]);
        const i = new Set();
        let o = 0,
          q2 = 0;
        const lim = Date.now() + 400;
        for (; q2 < s.length && o < 6e3 && Date.now() < lim; ) {
          const [t, n] = s[q2++];
          if (!t || "object" != typeof t || i.has(t)) continue;
          i.add(t), (o += 1);
          try {
            if ("function" == typeof t.getRootElement && "function" == typeof t._tapDetected && t.getRootElement() === e) return t;
          } catch (e) {}
          if (n >= 9) continue;
          let r;
          try {
            r = Object.keys(t);
          } catch (e) {
            continue;
          }
          if (r.length > 400) continue;
          for (const e of r) {
            let r;
            try {
              r = t[e];
            } catch (e) {
              continue;
            }
            r && "object" == typeof r && !r.nodeType && r !== t && !("document" in r && "location" in r) && s.push([r, n + 1]);
          }
        }
      } catch (e) {}
      return null;
    },
    usTap = (e) => {
      const t = utsDiag.mark("recherche du bouton EA", () => usFindControl(e));
      if (t)
        try {
          return utsDiag.mark("appui sur le bouton EA", () => t._tapDetected(null)), "bouton EA";
        } catch (e) {}
      try {
        const t = n(),
          r = e.getBoundingClientRect(),
          a = { bubbles: !0, cancelable: !0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 },
          s = "function" == typeof cloneInto ? cloneInto(a, t) : a,
          i = t.MouseEvent || MouseEvent;
        return e.dispatchEvent(new i("mousedown", s)), e.dispatchEvent(new i("mouseup", s)), "appui souris";
      } catch (t) {
        try {
          e.click();
        } catch (e) {}
        return "clic simple";
      }
    },
    usDialog = () =>
      Array.from(document.querySelectorAll('.ea-dialog-view, .view-modal-container, .ut-dialog-view, [role="dialog"]')).find(
        (e) => usVisible(e) && /expir|session|connexion|connect|login|log in|déconnect|disconnect|authent|identifi/i.test(e.textContent || ""),
      ),
    usClickLoginUi = (e) => {
      const t = Date.now(),
        n = usDialog();
      if (n) {
        if (e.dlg >= 4 || t - e.dlgAt < 4e3) return !1;
        const r = Array.from(n.querySelectorAll("button")).filter(usVisible),
          a = r.find((e) => /\b(ok|continuer|continue|connexion|login|log in|se connecter|réessayer|retry)\b/i.test(e.textContent || "")) || r[0];
        if (!a) return !1;
        (e.dlg += 1), (e.dlgAt = t);
        Ge(`Message EA « ${String(n.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90)} » : clic sur « ${String(a.textContent || "OK").trim()} ».`);
        usTap(a);
        return !0;
      }
      const r = Wu();
      if (!r || e.clicks >= 8 || t - e.at < 8e3) return !1;
      const a = Array.from(r.querySelectorAll("button")).filter(usVisible),
        s =
          a.find((e) => /connexion|se connecter|login|log in|sign in/i.test(e.textContent || "")) ||
          a.find((e) => /call-to-action|primary/.test(e.className)) ||
          a.find((e) => /btn-standard/.test(e.className));
      if (!s) return !1;
      (e.clicks += 1), (e.at = t);
      Ge(`Écran de connexion EA : clic sur « ${String(s.textContent || "Connexion").trim()} » (${e.clicks}/8).`);
      Ge(`Connexion : méthode « ${usTap(s)} ».`);
      return !0;
    },
    // Mode « à chaque écran de connexion » : aussi sans relance du bot en attente.
    usLoginShown = () => {
      try {
        const e = Wu();
        return !!e && e.getClientRects().length > 0;
      } catch (e) {
        return !1;
      }
    },
    usAutoConnect = () => {
      let e = { clicks: 0, at: 0, dlg: 0, dlgAt: 0 },
        t = 0;
      setInterval(() => {
        const n = he().recovery || {};
        if (!n.autoLogin) return;
        const r = utsDiag.mark("écran de connexion EA", usLoginShown);
        if (!r && !(t && usDialog())) return void (t && Date.now() - t > 9e4 && ((e = { clicks: 0, at: 0, dlg: 0, dlgAt: 0 }), (t = 0)));
        r && (t = t || Date.now());
        // Le bot tourne : il sauvegarde son état et passe en reconnexion (relance ensuite).
        if (Is()) return void (Ss && !Ss.reloading && !Ss.stopping && !Ss.finalizing && Date.now() - t > 4e3 && Zs(Ss, "session EA expirée"));
        // Une relance est en attente : elle gère déjà les clics.
        if (ws() || gs()) return;
        n.autoSigninAlways && n.autoSignin && ucGet() && usClickLoginUi(e);
      }, 3e3);
    },
    usIsSignin = () => /(^|\.)signin\.ea\.com$/i.test(location.hostname),
    usSignin = () => {
      const e = he().recovery || {},
        t = ucGet(),
        r = (e, t) => j("signinLog", { at: Date.now(), msg: e, kind: t });
      const skip = (e) => (console.info(`[UT Sniper] Connexion EA : ${e}`), r(e, "info"));
      if (!e.autoSignin) return void console.info("[UT Sniper] Connexion EA : reconnexion par e-mail et mot de passe désactivée.");
      if (!t || !t.email || !t.password) return void skip("rien saisi, aucun identifiant enregistré (onglet Timing)");
      if (!gs() && !e.autoSigninAlways)
        return void skip("rien saisi, la page de connexion ne vient pas d'une relance du bot (active « à chaque écran de connexion » pour tous les cas)");
      if (t.bad) return void skip("rien saisi, identifiants refusés par EA lors d'un essai précédent : ressaisis-les (onglet Timing)");
      const n = (L("signinTries", []) || []).filter((e) => Number(e) > Date.now() - 36e5);
      if (n.length >= 3) {
        const e = "3 connexions automatiques dans l'heure : arrêt, connecte-toi à la main";
        return r(e, "error"), void Ta("alert", `⛔ UT Sniper : ${e}.`, { negative: !0 });
      }
      const a = Date.now();
      let s = !1,
        i = !1,
        o = null;
      const l = (e) => {
          try {
            return !(!e || e.disabled || null === e.offsetParent);
          } catch (e) {
            return !1;
          }
        },
        u = (e, t) => {
          const n = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
          n && n.set ? n.set.call(e, t) : (e.value = t),
            ["input", "change", "blur"].forEach((t) => e.dispatchEvent(new Event(t, { bubbles: !0 })));
        },
        c = (e, n) => {
          clearInterval(o),
            r(e, "error"),
            n && ucSet(Object.assign({}, t, { bad: !0 })),
            console.warn("[UT Sniper]", e),
            Ta("alert", `⛔ UT Sniper : ${e}.`, { negative: !0 });
        },
        d = () => {
          const e = document.getElementById("logInBtn") || document.querySelector('#login-form [type="submit"], #login-form .otkbtn-primary');
          e && e.click();
        },
        p = () => {
          const e = document.getElementById("rememberMe");
          e && !e.checked && l(e) && e.click();
        },
        m = () => {
          if (Date.now() - a > 9e4) return c("connexion EA automatique sans résultat après 90 s, connecte-toi à la main", !1);
          if (document.querySelector('iframe[src*="arkoselabs" i], iframe[src*="funcaptcha" i], iframe[title*="captcha" i]'))
            return c("EA demande un captcha à la connexion : connecte-toi à la main", !1);
          const e = Array.from(
            document.querySelectorAll('#online-general-error, .otkinput-errormsg, .general-error, [role="alert"]'),
          ).find((e) => l(e) && (e.textContent || "").trim());
          if (e && (s || i)) {
            const t = (e.textContent || "").trim().slice(0, 120),
              n = i && /incorrect|invalid|wrong|erron|identifiant|credential|mot de passe|password/i.test(t);
            return c(
              n
                ? `connexion EA refusée (« ${t} ») : vérifie l'e-mail et le mot de passe dans UT Sniper`
                : `connexion EA interrompue par un message d'EA (« ${t} ») : nouvel essai à la prochaine relance`,
              n,
            );
          }
          const a2 = document.getElementById("email"),
            m2 = document.getElementById("password"),
            f = document.querySelector('input[autocomplete="one-time-code"], input[name*="oneTimeCode" i], input[id*="twoFactor" i], input[name*="twofactor" i]');
          if (l(m2)) {
            if (i) return;
            return (
              l(a2) && !a2.value && u(a2, t.email),
              u(m2, t.password),
              (i = !0),
              j("signinTries", n.concat(Date.now())),
              p(),
              r("e-mail et mot de passe envoyés à EA", "info"),
              void setTimeout(d, 400)
            );
          }
          if (l(a2)) {
            if (s) return;
            return u(a2, t.email), p(), (s = !0), void setTimeout(d, 400);
          }
          if (l(f) || (!l(a2) && !l(m2) && /code de (vérification|sécurité)|verification code|security code/i.test((document.body && document.body.innerText) || "")))
            return c("EA demande un code de vérification : connecte-toi à la main", !1);
        };
      console.info("[UT Sniper] Connexion EA automatique (relance du bot en attente)…"), (o = setInterval(m, 1e3));
    },
    usStatusHtml = () => {
      const e = ucGet();
      return e && e.email
        ? e.bad
          ? `<div class="uts-note is-warn" style="margin-top:8px">Identifiants de ${Li(ucMask(e.email))} refusés par EA lors du dernier essai : ressaisis-les puis enregistre.</div>`
          : `<div class="uts-note" style="margin-top:8px">Identifiants enregistrés pour ${Li(ucMask(e.email))}.</div>`
        : '<div class="uts-note" style="margin-top:8px">Aucun identifiant enregistré.</div>';
    },
    Ku = () => {
      let e = !1;
      const t = () => {
          try {
            utsDiag.level > 1 ? Hu() : utsDiag.mark("panneau", Du), utsDiag.mark("badge", Hu);
          } catch (e) {
            console.warn("[UT Sniper] interface", e);
          }
        },
        r = () => {
          if (!e && document.body) {
            (e = !0),
              (() => {
                if (tt) return;
                tt = !0;
                const e = n();
                try {
                  e.addEventListener("error", (e) => {
                    const t = e.filename ? ` (${String(e.filename).split("/").pop()}:${e.lineno})` : "";
                    nt("erreur page", `${e.message}${t}`, e.error);
                  }),
                    e.addEventListener("unhandledrejection", (e) => {
                      const t = e.reason;
                      nt("promesse rejetée", t && t.message ? t.message : t, t);
                    });
                } catch (e) {}
              })();
            try {
              // Prix fut.gg : seulement une fois le web app connecté, pour laisser l'écran de connexion s'afficher.
              const w = setInterval(() => {
                if (!d() || !document.querySelector(".ut-tab-bar, .ut-tab-bar-view")) return;
                clearInterval(w), "futbin" !== dr() && Tt(ir());
              }, 3e3);
            } catch (e) {}
            try {
              (() => {
                const e = he(),
                  t = new Set((e.meta && e.meta.migrations) || []);
                if (!t.has("futbin-modes")) {
                  if (e.buy && e.buy.useReference) {
                    const t = Number(e.buy.referencePercent) || 85;
                    Q()
                      .filter((e) => W(e))
                      .forEach((e) => ee(e.id, { priceMode: "futbin", futbinPercent: t }));
                  }
                  e.sell &&
                    e.sell.useReference &&
                    (ge("sell.priceMode", "futbin"),
                    e.sell.referencePercent && ge("sell.futbinPercent", String(e.sell.referencePercent))),
                    t.add("futbin-modes"),
                    ge("meta.migrations", Array.from(t));
                }
              })();
            } catch (e) {
              console.warn("[UT Sniper] migration des réglages", e);
            }
            utsDiag.loaded();
            utsDiag.level && ((gs() || L(ps, null)) && j(ps, null), he().ui.panelOpen && ge("ui.panelOpen", !1));
            utsDiag.mark("styles", ku), t(), he().ui.panelOpen && utsDiag.mark("ouverture du panneau", Cu), setInterval(t, 2e3);
            utsDiag.report().forEach((x) => Je(x));
            utsDiag.level && Je("Démarrage de secours : pas de relance automatique du bot ni de connexion automatique pendant 12 h. Le bot se lance à la main comme d'habitude.");
            try {
              utsDiag.mark("relance automatique", Gu);
              if (!gs()) {
                const e = L("signinLog", null);
                e && e.at && Date.now() - e.at < 9e5 && (("error" === e.kind ? Qe : Ge)(`Connexion EA automatique : ${e.msg}.`), j("signinLog", null));
              }
              utsDiag.level || usAutoConnect();
            } catch (e) {
              console.warn("[UT Sniper] relance automatique", e);
            }
          }
        };
      document.body
        ? r()
        : (document.addEventListener("DOMContentLoaded", r, { once: !0 }),
          window.addEventListener("load", r, { once: !0 })),
        window.addEventListener("beforeunload", xe),
        window.addEventListener("beforeunload", dt),
        console.info(`[UT Sniper] v${utsVersion} chargé`);
    };
  dn()
    ? mn()
    : usIsSignin()
      ? (() => {
          const e = () => {
            try {
              usSignin();
            } catch (e) {
              console.warn("[UT Sniper] connexion EA", e);
            }
          };
          document.body ? setTimeout(e, 1500) : window.addEventListener("load", () => setTimeout(e, 1500), { once: !0 });
        })()
      : (() => {
        try {
          const e = n();
          return e.top === e;
        } catch (e) {
          return !1;
        }
      })() &&
      !window.__utsBooted &&
      ((window.__utsBooted = !0), Ku());
})();
