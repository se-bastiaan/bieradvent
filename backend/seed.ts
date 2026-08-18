import PocketBase from 'pocketbase';

const PB_URL = process.env.PB_URL || 'http://127.0.0.1:8090';
const SUPERUSER_EMAIL = 'admin@egelbier.nl';
const SUPERUSER_PASS = 'AdventEgel2026!';

const pb = new PocketBase(PB_URL);

interface BeerSeed {
  day: number;
  unlock_date: string;
  name: string;
  brewery: string;
  style: string;
  abv: number;
  ibu: number;
  ebc: number;
  serving_temp: string;
  glass_type: string;
  food_pairing: string;
  curator_quote: string;
  tasting_notes: string;
  image_url: string;
  description: string;
}

const BEERS_DATA: BeerSeed[] = [
  {
    day: 1,
    unlock_date: '2026-12-01',
    name: 'Egel Winter Warmte Tripel',
    brewery: 'Brouwerij De Egel (Speciaal Gebrouwen)',
    style: 'Kruidige Winter Tripel',
    abv: 8.5,
    ibu: 28,
    ebc: 16,
    serving_temp: '8 - 10 °C',
    glass_type: 'Tulp- of Kelkglas',
    food_pairing: 'Oude boerenkaas, stoofpeertjes met kaneel, gevulde kalkoen',
    curator_quote: 'Welkom bij dag 1! We trappen de adventskalender af met ons eigen feestelijke signatuurbier. Verwarmend, vol karakter en perfect gekruid voor december.',
    tasting_notes: 'Rijpe banaan, sinaasappelschil, steranijs, honing en een zachte kardemom-afdronk.',
    image_url: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Het Welkomstbier van Bierista Chris Jager</h2>
<p>Welkom bij de allereerste dag van de <strong>Egel Bier Adventbox</strong>! Vandaag openen we samen de adventsperiode met een uitzonderlijk feestelijke Tripel. Speciaal voor deze box gebrouwen met een subtiele toevoeging van winterse specerijen zoals steranijs, korianderzaad en biologische sinaasappelschil.</p>
<blockquote>"Een goede adventbox begint niet met een bescheiden pilsje, maar met een knallende binnenkomer die je meteen in de warme kerstsfeer brengt." — Chris Jager</blockquote>
<p>Schenk dit bier rustig in een tulpvormig glas bij ongeveer 8 tot 10 graden. Neem eerst de tijd om de aroma's op te snuiven voordat je die eerste gulle slok neemt. Proost op een smaakvolle decembermaand!</p>`
  },
  {
    day: 2,
    unlock_date: '2026-12-02',
    name: 'Gouden IJsheilige Blond',
    brewery: 'Brouwerij ’t IJ & De Molen Collab',
    style: 'Belgisch Blond',
    abv: 6.8,
    ibu: 24,
    ebc: 10,
    serving_temp: '6 - 8 °C',
    glass_type: 'Kelkglas',
    food_pairing: 'Jonge abdijkaas, gegrilde kip, witvis met citroenboter',
    curator_quote: 'Een fris en doordrinkbaar blond bier met een heerlijke moutigheid en een zacht fruitig gistprofiel.',
    tasting_notes: 'Frisse peer, perzik, vleugje kruidnagel en een milde hopbitterheid in de finish.',
    image_url: 'https://images.unsplash.com/photo-1566633806327-98e1f5446cb3?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Een Frisse Doordrinker na de Tripel</h2>
<p>Na het geweld van dag 1 gaan we vandaag voor een verfijnde klassieker. Dit blonde bier combineert de Amsterdamse bravoure met de diepe brouwtraditie van Bodegraven. Het resultaat is een goudgeel bier met een weelderige witte schuimkraag.</p>
<p>Het gistkarakter geeft florale en fruitige tonen van abrikoos en peer, terwijl de nobele Europese hoppen zorgen voor een droge, verfrissende afdronk.</p>`
  },
  {
    day: 3,
    unlock_date: '2026-12-03',
    name: 'Sneeuwjacht Hazy NEIPA',
    brewery: 'Uiltje Brewing Company',
    style: 'New England IPA',
    abv: 6.5,
    ibu: 35,
    ebc: 12,
    serving_temp: '6 - 7 °C',
    glass_type: 'Teku of IPA-glas',
    food_pairing: 'Spicy chicken wings, loaded nachos, pad thai',
    curator_quote: 'Een tropische hop-explosie midden in de winter! Alsof je op een tropisch eiland staat met sneeuwvlokken op je hoofd.',
    tasting_notes: 'Mango, passievrucht, ananas, romig mondgevoel met een zijdezachte haverstructuur.',
    image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Tropisch Hopgeweld op Dag 3</h2>
<p>Wie zegt dat je in december alleen maar donker bier moet drinken? Bierista Chris heeft bewust deze <strong>Sneeuwjacht NEIPA</strong> geselecteerd om je smaakpapillen wakker te schudden.</p>
<p>Gedryhopt met gigantische hoeveelheden Citra, Mosaic en Galaxy hop. Door het gebruik van haver en tarwe heeft het bier een troebel, goudgeel uiterlijk en een mondgevoel dat doet denken aan vers tropisch fruitsap.</p>`
  },
  {
    day: 4,
    unlock_date: '2026-12-04',
    name: 'Haardvuur Gerookte Doppelbock',
    brewery: 'Brouwerij Jopen',
    style: 'Rauchbier / Doppelbock',
    abv: 7.9,
    ibu: 30,
    ebc: 45,
    serving_temp: '10 - 12 °C',
    glass_type: 'Bierpul of Snifter',
    food_pairing: 'Gerookte eendenborst, spareribs, belegen geitenkaas',
    curator_quote: 'Sluit je ogen en je ruikt een knisperend haardvuur in een berghut. Een gedurfde keuze in deze adventbox!',
    tasting_notes: 'Beukenhoutrook, karamelmout, gedroogde pruimen en pure chocolade.',
    image_url: 'https://images.unsplash.com/photo-1518176258639-9be8b779a28a?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Karaktervol en Verwarmend</h2>
<p>Vandaag proeven we een bier voor de fijnproevers. Een deel van de mout is boven beukenhout gerookt volgens traditionele Bambergse methode, waarna het brouwteam van Jopen er een krachtige Doppelbock van heeft gemaakt.</p>
<p>Laat dit bier gerust even op temperatuur komen in je glas (10-12 graden). De subtiele rooksmaak blendt prachtig met de zoete mouttonen.</p>`
  },
  {
    day: 5,
    unlock_date: '2026-12-05',
    name: 'Sint Speculaas Quadrupel',
    brewery: 'Moersleutel Craft Brewery',
    style: 'Pastry Quadrupel',
    abv: 10.0,
    ibu: 32,
    ebc: 85,
    serving_temp: '12 - 14 °C',
    glass_type: 'Groot Kelkglas / Snifter',
    food_pairing: 'Banketstaaf, chocoladeletter puur, blauwaderkaas (Roquefort)',
    curator_quote: 'Pakjesavond vraagt om een passend bier! Deze Quadrupel met echte speculaaskruiden en vanille is een traktatie voor volwassenen.',
    tasting_notes: 'Kaneel, nootmuskaat, kruidnagel, bruine basterdsuiker, toffee en rozijnen op rum.',
    image_url: 'https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Pakjesavond Special: Een Eerbetoon aan de Goedheiligman</h2>
<p>Het is 5 december! Terwijl de cadeautjes worden uitgepakt, schenken wij deze meesterlijke 10% Quadrupel in. Gebrouwen met speculaaskruiden, geroosterde amandelen en Madagascar bourbon-vanille.</p>
<blockquote>"Een dessert op zichzelf. Schenk het in een royaal glas en geniet van elke complexe slok tijdens deze feestelijke avond." — Chris Jager</blockquote>`
  },
  {
    day: 6,
    unlock_date: '2026-12-06',
    name: 'Witte Egel Dunkelweizen',
    brewery: 'Kromme Haring',
    style: 'Dunkelweizen',
    abv: 5.6,
    ibu: 18,
    ebc: 32,
    serving_temp: '7 - 9 °C',
    glass_type: 'Hoog Weizenglas',
    food_pairing: 'Bratwurst met zuurkool, pretzel met grove mosterd',
    curator_quote: 'Een donker tarwebier dat de frisheid van een weizen combineert met de volle, gebrande tonen van donkere mout.',
    tasting_notes: 'Kruidnagel, rijp bananenbrood, toffee en een lichte citrustoets.',
    image_url: 'https://images.unsplash.com/photo-1584225064785-c62a8b43d148?w=800&auto=format&fit=crop&q=80',
    description: `<h2>De Zachte Rustdag</h2>
<p>Na de zware klap van gisteravond is het vandaag tijd voor een fluweelzachte doordrinker. Deze Dunkelweizen heeft een rijk romig schuim en een fluwelen mondgevoel dankzij 60% tarwemout in de stort.</p>`
  },
  {
    day: 7,
    unlock_date: '2026-12-07',
    name: 'Nordic Pine Pale Ale',
    brewery: 'Two Chefs Brewing',
    style: 'American Pale Ale',
    abv: 5.8,
    ibu: 40,
    ebc: 14,
    serving_temp: '6 - 8 °C',
    glass_type: 'Pintglas',
    food_pairing: 'Houthakkerssteak, gegrilde groenten, cheddar burger',
    curator_quote: 'Dennennaalden en harsachtige hop! Het ruikt alsof je zojuist je eigen kerstboom in het bos hebt omgehakt.',
    tasting_notes: 'Dennen, grapefruitrasp, hars, verse limoen en een strakke bitterheid.',
    image_url: 'https://images.unsplash.com/photo-1618183479302-1e0aa382c36b?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Vers Geplukte Dennenaroma's</h2>
<p>Voor dag 7 hebben we een Pale Ale geselecteerd die is gebrouwen met Chinook en Simcoe hop, aangevuld met verse sparrentoppen. Een verkwikkende smaakervaring die de winterkou direct naar binnen haalt.</p>`
  },
  {
    day: 8,
    unlock_date: '2026-12-08',
    name: 'Chocolade & Kersen Stout',
    brewery: 'Brouwerij Kees',
    style: 'Pastry Stout',
    abv: 8.2,
    ibu: 38,
    ebc: 120,
    serving_temp: '10 - 12 °C',
    glass_type: 'Snifter',
    food_pairing: 'Schwarzwälder Kirschtorte, brownie, vanille-ijs',
    curator_quote: 'Een vloeibaar kersentaartje met een diep donkere chocoladebasis. Puur verwennerij.',
    tasting_notes: 'Donkere cacaobonen, morellen kersen, espresso en melksuiker.',
    image_url: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Kees Meesterwerk op Dag 8</h2>
<p>Brouwer Kees Bubberman staat bekend om zijn weergaloze donkere bieren. Deze stout is geïnspireerd op de klassieke Schwarzwalder kirschtorte. Gebrouwen met 100% pure cacaonibs en zure kersen.</p>`
  },
  {
    day: 9,
    unlock_date: '2026-12-09',
    name: 'Kloostertuin Saison D’Hiver',
    brewery: 'Brouwerij Kazematten',
    style: 'Winter Saison',
    abv: 6.4,
    ibu: 26,
    ebc: 18,
    serving_temp: '7 - 9 °C',
    glass_type: 'Saisonglas',
    food_pairing: 'Mosselen, geitenkaassalade met walnoten, quiche lorraine',
    curator_quote: 'Droog, peperig en verfrissend met een vleugje winterse rozemarijn.',
    tasting_notes: 'Witte peper, rozemarijn, citroengras, droge gistfinish.',
    image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
    description: `<h2>De Boeren-Saison in een Winterjasje</h2>
<p>Een saison hoeft niet alleen in de zomer gedronken te worden. Deze Winter Saison heeft een iets donkerdere moutbasis en een kruidige toevoeging van rozemarijn en tijm rechtstreeks uit de kloostertuin.</p>`
  },
  {
    day: 10,
    unlock_date: '2026-12-10',
    name: 'Karamel Zeezout Bock',
    brewery: 'Brouwerij De Molen',
    style: 'Bockbier Special',
    abv: 7.2,
    ibu: 28,
    ebc: 55,
    serving_temp: '8 - 10 °C',
    glass_type: 'Kelkglas',
    food_pairing: 'Karamel fudge, appeltaart met slagroom, oude brokkelkaas',
    curator_quote: 'De perfecte balans tussen zoet en zilt. Het zeezout tilt de diepe moutsmaak naar een ongekend niveau!',
    tasting_notes: 'Fudge, gebrande suiker, subtiele ziltigheid, geroosterd brood.',
    image_url: 'https://images.unsplash.com/photo-1559818454-1b4d9134a646?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Ziltig Zoet Genot</h2>
<p>Bockbier is al eeuwenlang de trots van de Nederlandse biercultuur. De Molen heeft aan deze herfstbock een snufje Atlantisch zeezout en huisgemaakte karamelsiroop toegevoegd.</p>`
  },
  {
    day: 11,
    unlock_date: '2026-12-11',
    name: 'Frosty Jack Double IPA',
    brewery: 'Frontaal Brewing Co.',
    style: 'Double Dry Hopped DIPA',
    abv: 8.4,
    ibu: 55,
    ebc: 15,
    serving_temp: '7 - 8 °C',
    glass_type: 'Teku Glas',
    food_pairing: 'Gegrilde lamskoteletten, blauwe kaas burger, pittige curry',
    curator_quote: 'Krachtig, hoppig en gevaarlijk doordrinkbaar ondanks zijn 8.4%. Frontaal op zijn best!',
    tasting_notes: 'Perzik, meloen, hars, citrus en een stevige bitterheid.',
    image_url: 'https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Dubbel Gehopt Meesterschap</h2>
<p>We naderen het midden van de kalender! Deze Double IPA van Frontaal uit Breda is tweemaal gedryhopt met Strata, Nelson Sauvin en Cryo Pop hoppen. Een feest voor hopheads.</p>`
  },
  {
    day: 12,
    unlock_date: '2026-12-12',
    name: 'Halverwege Barrel-Aged Porter',
    brewery: 'Oedipus Brewing',
    style: 'Baltic Porter (Bourbon BA)',
    abv: 9.1,
    ibu: 35,
    ebc: 95,
    serving_temp: '11 - 13 °C',
    glass_type: 'Snifter',
    food_pairing: 'Wildzwijn stoofpot, truffelpasta, pure chocolademousse',
    curator_quote: 'We zijn halverwege! Dag 12 viert de mijlpaal met 6 maanden gerijpt hout en rijke vanilletonen.',
    tasting_notes: 'Bourbon, eikenhout, tabak, melasse en pure cacao.',
    image_url: 'https://images.unsplash.com/photo-1538488881522-4326c36067f9?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Mijlpaal: De Eerste Houtgerijpte Klapper!</h2>
<p>Gefeliciteerd, je bent op de helft van de Egel Bier Adventbox! Om dit te vieren openen we vandaag een Baltic Porter die een half jaar heeft gerijpt op verse Heaven Hill Bourbon-vaten.</p>`
  },
  {
    day: 13,
    unlock_date: '2026-12-13',
    name: 'Koffie Kater Milk Stout',
    brewery: 'Brouwerij Homeland',
    style: 'Sweet Stout with Coffee',
    abv: 6.2,
    ibu: 25,
    ebc: 110,
    serving_temp: '9 - 11 °C',
    glass_type: 'Stout Tumbler',
    food_pairing: 'Tiramisu, ontbijt-pannenkoeken met spek en stroop',
    curator_quote: 'Alsof je barista en je brouwer elkaars handen hebben geschud. Rijke cold-brew koffie met een romige lactose-body.',
    tasting_notes: 'Espresso, melkchocolade, vanilleroom en lichte hazelnoot.',
    image_url: 'https://images.unsplash.com/photo-1518176258639-9be8b779a28a?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Cold Brew Koffie Ontmoet Fluweelzachte Stout</h2>
<p>Brouwerij Homeland op het Marineterrein in Amsterdam werkte voor dit bier samen met een lokale micro-branderij. Verse Ethiopische cold-brew bonen werden na de hoofdgisting toegevoegd.</p>`
  },
  {
    day: 14,
    unlock_date: '2026-12-14',
    name: 'Vlaamse Roodbruine Winterkers',
    brewery: 'Brouwerij Rodenbach Collab',
    style: 'Vlaams Roodbruin',
    abv: 6.0,
    ibu: 15,
    ebc: 40,
    serving_temp: '8 - 10 °C',
    glass_type: 'Kelkglas',
    food_pairing: 'Paté met veenbessen, konijn op z’n Vlaams, gerijpte Comté',
    curator_quote: 'Een verrukkelijk zuurtje dat de vette wintergerechten perfect doorsnijdt. Traditie ten top!',
    tasting_notes: 'Balsamico, eikenhout, zure kersen, appelcider en houttannines.',
    image_url: 'https://images.unsplash.com/photo-1559818454-1b4d9134a646?w=800&auto=format&fit=crop&q=80',
    description: `<h2>De Koning der Gemengde Gisting</h2>
<p>Gerijpt in gigantische eikenhouten foeders. Het verfrissende melkzuur in combinatie met zoetzure kersen maakt dit bier een absolute favoriet onder bierliefhebbers.</p>`
  },
  {
    day: 15,
    unlock_date: '2026-12-15',
    name: 'IJspegel Kristal Weizenbock',
    brewery: 'Texelse Bierbrouwerij',
    style: 'Weizenbock',
    abv: 7.5,
    ibu: 20,
    ebc: 25,
    serving_temp: '8 - 10 °C',
    glass_type: 'Hoog Weizenglas',
    food_pairing: 'Kalfsschnitzel, gevulde portobello, bananensoes',
    curator_quote: 'Eilandbrouwers op hun best. Vol, zoetig en met die typische Texelse duinwater-zachtheid.',
    tasting_notes: 'Gekarameliseerde banaan, kruidnagel, biscuit en abrikozenjam.',
    image_url: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Warmte vanaf het Waddeneiland</h2>
<p>Een krachtige Weizenbock gebrouwen met Texelse gerst en tarwe. Heerlijk volmondig en verwarmend op een koude winteravond.</p>`
  },
  {
    day: 16,
    unlock_date: '2026-12-16',
    name: 'Glühbier Winter Speciaal',
    brewery: 'Bierbrouwerij De Koningshoeven (La Trappe)',
    style: 'Kruidig Winterbier',
    abv: 7.0,
    ibu: 22,
    ebc: 35,
    serving_temp: '10 - 12 °C (of warm op 55 °C!)',
    glass_type: 'Mok of Tulpglas',
    food_pairing: 'Geroosterde kastanjes, oliebollen, kaasfondue',
    curator_quote: 'Je kunt dit bier zowel koud als zachtjes opgewarmd drinken! Probeer het eens warm in een mok met een kaneelstokje.',
    tasting_notes: 'Kersensap, kaneel, kruidnagel, sinaasappelschil en laurier.',
    image_url: 'https://images.unsplash.com/photo-1566633806327-98e1f5446cb3?w=800&auto=format&fit=crop&q=80',
    description: `<h2>De Winterse Sensatie: Koud én Warm te Drinken!</h2>
<p>Bierista Chris daagt je uit: schenk de helft koud in een glas bij 10 graden, en warm de andere helft langzaam op in een pannetje tot maximaal 55 graden (niet laten koken!). Een sensationele ervaring.</p>`
  },
  {
    day: 17,
    unlock_date: '2026-12-17',
    name: 'Honing & Tijm Blond',
    brewery: 'Gulpener Bierbrouwerij',
    style: 'Kruidig Abdij Blond',
    abv: 6.7,
    ibu: 25,
    ebc: 14,
    serving_temp: '7 - 9 °C',
    glass_type: 'Kelkglas',
    food_pairing: 'Kip uit de oven met tijm, geitenkaas met honing, carpaccio',
    curator_quote: 'Lokale Limburgse heidehoning gecombineerd met wilde kruiden. Subtiel zoet en kruidig.',
    tasting_notes: 'Bloemenhoning, tijm, kamille, zachte citroenschil.',
    image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Duurzaam en Puur Limburgs</h2>
<p>Gulpener gebruikt uitsluitend lokale grondstoffen van boeren uit de omgeving. De rauwe heidehoning vergist deels mee, waardoor het bier niet plakkerig zoet is maar prachtige florale tonen behoudt.</p>`
  },
  {
    day: 18,
    unlock_date: '2026-12-18',
    name: 'Zwart Goud Russian Imperial Stout',
    brewery: 'Baxbier Groningen',
    style: 'Russian Imperial Stout',
    abv: 10.5,
    ibu: 60,
    ebc: 150,
    serving_temp: '12 - 14 °C',
    glass_type: 'Snifter',
    food_pairing: 'Stilton kaas, pure chocolade truffels, gerookt hertenvlees',
    curator_quote: 'Pikzwart, stroperig en onvergeeflijk lekker. Een krachtpatser voor bij een goed boek of muziek.',
    tasting_notes: 'Teer, espresso, pure 85% chocolade, zwart fruit en likeurachtige warmte.',
    image_url: 'https://images.unsplash.com/photo-1518176258639-9be8b779a28a?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Groningse Zwaargewicht</h2>
<p>Een van de zwaarste bieren uit onze adventbox. Met maar liefst 7 verschillende moutsoorten en een kooktijd van meer dan 3 uur voor maximale body en karamellisatie.</p>`
  },
  {
    day: 19,
    unlock_date: '2026-12-19',
    name: 'Witte Donder Quadruple IPA',
    brewery: 'Folkingebrew',
    style: 'QIPA (Quadruple IPA)',
    abv: 11.0,
    ibu: 70,
    ebc: 16,
    serving_temp: '8 - 10 °C',
    glass_type: 'Teku Glas',
    food_pairing: 'Gekruide pulled pork, manchego, jalapeño poppers',
    curator_quote: '11% hop-extase! Een zeldzaamheid in Nederland en een absolute traktatie voor de doorgewinterde bierliefhebber.',
    tasting_notes: 'Dikke tropische nectar, mango chutney, hars, dankness en een stevige alcoholkick.',
    image_url: 'https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Extreme Hoppigheid</h2>
<p>Folkingebrew uit Groningen is wereldberoemd om hun waanzinnige hazy bieren. Deze Quadruple IPA bevat meer dan 28 gram hop per liter bier!</p>`
  },
  {
    day: 20,
    unlock_date: '2026-12-20',
    name: 'Gember & Chili Winter Ale',
    brewery: 'Bird Brewery',
    style: 'Spiced Strong Ale',
    abv: 7.8,
    ibu: 30,
    ebc: 38,
    serving_temp: '8 - 10 °C',
    glass_type: 'Tulpglas',
    food_pairing: 'Aziatische buikspek, rendang, pittige oude kaas',
    curator_quote: 'Een subtiele tinteling op je tong van verse gember en een piepklein beetje rode peper.',
    tasting_notes: 'Gember, citroengras, rode bessen en een milde warme gloed in de keel.',
    image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Verkwikkende Tinteling</h2>
<p>Bird Brewery staat voor balans en natuur. Verse gemberwortel en milde chilipepers zorgen voor een aangename inwendige verwarming zonder je smaakpapillen te verdoven.</p>`
  },
  {
    day: 21,
    unlock_date: '2026-12-21',
    name: 'Midwinter Nacht Barleywine',
    brewery: 'Brouwerij Emelisse',
    style: 'English Barleywine',
    abv: 11.5,
    ibu: 45,
    ebc: 75,
    serving_temp: '13 - 15 °C',
    glass_type: 'Cognacglas / Snifter',
    food_pairing: 'Vijgenbrood met blauwaderkaas, dadel-walnoot cake, eendenlever',
    curator_quote: 'Het is de kortste dag van het jaar (Midwinter)! Daar hoort een traag vloeibaar goud bij met rozijnen en madera-achtige tonen.',
    tasting_notes: 'Gedroogde vijgen, pruimen op cognac, toffee, marmelade en zacht eikenhout.',
    image_url: 'https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Viering van de Midwinternacht</h2>
<p>21 december: de langste nacht van het jaar. Schenk deze klassieke English Barleywine in een mooi bol glas. Warm het glas gerust op in je handpalmen om de rijke madera-tonen vrij te laten komen.</p>`
  },
  {
    day: 22,
    unlock_date: '2026-12-22',
    name: 'Gebrande Nootjes Brown Ale',
    brewery: 'Walhalla Craft Beer',
    style: 'Nut Brown Ale',
    abv: 6.2,
    ibu: 26,
    ebc: 48,
    serving_temp: '8 - 10 °C',
    glass_type: 'Pintglas',
    food_pairing: 'Geroosterde pecannoten, paddenstoelen risotto, pompoensoep',
    curator_quote: 'Heerlijk aards en nootachtig. Een ondergewaardeerde bierstijl die in de wintermaanden schittert.',
    tasting_notes: 'Hazelnoot, geroosterd brood, kastanjemeel, melkchocolade.',
    image_url: 'https://images.unsplash.com/photo-1584225064785-c62a8b43d148?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Aards en Rijk aan Smaak</h2>
<p>Walhalla uit Amsterdam Noord brouwde deze Brown Ale met geroosterde hazelnoten en speciale Brown Malt. Lichtzoet en toch doordrinkbaar.</p>`
  },
  {
    day: 23,
    unlock_date: '2026-12-23',
    name: 'Pre-Kerst Champagne Brut Bier',
    brewery: 'Brouwerij Bosteels / Malheur Collab',
    style: 'Bière Brut / Champagnebier',
    abv: 10.0,
    ibu: 18,
    ebc: 8,
    serving_temp: '5 - 7 °C',
    glass_type: 'Champagneflûte',
    food_pairing: 'Oesters, gerookte zalm canapés, kaviaar, sushi',
    curator_quote: 'Morgen is het kerstavond! Vandaag knallen we de kurk eraf met een mousserend, kurkdroog Brut bier.',
    tasting_notes: 'Witte druiven, appel, droge brioche, champagne-achtige pareling.',
    image_url: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Bubbels voor de Feestdagen</h2>
<p>De dag voor kerstavond verdient extra feestelijkheid. Dit bier heeft na de gisting het 'remuage' en 'dégorgement' proces ondergaan zoals bij echte champagne. Zeer verfijnd en mousserend.</p>`
  },
  {
    day: 24,
    unlock_date: '2026-12-24',
    name: 'Egel Grand Prestige Kerst Grand Cru',
    brewery: 'Brouwerij De Egel & Chris Jager Special Reserve',
    style: 'Vintage Quadrupel 2026 (Cognac & Vanille BA)',
    abv: 12.0,
    ibu: 36,
    ebc: 130,
    serving_temp: '13 - 16 °C',
    glass_type: 'Luxe Bolglas / Snifter',
    food_pairing: 'Het complete kerstdiner! Hertenbiefstuk, pure truffeltaart, kerstkransjes, topkaasplank',
    curator_quote: 'DE GROTE FINALE! Dag 24. Het kroonjuweel van de Egel Bier Adventbox. Een jaar lang gerijpt op eikenhouten cognacvaten. Zalig Kerstfeest!',
    tasting_notes: 'Cognac, eikenhout, vanille, chocoladetruffels, gedroogde vijgen, kandijsuiker en zijdezachte afdronk.',
    image_url: 'https://images.unsplash.com/photo-1518176258639-9be8b779a28a?w=800&auto=format&fit=crop&q=80',
    description: `<h2>Het Kroonjuweel van de Adventbox: Dag 24</h2>
<p>Het is Kerstavond! 24 dagen lang hebben we samen een ontdekkingsreis gemaakt door de rijke wereld van het ambachtelijke bier. Vandaag bereiken we het absolute hoogtepunt met de <strong>Egel Grand Prestige Kerst Grand Cru</strong>.</p>
<blockquote>"Dit bier is het ultieme resultaat van passie voor het brouwersambacht. Schenk het in je allermooiste glas, omring je met dierbaren en geniet van een onvergetelijke kerstavond." — Chris Jager (Bierista)</blockquote>
<p>Dank aan alle proevers van de community voor jullie fantastische reviews, discussies en scores gedurende deze 24 dagen. Proost op een gezegend en smaakvol Kerstfeest!</p>`
  }
];

async function seed() {
  console.log('🚀 Starten van PocketBase Seeding voor Egel Bier Adventbox...');

  try {
    // 1. Authenticate superuser
    console.log('🔑 Inloggen als PocketBase Superuser...');
    try {
      await pb.collection('_superusers').authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASS);
    } catch {
      // Fallback for older pb versions
      await (pb as any).admins.authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASS);
    }
    console.log('✅ Superuser succesvol ingelogd.');

    // 2. Setup / Verify Collections
    console.log('📦 Controleren en aanmaken van Collections...');

    // 2.1 Update 'users' collection to ensure 'role' and 'name' fields exist, and set invite-only rules
    try {
      const usersCol = await pb.collections.getOne('users');
      let fields = (usersCol as any).fields || (usersCol as any).schema || [];
      const hasRole = fields.some((f: any) => f.name === 'role');
      if (!hasRole) {
        fields.push({
          name: 'role',
          type: 'text',
          required: false,
          presentable: false,
        });
      }
      await pb.collections.update('users', {
        fields,
        createRule: '@request.auth.role = "admin"', // Only admins can create users!
        listRule: '@request.auth.role = "admin"',   // Only admins can list all users
      } as any);
      console.log('✅ Users collection bijgewerkt met invite-only regels.');
    } catch (err: any) {
      console.warn('⚠️ Users schema check:', err.message);
    }

    // 2.2 Create 'beers' collection if not exists
    let beersCollection;
    try {
      beersCollection = await pb.collections.getOne('beers');
      console.log('ℹ️ Beers collection bestaat al.');
    } catch {
      console.log('✨ Aanmaken van beers collection...');
      beersCollection = await pb.collections.create({
        name: 'beers',
        type: 'base',
        fields: [
          { name: 'day', type: 'number', required: true },
          { name: 'unlock_date', type: 'text', required: true },
          { name: 'name', type: 'text', required: true },
          { name: 'brewery', type: 'text', required: true },
          { name: 'style', type: 'text', required: true },
          { name: 'abv', type: 'number', required: true },
          { name: 'ibu', type: 'number', required: false },
          { name: 'ebc', type: 'number', required: false },
          { name: 'serving_temp', type: 'text', required: false },
          { name: 'glass_type', type: 'text', required: false },
          { name: 'food_pairing', type: 'text', required: false },
          { name: 'curator_quote', type: 'text', required: false },
          { name: 'tasting_notes', type: 'text', required: false },
          { name: 'image_url', type: 'text', required: false },
          { name: 'description', type: 'editor', required: false },
        ],
        listRule: '', // Publicly readable
        viewRule: '', // Publicly viewable
        createRule: '@request.auth.role = "admin" || @request.auth.id != ""',
        updateRule: '@request.auth.role = "admin"',
        deleteRule: '@request.auth.role = "admin"',
      } as any);
      console.log('✅ Beers collection succesvol aangemaakt.');
    }

    // 2.3 Create 'reviews' collection if not exists
    try {
      await pb.collections.getOne('reviews');
      console.log('ℹ️ Reviews collection bestaat al.');
    } catch {
      console.log('✨ Aanmaken van reviews collection...');
      await pb.collections.create({
        name: 'reviews',
        type: 'base',
        fields: [
          {
            name: 'beer',
            type: 'relation',
            required: true,
            collectionId: beersCollection.id,
            cascadeDelete: true,
            maxSelect: 1,
          },
          {
            name: 'user',
            type: 'relation',
            required: true,
            collectionId: '_pb_users_auth_',
            cascadeDelete: true,
            maxSelect: 1,
          },
          { name: 'userName', type: 'text', required: true },
          { name: 'userAvatar', type: 'text', required: false },
          { name: 'score', type: 'number', required: true, min: 0, max: 10 },
          { name: 'comment', type: 'text', required: false },
          { name: 'taste_aroma', type: 'text', required: false },
        ],
        listRule: '', // Publicly readable
        viewRule: '',
        createRule: '@request.auth.id != ""',
        updateRule: '@request.auth.id = user.id || @request.auth.role = "admin"',
        deleteRule: '@request.auth.id = user.id || @request.auth.role = "admin"',
      } as any);
      console.log('✅ Reviews collection succesvol aangemaakt.');
    }

    // 3. Create Demo Users
    console.log('👤 Aanmaken / updaten van demo gebruikers...');

    // Chris Jager (Bierista / Admin)
    let chrisUser;
    try {
      chrisUser = await pb.collection('users').getFirstListItem('email="chris@egelbier.nl"');
      console.log('ℹ️ Chris Jager (Admin) bestaat al.');
    } catch {
      chrisUser = await pb.collection('users').create({
        email: 'chris@egelbier.nl',
        password: 'AdventEgel2026!',
        passwordConfirm: 'AdventEgel2026!',
        name: 'Chris Jager (Bierista)',
        role: 'admin',
      });
      console.log('✅ Admin gebruiker Chris Jager aangemaakt.');
    }

    // Tom Proever (Regular User)
    let tomUser;
    try {
      tomUser = await pb.collection('users').getFirstListItem('email="proever@egelbier.nl"');
      console.log('ℹ️ Proever Tom bestaat al.');
    } catch {
      tomUser = await pb.collection('users').create({
        email: 'proever@egelbier.nl',
        password: 'AdventEgel2026!',
        passwordConfirm: 'AdventEgel2026!',
        name: 'Tom Proever',
        role: 'user',
      });
      console.log('✅ Demo gebruiker Tom Proever aangemaakt.');
    }

    // Emma Smaakmaker (Regular User)
    let emmaUser;
    try {
      emmaUser = await pb.collection('users').getFirstListItem('email="emma@egelbier.nl"');
    } catch {
      emmaUser = await pb.collection('users').create({
        email: 'emma@egelbier.nl',
        password: 'AdventEgel2026!',
        passwordConfirm: 'AdventEgel2026!',
        name: 'Emma Smaakmaker',
        role: 'user',
      });
    }

    // 4. Seed all 24 Beers
    console.log('🍻 Seeden van de 24 advent bieren...');
    const createdBeerRecords: any[] = [];

    for (const beer of BEERS_DATA) {
      let existingRecord;
      try {
        existingRecord = await pb.collection('beers').getFirstListItem(`day=${beer.day}`);
      } catch {
        existingRecord = null;
      }

      if (existingRecord) {
        const updated = await pb.collection('beers').update(existingRecord.id, beer);
        createdBeerRecords.push(updated);
        console.log(`🔄 Dag ${beer.day}: "${beer.name}" bijgewerkt.`);
      } else {
        const created = await pb.collection('beers').create(beer);
        createdBeerRecords.push(created);
        console.log(`✨ Dag ${beer.day}: "${beer.name}" aangemaakt.`);
      }
    }

    // 5. Seed sample reviews for the first few days to demonstrate community ratings
    console.log('⭐ Seeden van voorbeeld community reviews...');
    if (createdBeerRecords.length > 0) {
      // Day 1 reviews
      const day1Beer = createdBeerRecords.find((b) => b.day === 1);
      if (day1Beer) {
        const sampleReviews = [
          {
            beer: day1Beer.id,
            user: tomUser.id,
            userName: 'Tom Proever',
            score: 8.5,
            comment: 'Fantastische opening van de kalender! De kruiden zijn subtiel aanwezig en overheersen niet. Mooie schuimkraag.',
            taste_aroma: 'Kruidig, Banaan, Warm',
          },
          {
            beer: day1Beer.id,
            user: emmaUser.id,
            userName: 'Emma Smaakmaker',
            score: 9.0,
            comment: 'Wauw, wat een heerlijke tripel. Precies wat je wilt op een koude winteravond bij de kerstboom.',
            taste_aroma: 'Sinaasappelschil, Honing',
          },
        ];

        for (const rev of sampleReviews) {
          try {
            const existing = await pb.collection('reviews').getFirstListItem(`beer="${rev.beer}" && user="${rev.user}"`);
            if (!existing) {
              await pb.collection('reviews').create(rev);
            }
          } catch {
            await pb.collection('reviews').create(rev);
          }
        }
      }

      // Day 2 reviews
      const day2Beer = createdBeerRecords.find((b) => b.day === 2);
      if (day2Beer) {
        const rev2 = {
          beer: day2Beer.id,
          user: emmaUser.id,
          userName: 'Emma Smaakmaker',
          score: 8.0,
          comment: 'Lekker fris blond bier na de zware tripel van gisteren. Zeer geslaagde collab!',
          taste_aroma: 'Fruitig, Moutig',
        };
        try {
          const existing = await pb.collection('reviews').getFirstListItem(`beer="${rev2.beer}" && user="${rev2.user}"`);
          if (!existing) {
            await pb.collection('reviews').create(rev2);
          }
        } catch {
          await pb.collection('reviews').create(rev2);
        }
      }
    }

    console.log('🎉 Seeding succesvol voltooid! Alle 24 bieren, demo accounts en data staan klaar.');
  } catch (err: any) {
    console.error('❌ Fout tijdens seeden:', err);
    process.exit(1);
  }
}

seed();
