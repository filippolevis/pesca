/* Dati di base: spot, specie, tecniche, bersagli, attrezzatura ideale */
const SPOTS=[
 ['Trieste, Barcola','Friuli Venezia Giulia',45.675,13.735,240,'r'],
 ['Grado','Friuli Venezia Giulia',45.670,13.390,180,'s'],
 ['Lignano Sabbiadoro','Friuli Venezia Giulia',45.660,13.130,170,'s'],
 ['Caorle','Veneto',45.590,12.890,150,'m'],
 ['Jesolo','Veneto',45.490,12.650,140,'s'],
 ['Venezia, Lido e dighe','Veneto',45.400,12.370,120,'m'],
 ['Chioggia, Sottomarina','Veneto',45.200,12.310,100,'m'],
 ['Rosolina Mare','Veneto',45.100,12.330,90,'s'],
 ['Porto Garibaldi','Emilia-Romagna',44.680,12.250,90,'m'],
 ['Marina di Ravenna','Emilia-Romagna',44.490,12.290,80,'m'],
 ['Cesenatico','Emilia-Romagna',44.200,12.410,60,'m'],
 ['Rimini','Emilia-Romagna',44.070,12.580,55,'m'],
 ['Pesaro, San Bartolo','Marche',43.920,12.910,40,'r'],
 ['Fano','Marche',43.850,13.020,45,'m'],
 ['Senigallia','Marche',43.720,13.220,45,'s'],
 ['Ancona, Passetto','Marche',43.620,13.530,50,'r'],
 ['Portonovo, Conero','Marche',43.560,13.600,60,'r'],
 ['Numana e Sirolo','Marche',43.500,13.630,80,'m'],
 ['Porto San Giorgio','Marche',43.180,13.800,80,'m'],
 ['San Benedetto del Tronto','Marche',42.950,13.890,80,'m'],
 ['Giulianova','Abruzzo',42.750,13.970,75,'m'],
 ['Pescara','Abruzzo',42.470,14.220,60,'m'],
 ['Costa dei Trabocchi','Abruzzo',42.250,14.500,50,'r'],
 ['Vasto, Punta Penna','Abruzzo',42.170,14.710,40,'r'],
 ['Termoli','Molise',42.000,15.000,30,'m'],
 ['Lesina Marina','Puglia',41.920,15.400,10,'s'],
 ['Peschici','Puglia',41.950,16.020,0,'r'],
 ['Vieste','Puglia',41.880,16.180,80,'r'],
 ['Mattinata','Puglia',41.700,16.060,140,'r'],
 ['Manfredonia, Siponto','Puglia',41.610,15.900,150,'s'],
 ['Margherita di Savoia','Puglia',41.380,16.130,40,'s'],
 ['Barletta','Puglia',41.320,16.290,30,'m'],
 ['Trani','Puglia',41.280,16.420,30,'r'],
 ['Molfetta','Puglia',41.210,16.600,30,'r'],
 ['Bari','Puglia',41.130,16.880,30,'r'],
 ['Polignano a Mare','Puglia',41.000,17.220,50,'r'],
 ['Monopoli','Puglia',40.950,17.300,50,'r'],
 ['Torre Canne','Puglia',40.830,17.470,50,'m'],
 ['Torre Guaceto','Puglia',40.720,17.800,40,'r'],
 ['Brindisi','Puglia',40.650,17.980,45,'m'],
 ['Otranto, San Foca','Puglia',40.150,18.490,80,'r'],
 ['Pirano','Slovenia e Croazia',45.530,13.570,250,'r'],
 ['Umago','Slovenia e Croazia',45.430,13.520,270,'r'],
 ['Rovigno','Slovenia e Croazia',45.080,13.630,260,'r'],
 ['Pola','Slovenia e Croazia',44.870,13.840,230,'r'],
 ['Zara','Slovenia e Croazia',44.110,15.230,240,'r'],
 ['Spalato','Slovenia e Croazia',43.500,16.440,190,'r'],
 ['Makarska','Slovenia e Croazia',43.290,17.020,220,'r'],
 ['Dubrovnik','Slovenia e Croazia',42.640,18.100,220,'r']
].map(a=>({id:a[0],n:a[0],r:a[1],lat:a[2],lon:a[3],f:a[4],b:a[5]}));

const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const SP={
 spigola:{n:'Spigola',m:[10,11,12,1,2,3,4,5],t:[9,24],o:[12,19],x:'Scaduta di mareggiata, acqua bianca, foci dopo la pioggia. Alba, tramonto e notte.'},
 serra:{n:'Pesce serra',m:[6,7,8,9,10,11],t:[16,28],o:[18,25],x:'Cacce in superficie su sardine e acciughe. Terminale rinforzato o cavetto.'},
 orata:{n:'Orata',m:[4,5,6,7,8,9,10,11],t:[13,27],o:[17,24],x:'Dopo la mareggiata su fondali misti; bibi, cannolicchio, granchio.'},
 sgombro:{n:'Sgombro',m:[4,5,6,7,8,9,10],t:[13,26],o:[16,22],x:'Branchi vicino a moli e scogliere; piccoli metal jig e sabiki.'},
 leccia:{n:'Leccia stella',m:[6,7,8,9,10],t:[18,28],o:[20,26],x:'Più comune dal Conero in giù; minnow e popper all\'alba.'},
 palamita:{n:'Palamita e tombarello',m:[8,9,10,11],t:[16,26],o:[18,23],x:'Mangianze veloci: metal jig 20-40 g lanciati lontano.'},
 sugarello:{n:'Sugarello',m:[5,6,7,8,9,10,11],t:[14,27],o:[17,24],x:'Moli illuminati di notte, piccoli artificiali e sabiki.'},
 mormora:{n:'Mormora',m:[5,6,7,8,9,10],t:[15,27],o:[18,24],x:'Spiagge sabbiose di notte, arenicola e coreano.'},
 ombrina:{n:'Ombrina',m:[5,6,7,8,9,10],t:[15,27],o:[18,24],x:'Foci e scogliere di notte con mare in scaduta.'},
 sogliola:{n:'Sogliola',m:[11,12,1,2,3,4],t:[7,18],o:[9,15],x:'Notti d\'inverno su sabbia, acqua un po\' torbida, ami piccoli e arenicola.'},
 sarago:{n:'Sarago',m:ALL,t:[10,26],o:[13,22],x:'Scogliere con risacca; cozza, pane, gamberetto.'},
 cefalo:{n:'Cefalo',m:ALL,t:[8,28],o:[12,24],x:'Porti e foci; pane e pastella con la bolognese.'},
 occhiata:{n:'Occhiata',m:[4,5,6,7,8,9,10],t:[14,27],o:[17,24],x:'Scogliere e moli con acqua limpida, pastura e galleggiante leggero.'},
 scorfano:{n:'Scorfano',m:ALL,t:[10,26],o:[12,22],x:'Massi e moli di notte; gommine a fondo.'},
 seppia:{n:'Seppia',m:[2,3,4,5,10,11],t:[10,21],o:[12,18],x:'Sotto costa in primavera per la riproduzione e in autunno. Acqua limpida.'},
 calamaro:{n:'Calamaro',m:[11,12,1,2,3],t:[9,18],o:[11,15],x:'Notti calme, meglio vicino alla luna piena e sotto le luci dei porti.'},
 lampuga:{n:'Lampuga',m:[8,9,10,11],t:[20,28],o:[22,26],x:'Sotto oggetti galleggianti, medio e basso Adriatico.'},
 dentice:{n:'Dentice',m:[4,5,6,7,8,9,10,11],t:[14,24],o:[16,22],x:'Secche rocciose di Conero, Gargano, Puglia e Croazia.'},
 pagello:{n:'Pagello',m:ALL,t:[11,24],o:[13,20],x:'Fondali misti 15-40 m; bolentino e piccoli jig.'},
 amia:{n:'Leccia amia',m:[5,6,7,8,9,10,11],t:[16,27],o:[19,25],x:'Foci, porti e moli lunghi; caccia cefali e aguglie. Esemplari da 5-15 kg, esca viva o grossi stickbait.'},
 alletterato:{n:'Alletterato',m:[7,8,9,10,11],t:[19,28],o:[21,26],x:'Mangianze veloci soprattutto nel medio e basso Adriatico e in Croazia; 2-6 kg.'},
 ricciola:{n:'Ricciola',m:[5,6,7,8,9,10,11],t:[16,27],o:[19,25],x:'Secche, relitti e punte con corrente: Conero, Gargano, Puglia, isole croate. Di solito 3-15 kg.'},
 tonno:{n:'Tonno rosso giovane',m:[6,7,8,9,10,11],t:[16,27],o:[19,24],x:'Branchi di tonnetti in mare aperto e sulle mangianze di acciughe. Pesca ricreativa regolamentata: serve l\'autorizzazione e c\'è una taglia minima (verifica le regole aggiornate); sotto misura si rilascia.'}
};

/* Tipi di esca per il confronto con la scatola dell'utente */
const TYPES={minnow:'Minnow',wtd:'Stickbait o walking the dog',popper:'Popper',jig:'Metal jig',slow:'Slow jig',inchiku:'Inchiku',gomma:'Gomma con testina',egi:'Totanara (egi)',piumetta:'Piumetta o ondulante',sabiki:'Sabiki',piombo:'Piombo',galleggiante:'Galleggiante'};

/* Profili di punteggio. w: onda ideale [min,max] m, wM: onda massima; wo/wx: vento ok/massimo kn; L: peso della luce; sc: bonus scaduta; mu: gradimento acqua torbida; bt: fondale (riva) */
/* it: esche con grammatura [min,max]; depth: il peso dipende dalla profondità e dalla deriva; when: calm|rough|night */
/* id: attrezzatura ideale */
const TECH={
 riva:[
  {id:'spin',n:'Spinning',w:[.4,1.3],wM:2.2,wo:14,wx:25,L:{tw:1,night:.55,day:.45},sc:1,mu:.6,bt:{r:1,m:1,s:.85},sp:['spigola','serra','sgombro','leccia','palamita','sugarello'],
   it:[{t:'minnow',n:'Minnow affondante 12-14 cm',g:[15,28],x:'Nella schiuma e nei canali tra gli scogli',when:'rough'},{t:'wtd',n:'Stickbait o walking the dog 10-13 cm',g:[12,22],x:'In superficie con mare calmo, all\'alba',when:'calm'},{t:'gomma',n:'Gomma 10-14 cm su testina',g:[7,21],x:'Lenta vicino al fondo, ottima in scaduta'},{t:'minnow',n:'Minnow floating 12-14 cm',g:[12,20],x:'Di notte a ridosso di foci e luci',when:'night'},{t:'jig',n:'Metal jig da lancio',g:[20,40],x:'Mangianze di serra, sgombri e palamite'}],
   ide:{len:[2.7,3.0],cw:[10,40],reel:[3000,4000],pe:[.8,1.2],lead:[.30,.40],x:'Canna ad azione di punta, mulinello con frizione fluida.'}},
  {id:'surf',n:'Surfcasting',w:[.4,1.6],wM:2.6,wo:15,wx:28,L:{tw:.9,night:1,day:.4},sc:1,mu:1,bt:{s:1,m:.75,r:.45},sp:['orata','spigola','mormora','ombrina','sogliola','sarago'],
   it:[{t:'piombo',n:'Piombo a piramide o con alette',g:[80,150],x:'Il minimo che tiene il fondo'},{t:'esca',n:'Arenicola e coreano',x:'Mormore, sogliole, spigole'},{t:'esca',n:'Bibi, cannolicchio, granchio',x:'Orate e spigole grandi'}],
   ide:{len:[4.2,4.5],cw:[100,200],reel:[5000,7000],pe:[.8,1.5],lead:[.50,.60],x:'Shock leader 0,50-0,60 per lanciare piombi pesanti; bobina conica.'}},
  {id:'bolo',n:'Bolognese e inglese',w:[0,.7],wM:1.5,wo:8,wx:18,L:{tw:1,night:.6,day:.65},sc:.3,mu:.5,bt:{r:1,m:1,s:.7},sp:['cefalo','sarago','occhiata','orata','sugarello','spigola'],
   it:[{t:'galleggiante',n:'Galleggiante',g:[2,8],x:'Il più leggero che l\'onda permette'},{t:'esca',n:'Pastura di sardina o formaggio',x:'Poca e costante'},{t:'esca',n:'Pane, cozza, gamberetto',x:'Cefali e saraghi'}],
   ide:{len:[5,7],cw:[5,20],reel:[2500,3000],pe:null,lead:[.14,.20],x:'Nylon 0,16-0,20 in bobina, terminale più sottile di 2-4 centesimi.'}},
  {id:'ledg',n:'Ledgering',w:[.1,.9],wM:1.6,wo:10,wx:20,L:{tw:1,night:.8,day:.6},sc:.6,mu:.7,bt:{s:1,m:.9,r:.6},sp:['orata','mormora','sarago','sogliola','spigola'],
   it:[{t:'piombo',n:'Piombo scorrevole',g:[20,60],x:'Su sabbia e fondali misti'},{t:'esca',n:'Coreano e arenicola',x:'Mormore e sogliole'},{t:'esca',n:'Gamberetto e cozza',x:'Saraghi e orate vicino ai massi'}],
   ide:{len:[3.6,3.9],cw:[30,100],reel:[4000,5000],pe:[.6,1],lead:[.20,.28],x:'Vetta sensibile per leggere le mangiate.'}},
  {id:'lrf',n:'Light rock fishing',w:[0,.4],wM:.9,wo:7,wx:14,L:{tw:1,night:.95,day:.45},sc:0,mu:.2,bt:{r:1,m:1,s:.5},sp:['sarago','sugarello','sgombro','scorfano','occhiata'],
   it:[{t:'gomma',n:'Gommine 1,5-3 pollici su testina',g:[1,5],x:'A fondo tra i massi'},{t:'jig',n:'Micro metal',g:[3,10],x:'Sugarelli e piccoli sgombri'}],
   ide:{len:[1.9,2.3],cw:[.5,7],reel:[1000,2000],pe:[.2,.4],lead:[.14,.20],x:'Canna con cima piena (solid tip) per le mangiate leggere.'}},
  {id:'egi',n:'Eging',w:[0,.5],wM:1,wo:8,wx:15,L:{tw:1,night:.9,day:.5},sc:0,mu:0,bt:{r:1,m:1,s:.8},sp:['seppia','calamaro'],
   it:[{t:'egi',n:'Totanara 2.5',g:[9,12],x:'Fondali di 1-3 m'},{t:'egi',n:'Totanara 3.0',g:[14,17],x:'La misura standard'},{t:'egi',n:'Totanara 3.5',g:[19,23],x:'Vento, corrente o fondali oltre 6 m',when:'rough'}],
   ide:{len:[2.4,2.6],cw:[8,25],reel:[2500,3000],pe:[.6,.8],lead:[.22,.26],x:'Canna da 8\'3"-8\'6" per totanare 2.5-3.5, frizione morbida.'}},
  {id:'rbig',n:'Spinning pesante',w:[0,1],wM:1.8,wo:12,wx:22,L:{tw:1,night:.25,day:.45},sc:.3,mu:.2,bt:{r:1,m:.9,s:.6},sp:['amia','alletterato','palamita','lampuga','ricciola','serra'],
   it:[{t:'wtd',n:'Stickbait 14-18 cm',g:[30,60],x:'Lecce amie e alletterati all\'alba',when:'calm'},{t:'popper',n:'Popper 12-16 cm',g:[30,60],x:'Per attirare dal fondo con mare mosso',when:'rough'},{t:'jig',n:'Metal jig da lancio',g:[40,80],x:'Mangianze lontane dai moli'},{t:'minnow',n:'Minnow affondante 14-16 cm',g:[30,50],x:'Foci e canali di porto'},{t:'esca',n:'Esca viva: cefalo o aguglia',x:'Lecce amie da moli e foci'}],
   ide:{len:[2.9,3.3],cw:[40,120],reel:[8000,10000],pe:[2,3],lead:[.60,.80],x:'Moli e punte profonde; serve un raffio o un guadino grande e un posto da cui salpare il pesce.'}}
 ],
 kayak:[
  {id:'traina',n:'Traina costiera',w:[0,.4],wM:.8,wo:8,wx:14,L:{tw:1,night:.2,day:.6},sc:.2,mu:.3,sp:['serra','spigola','leccia','palamita','sgombro','lampuga'],
   it:[{t:'minnow',n:'Minnow da traina 9-14 cm',g:[10,30],x:'2-3 nodi lungo scogliere e foci'},{t:'piumetta',n:'Piumetta o ondulante',g:[5,20],x:'Sgombri e palamite'}],
   ide:{len:[1.8,2.1],cw:[15,50],reel:[3000,4000],pe:[1,1.5],lead:[.40,.50],x:'Portacanne dietro al seggiolino; cavetto se ci sono serra.'}},
  {id:'jig',n:'Vertical e slow jigging',w:[0,.4],wM:.8,wo:8,wx:14,L:{tw:1,night:.2,day:.7},sc:0,mu:.4,sp:['dentice','pagello','sgombro','serra','palamita','leccia'],
   it:[{t:'slow',n:'Slow jig',g:[40,150],x:'Secche e cambi di fondale',depth:1},{t:'jig',n:'Vertical jig',g:[60,200],x:'Recupero veloce su relitti',depth:1},{t:'inchiku',n:'Inchiku',g:[40,120],x:'Pagelli e dentici sul fondo',depth:1}],
   ide:{len:[1.8,2.0],cw:[60,200],reel:[3000,4000],pe:[.8,1.2],lead:[.30,.40],x:'Un mulinello rotante piccolo è ancora meglio per lo slow pitch.'}},
  {id:'bolen',n:'Bolentino',w:[0,.4],wM:.8,wo:8,wx:14,L:{tw:.9,night:.2,day:.8},sc:0,mu:.5,sp:['pagello','sarago','sgombro','sugarello','scorfano'],
   it:[{t:'piombo',n:'Piombo da bolentino',g:[50,200],x:'Quanto basta per restare in verticale',depth:1},{t:'esca',n:'Sarda, gambero, calamaro, coreano',x:'A pezzetti, 2-3 ami'}],
   ide:{len:[1.8,2.1],cw:[50,200],reel:[3000,4000],pe:[.8,1.2],lead:[.25,.35],x:'Vetta sensibile; in kayak meglio corta.'}},
  {id:'kspin',n:'Spinning dal kayak',w:[0,.5],wM:.8,wo:8,wx:14,L:{tw:1,night:.2,day:.5},sc:.5,mu:.5,sp:['spigola','serra','leccia','sgombro','palamita'],
   it:[{t:'minnow',n:'Minnow 9-12 cm',g:[10,20],x:'Lanciato verso scogliere e moli'},{t:'jig',n:'Metal jig',g:[15,40],x:'Sulle mangianze in superficie'},{t:'gomma',n:'Gomma su testina',g:[7,20],x:'Lungo i cambi di fondale'}],
   ide:{len:[2.1,2.4],cw:[7,35],reel:[2500,3000],pe:[.8,1],lead:[.28,.35],x:'Da seduti una canna corta lancia meglio e si gestisce in kayak.'}},
  {id:'kbig',n:'Tonni e grossa taglia',w:[0,.4],wM:.7,wo:7,wx:12,L:{tw:1,night:.1,day:.6},sc:0,mu:.1,sp:['palamita','alletterato','lampuga','tonno','ricciola','amia'],
   it:[{t:'jig',n:'Metal jig da lancio',g:[30,60],x:'Sulle mangianze: lancia davanti al branco, recupero velocissimo'},{t:'wtd',n:'Stickbait 14-18 cm',g:[30,60],x:'Tonnetti e alletterati che cacciano in superficie',when:'calm'},{t:'minnow',n:'Minnow da traina 12-18 cm',g:[20,60],x:'Traina a 4-6 nodi vicino ai branchi e ai galleggianti'},{t:'jig',n:'Vertical jig',g:[80,200],x:'Ricciole su secche e relitti',depth:1},{t:'esca',n:'Esca viva: sgombro, sugarello, cefalo',x:'Ricciole e lecce amie, lenta vicino al fondo'}],
   ide:{len:[1.9,2.2],cw:[40,150],reel:[6000,8000],pe:[2.5,4],lead:[.70,1.00],x:'Frizione regolata a 5-8 kg, giubbotto e leash sulla canna. Con un pesce grosso lasciati trainare dal kayak e tieni la prua verso il pesce.'}},
  {id:'kegi',n:'Eging dal kayak',w:[0,.4],wM:.8,wo:8,wx:14,L:{tw:1,night:.3,day:.55},sc:0,mu:0,sp:['seppia','calamaro'],
   it:[{t:'egi',n:'Totanara 3.0-3.5',g:[15,23],x:'Lanciata o a traina lentissima, 1 nodo'},{t:'piombo',n:'Piombo per tip-run',g:[10,40],x:'Più deriva, più peso',depth:1}],
   ide:{len:[2.1,2.4],cw:[8,25],reel:[2500,3000],pe:[.6,.8],lead:[.22,.26],x:'Per il tip-run una canna con cima sensibile da 6\'6"-7\'.'}}
 ]
};

/* Bersagli */
const GROUPS=[
 {id:'cef',n:'Cefalopodi',x:'Seppie e calamari',w:[0,.5],wM:1,wo:8,wx:15,L:{tw:1,night:.9,day:.5},sc:0,mu:0,bt:{r:1,m:1,s:.8},sp:['seppia','calamaro'],
  tech:{riva:'Eging da scogliere e moli illuminati',kayak:'Eging e traina lenta con la totanara'},
  it:{riva:[{t:'egi',n:'Totanara 2.5',g:[9,12],x:'Seppie sotto riva, 1-3 m'},{t:'egi',n:'Totanara 3.0',g:[14,17],x:'La misura standard'},{t:'egi',n:'Totanara 3.5',g:[19,23],x:'Vento, corrente o fondali oltre 6 m'}],kayak:[{t:'egi',n:'Totanara 3.0-3.5',g:[15,23],x:'A 0,8-1,2 nodi su 5-15 m'},{t:'piombo',n:'Piombo per tip-run',g:[10,40],x:'Più deriva, più peso',depth:1}]},
  line:'PE 0,6-0,8 con 2 m di fluorocarbon 0,22-0,26.'},
 {id:'pel',n:'Pelagici',x:'Serra, sgombri, palamite, lecce, lampughe, sugarelli',w:[0,.8],wM:1.6,wo:12,wx:22,L:{tw:1,night:.35,day:.55},sc:.4,mu:.2,bt:{r:1,m:1,s:.9},sp:['serra','sgombro','palamita','leccia','lampuga','sugarello'],
  tech:{riva:'Spinning veloce da moli e punte',kayak:'Traina costiera e lancio sulle mangianze'},
  it:{riva:[{t:'jig',n:'Metal jig da lancio',g:[20,40],x:'Sgombri anche 10-15 g, palamite 30-40 g'},{t:'minnow',n:'Minnow 12-14 cm',g:[18,28],x:'Serra e lecce all\'alba'},{t:'popper',n:'Popper o stickbait',g:[15,30],x:'Sulle cacce in superficie'},{t:'sabiki',n:'Sabiki con piombo',g:[10,30],x:'Sgombri e sugarelli'}],kayak:[{t:'minnow',n:'Minnow da traina 9-14 cm',g:[10,30],x:'2-3 nodi'},{t:'piumetta',n:'Piumetta o ondulante',g:[5,20],x:'Sgombri e palamite'},{t:'jig',n:'Metal jig',g:[20,40],x:'Lanciato sulle mangianze'}]},
  line:'PE 1-1,5 con fluorocarbon 0,40-0,50; cavetto per i serra.'},
 {id:'pred',n:'Predatori costieri',x:'Spigole, ombrine, dentici, scorfani',w:[.4,1.3],wM:2.2,wo:14,wx:25,L:{tw:1,night:.8,day:.45},sc:1,mu:.8,bt:{r:1,m:1,s:.85},sp:['spigola','ombrina','dentice','scorfano'],
  tech:{riva:'Spinning in scaduta, all\'alba e di notte',kayak:'Slow jigging sulle secche e traina sotto costa'},
  it:{riva:[{t:'minnow',n:'Minnow 12-14 cm',g:[15,28],x:'Affondante con mare formato'},{t:'gomma',n:'Gomma 10-14 cm su testina',g:[7,21],x:'Lenta vicino al fondo'},{t:'wtd',n:'Walking the dog 10-13 cm',g:[12,22],x:'Mare calmo, alba'},{t:'gomma',n:'Gommine 2-3 pollici per scorfani',g:[3,7],x:'Di notte tra i massi'}],kayak:[{t:'slow',n:'Slow jig',g:[40,150],x:'Dentici sulle secche',depth:1},{t:'minnow',n:'Minnow da traina 12-14 cm',g:[15,30],x:'Lungo scogliere e foci'}]},
  line:'PE 0,8-1,2 con fluorocarbon 0,30-0,40.'},
 {id:'spar',n:'Sparidi, cefali e fondo',x:'Orate, saraghi, mormore, pagelli, sogliole, cefali',w:[.3,1.2],wM:2.2,wo:14,wx:25,L:{tw:1,night:.85,day:.55},sc:1,mu:.8,bt:{s:1,m:1,r:.8},sp:['orata','sarago','mormora','pagello','occhiata','sogliola','cefalo'],
  tech:{riva:'Surfcasting, ledgering e bolognese',kayak:'Bolentino su fondali misti'},
  it:{riva:[{t:'piombo',n:'Piombo da surf',g:[80,150],x:'Il minimo che tiene il fondo'},{t:'piombo',n:'Piombo da ledgering',g:[20,60],x:'Scorrevole'},{t:'galleggiante',n:'Galleggiante bolognese',g:[2,8],x:'Saraghi e cefali'},{t:'esca',n:'Bibi, cannolicchio, granchio',x:'Orate'},{t:'esca',n:'Arenicola e coreano',x:'Mormore e sogliole'},{t:'esca',n:'Cozza, pane, gamberetto',x:'Saraghi e cefali'}],kayak:[{t:'piombo',n:'Piombo da bolentino',g:[50,200],x:'Più fondo e deriva, più peso',depth:1},{t:'esca',n:'Sarda, gambero, coreano',x:'Pagelli e saraghi'}]},
  line:'Nylon 0,25-0,35 o PE 0,8-1,5 con shock leader nel surf.'},
 {id:'big',n:'Tonni e grossa taglia',x:'Palamite, alletterati, lampughe, lecce amie, ricciole, tonnetti',w:[0,.6],wM:1.2,wo:9,wx:16,L:{tw:1,night:.2,day:.55},sc:.1,mu:.1,bt:{r:1,m:.9,s:.6},sp:['palamita','alletterato','lampuga','amia','ricciola','tonno'],
  tech:{riva:'Spinning pesante da moli lunghi, foci e punte',kayak:'Lancio sulle mangianze, traina veloce e jig sulle secche'},
  it:{riva:[{t:'wtd',n:'Stickbait 14-18 cm',g:[30,60],x:'Lecce amie e alletterati'},{t:'jig',n:'Metal jig da lancio',g:[40,80],x:'Mangianze lontane'},{t:'esca',n:'Esca viva: cefalo o aguglia',x:'Lecce amie'}],kayak:[{t:'jig',n:'Metal jig da lancio',g:[30,60],x:'Palamite, alletterati, tonnetti'},{t:'minnow',n:'Minnow da traina 12-18 cm',g:[20,60],x:'4-6 nodi'},{t:'jig',n:'Vertical jig',g:[80,200],x:'Ricciole sulle secche',depth:1}]},
  line:'PE 2-4 con fluorocarbon 0,60-1,00. In Adriatico i pesci tipici vanno da 2 a 15 kg: un tonno vicino ai 30 kg è raro.'}
];

/* Usi della canna, per il confronto con l'ideale */
const ROD_USES=[['spin','Spinning'],['surf','Surfcasting'],['bolo','Bolognese o inglese'],['ledg','Ledgering'],['lrf','Light rock fishing'],['egi','Eging'],['traina','Traina'],['jig','Jigging'],['bolen','Bolentino'],['kspin','Spinning dal kayak'],['kegi','Eging dal kayak'],['rbig','Spinning pesante (riva)'],['kbig','Tonni e grossa taglia (kayak)'],['altro','Altro']];
