/*
 * Registre central dels accessos de Bicipark.
 *
 * Aquest fitxer només defineix enllaços. No importa codi dels mòduls.
 *
 * enabled: true
 *   La targeta té un botó per obrir el mòdul.
 *
 * enabled: false
 *   La targeta es mostra com a properament disponible.
 *
 * Pots canviar els href sense tocar app.js.
 */

export const moduleCategories = [
  {
    id: "all",
    label: "Tot"
  },
  {
    id: "map",
    label: "Mapa"
  },
  {
    id: "routes",
    label: "Rutes"
  },
  {
    id: "missions",
    label: "Missions"
  },
  {
    id: "games",
    label: "Jocs"
  }
];

export const biciparkModules = [
  {
    id: "main-map",
    category: "map",
    title: "Mapa i aparcaments",
    description:
      "Consulta aparcaments, carrils bici, punts d'interès i serveis ciclistes.",
    href: "../index.html",
    icon: "🗺️",
    status: "Principal",
    statusType: "default",
    tags: ["Aparcaments", "Carrils bici", "POI"],
    enabled: true
  },
  {
    id: "routes",
    category: "routes",
    title: "Rutes ciclistes",
    description:
      "Descobreix rutes, dificultat, distància, desnivell i informació pràctica.",
    href: "../route-explorer/catalog.html",
    icon: "🚴",
    status: "Disponible",
    statusType: "default",
    tags: ["Carretera", "BTT", "Desnivell", "Preferides"],
    enabled: true
  },
  {
    id: "missions",
    category: "missions",
    title: "Missions",
    description:
      "Completa recorreguts, arriba als checkpoints i acumula recompenses.",
    href: "../missions.html",
    icon: "🎯",
    status: "Disponible",
    statusType: "default",
    tags: ["GPS", "Checkpoints", "Punts"],
    enabled: true
  },
  {
    id: "surprise-missions",
    category: "missions",
    title: "Missions sorpresa",
    description:
      "Accepta un repte inesperat i descobreix una nova zona sobre la marxa.",
    href: "../missions-sorpresa.html",
    icon: "🎁",
    status: "Experimental",
    statusType: "development",
    tags: ["Sorpresa", "Exploració", "Reptes"],
    enabled: true
  },
  {
    id: "map-game",
    category: "games",
    title: "On és això?",
    description:
      "Observa una imatge, marca una ubicació i aconsegueix punts per proximitat.",
    href: "../map-game/",
    icon: "📍",
    status: "Prototip",
    statusType: "development",
    tags: ["Imatges", "Mapa", "Precisió"],
    enabled: true
  },
  {
    id: "drag-map-game",
    category: "games",
    title: "Arrossega el lloc",
    description:
      "Arrossega un nom o una fotografia al mapa. La precisió i la rapidesa puntuen.",
    href: "../drag-map-game/",
    icon: "🧩",
    status: "Nou",
    statusType: "new",
    tags: ["Drag & drop", "Temporitzador", "Puntuació"],
    enabled: true
  },
  {
    id: "tour-2026",
    category: "routes",
    title: "Tour de France 2026",
    description:
      "Consulta les 21 etapes oficials i les geometries GPX disponibles i validades.",
    href: "../tour-2026/",
    icon: "🟨",
    status: "Nou",
    statusType: "new",
    tags: ["21 etapes", "GPX", "Tour 2026"],
    enabled: true
  },
  {
    id: "route-explorer",
    category: "routes",
    title: "Explorador de rutes",
    description:
      "Descobreix rutes progressivament segons la regió, el zoom, la modalitat i la dificultat.",
    href: "../route-explorer/",
    icon: "🧭",
    status: "Nou",
    statusType: "new",
    tags: ["Zoom progressiu", "Regions", "GeoJSON i GPX"],
    enabled: true
  },
  {
    id: "joc-3clics",
    category: "games",
    title: "El joc dels 3 clics",
    description:
      "Troba monuments i llocs al mapa amb un màxim de tres intents.",
    href: "../joc-3clics.html",
    icon: "🌍",
    status: "Disponible",
    statusType: "default",
    tags: ["Geografia", "Mapa", "3 intents"],
    enabled: true
  },
  {
    id: "bike-cannon",
    category: "games",
    title: "Bike Cannon",
    description:
      "Un prototip experimental: ajusta l'angle i la potència i llança la bicicleta.",
    href: "../modules/bike-cannon/",
    icon: "🚀",
    status: "Prototip",
    statusType: "development",
    tags: ["Arcade", "Llançament", "Experimental"],
    enabled: true
  },
  {
    id: "geo-sprint",
    category: "games",
    title: "GeoSprint · Volta al món",
    description:
      "Cinc ciutats de cinc continents: encerta on són, guanya punts i viatja pel planeta amb el mapa.",
    href: "../geo-sprint/",
    icon: "🌍",
    status: "Prototip jugable",
    statusType: "development",
    tags: ["Món", "Geografia", "5 rondes", "CA · ES · EN · FR"],
    enabled: true
  },
  {
    id: "zombiepedal",
    category: "games",
    title: "ZombiePedal · Arcade City",
    description: "Arcade urbà pixel-art en tres carrils: vehicles, zombis amb habilitats, salts, turbo, escuts i combos. Quatre districtes o supervivència infinita.",
    href: "../zombiepedal/",
    icon: "🧟",
    status: "Nou arcade",
    statusType: "new",
    tags: ["Pixel-art", "3 carrils", "Onades", "Turbo", "Reptes"],
    enabled: true
  },
  {
    id: "snowbike-downhill",
    category: "games",
    title: "SnowBike Downhill · Descens alpí",
    description:
      "Competeix en quatre proves de descens amb una bicicleta d'esquí. Porta l'eslàlom al límit, esquiva animals que creuen la pista i bat el cronòmetre.",
    href: "../snowbike-downhill/",
    icon: "⛷️",
    status: "Nou joc",
    statusType: "new",
    tags: ["Descens", "Arcade", "Esquí", "Animals", "Contrarellotge", "4 pistes"],
    enabled: true
  },
  {
    id: "bike-parking-puzzle",
    category: "games",
    title: "BiciPark Puzzle · Aparca-les!",
    description:
      "Dotze nivells de lògica en quatre capítols: mou bicicletes, allibera passadissos i aparca-les amb moviments limitats. Pistes reals i desfés!",
    href: "../bike-parking-puzzle/",
    icon: "🧩",
    status: "Nou joc",
    statusType: "new",
    tags: ["Lògica", "Aparcament", "Bicicletes", "12 nivells", "Estratègia"],
    enabled: true
  },
  {
    id: "block-ride-lab",
    category: "games",
    title: "Block Ride Lab · 4 demos",
    description: "Quatre proves originals de bicicletes i peces geomètriques: Pedal Blocks, CargoBike Puzzle, Block Rider i Pedal Beat.",
    href: "../block-ride-lab/",
    icon: "🧱",
    status: "Demos jugables",
    statusType: "development",
    tags: ["Peces", "Lògica", "Ritme", "Plataformes", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-blocks",
    category: "games",
    title: "Pedal Blocks",
    description: "Completa files de peces geomètriques des de la bicicleta. A mesura que avances, tens menys temps per construir.",
    href: "../block-ride-lab/?demo=blocks",
    icon: "🧩",
    status: "Nou joc",
    statusType: "new",
    tags: ["Peces", "Estratègia", "Construcció", "Mòbil"],
    enabled: true
  },
  {
    id: "cargo-bike-puzzle",
    category: "games",
    title: "CargoBike Puzzle",
    description: "Recull quatre paquets, encaixa’ls i reparteix el pes abans de fer l’entrega.",
    href: "../block-ride-lab/?demo=cargo",
    icon: "📦",
    status: "Nou joc",
    statusType: "new",
    tags: ["Lògica", "Repartiment", "Càrrega", "Mòbil"],
    enabled: true
  },
  {
    id: "block-rider",
    category: "games",
    title: "Block Rider",
    description: "Pedala per una pista suspesa, construeix ponts, salta i arriba a la meta.",
    href: "../block-ride-lab/?demo=rider",
    icon: "🌉",
    status: "Nou joc",
    statusType: "new",
    tags: ["Plataformes", "Acrobàcies", "Ponts", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-beat",
    category: "games",
    title: "Pedal Beat",
    description: "Canvia de carril al ritme, encadena combos i aconsegueix medalles de precisió.",
    href: "../block-ride-lab/?demo=beat",
    icon: "🎵",
    status: "Nou joc",
    statusType: "new",
    tags: ["Ritme", "Reflexos", "Combos", "Mòbil"],
    enabled: true
  },
  {
    id: "retro-world",
    category: "games",
    title: "Retro World · Sala de recreatives",
    description: "Deu recreatives amb modes arcade renovats, rècords, monedes i pintures desbloquejables.",
    href: "../retro-world/",
    icon: "🕹️",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Col·lecció", "Progressió", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-maze",
    category: "games",
    title: "Bike Maze · Laberint urbà",
    description: "Laberints nous, encàrrecs, rivals i estacions que aturen els perseguidors.",
    href: "../retro-world/?game=maze",
    icon: "🚲",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Laberint", "Reflexos", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-cross",
    category: "games",
    title: "Bike Cross · Cruïlles urbanes",
    description: "Travessa carrers amb trànsit i semàfors, i arriba als refugis.",
    href: "../retro-world/?game=cross",
    icon: "🚦",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Trànsit", "Reflexos", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-horizon",
    category: "games",
    title: "Pedal Horizon · Carretera panoràmica",
    description: "Tria la costa o la muntanya, canvia de marxa i supera controls de temps.",
    href: "../retro-world/?game=horizon",
    icon: "🌅",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Curses", "Carretera", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-tower",
    category: "games",
    title: "Bike Tower · Plataformes verticals",
    description: "Salta entre rampes i plataformes suspeses; recull eines fins al terrat.",
    href: "../retro-world/?game=tower",
    icon: "🏗️",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Plataformes", "Salts", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-polo",
    category: "games",
    title: "Bike Polo Arena · Esport 2 contra 2",
    description: "Colpeja la pilota en bicicleta, coopera amb un company i marca gols contra dos rivals.",
    href: "../retro-world/?game=polo",
    icon: "🏑",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Esports", "Equip", "Mòbil"],
    enabled: true
  },
  {
    id: "bmx-duel",
    category: "games",
    title: "BMX Duel · Acrobàcies cara a cara",
    description: "Competeix en temps real contra un rival: salts, girs i aterratges nets.",
    href: "../retro-world/?game=duel",
    icon: "⚡",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "BMX", "Trucs", "Mòbil"],
    enabled: true
  },
  {
    id: "cosmic-evolution",
    category: "games",
    title: "Cosmic Pedal Evolution · Expedició orbital",
    description: "Rescata balises, dispara contra onades de drons i supera el guardià orbital.",
    href: "../retro-world/?game=cosmic",
    icon: "🪐",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Espai", "Rescat", "Mòbil"],
    enabled: true
  },
  {
    id: "gravity-bike",
    category: "games",
    title: "Gravity Bike · Física espacial",
    description: "Pilota en totes direccions, recupera peces i torna a la base amb inèrcia.",
    href: "../retro-world/?game=gravity",
    icon: "☄️",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Espai", "Física", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-blocks-evolution",
    category: "games",
    title: "Pedal Blocks Evolution · Enginyeria ciclista",
    description: "Gira i diposita peces de càrrega que cauen; completa fileres per preparar enviaments.",
    href: "../retro-world/?game=blocks",
    icon: "🧱",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Lògica", "Construcció", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-beat-festival",
    category: "games",
    title: "Pedal Beat Festival · Ritme sobre rodes",
    description: "Segueix les notes de quatre carrils i encadena combos amb el ritme.",
    href: "../retro-world/?game=beat",
    icon: "🎵",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Ritme", "Combos", "Mòbil"],
    enabled: true
  },
  {
    id: "velo-express",
    category: "games",
    title: "Velo Express · Missatgeria urbana",
    description: "Tres barris, entregues urgents, vehicles en moviment i tallers per reparar la bici.",
    href: "../retro-arcade/?game=express",
    icon: "🚲",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "Repartiment", "Reflexos", "Mòbil"],
    enabled: true
  },
  {
    id: "bmx-flow",
    category: "games",
    title: "BMX Flow · Circuit de terra",
    description: "Tres circuits de terra amb desplaçament vertical, obstacles, salts, rivals i turbo.",
    href: "../retro-arcade/?game=bmx",
    icon: "🏁",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "BMX", "Curses", "Salts", "Mòbil"],
    enabled: true
  },
  {
    id: "ridge-rush",
    category: "games",
    title: "Ridge Rush · Descens MTB",
    description: "Tres descensos de muntanya, tres rivals, portes i tallers de reparació.",
    href: "../retro-arcade/?game=ridge",
    icon: "⛰️",
    status: "Arcade renovat",
    statusType: "new",
    tags: ["Arcade", "MTB", "Velocitat", "Descens", "Mòbil"],
    enabled: true
  },
  {
    id: "fruit-sprint",
    category: "games",
    title: "Fruit Sprint · Avituallament fresc",
    description: "Talla fruita abans que caigui; omple cistelles per als ciclistes i evita les peces metàl·liques.",
    href: "../retro-arcade/?game=fruit",
    icon: "🍓",
    status: "Nou arcade",
    statusType: "new",
    tags: ["Arcade", "Reflexos", "Combos", "Fruita", "Mòbil"],
    enabled: true
  },
  {
    id: "vol-a-pedal",
    category: "games",
    title: "Vol a pedal · Bici i parapent",
    description: "Pedala, obre la vela i travessa dotze barrancs en tres etapes.",
    href: "../vol-a-pedal/",
    icon: "🪂",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Parapent", "Arcade", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-convoy",
    category: "games",
    title: "Pedal Convoy · Puzle de rescat",
    description: "Guia una caravana de ciclistes fins a un BiciPark segur. Construeix ponts, rampes i desviaments amb recursos limitats en vuit nivells.",
    href: "../pedal-convoy/",
    icon: "🚲",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Puzle", "Estratègia", "Arcade", "Mòbil"],
    enabled: true
  },
  {
    id: "arcade-target",
    category: "games",
    title: "Target Rush · Shooter clàssic",
    description: "Apunta a les dianes mecàniques, esquiva les senyals de seguretat i completa tres rondes.",
    href: "../arcade-classics/?game=target",
    icon: "◎",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Arcade", "Mòbil", "Reflexos"],
    enabled: true
  },
  {
    id: "arcade-pinball",
    category: "games",
    title: "Wheelball · Pinball",
    description: "Flippers, bumpers i bonus en una taula de pinball ciclista.",
    href: "../arcade-classics/?game=pinball",
    icon: "◉",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Arcade", "Mòbil", "Reflexos"],
    enabled: true
  },
  {
    id: "arcade-volley",
    category: "games",
    title: "Park Volley · Voleibol",
    description: "Serveix, salta i remata contra el rival en una pista de platja.",
    href: "../arcade-classics/?game=volley",
    icon: "◌",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Arcade", "Mòbil", "Reflexos"],
    enabled: true
  },
  {
    id: "arcade-karate",
    category: "games",
    title: "Dojo Circuit · Karate",
    description: "Combat esportiu arcade amb bloqueig, resistència i punts.",
    href: "../arcade-classics/?game=karate",
    icon: "◇",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Arcade", "Mòbil", "Reflexos"],
    enabled: true
  },
  {
    id: "neon-pursuit",
    category: "games",
    title: "Neon Pursuit · Shooter ciclista",
    description: "Recorre un corredor futurista, dispara energia als drons, esquiva obstacles i supera tres caps finals.",
    href: "../neon-pursuit/",
    icon: "⚡",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Shooter", "Arcade", "Neó", "Mòbil"],
    enabled: true
  },
  {
    id: "nyc-courier",
    category: "games",
    title: "NYC Courier · Missatger urbà",
    description: "Recorre una Nova York estilitzada en bicicleta, recull i entrega sis paquets, evita taxis i respecta els vianants.",
    href: "../nyc-courier/",
    icon: "🚕",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Ciutat", "Arcade", "Missatgeria", "Mòbil"],
    enabled: true
  },
  {
    id: "penguin-pedal",
    category: "games",
    title: "Penguin Pedal · Vol sobre gel",
    description: "Llança el pingüí ciclista per tres circuits, supera reptes, desbloqueja bicicletes i competeix per la màxima distància.",
    href: "../penguin-pedal/",
    icon: "🐧",
    status: "Nou arcade",
    statusType: "new",
    tags: ["Arcade", "Distància", "Gel", "Mòbil"],
    enabled: true
  },
  {
    id: "pedal-estellar",
    category: "games",
    title: "Pedal Estel·lar · L’aventura de Nura",
    description: "Pedala, salta i vola per tres escenaris nocturns. Recull fragments de llum i encén el portal d’aurora.",
    href: "../pedal-estellar/",
    icon: "✨",
    status: "Demo arcade",
    statusType: "new",
    tags: ["Aventura", "Arcade", "Vol", "Mòbil"],
    enabled: true
  },
  {
    id: "cosmic-pedal",
    category: "games",
    title: "Cosmic Pedal · Defensa orbital",
    description: "Pilota una bicicleta orbital: derrota drons amb trajectòries diferents, recull càpsules, activa la Polswave i supera caps de sector.",
    href: "../cosmic-pedal/",
    icon: "🪐",
    status: "Nou arcade",
    statusType: "new",
    tags: ["Espai", "Arcade", "Onades", "Reflexos", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-adventure",
    category: "games",
    title: "Pedal Quest · Aventura arcade",
    description: "Crea el teu personatge, recull la bicicleta, explora tres mons amb rampes i obstacles i passa pel taller per reparar-la o millorar-la.",
    href: "../bike-adventure/",
    icon: "🌄",
    status: "Nou joc",
    statusType: "new",
    tags: ["Aventura", "Arcade", "Personatges", "Salts", "Taller", "Mòbil"],
    enabled: true
  },
  {
    id: "bike-battle",
    category: "games",
    title: "Bike Battle · Duel de bicicletes",
    description: "Enfronta't a un rival controlat per l'ordinador. Mou la bici, ajusta l'angle i la potència i encerta amb la trajectòria del projectil.",
    href: "../bike-battle/",
    icon: "🎯",
    status: "Nou joc",
    statusType: "new",
    tags: ["Duel", "Estratègia", "Física", "CA · ES · EN · FR"],
    enabled: true
  },
  {
    id: "roda-rumble",
    category: "games",
    title: "RodaRumble · Destrueix les torres",
    description:
      "Apunta una llançadora, dispara rodes i fes caure estructures de fusta, vidre i acer. Deu nivells de física i explosions!",
    href: "../roda-rumble/",
    icon: "💥",
    status: "Nou joc",
    statusType: "new",
    tags: ["Demolició", "Arcade", "Física", "10 nivells", "Puzle"],
    enabled: true
  },
  {
    id: "bike-jump-ride",
    category: "games",
    title: "BikeJump Ride · Circuit principal",
    description:
      "Condueix la bicicleta per un recorregut continu de 1,2 km amb quatre rampes, barrancs, anelles, punts de control i meta.",
    href: "../bike-jump-ride/",
    icon: "🚵",
    status: "Destacat",
    statusType: "new",
    tags: ["Conducció", "Salt", "Circuit", "Muntanya", "Arcade"],
    enabled: true
  },
  {
    id: "bike-jump",
    category: "games",
    title: "BikeJump clàssic · Salts",
    description:
      "Versió original: tres salts de precisió, control de l'equilibri i aterratges.",
    href: "../bike-jump/",
    icon: "🚵",
    status: "Clàssic",
    statusType: "development",
    tags: ["Arcade", "Salt", "3 intents"],
    enabled: true
  }
];



