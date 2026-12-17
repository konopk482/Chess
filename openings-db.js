/* =====================================================================
   Wbudowana baza kursów otwarć — window.OPENINGS_DB
   =====================================================================
   Każdy wpis:
   - id / name / group ('gambit' | 'white' | 'black') / color ('w' | 'b')
   - keywords  — słowa kluczowe do wyszukiwarki (PL + EN)
   - pgn       — movetext w notacji polskiej (S=skoczek, G=goniec, W=wieża,
                 H=hetman), z komentarzami {}, wariantami pobocznymi (...)
                 oraz strzałkami [%cal ...] i polami [%csl ...]
   - question  — pytanie trenera (Tryb Nauki)
   - idea      — tekst wskazówki (Tryb Nauki, 💡 Wskazówka)
   ===================================================================== */
(function(){
'use strict';
const DB=[
 /* ---------------- Gambity ---------------- */
 {
  id:'kings-gambit',name:'Gambit Królewski',group:'gambit',color:'w',
  keywords:'gambit królewski kings gambit f4 muzio przyjęty accepted e4 e5 romantyczny',
  pgn:`1. e4 e5 2. f4 {Białe oferują pionka f4, by przejąć inicjatywę i otworzyć linię f.} (2... d5 {Kontrgambit Falkbeera: czarne oddają pionka za rozwój.} 3. exd5 exf4 4. Sf3 Sf6 5. Sc3 Gd6 6. d4 O-O {Ostra gra z szansami obu stron.}) exf4 {Czarne przyjmują gambit, ale oddają kontrolę nad centrum.} (3. Gc4 {Gambit gońca: goniec wychodzi przed skoczkiem.} Hh4+ {Szach zmusza króla do ruchu.} 4. Kf1 {Jedyna obrona przed matem na f2.} d6 5. Sc3 Ge6 6. Gxe6 fxe6 7. d4 {Białe wymieniają aktywnego gońca i otwierają grę.}) 3. Sf3 {Rozwój z groźbą d4; uniemożliwia też Wh4.} g5 {Czarne bronią pionka f4, ale osłabiają skrzydło królewskie.} (4. h4 {Wariant Kieseritzky'ego: natychmiastowa obrona pionka f4.} g4 5. Se5 Sf6 6. Gc4 d5 7. exd5 Gd6 8. d4 {Białe blokują atak czarnych i utrzymują inicjatywę.}) 4. Gc4 {Goniec celuje w f7 — najsłabszy punkt czarnych.} g4 {Czarne gonią skoczka, ale ich król zostaje bez osłony.} 5. O-O {[%cal Gf1f4,Gc4f7] [%csl Rf7] Roszada z poświęceniem skoczka — wariant Muzio.} gxf3 {Czarne biją skoczka, oddając linię f.} 6. Hxf3 {Hetman wchodzi do ataku z tempem na f4.} Hf6 {Czarne bronią pionka f4 i proponują wymianę hetmanów.} 7. e5 {Kluczowy ruch: pionek otwiera przekątną gońca c4.} Hxe5 {Typowy błąd — hetman oddala się od obrony króla.} 8. Gxf7+ {[%cal Gc4f7,Gf1e1] [%csl Rf7] Ofiara gońca rozrywająca osłonę króla.} Kxf7 {Czarne muszą bić — inaczej tracą jakość.} 9. d4 {Kolejne uderzenie: hetman zostaje zaatakowany.} Hxd4+ {Hetman ucieka z szachem po przekątnej przez puste f2.} 10. Ge3 {Blokowanie z tempem — goniec atakuje hetmana.} Hf6 {Hetman wraca do obrony.} 11. Gxf4 {Białe odzyskują pionka; czarny król na f7 pozostaje odsłonięty.}`,
  question:'Dlaczego białe poświęcają pionka f4 już w 2. ruchu?',
  idea:'Pionek f4 to inwestycja w czas: białe zyskują tempa (Sf3, Gc4, O-O) i atakują f7, zanim czarne zdążą się rozwinąć.'
 },
 {
  id:'queens-gambit',name:'Gambit Hetmański',group:'gambit',color:'w',
  keywords:'gambit hetmański queens gambit d4 d5 c4 przyjęty accepted dxc4',
  pgn:`1. d4 d5 2. c4 {Białe oferują pionka c, by odciągnąć czarnego pionka z centrum.} dxc4 {Czarne przyjmują gambit — pionka nie da się utrzymać bez strat.} (3. e4 {Agresywna próba odzyskania pionka z tempem.} e5 4. Sf3 exd4 5. Gxc4 Gb4+ 6. Sbd2 Sc6 7. O-O {Białe mają aktywną grę za pionka.}) (3. e3 {Po e3 hetman może ukarać chciwość czarnych.} b5 {Chciwa próba utrzymania pionka.} 4. a4 c6 5. axb5 cxb5 6. Hf3 {[%csl Ra8] Hetman atakuje wieżę a8 — czarne tracą jakość.}) (3. Sc3 {Alternatywa: rozwój skoczka przed e3.} Sf6 4. e3 e6 5. Gxc4 c5 6. Sf3 a6 7. O-O Sc6 8. He2 {Pozycja jak w głównej linii.}) 3. Sf3 {Rozwój z kontrolą pola e5.} Sf6 {Czarny skoczek broni e4 i d5.} 4. e3 {Przygotowanie odzyskania pionka po Gxc4.} e6 {Czarne umacniają punkt d5.} 5. Gxc4 {Białe odzyskują materiał z lepszym ustawieniem.} c5 {Czarne kontratakują w centrum.} 6. O-O {[%cal Gd1b3,Gc4f7] [%csl Rd5] Roszada przed dalszymi akcjami.} a6 {Czarne przygotowują b5 i ucieczkę gońca.} 7. He2 {Hetman wspiera e4 i naciska na e6.} b5 {Czarne zdobywają przestrzeń z tempem.} 8. Gb3 {Goniec wycofuje się na bezpieczną przekątną.} Gb7 {Czarne kończą rozwój skrzydła hetmańskiego.} 9. Wd1 {[%cal Gd1d8,Gf3e5] Wieża zajmuje linię d.} Sbd7 {Rozwój skoczka z obroną c5.} 10. Sc3 {Rozwój z groźbą Sd5.} cxd4 {Czarne wymieniają w centrum.} 11. exd4 {Białe odbijają — powstaje struktura z izolowanym pionkiem.} Gd6 {Czarny goniec blokuje pionka d4.} 12. Sg5 {[%csl Rf7,Gh7] Skoczek celuje w f7 i h7.}`,
  question:'Jak białe planują odzyskać pionka c4?',
  idea:'Po e3 goniec z f1 bije na c4, jednocześnie celując w f7 i przygotowując roszadę — czarne tracą tempo.'
 },
 {
  id:'evans-gambit',name:'Gambit Evansa',group:'gambit',color:'w',
  keywords:'gambit evansa evans b4 włoska italian Gc4 Gc5 pionek za tempo',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 {Partia włoska — czarny goniec celuje w f2.} 4. b4 {Gambit Evansa — pionek b4 za dwa tempa i idealne centrum.} (4... Gb6 {Czarne odmawiają gambitu.} 5. a4 a6 6. a5 Ga7 7. b5 {Białe zdobywają przestrzeń na skrzydle hetmańskim.}) Gxb4 {Czarne przyjmują wyzwanie.} (5. O-O {Spokojniejsza alternatywa: najpierw roszada.} Sf6 6. d4 d6 7. dxe5 Sxe5 8. Sxe5 dxe5 9. Hxd8+ Kxd8 {Wymiana hetmanów daje czarnym oddech.}) 5. c3 {Groźba d4 zyskuje kolejne tempo.} Ga5 {Goniec musi uciekać.} 6. d4 {Białe budują centrum pionkowe.} exd4 {Czarne wymieniają w centrum.} 7. O-O {[%cal Gf3g5,Gc4f7] [%csl Rd4,Rf7] Roszada z groźbą Sg5.} (7... Sge7 {Czarne rozwijają skoczka, pilnując pola f5.} 8. cxd4 d6 9. Sc3 Gb6 10. Ge3 O-O {Pozycja jak w głównej linii.}) d6 {Czarne bronią centrum.} 8. cxd4 {Białe odzyskują pionka z aktywnym centrum.} Gb6 {Goniec chowa się na bezpiecznej przekątnej.} 9. Sc3 {Rozwój z groźbą Sd5.} Sf6 {Czarny skoczek broni d5.} 10. Ge3 {Wsparcie centrum i przygotowanie ataku.} O-O {Czarne kończą roszadę.} 11. Gd3 {[%cal Gf3g5] [%csl Gh7] Goniec przegrupowuje się do ataku na roszadę.} Sg4 {Czarne próbują wymienić aktywnego gońca.} 12. Gf4 {[%csl Rd6] Goniec ucieka, utrzymując nacisk na d6.}`,
  question:'Co białe zyskują w zamian za pionka b4?',
  idea:'Dwa tempa (c3 i d4) i pełną kontrolę centrum — czarny goniec musi uciekać, a białe szybko kończą rozwój.'
 },
 {
  id:'budapest-gambit',name:'Gambit Budapeszteński',group:'gambit',color:'b',
  keywords:'gambit budapeszteński budapest d4 Sf6 c4 e5 Sg4 czarne',
  pgn:`1. d4 Sf6 2. c4 e5 {Gambit Budapeszteński — czarne oddają pionka za rozwój i presję na e5.} 3. dxe5 {Białe biją pionka.} (3... Se4 {Wariant Fajarowicza: aktywny skoczek zamiast Sg4.} 4. a3 {Zapobiega Gb4+.} d6 5. Hc2 {Atak na skoczka e4.} Sc5 6. b4 Se6 7. Sf3 {Białe wypierają skoczka i rozwijają się.}) Sg4 {Podwójny atak na pionka e5.} 4. Gf4 {Białe bronią e5 gońcem.} (4... g5 {Odważna próba obrony pionka e5.} 5. Gg3 {Goniec ucieka przed pogonią.} Gg7 6. Sf3 Sc6 7. Sc3 Sgxe5 8. Sxe5 Sxe5 9. e3 {Osłabione skrzydło królewskie czarnych daje białym atak.}) Sc6 {Rozwój z kolejnym atakiem na e5.} (5. Gg5 {Alternatywa: goniec atakuje hetmana.} Ge7 {Jedyna sensowna obrona.} 6. Gxe7 Hxe7 7. Sc3 Sgxe5 8. Sf3 {Białe wygrały tempa na rozwój.}) 5. Sf3 {Obrona skoczkiem — najsolidniejsza.} Gb4+ {[%cal Gg4e5,Gb4c3] [%csl Re5] Szach z wiązaniem skoczka.} 6. Sbd2 {Blokowanie skoczkiem.} He7 {Hetman dołącza do ataku na e5.} 7. a3 {Wypytanie gońca.} Sgxe5 {Czarne odzyskują pionka.} 8. Sxe5 {Wymiana skoczków.} Sxe5 {Czarny skoczek wraca na e5.} 9. e3 {Otwarcie drogi gońcowi f1 i obrona d4.} Gxd2+ {Czarne wymieniają gońca, by nie tracić tempa.} 10. Hxd2 {Hetman odbija.} d6 {Czarne umacniają skoczka e5.} 11. Ge2 {Rozwój gońca.} O-O {Czarne kończą rozwój.} 12. O-O {[%cal Gd2e3] Obie strony zakończyły mobilizację — czarne mają silny punkt e5.}`,
  question:'Jak czarne odzyskują pionka e5?',
  idea:'Skoczek g4 atakuje e5, a goniec b4 wiąże skoczka c3 — czarne odzyskują materiał z tempem i szybkim rozwojem.'
 },
 {
  id:'albin-countergambit',name:'Kontrgambit Albina',group:'gambit',color:'b',
  keywords:'kontrgambit albina albin d4 d5 c4 e5 d4 pionek czarne',
  pgn:`1. d4 d5 2. c4 e5 {Kontrgambit Albina — uderzenie w centrum.} 3. dxe5 d4 {Pionek d4 paraliżuje skoczka b1 i gońca c1.} (4. e3 {Naturalnie wyglądające, ale prowadzi do słynnej pułapki!} Gb4+ 5. Gd2 dxe3 {Czarny pionek atakuje gońca d2.} 6. Gxb4?? {Bicie gońca to błąd.} exf2+ 7. Ke2 fxg1S+! {Promocja na skoczka z szachem!} 8. Wxg1 Gg4+ {Goniec wygrywa hetmana na d1.}) 4. Sf3 {Najlepszy rozwój — skoczek naciska na d4.} (4... Gb4+ {Szach z wiązaniem.} 5. Gd2 {Spokojny blok.} He7 6. Gxb4 Hxb4+ 7. Hd2 {Wymiana hetmanów łagodzi grę.} Hxd2+ 8. Sbxd2 Sc6 9. e3 {Białe przygotowują odzyskanie pionka d4.}) Sc6 {Czarne bronią pionka i grożą Gg4.} 5. a3 {[%csl Gd4] [%cal Gc6e5] Kluczowy ruch: zapobiega Gb4+.} (5... a5 {Zapobiega b4.} 6. Sbd2 He7 7. g3 {Fianchetto — goniec zaatakuje d4.} Gd7 {Przygotowanie długiej roszady.} 8. Gg2 Sxe5 9. Sxe5 Hxe5 10. O-O {Białe mają lepszą strukturę.}) Gg4 {Czarne wiążą skoczka f3.} 6. Sbd2 {Rozwój, który unika wiązania.} He7 {Hetman wspiera odzyskanie pionka e5.} 7. h3 {Wypytanie gońca.} Gxf3 {Wymiana psująca strukturę białych.} 8. Sxf3 {Odbicie skoczkiem.} O-O-O {[%csl Gd4] Długa roszada — wieża naciska na linię d.} 9. e3 {Białe podważają pionka d4.} Sxe5 {Czarne odzyskują pionka.} 10. exd4 {Białe biją pionka — centrum zostaje oczyszczone.}`,
  question:'Jaki jest cel ruchu d5-d4?',
  idea:'Pionek d4 ogranicza rozwój białych figur (Sb1, Gc1), a czarne szybko rozwijają skoczka i przygotowują atak na e5.'
 },
 {
  id:'englund-gambit',name:'Gambit Englund',group:'gambit',color:'b',
  keywords:'gambit englund d4 e5 dxe5 Sc6 He7 pułapka czarne',
  pgn:`1. d4 e5 {Gambit Englund — zaskakujące uderzenie w centrum.} 2. dxe5 {Białe biją.} (2... d6 {Bardziej solidne odzyskanie pionka.} 3. Sf3 dxe5 4. Hxd8+ Kxd8 5. Sxe5 {Białe zostają z lepszą strukturą.}) Sc6 {Atak na pionka e5.} (3. Sc3 {Alternatywa: rozwój zamiast obrony.} Sxe5 4. Sf3 {Wypytanie skoczka.} Sxf3+ 5. exf3 {Struktura bez d-pionka, ale z dobrym centrum.} Gc5 6. Gd3 d6 7. Ge3 {Białe kończą rozwój.}) 3. Sf3 {Rozwój z obroną pionka.} (3... f6? {Próba podważenia pionka natychmiast — błąd.} 4. exf6 Sxf6 5. e3 {Białe mają zdrową przewagę pionka.} d5 6. Gd3 Gd6 7. O-O O-O {Czarne nie mają rekompensaty.}) He7 {Hetman odzyskuje pionka z tempem.} 4. Gf4 {Goniec broni e5 i rozwija się.} Hb4+ {[%cal Ge7b4] [%csl Re5] Hetman atakuje pionka b2.} 5. Gd2 {Białe blokują szacha i wypierają hetmana.} Hxb2 {Hetman łapie pionka b2 — ale traci cenny czas.} 6. Gc3 {Atak na hetmana z groźbą Wb1.} Gb4 {Czarne wiążą gońca c3.} 7. Hd2 {Obrona gońca i przygotowanie wymian.} Gxc3 {Czarne wymieniają gońca.} 8. Hxc3 {Hetman odbija.} Hxc3+ {Czarne wymieniają hetmany.} 9. Sxc3 {Skoczek odbija.} Sge7 {Rozwój skoczka.} 10. e3 {Wsparcie centrum.} O-O {Czarne kończą roszadę.} 11. O-O-O {[%cal Gd1d7] Długa roszada — wieża wchodzi na linię d.}`,
  question:'Dlaczego czarne grają e5 na pierwszym ruchu?',
  idea:'Czarne wytrącają białych z teorii i atakują pionka e5 skoczkiem oraz hetmanem, zyskując czas na rozwój.'
 },
 {
  id:'danish-gambit',name:'Gambit Północny',group:'gambit',color:'w',
  keywords:'gambit północny duński danish nordic d4 exd4 c3 Gc4 Gxb2 centrum pionki',
  pgn:`1. e4 e5 2. d4 {Gambit Północny: natychmiastowe otwarcie gry.} exd4 {Czarne przyjmują.} 3. c3 {Białe oferują drugiego pionka za tempo.} (3... d5 {Odrzucenie gambitu.} 4. exd5 Hxd5 5. cxd4 Sc6 6. Sf3 Gg4 7. Ge2 O-O-O 8. Sc3 Ha5 9. O-O {Spokojna gra — czarne unikają ostrych wariantów.}) dxc3 {Czarne biją.} 4. Gc4 {Rozwój z groźbą Gxf7+.} (4... d6 {Ostrożne: czarne oddają pionka, ale kończą rozwój.} 5. Sxc3 Sc6 6. Sf3 Gg4 7. O-O Sf6 8. Gg5 {Wiązanie skoczka f6 — białe mają komfortowy rozwój.}) cxb2 {Czarne biorą trzeciego pionka — chciwie!} 5. Gxb2 {[%cal Gb2g7,Gc4f7] [%csl Gg7,Rf7] Oba gońce celują w skrzydło królewskie.} (5... Sf6 {Słabsze niż d5.} 6. e5 {Pionek wypiera skoczka — białe zyskują przestrzeń.} Sg4 {Skoczek ucieka.} 7. Sf3 {Rozwój z obroną e5.} Sc6 8. O-O {Białe zachowują nacisk.}) d5 {Obrona Schlechtera — najlepsza odpowiedź.} 6. Gxd5 {Bicie pionka.} Sf6 {Czarne rozwijają się z tempem.} 7. Gxf7+ {Ofiara gońca za atak.} Kxf7 {Czarne muszą bić.} 8. Hxd8 {Hetman wygrywa hetmana.} Gb4+ {Czarny goniec odzyskuje figurę.} 9. Hd2 {Blokowanie szacha.} Gxd2+ {Czarny goniec bije hetmana.} 10. Sxd2 {[%csl Rf7] Skoczek odbija — materiał wyrównany, ale król czarnych odsłonięty.}`,
  question:'Co białe dostają w zamian za dwa pionki?',
  idea:'Dwa tempa i parę gońców celujących w g7 i f7 — czarny król nie może spokojnie dokończyć roszady.'
 },
 {
  id:'stafford-gambit',name:'Gambit Stafforda',group:'gambit',color:'b',
  keywords:'gambit stafforda stafford pietrow petrov rosyjska Sf6 Sxe5 Sc6 dxc6 pułapka czarne',
  pgn:`1. e4 e5 2. Sf3 Sf6 {Obrona Pietrowa — czarne prowokują.} 3. Sxe5 {Białe biją pionka.} (3... d6 {Solidne wypytanie skoczka.} 4. Sf3 Sxe4 5. d4 d5 6. Gd3 Ge7 7. O-O Sc6 8. We1 Gg4 9. c4 {Klasyczna struktura obrony Pietrowa.}) Sc6 {Gambit Stafforda: czarne oferują drugiego pionka!} 4. Sxc6 dxc6 {Czarne otwierają linię d i przekątną gońca c5.} (5. e5 {Białe pchają pionka — ryzykowne.} Sd5 6. d4 c5 7. c4 Sb4 {Czarny skoczek atakuje c2 i d3.}) (5. d3 Gc5 6. Ge2 h5 7. O-O?? {Naturalna roszada — ale to błąd!} Sg4 8. h3 Hh4 {[%cal Gg4f2,Gh4h2] Groźba Sxf2 i ataku po hxg4 — pułapka Stafforda.}) 5. d3 {Ostrożne podejście.} Gc5 {[%cal Gc5f2] Goniec celuje w f2.} 6. Ge2 {Rozwój z obroną f2.} h5 {Czarne grożą Sg4 z atakiem na f2 i h2.} 7. c3 {Białe próbują się umocnić — ale to nie broni przed Sg4!} Sg4 {[%cal Gg4f2,Gg4h2] Skoczek atakuje f2 i h2.} 8. d4 {Białe atakują gońca.} Gxd4! {Ofiara gońca otwiera linię d.} 9. cxd4 Hxd4 {[%csl Rb2,Rf2] Hetman wchodzi z podwójnym atakiem.}`,
  question:'Jaki jest cel gambitu Stafforda?',
  idea:'Czarne oddają pionka za otwartą linię d, gońca na c5 i szybki atak Sg4-Hh4 na punkty f2 i h2.'
 },
 /* ---------------- Otwarcia białymi ---------------- */
 {
  id:'italian-game',name:'Partia Włoska',group:'white',color:'w',
  keywords:'partia włoska italian game Gc4 Gc5 c3 d3 giuoco pianissimo',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Gc4 {Goniec od razu celuje w słaby punkt f7.} Gc5 {Symetryczny rozwój czarnych.} (4. d3 {Giuoco Pianissimo: spokojne ustawienie.} Sf6 5. O-O d6 6. c3 a6 7. Gb3 Ga7 8. We1 O-O {Obie strony kończą rozwój.}) (4. b4 {Przejście do gambitu Evansa.} Gxb4 5. c3 Ga5 6. d4 d6 {Patrz osobny kurs: Gambit Evansa.}) 4. c3 {Przygotowanie d4 i przejęcie centrum.} Sf6 {Czarne atakują pionka e4.} (5. d4 {Białe od razu otwierają centrum.} exd4 6. cxd4 Gb4+ 7. Sc3 Sxe4 8. O-O Gxc3 9. d5 {[%cal Gd5c6] Atak Möllera — pionek d5 zrywa obronę skoczka c6.}) 5. d3 {Elastyczny plan: najpierw spokojny rozwój.} d6 {Czarne bronią e5.} 6. O-O {[%csl Rf7] [%cal Gc4f7] Roszada i gotowość do walki w centrum.} a6 {Czarne przygotowują odwrót gońca.} 7. Gb3 {Goniec na bezpiecznej przekątnej a2-g8.} Ga7 {Czarny goniec chowa się przed Sbd2.} 8. Sbd2 {Rozwój skoczka.} h6 {Czarne zapobiegają Gg5.} 9. We1 {Wieża wspiera centrum.} O-O {Czarne kończą roszadę.} 10. Sf1 {Manewr skoczka na g3.} d5 {Czarne uderzają w centrum.} 11. exd5 {Wymiana otwiera grę.} Sxd5 {Czarny skoczek odbija.} 12. Sg3 {[%csl Ge4,Gf5] Skoczek celuje w słabe pola e4 i f5.}`,
  question:'Na który słaby punkt czarnych celuje goniec c4?',
  idea:'Pole f7 broni wyłącznie król — goniec c4 razem ze skoczkiem f3 tworzą klasyczną presję na f7.'
 },
 {
  id:'fried-liver-attack',name:'Atak Smażonej Wątroby',group:'white',color:'w',
  keywords:'atak smażonej wątroby fried liver attack fegatello Sg5 Sxf7 dwóch skoczków two knights f7 ofiara mat',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Gc4 {Partia włoska — goniec celuje w f7.} Sf6 {Obrona dwóch skoczków.} 4. Sg5 {Atak na f7 — najsłabszy punkt czarnych.} (4... d5 5. exd5 Sa5 {Obrona Poleria: skoczek atakuje gońca.} 6. Gb5+ c6 7. dxc6 bxc6 8. Gd3 h6 9. Se4 {Białe utrzymują nacisk.}) d5 {Najlepsza obrona: zamknięcie przekątnej.} 5. exd5 {Białe biją pionka.} (5... Sxd5 6. Sxf7 Kxf7 7. Hf3+ Ke6 8. Sc3 Scb4 {Obrona: skoczek z c6 atakuje c2 i d3.} 9. O-O c6 10. d4 Kd7 {Król ucieka — ale stracił roszadę.}) Sxd5 {Czarny skoczek odbija — to prowadzi do ataku!} (6. d4 {Spokojniejsza alternatywa — wariant Lolliego.} exd4 7. O-O Ge7 8. Sxf7 Kxf7 9. Hf3+ Ke6 10. Hxd5+ {Białe odzyskują figurę z atakiem.}) 6. Sxf7 {[%csl Rf7,Gg5] [%cal Gg5f7,Gc4f7] Ofiara skoczka — Atak Smażonej Wątroby!} Kxf7 {Czarne muszą bić.} 7. Hf3+ {[%cal Gf3d5] Hetman wchodzi z szachem.} Ke6 {Jedyna droga — król w centrum!} 8. Sc3 {Rozwój z groźbą Sd5.} Sce7 {Czarny skoczek broni pola d5.} 9. d4 {Otwarcie centrum przeciw królowi.} c6 {Czarne budują mur.} 10. Gg5 {[%cal Gg5e7] Wiązanie skoczka e7.} h6 {Czarne wypytują gońca.} 11. Gxe7 {Wymiana obrońcy.} Gxe7 {Czarny goniec odbija.} 12. O-O-O {[%cal Gd1d7] [%csl Re6] Białe mają potężny atak za figurę.}`,
  question:'Dlaczego białe poświęcają skoczka na f7?',
  idea:'Po Sxf7 król czarnych zostaje wyciągnięty do centrum, a hetman i gońce białych organizują matowy atak — figura to inwestycja.'
 },
 {
  id:'ruy-lopez',name:'Partia Hiszpańska',group:'white',color:'w',
  keywords:'partia hiszpańska hiszpanka ruy lopez Gb5 a6 Ga4 wiązanie skoczka',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Gb5 {Goniec wiąże skoczka c6 i wywiera presję na e5.} (3... Sf6 {Obrona berlińska.} 4. O-O Sxe4 5. d4 Sd6 6. Gxc6 dxc6 7. dxe5 Sf5 8. Hxd8+ Kxd8 {Słynna końcówka berlińska.}) a6 {Czarne wypytują gońca.} (4. Gxc6 {Wariant wymienny — patrz osobny kurs.} dxc6 5. O-O f6 6. d4 exd4 7. Sxd4 c5 8. Sb3 Hxd1 9. Wxd1 {Białe z lepszą strukturą pionków.}) 4. Ga4 {Goniec utrzymuje wiązanie.} Sf6 {Czarny skoczek atakuje e4.} 5. O-O {Roszada — białe gotowe do walki o centrum.} (5... Sxe4 {Obrona otwarta.} 6. d4 b5 7. Gb3 d5 8. dxe5 Ge6 9. Sbd2 {Ostra gra z wzajemnymi szansami.}) Ge7 {Czarny goniec broni króla.} 6. We1 {[%csl Ge4] Wieża wspiera pionka e4.} b5 {Czarne zdobywają przestrzeń.} 7. Gb3 {Goniec na mocnej przekątnej.} d6 {Czarne umacniają e5.} 8. c3 {Przygotowanie d4.} O-O {Czarne kończą roszadę.} 9. h3 {Zapobiega Gg4 i przygotowuje d4.} Sa5 {Wariant Czigorina: skoczek wypiera gońca.} 10. Gc2 {Goniec ucieka, broniąc e4.} c5 {Czarne naciskają na skrzydle hetmańskim.} 11. d4 {Białe realizują centralne d4.} Hc7 {Czarny hetman wspiera c5.} 12. Sbd2 {[%csl Ge4,Gd4] Klasyczne ustawienie hiszpańskie — długoterminowy nacisk.}`,
  question:'Po co biały goniec idzie na b5 w 3. ruchu?',
  idea:'Goniec b5 pośrednio atakuje e5 (wiąże obrońcę Sc6) i przygotowuje szybką roszadę — presja bez oddawania tempa.'
 },
 {
  id:'ruy-lopez-exchange',name:'Partia Hiszpańska: Wariant Wymienny',group:'white',color:'w',
  keywords:'hiszpańska wymienna ruy lopez exchange Gxc6 dxc6 zdwojone pionki końcówka',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 {Czarne przepytują gońca.} 4. Gxc6 {Wariant wymienny — natychmiastowa wymiana.} (4... dxc6 5. Sxe5?? {Bicie pionka — pułapka!} Hd4 {Widelec: hetman atakuje e5 i e4.} 6. Sf3 Hxe4+ 7. He2 Hxe2+ 8. Kxe2 {Czarne wygrały pionka.}) dxc6 {Czarne odbijają pionkiem d.} (5. Sc3 {Zamiast roszady.} f6 6. d4 exd4 7. Sxd4 c5 8. Sde2 {Skoczek ucieka z d4.} Hxd1+ 9. Sxd1 Gd7 {Czarne mają parę gońców, białe lepszą strukturę.}) 5. O-O {Roszada — białe grają na końcówkę.} (5... Gd6 {Zamiast f6.} 6. d4 exd4 7. Sxd4 Gd7 8. Ge3 Sf6 9. f3 O-O {Spokojny wariant — czarne zachowują parę gońców.}) f6 {Czarne bronią e5.} 6. d4 {Atak na centrum.} exd4 {Czarne wymieniają.} 7. Sxd4 {Skoczek odbija.} c5 {Czarne wypierają skoczka.} 8. Sb3 {Skoczek ucieka.} Hxd1 {Czarne wymieniają hetmany.} 9. Wxd1 {[%csl Gc6,Gc7] Wieża odbija — zdwojone pionki c to stała słabość czarnych.} Gg4 {Czarny goniec atakuje skoczka.} 10. f3 {Wypieranie gońca.} Ge6 {Goniec ucieka.} 11. Sc3 {Rozwój skoczka.} Se7 {Czarny skoczek zwalnia drogę wieży.} 12. Ge3 {Białe kończą rozwój z przewagą strukturalną.} Wc8 {Czarna wieża szykuje grę na linii c.}`,
  question:'Jaka jest główna idea wariantu wymiennego?',
  idea:'Białe psują strukturę pionków czarnych (zdwojone pionki c) i grają na korzystną końcówkę.'
 },
 {
  id:'scotch-game',name:'Partia Szkocka',group:'white',color:'w',
  keywords:'partia szkocka scotch game d4 exd4 Sxd4 Gc5 Ge3 Hf6',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. d4 {Szkocka — natychmiastowe otwarcie centrum.} exd4 {Czarne biją.} 4. Sxd4 {Skoczek odbija pionka z tempem.} (4... Sf6 {Alternatywa zamiast Gc5.} 5. Sxc6 bxc6 6. e5 He7 7. He2 Sd5 8. c4 {Wypieranie skoczka — białe mają przestrzeń.}) (4... Gb4+ {Szach z gońcem.} 5. c3 Gc5 6. Ge3 {Białe zyskały tempo — pozycja jak w głównej linii.}) Gc5 {Czarny goniec celuje w f2.} (5. Sxc6 {Wcześniejsze bicie.} bxc6 6. Gd3 d5 {Czarne od razu kontratakują.} 7. exd5 cxd5 8. O-O Sf6 {Czarne mają parę gońców za strukturę.}) 5. Ge3 {Rozwój z obroną skoczka d4.} Hf6 {[%csl Rd4] Hetman atakuje f2 i d4.} 6. c3 {Spokojna obrona — pionek wspiera skoczka.} Sge7 {Czarny skoczek rozwija się.} 7. Gc4 {Goniec na przekątną a2-g8.} Se5 {Czarny skoczek zajmuje centralne pole.} 8. Ge2 {Goniec ucieka spod ataku.} Hg6 {Hetman wycofuje się, pilnując e6.} 9. O-O {Roszada — król bezpieczny.} d6 {Czarne umacniają e5.} 10. f4 {[%cal Gf4e5] Białe wypierają skoczka i zdobywają przestrzeń.}`,
  question:'Czym Partia Szkocka różni się od Włoskiej?',
  idea:'Białe od razu otwierają centrum (d4) i rozwijają skoczka na d4 — gra jest bardziej otwarta i konkretna niż po Gc4.'
 },
 {
  id:'london-system',name:'System Londyński',group:'white',color:'w',
  keywords:'system londyński london d4 Gf4 e3 c3 Gd3 uniwersalny',
  pgn:`1. d4 d5 {Czarne zajmują centrum.} (2. e3?? {Błąd kolejności!} Gf5 {Czarny goniec wychodzi swobodnie.} 3. Gd3 Gxd3 4. Hxd3 e6 5. Sf3 c5 6. c3 Sc6 7. Sbd2 Gd6 {Goniec c1 zostaje uwięziony za e3.}) 2. Gf4 {Kluczowa kolejność: goniec wychodzi PRZED e3.} (2... Sf6 3. e3 Gf5 {Czarne od razu rozwijają gońca.} 4. Gd3 Gxd3 5. Hxd3 e6 6. Sf3 Gd6 7. Gxd6 Hxd6 8. Sbd2 {Wymiany prowadzą do równowagi.}) Sf6 {Czarny skoczek naciska na e4.} 3. e3 {Wsparcie centrum.} e6 {Czarne umacniają d5.} 4. Sf3 {Rozwój skoczka.} c5 {Czarne atakują centrum.} (5. Sbd2 {Alternatywa: najpierw skoczek.} cxd4 6. exd4 Gb4 7. Gd3 O-O 8. O-O {Białe z aktywnym ustawieniem.}) 5. c3 {Utrzymanie pionka d4.} Sc6 {Rozwój skoczka.} 6. Gd3 {[%csl Ge5] [%cal Gf4e5] Goniec kontroluje kluczowe pole e5.} Gd6 {Czarne proponują wymianę gońców.} 7. Gxd6 {Wymiana — hetman czarnych traci tempo.} Hxd6 {Czarny hetman odbija.} 8. Sbd2 {Rozwój skoczka.} O-O {Czarne kończą roszadę.} 9. O-O {Obie strony zakończyły rozwój.} b6 {Czarne przygotowują fianchetto.} 10. e4 {[%cal Ge4d5] Kluczowe uderzenie w centrum!} dxe4 {Czarne wymieniają.} 11. Sxe4 {Skoczek odbija z atakiem.} Sxe4 {Czarny skoczek wymienia.} 12. Gxe4 {[%cal Ge4h7] Goniec celuje w h7 — typowy atak Londynu.}`,
  question:'Dlaczego goniec staje na f4 przed ruchem e3?',
  idea:'Goniec musi wyjść PRZED e3, by nie zostać uwięziony za własnymi pionkami — to najważniejszy szczegół systemu Londyńskiego.'
 },
 {
  id:'vienna-game',name:'Debiut Wiedeński',group:'white',color:'w',
  keywords:'debiut wiedeński vienna game Sc3 f4 Sf6 d5 atak',
  pgn:`1. e4 e5 2. Sc3 {Wiedeński — przygotowanie f4 z ochroną e4.} (2... Sc6 {Symetryczne podejście.} 3. Gc4 Gc5 4. d3 Sf6 5. f4 d6 6. Sf3 Gg4 {Pozycja z partii włoskiej.}) Sf6 {Czarny skoczek atakuje e4.} 3. f4 {Gambit wiedeński.} (3... exf4 {Przyjęcie gambitu.} 4. e5 {Wypieranie skoczka.} Sg4 {Skoczek musi uciekać.} 5. Sf3 d6 6. d4 dxe5 7. Sxe5 Sxe5 8. dxe5 Hxd1+ 9. Kxd1 {Białe mają aktywność po wymianie hetmanów.}) d5 {Najlepsza odpowiedź: kontratak w centrum.} 4. fxe5 {Bicie z napięciem w centrum.} Sxe4 {Czarny skoczek odbija.} 5. Sf3 {[%cal Gf1b5] [%csl Ge5] Rozwój z atakiem na skoczka e4.} (5... Gb4 {Wiązanie skoczka c3.} 6. d4 O-O 7. Gd3 f6 8. exf6 Sxf6 9. O-O {Białe z mocnym centrum.}) Ge7 {Czarny goniec broni króla.} 6. d4 {Białe budują centrum.} O-O {Czarne kończą roszadę.} 7. Gd3 {Goniec na przekątnej b1-h7.} f5 {Czarne bronią skoczka e4.} 8. exf6 {Bicie w przelocie!} Sxf6 {Czarne odbijają.} 9. O-O {Roszada.} Sc6 {Czarny skoczek rozwija się.} 10. Gg5 {[%csl Rf6] Wiązanie skoczka f6 — nacisk rośnie.}`,
  question:'Jaka jest idea debiutu wiedeńskiego?',
  idea:'Białe grają f4 z poparciem skoczka c3 — centrum jest bronione, a atak na skrzydle królewskim przygotowany.'
 },
 {
  id:'four-knights',name:'Debiut Czterech Skoczków',group:'white',color:'w',
  keywords:'cztery skoczki four knights Sc3 Sf6 Gb5 hiszpańska czterech skoczków metger wiązanie',
  pgn:`1. e4 e5 2. Sf3 Sc6 3. Sc3 Sf6 {Debiut Czterech Skoczków.} 4. Gb5 {[%csl Rc6] Wiązanie skoczka c6.} (4... Sd4 {Wariant Rubinsteina.} 5. Sxd4 exd4 6. e5 dxc3 7. exf6 Hxf6 8. dxc3 {Białe z lepszą strukturą po wymianach.}) (4... a6 {Czarne przepytują gońca.} 5. Gxc6 dxc6 6. Sxe5 Sxe4 7. Sxe4 Hd4 {Widelec: hetman atakuje oba skoczki.}) Gb4 {Symetryczna odpowiedź.} 5. O-O {Roszada.} O-O {Czarne kończą roszadę.} 6. d3 {Przygotowanie gry figurowej.} d6 {Czarne umacniają e5.} 7. Gg5 {Wiązanie skoczka f6.} Gxc3 {Czarne wymieniają, unikając podwojenia tempa.} 8. bxc3 {Białe odbijają pionkiem.} He7 {Przygotowanie manewru Metgera.} 9. We1 {Wieża na linię e.} (9... Sd8 10. d4 Ge6 11. Gd3 {Goniec wraca na przekątną ataku.}) Sd8 {[%cal Gc6d8,Gc8e6] Klasyczny manewr odpinania.} 10. d4 {Białe otwierają centrum.} Ge6 {Goniec wspiera skoczka d8.}`,
  question:'Jaki manewr odczepia czarnego skoczka w głównej linii?',
  idea:'Manewr Metgera: Sd8 i Ge6 — czarne przegrupowują figury, by uwolnić się z wiązań.'
 },
 {
  id:'english-opening',name:'Partia Angielska',group:'white',color:'w',
  keywords:'partia angielska english c4 Sc3 g3 Gg2 odwrócony smok reversed dragon b4',
  pgn:`1. c4 {Partia angielska — kontrola d5 bez e4.} e5 {Czarne walczą o centrum.} 2. Sc3 {Rozwój skoczka.} (2... Sc6 {Symetryczne podejście.} 3. g3 g6 4. Gg2 Gg7 5. d3 d6 6. Sf3 Sf6 7. O-O O-O 8. Wb1 {Przygotowanie ekspansji b4.}) Sf6 {Czarny skoczek do gry.} (3. Sf3 {Zamiast g3.} Sc6 4. d4 exd4 5. Sxd4 Gb4 6. g3 O-O 7. Gg2 We8 8. O-O Sxd4 9. Hxd4 {Hetman wchodzi do gry.}) 3. g3 {Przygotowanie fianchetta.} d5 {Czarne uderzają w centrum.} 4. cxd5 {Białe biją.} (4... Sxd5 5. Gg2 Sb6 6. d3 Ge7 7. Ge3 O-O 8. Hd2 Sc6 9. Sf3 Gd7 10. O-O f5 11. Wad1 {Białe szykują atak na skrzydle hetmańskim.}) Sxd5 {Czarny skoczek odbija.} 5. Gg2 {[%cal Gg2d5] Goniec naciska na skoczka d5.} Sb6 {Czarny skoczek ucieka.} 6. Sf3 {Rozwój skoczka.} Sc6 {Czarny skoczek do gry.} 7. O-O {Roszada.} Ge7 {Czarny goniec broni króla.} 8. a3 {Przygotowanie b4.} O-O {Czarne kończą roszadę.} 9. b4 {Ekspansja na skrzydle hetmańskim.} Ge6 {Czarny goniec na e6.} 10. d3 {Wsparcie centrum.} f6 {Czarne umacniają e5.} 11. Sb5 {[%csl Gc7,Gd6] Skoczek celuje w słabe pola c7 i d6.}`,
  question:'Który pionek białych prowadzi atak na skrzydle hetmańskim?',
  idea:'Pionek b: a3 i b4 zdobywają przestrzeń, a skoczek skacze na b5, celując w c7 i d6.'
 },
 {
  id:'reti-opening',name:'Debiut Rétiego',group:'white',color:'w',
  keywords:'debiut rétiego reti Sf3 c4 b4 gambit d4 fianchetto Gb2',
  pgn:`1. Sf3 {Debiut Rétiego — elastyczny rozwój.} d5 {Czarne zajmują centrum.} 2. c4 {Nacisk na d5.} (2... d4 3. g3 {Zamiast gambitu b4.} c5 4. Gg2 Sc6 5. d3 e5 6. O-O Sf6 7. e3 Ge7 8. exd4 exd4 9. We1 {Nacisk na słabego pionka d4.}) (2... c6 {Słowiańskie podejście.} 3. b3 Gf5 4. g3 Sf6 5. Gg2 e6 6. O-O Sbd7 7. Gb2 Gd6 8. d3 O-O {Spokojna gra o równowagę.}) d4 {Czarne pchają pionka.} 3. b4 {[%cal Gc1b2,Gb4b5] Gambit Rétiego: oferta pionka za flanki.} (3... Gf5 {Rozwój gońca zamiast f6.} 4. e3 dxe3 5. fxe3 e6 6. d4 Sf6 7. Gd3 Gxd3 8. Hxd3 {Białe z mocnym centrum pionkowym.}) f6 {Czarne bronią pionka d4.} 4. e3 {Białe podważają centrum.} e5 {Czarne podpierają d4.} 5. exd4 {Wymiana otwiera linię e.} exd4 {Czarne odbijają.} 6. d3 {Blokada pionka d4.} Gg4 {Czarny goniec wiąże skoczka f3.} 7. Gb2 {[%cal Gb2d4] Goniec naciska na pionka d4.} c5 {Czarne bronią d4.} 8. bxc5 {Wymiana osłabia obronę.} Gxc5 {Czarny goniec odbija.} 9. Sbd2 {Rozwój skoczka.} Se7 {Czarny skoczek przygotowuje roszadę.} 10. Ge2 {Rozwój gońca — przygotowanie roszady.} O-O {Czarne kończą roszadę.} 11. O-O {Roszada.} Sbc6 {Czarny skoczek broni d4.} 12. We1 {[%csl Gd4] Wieża wspiera centralne przełamy.}`,
  question:'Jak białe walczą z pionkiem d4?',
  idea:'Blokują go pionkiem d3 i atakują z boku: e3, Gb2 oraz b4 — pionek d4 staje się stałym celem.'
 },
 {
  id:'catalan-opening',name:'Partia Katalońska',group:'white',color:'w',
  keywords:'partia katalońska catalan d4 c4 g3 Gg2 fianchetto przekątna',
  pgn:`1. d4 Sf6 2. c4 e6 3. g3 {Katalońska: przygotowanie fianchetta.} (3... Gb4+ {Czarne przerywają fianchetto.} 4. Gd2 Ge7 5. Gg2 O-O 6. Sf3 d5 7. O-O c6 8. Hc2 Sbd7 {Pozycja jak w głównej linii.}) d5 {Czarne walczą o centrum.} 4. Gg2 {[%cal Gg2d5] Goniec wywiera presję na d5.} (4... dxc4 {Natychmiastowe bicie.} 5. Ha4+ Sbd7 6. Hxc4 a6 7. Sf3 b5 8. Hc2 Gb7 9. O-O {Goniec g2 będzie naciskał długą przekątną.}) (4... Gb4+ {Wczesny szach.} 5. Gd2 Ge7 6. Sf3 O-O 7. O-O c6 8. Hc2 Sbd7 9. Sc3 {Skoczek przygotowuje e4.} h6 10. e4 dxe4 11. Sxe4 Sxe4 12. Hxe4 {Wymiany prowadzą do równowagi.}) Ge7 {Czarny goniec broni króla.} 5. Sf3 {Rozwój skoczka.} O-O {Czarne kończą roszadę.} 6. O-O {Obie strony zakończyły roszadę.} dxc4 {Czarne przyjmują gambit — otwarta Katalońska.} 7. Hc2 {Hetman atakuje pionka c4.} a6 {Czarne przygotowują b5.} 8. Hxc4 {Odzyskanie pionka.} b5 {Czarne zdobywają przestrzeń.} 9. Hc2 {Hetman wraca.} Gb7 {Czarny goniec na długiej przekątnej.} 10. Gd2 {Rozwój gońca.} Sbd7 {Czarny skoczek do gry.} 11. Sc3 {Skoczek atakuje b5.} Wc8 {Czarna wieża na otwartą linię c.} 12. Wad1 {[%cal Gc3b5,Gd1d8] [%csl Gd5] Walka o kluczowe przekątne i pole d5.}`,
  question:'Która figura jest najważniejsza w partii katalońskiej?',
  idea:'Goniec g2 — kontroluje całą długą przekątną h1-a8 i naciska na skrzydło hetmańskie czarnych.'
 },
 {
  id:'kings-indian-attack',name:'Atak Królewsko-Indyjski',group:'white',color:'w',
  keywords:'atak królewsko-indyjski kings indian attack KIA Sf3 g3 Gg2 d3 e4',
  pgn:`1. Sf3 {Atak Królewsko-Indyjski: elastyczne ustawienie.} d5 {Czarne zajmują centrum.} 2. g3 {Fianchetto.} (2... Sf6 {Czarne rozwijają skoczka od razu.} 3. Gg2 e6 4. O-O Ge7 5. d3 O-O 6. Sbd2 c5 7. e4 Sc6 8. e5 Sd7 9. We1 b5 {Typowa walka na dwóch skrzydłach.}) c5 {Czarne rozszerzają centrum.} 3. Gg2 {Goniec na długiej przekątnej.} Sc6 {Czarny skoczek do gry.} 4. O-O {Roszada.} e5 {Czarne budują szerokie centrum.} (5. d3 Sf6 6. Sbd2 Ge7 7. e4 O-O 8. We1 dxe4 9. dxe4 Gg4 {Czarny goniec wiąże skoczka.} 10. c3 {Białe utrzymują elastyczne centrum.}) 5. d3 {Typowe ustawienie KIA.} (5... Ge7 {Alternatywa zamiast Sf6.} 6. e4 dxe4 7. dxe4 Sf6 8. Sc3 O-O 9. h3 Ge6 {Spokojna gra — białe zachowują nacisk w centrum.}) Sf6 {Czarny skoczek do gry.} 6. e4 {[%cal Ge4d5] Kluczowe uderzenie w centrum!} dxe4 {Wymiana otwiera grę.} 7. dxe4 {Białe odbijają.} Ge7 {Czarny goniec broni króla.} 8. Sc3 {Rozwój skoczka.} O-O {Czarne kończą roszadę.} 9. We1 {Wieża wspiera e4.} Gg4 {Czarny goniec wiąże skoczka f3.} 10. h3 {Wypytanie gońca.} Ge6 {Goniec ucieka.} 11. Sd5 {[%csl Gd5] Skoczek zajmuje kluczowe pole d5.} Gxd5 {Czarne wymieniają, oddając parę gońców.} 12. exd5 {[%cal Gd5d6] Białe zdobywają silnego pionka d5.}`,
  question:'Jakie uderzenie realizuje plan białych w centrum?',
  idea:'e4! — po d3 i Sbd2 białe otwierają centrum i zdobywają pole d5 dla skoczka.'
 },
 {
  id:'colle-system',name:'System Colle',group:'white',color:'w',
  keywords:'system colle colle d4 Sf3 e3 Gd3 c3 zukertort e4 h7',
  pgn:`1. d4 d5 2. Sf3 {System Colle: spokojne budowanie ataku.} Sf6 {Czarny skoczek do gry.} 3. e3 {Przygotowanie gońca d3.} (3... c5 {Wcześniejsze c5.} 4. c3 Sc6 5. Sbd2 e6 6. Gd3 Gd6 7. O-O O-O 8. e4 dxe4 9. Sxe4 Sxe4 10. Gxe4 {Goniec celuje w h7 — standardowy atak.}) e6 {Czarne umacniają centrum.} (4. Gd3 c5 5. b3 {Colle-Zukertort: goniec na b2.} Sc6 6. Gb2 Ge7 7. O-O O-O 8. Sbd2 b6 9. Se5 Gb7 10. f4 {Atak na skrzydle królewskim.}) 4. Gd3 {Goniec celuje w h7.} (4... c5 5. c3 Sc6 6. Sbd2 Gd6 7. O-O O-O 8. dxc5 Gxc5 9. e4 Hc7 10. He2 We8 {Białe przygotowują e5.}) c5 {Czarne atakują centrum.} 5. c3 {Wsparcie pionka d4.} Sc6 {Czarny skoczek do gry.} 6. Sbd2 {Rozwój skoczka.} Gd6 {Czarny goniec broni e5.} 7. O-O {Roszada.} O-O {Czarne kończą roszadę.} 8. e4 {[%cal Ge4d5] Kluczowe uderzenie Colle'a!} cxd4 {Wymiana w centrum.} 9. cxd4 {Białe odbijają.} dxe4 {Czarne wymieniają wszystko.} 10. Sxe4 {Skoczek odbija.} Sxe4 {Czarny skoczek wymienia.} 11. Gxe4 {[%cal Ge4h7] [%csl Gh7] Goniec celuje w h7 — klasyczny atak.}`,
  question:'Na które pole celuje biały goniec w ataku Colle?',
  idea:'Na h7 — po wymianach Sxe4 i Gxe4 goniec d3–e4 celuje prosto w roszadę czarnych.'
 },
 /* ---------------- Obrony czarnymi ---------------- */
 {
  id:'sicilian-defense',name:'Obrona Sycylijska',group:'black',color:'b',
  keywords:'obrona sycylijska sicilian najdorf c5 d6 a6 e5 smok dragon g6',
  pgn:`1. e4 c5 {Sycylijska — walka o pole d4, nie o e5.} 2. Sf3 {Rozwój skoczka.} (2... Sc6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 e5 {Wariant Swesznikowa.} 6. Sdb5 d6 7. Gg5 a6 8. Sa3 b5 {Ostra gra o pole d5.}) d6 {Czarne bronią c5.} 3. d4 cxd4 4. Sxd4 {Białe odbijają.} (4... g6 5. Sc3 Gg7 {Wariant smoczy.} 6. Ge3 Sf6 7. f3 O-O 8. Hd2 Sc6 9. O-O-O {[%csl Gg7] Atak jugosłowiański: przeciwne roszady.} d5 10. exd5 Sxd5 11. Sxc6 bxc6 {Ostra walka na obu skrzydłach.}) Sf6 {Rozwój z atakiem na e4.} 5. Sc3 {Obrona skoczka.} (5... e6 {Wariant Scheveningen.} 6. Ge2 a6 7. O-O Ge7 8. f4 O-O 9. Ge3 Hc7 10. He1 {Klasyczne ustawienie.}) a6 {Najdorf — elastyczny i ambitny.} 6. Ge3 {Rozwój gońca — wstęp do ataku angielskiego.} e5 {Czarne zdobywają przestrzeń.} 7. Sf3 {Skoczek wycofuje się, pilnując d4 i g5.} Ge7 {Czarny goniec broni króla.} 8. Gc4 {Goniec celuje w f7.} O-O {Czarne kończą roszadę.} 9. O-O {Obie strony na miejscu.} Ge6 {Czarne wymieniają aktywnego gońca.} 10. Gb3 {Goniec ucieka na mocną przekątną.} Hc7 {Czarny hetman wspiera e5.} 11. Hd2 {Hetman przygotowuje grę po liniach centralnych.} Sbd7 {Czarny skoczek do gry.} 12. Wad1 {[%cal Gc3d5] [%csl Gd5,Gf5] Białe kończą rozwój — grozi Sd5.}`,
  question:'Po co czarne grają a6 w wariancie Najdorfa?',
  idea:'a6 przygotowuje e5 lub b5, odbiera pole b5 białym figurom i daje czarnym elastyczność na skrzydle hetmańskim.'
 },
 {
  id:'french-defense',name:'Obrona Francuska',group:'black',color:'b',
  keywords:'obrona francuska french e6 d5 Gb4 winawer klasyczna c5 łańcuch',
  pgn:`1. e4 e6 {Francuska — solidny łańcuch pionków e6-d5.} 2. d4 d5 {Czarne budują łańcuch.} (3. Sd2 {Wariant Tarrascha.} c5 4. exd5 exd5 5. Sgf3 Sc6 6. Gb5 Gd6 7. O-O Sge7 8. dxc5 Gxc5 9. Sb3 Gb6 10. We1 {Białe z lekką przewagą.}) 3. Sc3 {Rozwój skoczka.} (3... Sf6 {Wariant klasyczny.} 4. e5 Sfd7 5. f4 c5 6. Sf3 Sc6 7. Ge3 cxd4 8. Sxd4 Gc5 9. Hd2 {Obie strony walczą o d4.}) (3... dxe4 {Wariant Rubinsteina.} 4. Sxe4 Sd7 5. Sf3 Sgf6 6. Sxf6+ Sxf6 7. Gd3 c5 8. O-O cxd4 9. Sxd4 Gc5 {Czarny goniec atakuje skoczka.}) Gb4 {Winawer: wiązanie skoczka c3.} 4. e5 {Białe zamykają centrum.} c5 {Kontratak na podstawę łańcucha.} 5. a3 {Wypytanie gońca.} Gxc3+ {Czarny goniec wymienia.} 6. bxc3 {[%csl Rd4] [%cal Gc5d4] Białe mają podwójne pionki, ale mocne centrum.} Se7 {Czarny skoczek broni g6 i f5.} 7. Hg4 {[%cal Gg4g7] Atak na g7.} Hc7 {Czarne bronią i grożą cxd4.} 8. Hxg7 {Hetman łapie pionka.} Wg8 {Wieża atakuje hetmana.} 9. Hxh7 {Pionek więcej, ale rozwój w tyle.} cxd4 {Czarne otwierają linię c.} 10. Kd1 {Król ucieka z linii c — typowe dla Winawera.} Sbc6 {Czarny skoczek do gry.} 11. Sf3 {[%csl Rd4] Rozwój — walka o kompensację.}`,
  question:'Na czym polega walka w obronie francuskiej?',
  idea:'Czarne atakują podstawę łańcucha pionków (d4) ruchem c5, a goniec b4 wiąże skoczka — stała presja na centrum.'
 },
 {
  id:'caro-kann',name:'Obrona Caro-Kann',group:'black',color:'b',
  keywords:'obrona caro-kann caro c6 d5 Gf5 Gg6 goniec poza łańcuchem',
  pgn:`1. e4 c6 {Caro-Kann — solidna obrona z gońcem poza łańcuchem.} 2. d4 d5 3. Sc3 {Rozwój skoczka.} (3... Sf6 {Wariant bez wymiany.} 4. e5 Sfd7 5. e6!? {Ofiara pionka!} fxe6 6. Gd3 Sf6 7. Sf3 {Białe mają atak za pionka.}) dxe4 {Czarne wymieniają.} 4. Sxe4 {Skoczek odbija.} (4... Sd7 {Wariant Smysłowa.} 5. Gc4 Sgf6 6. Sg5 e6 7. He2 Sb6 8. Gb3 h6 9. S5f3 {Białe utrzymują napięcie.}) (4... Sf6 {Natychmiastowa wymiana.} 5. Sxf6+ exf6 6. Gc4 Gd6 7. He2+ Ge7 8. Sf3 O-O 9. O-O {Białe z lepszą strukturą.}) Gf5 {Kluczowy ruch: goniec wychodzi na f5.} 5. Sg3 {Wypieranie gońca.} Gg6 {Goniec wycofuje się.} 6. h4 {[%cal Gh4h5] Białe zdobywają przestrzeń.} h6 {Czarne dają gońcowi kryjówkę.} 7. Sf3 {Rozwój skoczka.} Sd7 {Czarny skoczek broni f6.} 8. h5 {Pogoń za gońcem.} Gh7 {Goniec chowa się.} 9. Gd3 {Wymiana kluczowego gońca.} Gxd3 {Czarny goniec wymienia.} 10. Hxd3 {Hetman odbija.} e6 {Czarne umacniają d5.} 11. Gf4 {Rozwój z naciskiem na d6.} Sgf6 {Czarny skoczek do gry.} 12. O-O-O {[%cal Gh1e1] [%csl Gd6] Długa roszada — walka na obu skrzydłach.}`,
  question:'Jaka jest główna zaleta Caro-Kann wobec Francuskiej?',
  idea:'Goniec c8 wychodzi na f5/g6, zamiast zostać uwięziony za pionkiem e6 — czarne rozwiązują swój największy problem.'
 },
 {
  id:'kings-indian',name:'Obrona Królewsko-Indyjska',group:'black',color:'b',
  keywords:'obrona królewsko-indyjska kings indian g6 Gg7 d6 fianchetto kontratak',
  pgn:`1. d4 Sf6 2. c4 g6 {Królewsko-Indyjska — centrum białych stanie się celem ataku.} 3. Sc3 Gg7 4. e4 {Białe budują szerokie centrum.} (4... O-O 5. Sf3 d6 6. Ge2 e5 7. O-O Sc6 8. d5 Se7 9. b4 {Atak na skrzydle hetmańskim.} Se8 10. c5 f5 11. Sd2 {Walka na dwóch frontach.}) (4... d6 5. Sf3 O-O 6. Ge2 c5 {Uderzenie z boku.} 7. O-O Sc6 8. d5 {Zamknięcie centrum.} Sa5 {Czarny skoczek udaje się na skrzydło hetmańskie.} 9. Ge3 {Walka przenosi się na skrzydła.}) d6 {Czarne przygotowują kontratak.} 5. Sf3 O-O {Czarna roszada.} 6. Ge2 {Klasyczny rozwój.} (6... e5 7. O-O exd4 8. Sxd4 We8 9. f3 {Białe bronią e4 i utrzymują przewagę centrum.}) e5 {Czarne uderzają w centrum.} 7. O-O {Roszada przed zamknięciem centrum.} Sc6 {Czarny skoczek do gry.} 8. d5 {Białe zamykają centrum.} Se7 {Skoczek przegrupowuje się na skrzydło królewskie.} 9. Se1 {[%csl Gg7] [%cal Gg7d4] Manewr skoczka na d3.} Sd7 {Czarny skoczek robi miejsce dla f5.} 10. Sd3 {Skoczek wspiera atak c5.} f5 {Czarny atak na skrzydle królewskim!} 11. f3 {Wsparcie e4.} f4 {Czarne zamykają skrzydło.} 12. Gd2 {[%cal Gc4c5,Gb2b4] Przygotowanie kontrataku na skrzydle hetmańskim.}`,
  question:'Dlaczego czarne dobrowolnie oddają centrum?',
  idea:'Centrum białych stanie się celem — czarne zagrają e5 lub c5, a goniec g7 będzie strzelał po długiej przekątnej.'
 },
 {
  id:'pirc-defense',name:'Obrona Pirca',group:'black',color:'b',
  keywords:'obrona pirca pirc d6 Sf6 g6 Gg7 fianchetto czarne',
  pgn:`1. e4 d6 {Pirc — zaproszenie białych do zajęcia centrum.} 2. d4 Sf6 3. Sc3 g6 {Czarne przygotowują fianchetto.} (4. f4 {Atak austriacki.} Gg7 5. Sf3 c5 6. Gb5+ Gd7 7. e5 Sg4 8. e6 fxe6 9. Sg5 {Białe mają silny atak za pionka.}) 4. Sf3 Gg7 {Czarny goniec na długiej przekątnej.} 5. Ge2 {Biały goniec broni króla.} (5... O-O 6. h3 {Zapobiega Gg4.} c5 7. d5 e6 8. dxe6 fxe6 9. Gg5 {Białe wiążą skoczka f6.}) (5... c6 {Elastyczne przygotowanie b5.} 6. O-O b5 7. e5 Sd5 8. Sxd5 cxd5 9. c3 {Białe mają przewagę przestrzeni.}) O-O {Czarna roszada.} 6. O-O {Białe kończą rozwój.} Gg4 {Czarny goniec wiąże skoczka f3.} 7. Ge3 {Rozwój gońca.} Sc6 {Czarny skoczek do gry.} 8. Hd2 {Hetman przygotowuje We1 i Wh1.} e5 {Czarne uderzają w centrum.} 9. d5 {Białe zamykają grę.} Se7 {Czarny skoczek ucieka.} 10. h3 {[%cal Gf6e4] [%csl Gg7] Wypytanie gońca g4.}`,
  question:'Jaka figura będzie najważniejsza w obronie Pirca?',
  idea:'Goniec g7 — po roszadzie kontroluje długą przekątną i wspiera kontratak na centrum (skoczek f6 naciska na e4).'
  },
 {
  id:'pirc-austrian',name:'Obrona Pirca: Atak Austriacki',group:'black',color:'b',
  keywords:'pirc austriacki austrian attack f4 duże centrum e5 poświęcenie pionka wariant czarne',
  pgn:`1. e4 d6 {Obrona Pirca — czarne oddają centrum, by zaatakować je później.} 2. d4 Sf6 3. Sc3 g6 4. f4 {Atak Austriacki: białe budują duży środek pionków.} Gg7 5. Sf3 c5 6. Gb5+ {Szach wymusza osłabienie struktury czarnych.} Gd7 7. e5 Sg4 8. e6 {Poświęcenie pionka za inicjatywę.} fxe6 9. Sg5 Gxb5 10. Sxb5 Hd7 11. Sxe6 Hxe6+ 12. He2 Hxe2+ 13. Kxe2 Sf6 14. Ge3 O-O {Czarne mają pionka więcej, białe inicjatywę — ocena niejednoznaczna.}`,
  question:'Za co białe oddają pionka w Ataku Austriackim?',
  idea:'Poświęcenie e6 otwiera linię e i daje białym przewagę w rozwoju; czarne muszą bronić się dokładnie.'
 },
 {
  id:'pirc-byrne',name:'Obrona Pirca: Atak Byrne\'a (Gg5)',group:'black',color:'b',
  keywords:'pirc byrne gg5 hd2 h6 g5 długa roszada atak czarne',
  pgn:`1. e4 d6 2. d4 Sf6 3. Sc3 g6 4. Gg5 {Atak Byrne'a: goniec od razu wiąże skoczka f6 i przygotowuje długą roszadę.} Gg7 5. Hd2 {Hetman wspiera gońca i szykuje O-O-O.} h6 {Czarne pytają gońca o decyzję.} 6. Gh4 g5 {Czarne wypychają gońca, zdobywając przestrzeń na skrzydle królewskim.} 7. Gg3 Sh5 {Skoczek chce zbić gońca g3 i zniszczyć jego pozycję.} 8. O-O-O Sxg3 9. hxg3 {Białe otwierają kolumnę h do ataku.} Sc6 10. Sf3 Gg4 {Czarne rozwijają się i wiążą skoczka f3.}`,
  question:'Po co czarne grają h6 i g5 w Ataku Byrne\'a?',
  idea:'Czarne odpychają gońca z g5 i zdobywają przestrzeń, zamiast pozwolić na wiązanie skoczka f6.'
 },
 {
  id:'pirc-150',name:'Obrona Pirca: System 150',group:'black',color:'b',
  keywords:'pirc system 150 atak 150 Ge3 Hd2 b5 c6 Sbd7 Sh3 Sf2 czarne',
  pgn:`1. e4 d6 2. d4 Sf6 3. Sc3 g6 4. Ge3 {System 150: goniec na e3 od razu patrzy na centrum.} c6 5. Hd2 b5 {Czarne przygotowują fianchetto i grę na skrzydle hetmańskim.} 6. f3 Sbd7 7. Sh3 Gb7 8. Sf2 e5 {Czarne uderzają w centrum.} 9. d5 {Białe zamykają pozycję i przenoszą grę na skrzydła.}`,
  question:'Po co białe grają Sh3 i Sf2 w Systemie 150?',
  idea:'Skoczek z h3 przez f2 wzmacnia centrum i przygotowuje grę na skrzydle królewskim.'
 },
  {
   id:'sicilian-najdorf',name:'Obrona Sycylijska: Wariant Najdorfa',group:'black',color:'b',
  keywords:'najdorf sycylijska sicilian a6 e5 Ge3 Gg5 atak angielski english attack O-O-O',
  pgn:`1. e4 c5 {Sycylijska — walka o pole d4.} 2. Sf3 {Rozwój skoczka.} (2... Sc6 {Swesznikow zamiast d6.} 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 e5 6. Sdb5 d6 7. Gg5 a6 8. Sa3 b5 {Ostra walka o pole d5.}) d6 3. d4 cxd4 4. Sxd4 {Białe odbijają w centrum.} Sf6 {Rozwój z atakiem na e4.} 5. Sc3 {Obrona skoczka.} a6 {[%csl Ga6,Gd6] Najdorf — charakterystyczne pionki a6 i d6.} 6. Ge3 {Wstęp do ataku angielskiego.} (6. Gg5 e6 {Główna linia Najdorfa — wiązanie skoczka.} 7. f4 Ge7 8. Hf3 Hc7 9. O-O-O Sbd7 10. g4 b5 11. Gxf6 Sxf6 12. g5 Sd7 {Ostra walka na obu skrzydłach.}) (6. Ge3 e5 7. Sf3 {Alternatywa: skoczek na f3 zamiast b3.} Ge7 8. Gc4 O-O 9. O-O {Spokojniejszy plan — patrz kurs Obrona Sycylijska.}) e5 {Czarne zdobywają przestrzeń.} 7. Sb3 {Skoczek ucieka, robiąc miejsce dla f3.} Ge6 {Czarny goniec na e6.} 8. f3 {Wsparcie e4 i przygotowanie g4.} Ge7 {Czarny goniec broni króla.} 9. Hd2 {Hetman szykuje długą roszadę.} O-O {Czarne kończą rozwój.} 10. O-O-O {Przeciwne roszady — wyścig ataków!} Sbd7 {Czarny skoczek do gry.} 11. g4 {Szturm pionków!} b5 {Czarny kontratak na skrzydle hetmańskim.} 12. g5 {[%cal Gg5f6] [%csl Rf6] Pionek zdobywa tempo na skoczku.}`,
  question:'Jaki plan realizują białe po długiej roszadzie w ataku angielskim?',
  idea:'Szturm pionków g4-g5 i h4-h5 na roszadę czarnych, podczas gdy własny król stoi bezpiecznie na skrzydle hetmańskim.'
 },
 {
  id:'sicilian-dragon',name:'Obrona Sycylijska: Wariant Smoczy',group:'black',color:'b',
  keywords:'smok dragon sycylijska sicilian g6 Gg7 jugosłowiański yugoslav Ge3 f3 Hd2 O-O-O',
  pgn:`1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 {Rozwój skoczka.} 5. Sc3 g6 {Czarne przygotowują smoka.} 6. Ge3 {Rozwój gońca.} (6. Ge3 Gg7 7. Ge2 {Alternatywa: spokojny rozwój.} O-O 8. O-O Sc6 9. Sb3 Ge6 10. f4 Ha5 {Czarne naciskają na skrzydle hetmańskim.}) Gg7 {[%csl Gg7] Smok — goniec na wielkiej przekątnej.} 7. f3 {Wsparcie e4 i przygotowanie g4.} (7... Sc6 {Zamiast roszady.} 8. Hd2 O-O 9. Gc4 Gd7 10. O-O-O {Pozycja jak w głównej linii.}) O-O {Czarna roszada.} 8. Hd2 {Hetman szykuje O-O-O.} Sc6 {Czarny skoczek do gry.} (9. O-O-O {Roszada przed Gc4.} d5 10. exd5 Sxd5 11. Sxc6 bxc6 12. Gd4 {Białe wymieniają kluczowego gońca.}) 9. Gc4 {Goniec celuje w f7.} Gd7 {Czarny goniec przygotowuje Wc8.} 10. O-O-O {Przeciwne roszady — wyścig!} Wc8 {Wieża naciska na linię c.} 11. Gb3 {Goniec ucieka spod ataku.} Se5 {Skoczek atakuje punkt c4.} 12. h4 {[%cal Gh4h5,Gg2g4] Szturm na skrzydle królewskim.}`,
  question:'Jak czarne kontratakują w ataku jugosłowiańskim?',
  idea:'Po przeciwległych roszadach czarne grają Wc8, wymieniają skoczka i prowadzą atak pionków a-b na króla białych.'
 },
 {
  id:'sicilian-alapin',name:'Obrona Sycylijska: Kontra na Wariant Alapina',group:'black',color:'b',
  keywords:'alapin sycylijska sicilian c3 Sf6 Sd5 e5 d4 cxd4 kontra',
  pgn:`1. e4 c5 {Sycylijska — czarne prowokują c3.} 2. c3 {Wariant Alapina — przygotowanie d4.} (2... d5 {Czarne uderzają w centrum od razu.} 3. exd5 Hxd5 4. d4 Sf6 5. Sf3 e6 6. Gd3 Ge7 7. O-O O-O {Czarne mają równą grę.}) Sf6 {Czarny skoczek atakuje e4.} 3. e5 {Białe zdobywają przestrzeń.} (3. e5 Sd5 4. Sf3 {Alternatywa: najpierw skoczek.} Sc6 5. Gc4 Sb6 6. Gb5 d6 7. exd6 exd6 8. d4 {Białe otwierają centrum.}) Sd5 {[%csl Gd5] Skoczek zajmuje centralne pole.} 4. d4 {Białe atakują skoczka.} (4. d4 cxd4 5. Sf3 e6 {Zamiast Sc6.} 6. cxd4 d6 7. Gd3 Sc6 8. O-O Ge7 9. Sc3 O-O {Solidne ustawienie czarnych.}) cxd4 {Czarne wymieniają.} 5. Sf3 {Rozwój z obroną d4.} Sc6 {Czarny skoczek do gry.} 6. cxd4 {Białe odbijają.} d6 {Uderzenie w pionka e5.} 7. Gc4 {Goniec atakuje skoczka d5.} Sb6 {Skoczek ucieka z tempem.} 8. Gb5 {Goniec wiąże skoczka c6.} dxe5 {Czarne biją w centrum.} 9. Sxe5 {Skoczek odbija.} Gd7 {Czarny goniec wspiera c6.} 10. Sxd7 {Wymiana skoczków.} Hxd7 {Hetman odbija.} 11. Sc3 {Rozwój skoczka.} e6 {Czarne umacniają d5.} 12. O-O {[%cal Gd1e1] Białe kończą rozwój — hetman może przejść na e1.}`,
  question:'Jaka jest słabość wariantu Alapina?',
  idea:'Ruch c3 zabiera pole skoczka b1 — czarne dostają czas, a skoczek d5 staje się silną figurą centralną.'
 },
 {
  id:'french-winawer',name:'Obrona Francuska: Wariant Winawera',group:'black',color:'b',
  keywords:'winawer francuska french Gb4 e5 c5 a3 Gxc3 Se7 Hg4',
  pgn:`1. e4 e6 {Francuska — solidny łańcuch pionków.} 2. d4 d5 3. Sc3 Gb4 {Winawer: wiązanie skoczka c3.} 4. e5 {Białe zamykają centrum.} c5 {Kontratak na łańcuch.} 5. a3 {Wypytanie gońca.} Gxc3+ {Wymiana za strukturę.} 6. bxc3 {Białe z podwójnymi pionkami c.} (6... Ha5 {Alternatywa zamiast Se7.} 7. Gd2 Ha4 {Hetman naciska na skrzydło hetmańskie.} 8. Hb1 c4 {Czarne zamykają skrzydło hetmańskie.} 9. Sf3 Sc6 10. Ge2 Gd7 11. O-O O-O-O {Długa roszada — król ucieka z zagrożonego skrzydła.}) Se7 {Czarny skoczek broni g6 i f5.} (7. Hg4 Hc7 {Klasyczne: hetman broni g7.} 8. Hxg7 Wg8 9. Hxh7 cxd4 10. Kd1 {Król ucieka z linii c — patrz kurs Obrona Francuska.}) (7. Sf3 Ha5 8. Gd2 Ha4 {Hetman atakuje c2.} 9. Wb1 {Wieża broni pionka b2.}) 7. Hg4 {[%cal Gg4g7] Atak na g7.} O-O {Czarna roszada — nowoczesne podejście.} 8. Gd3 {Biały goniec celuje w h7.} f5 {Czarne zamykają przekątną.} 9. exf6 {Bicie w przelocie!} Wxf6 {Wieża odbija.} 10. Gg5 {Atak na wieżę.} Wf7 {Wieża wraca.} 11. Sf3 {Rozwój skoczka.} Sbc6 {Czarny skoczek do gry.} 12. O-O {[%csl Rf7] Wieża f7 to kluczowy obrońca skrzydła królewskiego.}`,
  question:'Dlaczego białe godzą się na podwójne pionki c w Winawerze?',
  idea:'W zamian za strukturę dostają parę gońców i mocne centrum — czarne muszą naciskać na nie ruchem c5.'
 },
 {
  id:'french-tarrasch',name:'Obrona Francuska: Wariant Tarrascha',group:'black',color:'b',
  keywords:'tarrasch francuska french Sd2 c5 exd5 izolowany pionek d5',
  pgn:`1. e4 e6 2. d4 d5 3. Sd2 {Tarrasch — skoczek zamiast Sc3.} c5 {Czarne uderzają w centrum.} (4. exd5 Hxd5 {Czarne biją hetmanem.} 5. Sgf3 cxd4 6. Gc4 Hd6 7. O-O Sc6 8. Sb3 Sf6 9. Sbxd4 Sxd4 10. Sxd4 {Białe wymieniają skoczków.}) 4. exd5 {Wymiana otwiera grę.} exd5 {Czarne odbijają.} (5. Sgf3 Sc6 6. Gb5 Gd6 7. dxc5 Gxc5 8. O-O Sge7 9. Sb3 Gd6 10. Sbd4 O-O {Wcześniejsza wymiana — pozycja jak w głównej linii.}) 5. Sgf3 {Rozwój skoczka.} (5. Sgf3 Sc6 6. Gd3 {Goniec zamiast Gb5.} Sge7 7. O-O Gg4 8. We1 Hd7 9. c3 {Białe przegrupowują skoczka d2.}) Sc6 {Czarny skoczek do gry.} 6. Gb5 {[%csl Rc6] Wiązanie skoczka c6.} Gd6 {Czarny goniec broni e5.} 7. O-O {Roszada.} Sge7 {Czarny skoczek do gry.} 8. dxc5 {Białe biją na c5.} Gxc5 {Goniec odbija.} 9. Sb3 {Skoczek atakuje gońca.} Gd6 {Goniec wraca.} 10. Sbd4 {[%csl Gd4] Skoczek na centralnym polu.} O-O {Czarna roszada.} 11. Ge3 {Wsparcie d4.} Gg4 {Czarny goniec wiąże skoczka f3.} 12. Ge2 {Białe uwalniają skoczka z wiązania.}`,
  question:'Na czym polega walka w wariancie Tarrascha?',
  idea:'Białe grają przeciw izolowanemu pionkowi d5 czarnych — czarne dostają w zamian aktywną grę figurową.'
 },
 {
  id:'caro-kann-advance',name:'Obrona Caro-Kann: Wariant Zaawansowany',group:'black',color:'b',
  keywords:'caro-kann zaawansowany advance e5 Gf5 Sf3 e6 Ge2 c5 Hb6',
  pgn:`1. e4 c6 {Caro-Kann — solidna obrona.} 2. d4 d5 3. e5 {Wariant zaawansowany — białe zdobywają przestrzeń.} Gf5 {Goniec wychodzi ZANIM czarne zagrają e6!} 4. Sf3 {Rozwój skoczka.} e6 {Czarne umacniają d5.} (5. Ge2 c5 6. Ge3 Hb6 7. Sc3 Sc6 8. O-O cxd4 9. Sxd4 Sxd4 10. Gxd4 {Goniec na długiej przekątnej broni b2.}) 5. Ge2 {Goniec przygotowuje roszadę.} c5 {[%csl Gf5] Kontratak na łańcuch pionków.} 6. Ge3 {Rozwój gońca.} Hb6 {[%cal Gb6b2] Hetman celuje w b2.} (7. Hc1 {Hetman broni b2.} Sd7 8. Sc3 Sgf6 9. O-O O-O-O {Długa roszada — ostra gra.}) 7. Sc3 {Obrona skoczkiem.} Sc6 {Czarny skoczek do gry.} 8. O-O {Roszada.} (8... Hxb2!? {Słynne, ale ryzykowne bicie pionka.} 9. Wb1 {Wieża wypiera hetmana.} Ha3 {Hetman ucieka — białe mają atak.}) Sge7 {Czarny skoczek do gry.} 9. dxc5 {Białe wymieniają w centrum.} Hxc5 {Hetman odbija.} 10. Sd4 {Skoczek atakuje f5 i c6.} Sxd4 {Wymiana skoczków.} 11. Gxd4 {[%csl Gd4] Goniec zajmuje mocną centralną przekątną.}`,
  question:'Dlaczego goniec c8 wychodzi na f5 zanim czarne zagrają e6?',
  idea:'Potem goniec ma otwarte wyjście — czarne rozwiązują problem białopolowego gońca, znany z obrony francuskiej.'
 },
 {
  id:'scandinavian-defense',name:'Obrona Skandynawska',group:'black',color:'b',
  keywords:'skandynawska scandinavian d5 Hxd5 Ha5 c6 Sf6',
  pgn:`1. e4 d5 {Skandynawska — natychmiastowe uderzenie.} 2. exd5 {Białe biją.} (2. exd5 Sf6 {Nowoczesna obrona: rozwój zamiast bicia.} 3. d4 Sxd5 4. c4 Sb6 5. Sf3 g6 6. Sc3 Gg7 7. Ge2 O-O {Czarne oddają tempo za strukturę.}) Hxd5 {Hetman odbija — czarne tracą tempo, ale mają solidną strukturę.} 3. Sc3 {Rozwój z tempem.} (3. Sc3 Ha5 4. d4 Sf6 5. Sf3 Gg4 {Czarny goniec wiąże skoczka.} 6. h3 Gh5 7. g4 Gg6 8. Se5 e6 9. Gg2 c6 {Czarny goniec poza łańcuchem.}) Ha5 {Hetman na bezpieczne pole.} 4. d4 {Białe budują centrum.} Sf6 {Czarny skoczek atakuje e4.} 5. Sf3 {Rozwój z obroną e4.} c6 {Czarne przygotowują kryjówkę dla hetmana.} (6. Gd3 {Goniec zamiast Gc4.} Gg4 7. O-O e6 8. h3 Gh5 9. Ge2 Sbd7 {Solidne ustawienie.}) 6. Gc4 {Goniec celuje w f7.} Gf5 {Czarny goniec poza łańcuchem.} 7. Gd2 {Rozwój gońca.} e6 {Czarne umacniają d5.} 8. He2 {Hetman wspiera e4.} Gb4 {Czarny goniec atakuje skoczka c3.} 9. O-O-O {Długa roszada — wieża na linię d.} Sbd7 {Czarny skoczek do gry.} 10. a3 {Wypytanie gońca.} Gxc3 {Wymiana gońca.} 11. Gxc3 {Białe odbijają.} Hc7 {Hetman wraca do gry.} 12. Se5 {[%cal Ge5f7,Ge5d7] Skoczek atakuje f7 i d7.}`,
  question:'Jaki jest główny plan czarnych w Skandynawskiej?',
  idea:'Rozwój figur za cenę tempa — hetman na a5, skoczek f6 i struktura c6-e6 dają solidną, elastyczną pozycję.'
 },
 {
  id:'alekhine-defense',name:'Obrona Alechina',group:'black',color:'b',
  keywords:'alechina alekhine Sf6 e5 Sd5 d6 Gg4 cztery pionki',
  pgn:`1. e4 Sf6 {Alechina — prowokacja centrum.} 2. e5 {Białe pchają pionka.} Sd5 {Skoczek ucieka.} (3. d4 d6 4. Sf3 dxe5 {Natychmiastowe bicie.} 5. Sxe5 Sd7 {Czarny skoczek wypiera skoczka.} 6. Sf3 S5f6 {Skoczek wraca do gry.} 7. Ge2 g6 8. O-O Gg7 9. c4 Sb6 {Czarne z solidną pozycją.}) 3. d4 {Centrum pionkowe.} d6 {Czarne podważają e5.} (4. c4 {Cztery pionki — agresywnie.} Sb6 5. f4 dxe5 6. fxe5 Sc6 7. Ge3 Gf5 8. Sc3 e6 9. Sf3 Ge7 10. Ge2 O-O {Czarne stoją ciasno, ale solidnie.}) 4. Sf3 {Rozwój z obroną e5.} Gg4 {Czarny goniec wiąże skoczka.} 5. Ge2 {Białe uwalniają wiązanie.} e6 {Czarne umacniają skoczka d5.} 6. O-O {Roszada.} Ge7 {Czarny goniec broni króla.} 7. c4 {Wypieranie skoczka.} Sb6 {Skoczek ucieka.} 8. Sc3 {Rozwój skoczka.} O-O {Czarna roszada.} (9. h3 {Wypytanie gońca.} Gh5 10. Ge3 d5 {Czarne realizują przełamywanie d5.}) 9. Ge3 {Rozwój gońca.} d5!? {[%csl Gd5] Przełamywanie d5 — kluczowy ruch Alechina.} 10. c5 {Białe zamykają skrzydło.} Gxf3 {Wymiana skoczka.} 11. Gxf3 {Białe odbijają.} Sc4 {[%cal Gc4e3] Skoczek atakuje gońca e3.} 12. Gc1 {Goniec wraca.} Sc6 {Czarny skoczek do gry.}`,
  question:'Dlaczego czarne prowokują pchanie pionków e5 i c4?',
  idea:'Białe zdobywają przestrzeń, ale osłabiają pola — czarne rozbijają centrum ruchem d6-d5 i atakują wysunięte pionki.'
 },
 {
  id:'petroff-defense',name:'Obrona Rosyjska (Pietrowa)',group:'black',color:'b',
  keywords:'petrowa petroff rosyjska russian Sf6 Sxe5 d6 Sxe4 d5',
  pgn:`1. e4 e5 2. Sf3 Sf6 {Pietrow — symetria.} (3. d4 {Białe mogą też zagrać d4.} Sxe4 {Czarny skoczek bije pionka.} 4. Gd3 d5 5. Sxe5 Sd7 6. Sxd7 Gxd7 7. O-O Gd6 {Czarne kończą rozwój.}) 3. Sxe5 {Białe biją pionka.} d6 {Czarne wypytują skoczka.} 4. Sf3 {Skoczek wraca.} Sxe4 {Czarne odbijają pionka.} (5. He2 {Wypytanie skoczka.} He7 6. d3 Sf6 7. Gg5 Hxe2+ 8. Gxe2 Ge7 9. Sc3 Sc6 {Czarne z równą grą.}) 5. d4 {Białe budują centrum.} d5 {Czarne umacniają skoczka.} 6. Gd3 {Goniec atakuje e4.} (6... Sc6 {Zamiast Ge7.} 7. O-O Ge7 8. c4 Sb4!? 9. Ge2 O-O {Czarny skoczek prowokuje osłabienie.}) Ge7 {Czarny goniec broni króla.} 7. O-O {Roszada.} Sc6 {Czarny skoczek do gry.} 8. We1 {Wieża naciska na e4.} Gg4 {[%cal Gg4f3] Goniec wiąże skoczka f3.} 9. c4 {Białe podważają d5.} Sf6 {Skoczek wraca.} 10. Sc3 {Rozwój skoczka.} O-O {Czarna roszada.} 11. Ge3 {[%csl Gd5] Nacisk na izolowanego pionka d5.}`,
  question:'Jak czarne wyrównują w obronie Pietrowa?',
  idea:'Symetrycznie biją pionka e4 i budują pozycję na bazie struktury d5, Ge7 i Sc6 — bez słabości.'
 },
 {
  id:'qgd-orthodox',name:'Gambit Hetmański Odrzucony: Wariant Wymienny',group:'black',color:'b',
  keywords:'gambit hetmański odrzucony exchange wymienny cxd5 Gg5 c6 ortodoksyjny',
  pgn:`1. d4 d5 2. c4 e6 3. Sc3 Sf6 {Gambit hetmański odrzucony.} (4. Sf3 {Zamiast wymiany na d5.} Ge7 5. Gg5 O-O 6. e3 Sbd7 7. Wc1 c6 8. Gd3 dxc4 9. Gxc4 Sd5 {Czarna obrona Laskera.}) 4. cxd5 {Wariant wymienny.} exd5 {Czarne odbijają.} 5. Gg5 {Wiązanie skoczka f6.} c6 {Czarne umacniają d5.} (6. Hc2 {Wariant z hetmanem.} Ge7 7. e3 Sbd7 8. Gd3 O-O 9. Sge2 We8 10. O-O Sf8 {Standardowy manewr odciążenia.}) 6. e3 {Przygotowanie gońca d3.} (6... Gf5 {Czarne od razu rozwijają gońca.} 7. Hf3 Gg6 8. Gxf6 Hxf6 9. Hxf6 gxf6 10. Gd3 Sd7 {Czarne z parą gońców za strukturę.}) Ge7 {Czarny goniec broni króla.} 7. Gd3 {Goniec celuje w h7.} O-O {Czarna roszada.} 8. Hc2 {Hetman wspiera atak.} Sbd7 {Czarny skoczek do gry.} 9. Sf3 {Rozwój skoczka.} We8 {Wieża na linię e.} 10. O-O {Roszada.} Sf8 {Manewr odciążenia — skoczek broni h7.} 11. Wab1 {Przygotowanie ataku mniejszości.} a5 {Czarne zyskują przestrzeń.} 12. a3 {[%cal Gb1b5] Białe szykują przełamywanie b4.}`,
  question:'Jaki plan mają białe w wariancie wymiennym?',
  idea:'Atak mniejszości: b4-b5 osłabia pionki czarnych na skrzydle hetmańskim — czarne kontrują na skrzydle królewskim.'
 },
 {
  id:'slav-defense',name:'Obrona Słowiańska',group:'black',color:'b',
  keywords:'słowiańska slav c6 dxc4 Gf5 a4 e3',
  pgn:`1. d4 d5 2. c4 c6 {Słowiańska — c6 zamiast e6.} 3. Sf3 Sf6 4. Sc3 dxc4 {Czarne przyjmują gambit.} (5. e4 {Gambit słowiański.} b5 6. e5 Sd5 7. a4 e6 8. axb5 Sxc3 9. bxc3 cxb5 10. Sg5 Gb7 11. Hh5 {Ostra gra z wzajemnymi szansami.}) 5. a4 {Zapobiega b5.} Gf5 {[%csl Gf5] Kluczowy rozwój gońca — poza łańcuchem.} (6. Se5 {Skoczek celuje w f7 i c6.} Sbd7 7. Sxc4 Hc7 8. g3 e5 9. dxe5 Sxe5 10. Gf4 Sfd7 11. Gg2 {Białe wymieniają w centrum.}) 6. e3 {Przygotowanie Gxc4.} e6 {Czarne umacniają d5.} 7. Gxc4 {Odzyskanie pionka.} Gb4 {Czarny goniec atakuje skoczka c3.} 8. O-O {Roszada.} O-O {Czarna roszada.} 9. He2 {Hetman wspiera e4.} (9... Gg6 {Goniec ucieka od razu.} 10. e4 Sbd7 11. Gd3 Gh5 12. e5 {Pozycja jak w głównej linii.}) Sbd7 {Czarny skoczek do gry.} 10. e4 {Uderzenie w centrum.} Gg6 {Goniec ucieka.} 11. Gd3 {Wymiana gońców.} Gh5 {Goniec chowa się.} 12. e5 {Białe zdobywają przestrzeń.} Sd5 {[%cal Gd5c3] Skoczek atakuje c3.}`,
  question:'Czym Słowiańska różni się od Gambitu Hetmańskiego?',
  idea:'Czarne grają c6, dzięki czemu goniec c8 wychodzi na f5 zanim zagrają e6 — rozwiązują problem białopolowego gońca.'
 },
 {
  id:'nimzo-indian',name:'Obrona Nimzowitscha',group:'black',color:'b',
  keywords:'nimzo nimzowitsch Gb4 e3 Rubinstein d5 c5',
  pgn:`1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 {Nimzo — wiązanie skoczka c3.} (4. Hc2 {Wariant klasyczny zamiast e3.} d5 5. a3 Gxc3+ 6. Hxc3 Se4 7. Hc2 c5 8. dxc5 Sc6 9. Sf3 Ha5+ 10. Sd2 Sd4 {Czarne z aktywną grą.}) 4. e3 {Wariant Rubinsteina.} O-O {Czarna roszada.} (5. Sge2 {Zamiast Gd3.} d5 6. a3 Ge7 7. cxd5 Sxd5 8. Gd2 Sd7 9. Sxd5 exd5 10. Sc3 Sf6 {Czarne z solidną strukturą.}) 5. Gd3 {Goniec celuje w h7.} d5 {Czarne walczą o centrum.} 6. Sf3 {Rozwój skoczka.} c5 {Czarne uderzają w centrum.} 7. O-O {Roszada.} (7... dxc4 {Wcześniejsze bicie.} 8. Gxc4 Sbd7 9. He2 b6 10. Wd1 cxd4 11. exd4 Gb7 {Czarne ustawiają fianchetto.}) Sc6 {Czarny skoczek do gry.} 8. a3 {Wypytanie gońca.} Gxc3 {Wymiana za strukturę.} 9. bxc3 {Białe odbijają pionkiem.} dxc4 {Czarne wymieniają w centrum.} 10. Gxc4 {Odzyskanie pionka.} Hc7 {Hetman naciska na linię c.} 11. Gd3 {[%cal Gd3h7] Goniec wraca na przekątną ataku h7.} e5 {Czarne uwalniają gońca c8.} 12. Hc2 {Hetman broni pola e4.}`,
  question:'Co czarne oddają, wymieniając gońca b4 na skoczka c3?',
  idea:'Białe dostają parę gońców, ale podwójne pionki c — czarne grają przeciw tej strukturze i blokują centrum.'
 },
 {
  id:'grunfeld-defense',name:'Obrona Grünfelda',group:'black',color:'b',
  keywords:'grünfeld grunfeld g6 d5 Sxc3 Gg7 c5',
  pgn:`1. d4 Sf6 2. c4 g6 3. Sc3 d5 {Grünfeld — czarne oddają centrum.} 4. cxd5 {Wariant wymienny.} Sxd5 {Skoczek odbija.} 5. e4 {Białe budują wielkie centrum.} Sxc3 {Czarne wymieniają skoczka.} 6. bxc3 {Białe odbijają pionkiem.} (6... c5 {Czarne uderzają zanim zagrają Gg7.} 7. Sf3 Gg7 8. Gb5+ Gd7 9. Gxd7+ Hxd7 10. O-O Sc6 11. We1 O-O {Spokojna gra.}) Gg7 {[%csl Gg7] Goniec na wielkiej przekątnej.} 7. Gc4 {Goniec celuje w f7.} c5 {[%cal Gc5d4] Uderzenie w centrum d4.} 8. Se2 {Skoczek broni d4.} (8... Sc6 {Zamiast roszady.} 9. Ge3 O-O 10. O-O Gg4 11. f3 Sa5 12. Gxf7+ {Klasyczna ofiara na f7.}) O-O {Czarna roszada.} 9. O-O {Roszada.} Sc6 {Czarny skoczek naciska na d4.} 10. Ge3 {Wsparcie d4.} (10... Gg4!? {Wiązanie skoczka e2.} 11. f3 Sa5 12. Gd3 {Goniec ucieka przed skoczkiem.}) Hc7 {Hetman na linię c.} 11. Wc1 {Wieża naciska na linię c.} Gd7 {Czarny goniec zwalnia drogę wieży.} 12. Hd2 {[%cal Ge3h6] Hetman szykuje wymianę gońca g7.}`,
  question:'Na czym polega gra czarnych w obronie Grünfelda?',
  idea:'Czarne oddają centrum, a potem rozbijają je ruchem c5 oraz naciskiem gońca g7 i hetmana po linii c.'
 },
 {
  id:'dutch-leningrad',name:'Obrona Holenderska: System Leningradzki',group:'black',color:'b',
  keywords:'holenderska leningradzki leningrad dutch f5 g6 Gg7 He8',
  pgn:`1. d4 f5 {Holenderska — czarne od razu grają na skrzydle królewskim.} 2. g3 {Fianchetto przeciw fianchettu.} Sf6 {Czarny skoczek do gry.} 3. Gg2 {Goniec na długiej przekątnej.} g6 {Czarne przygotowują Leningradzką.} 4. Sf3 {Rozwój skoczka.} Gg7 {Czarny goniec na wielkiej przekątnej.} 5. O-O {Roszada.} O-O {Czarna roszada.} 6. c4 {Białe walczą o centrum.} d6 {Czarne umacniają e5.} (7. b3 {Alternatywa: fianchetto na skrzydle hetmańskim.} He8 {Czarny hetman szykuje e5.} 8. Gb2 e5 9. dxe5 dxe5 10. Sc3 c6 11. Hc2 Sa6 {Czarne realizują przełamywanie e5.}) 7. Sc3 {Rozwój skoczka.} (7... a5 {Bez manewru hetmana.} 8. d5 Sa6 9. Wb1 Gd7 10. b3 c6 11. Gb2 Hc7 {Czarne szykują grę na skrzydle hetmańskim.}) He8 {[%csl Ge8] Klasyczny manewr hetmana — wspiera przełamywanie e5.} (8. Wb1 {Wieża wspiera b4.} a5 9. b3 Sa6 10. Gb2 Gd7 11. d5 {Zamknięcie centrum.} Sb4 {Skoczek wchodzi na b4.}) 8. d5 {Białe zamykają centrum.} a5 {Czarne zdobywają przestrzeń.} 9. Sb5 {Skoczek celuje w c7 i d6.} Sa6 {Czarny skoczek broni c7.} 10. Wb1 {Wieża wspiera b4.} Gd7 {Czarny goniec szykuje c6.} 11. b3 {Białe umacniają skrzydło hetmańskie.} c6 {[%csl Gd5] Czarne podważają pionka d5.} 12. Sc3 {Skoczek wraca.}`,
  question:'Jaki jest plan czarnych w Leningradzkiej?',
  idea:'Atak na skrzydle królewskim: pionki f5-g6, manewr He8 i przełamywanie e5 — goniec g7 strzela po długiej przekątnej.'
 }
];

/* Opisy wariantów (używane, gdy po ukończeniu kursu wybierasz polecany wariant tej samej rodziny otwarcia):
   krótko wyjaśniają, co charakteryzuje wariant i dlaczego strona gra w nim dany ruch. */
window.OPENINGS_BRANCH={
 'ruy-lopez':'Białe cofają gońca na a4 i utrzymują napięcie wokół skoczka c6, który pilnuje pionka e5. Nie spieszą się z wymianą: szybka roszada i spokojna presja w centrum dają długą, bogatą grę pozycyjną.',
 'ruy-lopez-exchange':'Białe od razu wymieniają gońca na skoczka c6. Czarne dostają podwójne pionki na kolumnie c, a białe zdrową większość pionków na skrzydle królewskim, co daje im przewagę w końcówce. W zamian czarne mają parę gońców i łatwy rozwój.',
 'sicilian-defense':'Białe wracają skoczkiem na f3 i spokojnie bronią pionka e4. Dzięki temu czarne mogą rozwinąć się naturalnie (Ge7, roszada) i walczyć o centrum bez ryzyka szybkiego ataku.',
 'sicilian-najdorf':'Białe cofają skoczka na b3, by nie dać się wymienić i utrzymać kontrolę nad centrum, a czarne odpowiadają Ge6, kontrolując pole d5 i przygotowując plan z b5 oraz atakiem na skrzydle hetmańskim. To najostrzejsza i najczęściej grana wersja Sycylijskiej.',
 'sicilian-dragon':'Czarne grają g6 i Gg7: goniec na długiej przekątnej „smoka” celuje w skrzydło hetmańskie białych. Białe odpowiadają zwykle długą roszadą i atakiem pionkami h i g na króla czarnych — gra jest bardzo ostra i taktyczna.',
 'sicilian-alapin':'Białe grają c3, żeby zbudować duże centrum d4 i uniknąć teorii otwartych wariantów Sycylijskiej. Czarne odpowiadają Sf6 i d5 albo c5xd4, szybko uderzając w centrum, zanim białe je umocnią.',
 'french-defense':'Białe rozwijają skoczka na c3, a czarne wiążą go gońcem b4 i uderzają w centrum pionkiem c5. Każda ze stron walczy o inicjatywę na przeciwnym skrzydle: białe na królewskim, czarne na hetmańskim.',
 'french-winawer':'Czarne wiążą skoczka c3 gońcem b4 i po e5 c5 niszczą pionkowy łańcuch białych. Białe dostają parę gońców, ale mają osłabione pionki na skrzydle hetmańskim — gra jest ostra, z wymianami i kontratakiem.',
 'french-tarrasch':'Białe grają Sd2 zamiast Sc3, by uniknąć wiązania gońcem b4 i zachować pionek e4. Gra jest spokojniejsza i pozycyjna, z walką o centrum i punkt d4/d5.',
 'caro-kann':'Białe grają klasycznie Sc3 i po wymianie na e4 oddają centrum, ale zachowują lepszy rozwój. Czarne wyprowadzają gońca c8 przed zamknięciem pionkami (Gf5) i mają bardzo solidną strukturę.',
 'caro-kann-advance':'Białe przesuwają pionka na e5, zdobywając przestrzeń i zamykając linię gońca c8. Czarne odpowiadają Gf5 i e6, a plan to uderzenie c5 w centrum białych; gra jest manewrowa, z walką o pole d4 i słabość c3.',
 'pirc-defense':'Białe rozwijają się spokojnie (Sf3, Ge2, roszada). Czarne budują fianchetto i walczą o centrum od flanki, a po pozycyjnym rozwoju mogą zaatakować środek ruchami c5 lub e5.',
 'pirc-austrian':'Białe budują duże centrum e4-d4-f4 i dążą do ataku pionkami. Czarne nie przestraszają się — odpowiadają kontratakiem w centrum (c5, Sg4) i atakiem na pionki e5/f4, bo duża przewaga przestrzeni daje też białym słabe punkty.',
 'pirc-byrne':'Białe wiążą skoczka f6 gońcem g5 i szykują długą roszadę oraz atak. Czarne odpowiadają h6 i g5, wypychając gońca i zdobywając przestrzeń, zanim białe zdążą użyć wiązania.',
 'pirc-150':'Białe grają Ge3, Hd2 i f3, szykując długą roszadę i atak pionkami na skrzydle królewskim. Czarne odpowiadają c6 i b5 — kontrą na skrzydle hetmańskim, gdzie białe są słabsze.',
 'queens-gambit':'Białe oferują pionka c4, żeby odciągnąć pionka d5 z centrum. Jeśli czarne go przyjmą, białe odzyskają go z lepszym rozwojem i dużym centrum.',
 'qgd-orthodox':'Czarne odrzucają gambit (e6) i budują solidną pozycję, a białe wymieniają pionki w wariancie wymiennym. Powstaje struktura z presją na skrzydle hetmańskim białych (plan mniejszości) i spokojną grą czarnych.'
};
window.OPENINGS_DB=DB;
/* =====================================================================
   Lokalny słownik ECO offline — window.ECO_OFFLINE
   =====================================================================
   Klucze: znormalizowane sekwencje ruchów w polskiej notacji SAN
   (S=skoczek, G=goniec, W=wieża, H=hetman, O-O/O-O-O roszady,
   bez znaków szacha/mata). Wartości: { eco, name } — kod ECO i polska
   nazwa otwarcia. Najdłuższe dopasowanie prefiksu partii wygrywa —
   działa natychmiast i bez internetu (uzupełnienie: Lichess Explorer).
   ===================================================================== */
const ECO={
 /* ---------- A00–A09: nieregularne, Larsen, Bird, Réti ---------- */
 "1. a3":{eco:"A00",name:"Otwarcie Anderssena"},
 "1. a4":{eco:"A00",name:"Atak Ware'a"},
 "1. b4":{eco:"A00",name:"Otwarcie Sokolskiego"},
 "1. c3":{eco:"A00",name:"Otwarcie Saragossy"},
 "1. d3":{eco:"A00",name:"Otwarcie Miesesa"},
 "1. e3":{eco:"A00",name:"Otwarcie van 't Kruijsa"},
 "1. f3":{eco:"A00",name:"Otwarcie Barnesa"},
 "1. g3":{eco:"A00",name:"Otwarcie Benkő"},
 "1. h3":{eco:"A00",name:"Otwarcie Clemenza"},
 "1. g4":{eco:"A00",name:"Atak Groba"},
 "1. h4":{eco:"A00",name:"Otwarcie Kadasa"},
 "1. Sc3":{eco:"A00",name:"Otwarcie Dunsta"},
 "1. b3":{eco:"A01",name:"Otwarcie Larsena"},
 "1. b3 e5 2. Gb2 Sc6 3. e3":{eco:"A01",name:"Otwarcie Larsena"},
 "1. f4":{eco:"A02",name:"Otwarcie Birda"},
 "1. f4 d5":{eco:"A02",name:"Otwarcie Birda"},
 "1. f4 e5":{eco:"A02",name:"Gambit Froma (Bird)"},
 "1. Sf3":{eco:"A04",name:"Otwarcie Rétiego / Zukertorta"},
 "1. Sf3 d5":{eco:"A06",name:"Otwarcie Rétiego"},
 "1. Sf3 d5 2. c4":{eco:"A09",name:"Otwarcie Rétiego"},
 "1. Sf3 d5 2. g3":{eco:"A07",name:"Otwarcie Rétiego, fianchetto"},
 "1. Sf3 Sf6 2. g3":{eco:"A05",name:"Otwarcie Rétiego"},

 /* ---------- A10–A39: partia angielska ---------- */
 "1. c4":{eco:"A10",name:"Partia angielska"},
 "1. c4 e5":{eco:"A20",name:"Partia angielska, sycylijska na odwrót"},
 "1. c4 e5 2. Sc3 Sf6 3. Sf3 Sc6":{eco:"A28",name:"Partia angielska, cztery skoczki"},
 "1. c4 e5 2. g3":{eco:"A20",name:"Partia angielska, fianchetto"},
 "1. c4 c5":{eco:"A30",name:"Partia angielska, symetryczna"},
 "1. c4 c5 2. Sf3 Sf6 3. d4 cxd4 4. Sxd4":{eco:"A33",name:"Partia angielska, symetryczna"},
 "1. c4 c5 2. Sc3 Sc6 3. g3 g6 4. Gg2 Gg7":{eco:"A34",name:"Partia angielska, symetryczna"},
 "1. c4 Sf6":{eco:"A15",name:"Partia angielska, obrona indyjska"},
 "1. c4 Sf6 2. Sc3 e6 3. Sf3 b6":{eco:"A17",name:"Partia angielska, hetmańsko-indyjska"},
 "1. c4 Sf6 2. Sc3 e6 3. e4":{eco:"A18",name:"Partia angielska, atak Mikénasa"},
 "1. c4 e6":{eco:"A13",name:"Partia angielska, obrona Agincourt"},
 "1. c4 e6 2. Sc3 d5":{eco:"A13",name:"Partia angielska, Agincourt"},
 "1. c4 c6":{eco:"A11",name:"Partia angielska, obrona Caro-Kann"},
 "1. c4 g6":{eco:"A15",name:"Partia angielska, obrona wschodnioindyjska"},
 "1. c4 f5":{eco:"A10",name:"Partia angielska, obrona holenderska"},
 "1. c4 d5":{eco:"A10",name:"Partia angielska, anglo-skandynawska"},

 /* ---------- A40–A44: 1. d4 nieregularne ---------- */
 "1. d4":{eco:"A40",name:"Otwarcie pionem hetmańskim"},
 "1. d4 e6":{eco:"A40",name:"Otwarcie Horwitza"},
 "1. d4 b5":{eco:"A40",name:"Obrona polska"},
 "1. d4 e5":{eco:"A40",name:"Gambit Englund"},
 "1. d4 d6":{eco:"A41",name:"Obrona Wade'a"},
 "1. d4 c5":{eco:"A43",name:"Stara obrona Benoni"},
 "1. d4 c5 2. d5":{eco:"A44",name:"Obrona Benoni, wariant zamknięty"},

 /* ---------- A45–A56: indyjskie mniejsze ---------- */
 "1. d4 Sf6":{eco:"A45",name:"Otwarcie indyjskie"},
 "1. d4 Sf6 2. Gg5":{eco:"A45",name:"Atak Trompowskiego"},
 "1. d4 Sf6 2. Sf3":{eco:"A46",name:"Otwarcie indyjskie"},
 "1. d4 Sf6 2. Sf3 e6 3. Gg5":{eco:"A46",name:"Atak Torre"},
 "1. d4 Sf6 2. Sf3 g6 3. Gg5":{eco:"A46",name:"Atak Torre, wariant g6"},
 "1. d4 Sf6 2. c4":{eco:"A50",name:"Obrona indyjska"},
 "1. d4 Sf6 2. c4 Sc6":{eco:"A50",name:"Obrona meksykańska"},
 "1. d4 Sf6 2. c4 d6":{eco:"A53",name:"Stara obrona indyjska"},
 "1. d4 Sf6 2. c4 d6 3. Sc3 e5":{eco:"A54",name:"Stara obrona indyjska"},
 "1. d4 Sf6 2. c4 e6":{eco:"E00",name:"Obrona indyjska, e6"},
 "1. d4 Sf6 2. c4 g6":{eco:"E60",name:"Obrona królewsko-indyjska"},

 /* ---------- A57–A79: Benoni / Benko ---------- */
 "1. d4 Sf6 2. c4 c5":{eco:"A56",name:"Obrona Benoni"},
 "1. d4 Sf6 2. c4 c5 3. d5":{eco:"A60",name:"Obrona Benoni"},
 "1. d4 Sf6 2. c4 c5 3. d5 e6":{eco:"A60",name:"Obrona Benoni nowoczesna"},
 "1. d4 Sf6 2. c4 c5 3. d5 e6 4. Sc3 exd5 5. cxd5 d6":{eco:"A61",name:"Obrona Benoni nowoczesna"},
 "1. d4 Sf6 2. c4 c5 3. d5 e6 4. Sc3 exd5 5. cxd5 d6 6. e4 g6":{eco:"A61",name:"Obrona Benoni nowoczesna"},
 "1. d4 Sf6 2. c4 c5 3. d5 e6 4. Sc3 exd5 5. cxd5 d6 6. e4 g6 7. f4":{eco:"A68",name:"Obrona Benoni, cztery pionki"},
 "1. d4 Sf6 2. c4 c5 3. d5 e5":{eco:"A65",name:"Obrona Benoni, wariant czeski"},
 "1. d4 Sf6 2. c4 c5 3. d5 e5 4. Sc3 d6":{eco:"A65",name:"Obrona Benoni, wariant czeski"},
 "1. d4 Sf6 2. c4 c5 3. d5 b5":{eco:"A57",name:"Gambit Benko"},
 "1. d4 Sf6 2. c4 c5 3. d5 b5 4. cxb5 a6":{eco:"A58",name:"Gambit Benko przyjęty"},

 /* ---------- A80–A99: obrona holenderska ---------- */
 "1. d4 f5":{eco:"A80",name:"Obrona holenderska"},
 "1. d4 f5 2. e4":{eco:"A82",name:"Gambit Stauntona"},
 "1. d4 f5 2. g3":{eco:"A81",name:"Obrona holenderska, fianchetto"},
 "1. d4 f5 2. g3 Sf6 3. Gg2 g6":{eco:"A87",name:"Obrona holenderska, wariant leningradzki"},
 "1. d4 f5 2. c4 Sf6 3. g3":{eco:"A86",name:"Obrona holenderska, fianchetto"},
 "1. d4 f5 2. c4 Sf6 3. g3 e6 4. Gg2":{eco:"A90",name:"Obrona holenderska, stonewall"},
 "1. d4 f5 2. c4 Sf6 3. Sc3":{eco:"A84",name:"Obrona holenderska"},

 /* ---------- B00–B09: 1. e4 nieregularne, skandynawska, Alechin, Pirc ---------- */
 "1. e4":{eco:"B00",name:"Otwarcie pionem królewskim"},
 "1. e4 Sc6":{eco:"B00",name:"Obrona Nimzowitscha"},
 "1. e4 a6":{eco:"B00",name:"Obrona St. George'a"},
 "1. e4 b6":{eco:"B00",name:"Obrona Owena"},
 "1. e4 d5":{eco:"B01",name:"Obrona skandynawska"},
 "1. e4 d5 2. exd5 Hxd5 3. Sc3":{eco:"B01",name:"Obrona skandynawska, główna"},
 "1. e4 d5 2. exd5 Hxd5 3. Sc3 Ha5":{eco:"B01",name:"Obrona skandynawska"},
 "1. e4 d5 2. exd5 Sf6":{eco:"B01",name:"Obrona skandynawska, nowoczesna"},
 "1. e4 Sf6":{eco:"B02",name:"Obrona Alechina"},
 "1. e4 Sf6 2. e5 Sd5 3. d4 d6":{eco:"B04",name:"Obrona Alechina, nowoczesna"},
 "1. e4 Sf6 2. e5 Sd5 3. c4 Sb6 4. d4 d6":{eco:"B03",name:"Obrona Alechina, cztery pionki"},
 "1. e4 g6":{eco:"B06",name:"Obrona nowoczesna"},
 "1. e4 g6 2. d4 Gg7":{eco:"B06",name:"Obrona nowoczesna"},
 "1. e4 d6":{eco:"B07",name:"Obrona Pirca"},
 "1. e4 d6 2. d4 Sf6 3. Sc3 g6":{eco:"B07",name:"Obrona Pirca"},
 "1. e4 d6 2. d4 Sf6 3. Sc3 g6 4. f4":{eco:"B09",name:"Obrona Pirca, atak austriacki"},

 /* ---------- B10–B19: Caro-Kann ---------- */
 "1. e4 c6":{eco:"B10",name:"Obrona Caro-Kann"},
 "1. e4 c6 2. d4 d5 3. Sc3 dxe4 4. Sxe4 Gf5":{eco:"B18",name:"Obrona Caro-Kann, klasyczna"},
 "1. e4 c6 2. d4 d5 3. Sc3 dxe4 4. Sxe4 Gf5 5. Sg3 Gg6 6. h4":{eco:"B19",name:"Obrona Caro-Kann, klasyczna"},
 "1. e4 c6 2. d4 d5 3. Sc3 dxe4 4. Sxe4 Sd7":{eco:"B17",name:"Obrona Caro-Kann, Smysłowa"},
 "1. e4 c6 2. d4 d5 3. Sc3 dxe4 4. Sxe4 Sf6 5. Sxf6 exf6":{eco:"B15",name:"Obrona Caro-Kann"},
 "1. e4 c6 2. d4 d5 3. e5":{eco:"B12",name:"Obrona Caro-Kann, wariant posunięcia"},
 "1. e4 c6 2. d4 d5 3. e5 Gf5":{eco:"B12",name:"Obrona Caro-Kann, wariant posunięcia"},
 "1. e4 c6 2. d4 d5 3. exd5 cxd5 4. c4":{eco:"B13",name:"Obrona Caro-Kann, atak Panowa"},
 "1. e4 c6 2. d4 d5 3. Sd2":{eco:"B11",name:"Obrona Caro-Kann, 3. Sd2"},
 "1. e4 c6 2. d4 d5 3. Sd2 dxe4 4. Sxe4 Sd7":{eco:"B11",name:"Obrona Caro-Kann, 3. Sd2"},

 /* ---------- B20–B99: sycylijska ---------- */
 "1. e4 c5":{eco:"B20",name:"Obrona sycylijska"},
 "1. e4 c5 2. b4":{eco:"B20",name:"Gambit skrzydłowy (sycylijska)"},
 "1. e4 c5 2. f4":{eco:"B21",name:"Sycylijska, gambit McDonnella"},
 "1. e4 c5 2. d4 cxd4 3. c3":{eco:"B21",name:"Gambit Morra"},
 "1. e4 c5 2. c3":{eco:"B22",name:"Sycylijska, wariant Alapina"},
 "1. e4 c5 2. c3 d5 3. exd5 Hxd5 4. d4":{eco:"B22",name:"Sycylijska, wariant Alapina"},
 "1. e4 c5 2. Sc3":{eco:"B23",name:"Sycylijska zamknięta"},
 "1. e4 c5 2. Sc3 Sc6 3. g3":{eco:"B24",name:"Sycylijska zamknięta"},
 "1. e4 c5 2. Sf3":{eco:"B27",name:"Obrona sycylijska"},
 "1. e4 c5 2. Sf3 g6":{eco:"B27",name:"Sycylijska, hiperprzyspieszony smok"},
 "1. e4 c5 2. Sf3 Sf6":{eco:"B27",name:"Sycylijska, 2...Sf6"},
 "1. e4 c5 2. Sf3 a6":{eco:"B28",name:"Sycylijska, wariant O'Kelly'ego"},
 "1. e4 c5 2. Sf3 d6":{eco:"B50",name:"Obrona sycylijska"},
 "1. e4 c5 2. Sf3 d6 3. Gb5":{eco:"B51",name:"Sycylijska, wariant moskiewski"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 a6":{eco:"B90",name:"Sycylijska, wariant Najdorfa"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 a6 6. Ge3":{eco:"B90",name:"Najdorf, atak angielski"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 a6 6. Gg5":{eco:"B94",name:"Najdorf, 6. Gg5"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 a6 6. Gc4":{eco:"B87",name:"Najdorf, atak Sozina"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 g6":{eco:"B70",name:"Sycylijska, wariant smoczy"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 g6 6. Ge3 Gg7 7. f3":{eco:"B78",name:"Smok, atak jugosłowiański"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 e6":{eco:"B80",name:"Sycylijska, Scheveningen"},
 "1. e4 c5 2. Sf3 d6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 Sc6":{eco:"B56",name:"Sycylijska, wariant klasyczny"},
 "1. e4 c5 2. Sf3 e6":{eco:"B40",name:"Obrona sycylijska"},
 "1. e4 c5 2. Sf3 e6 3. d4 cxd4 4. Sxd4 a6":{eco:"B41",name:"Sycylijska, wariant Kana"},
 "1. e4 c5 2. Sf3 e6 3. d4 cxd4 4. Sxd4 Sc6":{eco:"B46",name:"Sycylijska, wariant Taimanowa"},
 "1. e4 c5 2. Sf3 Sc6":{eco:"B30",name:"Obrona sycylijska"},
 "1. e4 c5 2. Sf3 Sc6 3. Gb5":{eco:"B31",name:"Sycylijska, wariant Rossolimo"},
 "1. e4 c5 2. Sf3 Sc6 3. d4 cxd4 4. Sxd4 Sf6 5. Sc3 e5":{eco:"B33",name:"Sycylijska, wariant Swesznikowa"},
 "1. e4 c5 2. Sf3 Sc6 3. d4 cxd4 4. Sxd4 e5":{eco:"B32",name:"Sycylijska, wariant Kałasznikowa"},
 "1. e4 c5 2. Sf3 Sc6 3. d4 cxd4 4. Sxd4 g6":{eco:"B34",name:"Sycylijska, przyspieszony smok"},

 /* ---------- C00–C19: francuska ---------- */
 "1. e4 e6":{eco:"C00",name:"Obrona francuska"},
 "1. e4 e6 2. d4 d5 3. Sc3":{eco:"C11",name:"Obrona francuska, główna"},
 "1. e4 e6 2. d4 d5 3. Sc3 Gb4":{eco:"C15",name:"Francuska, wariant Winawera"},
 "1. e4 e6 2. d4 d5 3. Sc3 Gb4 4. e5 c5 5. a3 Gxc3 6. bxc3":{eco:"C17",name:"Francuska, Winawer"},
 "1. e4 e6 2. d4 d5 3. Sc3 Gb4 4. e5 c5 5. a3 Gxc3 6. bxc3 Se7":{eco:"C18",name:"Francuska, Winawer"},
 "1. e4 e6 2. d4 d5 3. Sc3 Sf6":{eco:"C11",name:"Francuska, wariant klasyczny"},
 "1. e4 e6 2. d4 d5 3. Sc3 Sf6 4. e5 Sfd7 5. f4 c5":{eco:"C11",name:"Francuska, wariant Steinitza"},
 "1. e4 e6 2. d4 d5 3. Sc3 Sf6 4. Gg5":{eco:"C11",name:"Francuska, wariant Burna"},
 "1. e4 e6 2. d4 d5 3. Sd2":{eco:"C03",name:"Francuska, wariant Tarrascha"},
 "1. e4 e6 2. d4 d5 3. e5":{eco:"C02",name:"Francuska, wariant posunięcia"},
 "1. e4 e6 2. d4 d5 3. e5 c5":{eco:"C02",name:"Francuska, wariant posunięcia"},
 "1. e4 e6 2. d4 d5 3. exd5 exd5":{eco:"C01",name:"Francuska wymienna"},
 "1. e4 e6 2. d4 d5 3. Sc3 dxe4 4. Sxe4":{eco:"C10",name:"Francuska, wariant Rubinsteina"},

 /* ---------- C20–C29: 1. e4 e5 bez Sf3 ---------- */
 "1. e4 e5":{eco:"C20",name:"Gra otwarta"},
 "1. e4 e5 2. d4":{eco:"C21",name:"Partia centralna"},
 "1. e4 e5 2. d4 exd4 3. Hxd4":{eco:"C22",name:"Partia centralna"},
 "1. e4 e5 2. d4 exd4 3. c3":{eco:"C21",name:"Gambit duński"},
 "1. e4 e5 2. Gc4":{eco:"C23",name:"Gambit gońca"},
 "1. e4 e5 2. Gc4 Sf6":{eco:"C24",name:"Gambit gońca"},
 "1. e4 e5 2. Sc3":{eco:"C25",name:"Partia wiedeńska"},
 "1. e4 e5 2. Sc3 Sf6 3. f4":{eco:"C29",name:"Partia wiedeńska"},
 "1. e4 e5 2. Sc3 Sc6 3. f4":{eco:"C28",name:"Partia wiedeńska, gambit"},

 /* ---------- C30–C39: gambit królewski ---------- */
 "1. e4 e5 2. f4":{eco:"C30",name:"Gambit królewski"},
 "1. e4 e5 2. f4 exf4":{eco:"C33",name:"Gambit królewski przyjęty"},
 "1. e4 e5 2. f4 exf4 3. Sf3":{eco:"C34",name:"Gambit królewski przyjęty"},
 "1. e4 e5 2. f4 exf4 3. Sf3 g5":{eco:"C37",name:"Gambit królewski przyjęty"},
 "1. e4 e5 2. f4 exf4 3. Sf3 g5 4. Gc4":{eco:"C37",name:"Gambit królewski przyjęty"},
 "1. e4 e5 2. f4 exf4 3. Gc4":{eco:"C33",name:"Gambit gońca (KG)"},
 "1. e4 e5 2. f4 exf4 3. Hf3":{eco:"C33",name:"Gambit królewski, wariant Breyera"},
 "1. e4 e5 2. f4 Gc5":{eco:"C34",name:"Gambit królewski odrzucony"},
 "1. e4 e5 2. f4 d5":{eco:"C31",name:"Kontrgambit Falkbeera"},

 /* ---------- C40–C49: gra otwarta mniejsza ---------- */
 "1. e4 e5 2. Sf3":{eco:"C40",name:"Gra otwarta"},
 "1. e4 e5 2. Sf3 d5":{eco:"C40",name:"Gambit słonia"},
 "1. e4 e5 2. Sf3 f5":{eco:"C40",name:"Gambit łotewski"},
 "1. e4 e5 2. Sf3 d6":{eco:"C41",name:"Obrona Philidora"},
 "1. e4 e5 2. Sf3 Sf6":{eco:"C42",name:"Obrona rosyjska (Pietrowa)"},
 "1. e4 e5 2. Sf3 Sf6 3. Sxe5 d6 4. Sf3 Sxe4":{eco:"C42",name:"Obrona rosyjska, główna"},
 "1. e4 e5 2. Sf3 Sc6":{eco:"C40",name:"Gra otwarta"},
 "1. e4 e5 2. Sf3 Sc6 3. c3":{eco:"C44",name:"Otwarcie Ponzianiego"},
 "1. e4 e5 2. Sf3 Sc6 3. d4":{eco:"C44",name:"Partia szkocka"},
 "1. e4 e5 2. Sf3 Sc6 3. d4 exd4 4. Sxd4":{eco:"C45",name:"Partia szkocka"},
 "1. e4 e5 2. Sf3 Sc6 3. d4 exd4 4. Gc4":{eco:"C44",name:"Gambit szkocki"},
 "1. e4 e5 2. Sf3 Sc6 3. Sc3":{eco:"C46",name:"Gra trzech skoczków"},
 "1. e4 e5 2. Sf3 Sc6 3. Sc3 Sf6":{eco:"C47",name:"Gra czterech skoczków"},
 "1. e4 e5 2. Sf3 Sc6 3. Sc3 Sf6 4. Gb5":{eco:"C48",name:"Hiszpańska czterech skoczków"},

 /* ---------- C50–C59: włoska i dwóch skoczków ---------- */
 "1. e4 e5 2. Sf3 Sc6 3. Gc4":{eco:"C50",name:"Partia włoska"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5":{eco:"C50",name:"Partia włoska, Giuoco Piano"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 4. b4":{eco:"C51",name:"Gambit Evansa"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 4. b4 Gxb4 5. c3":{eco:"C51",name:"Gambit Evansa"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 4. c3":{eco:"C53",name:"Giuoco Piano"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 4. c3 Sf6 5. d4":{eco:"C54",name:"Giuoco Piano, główna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Gc5 4. d3":{eco:"C50",name:"Giuoco Pianissimo"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Ge7":{eco:"C50",name:"Partia węgierska"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6":{eco:"C55",name:"Obrona dwóch skoczków"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. d3":{eco:"C55",name:"Obrona dwóch skoczków"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. d4":{eco:"C55",name:"Dwóch skoczków, gambit włoski"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. d4 exd4 5. O-O Sxe4":{eco:"C55",name:"Atak Maxa Lange"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. Sg5":{eco:"C57",name:"Dwóch skoczków, atak"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. Sg5 d5 5. exd5":{eco:"C57",name:"Dwóch skoczków, atak"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. Sg5 d5 5. exd5 Sa5":{eco:"C58",name:"Dwóch skoczków, wariant Poleria"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. Sg5 d5 5. exd5 Sd4":{eco:"C57",name:"Dwóch skoczków, wariant Fritza"},
 "1. e4 e5 2. Sf3 Sc6 3. Gc4 Sf6 4. Sg5 Gc5":{eco:"C57",name:"Dwóch skoczków, wariant Traxlera"},

 /* ---------- C60–C99: partia hiszpańska ---------- */
 "1. e4 e5 2. Sf3 Sc6 3. Gb5":{eco:"C60",name:"Partia hiszpańska"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6":{eco:"C60",name:"Partia hiszpańska, Morphy"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4":{eco:"C70",name:"Partia hiszpańska, Morphy"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 d6":{eco:"C62",name:"Hiszpańska, obrona Steinitza"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 f5":{eco:"C63",name:"Hiszpańska, wariant Schliemanna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 Sf6":{eco:"C65",name:"Hiszpańska, obrona berlińska"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 Sf6 4. O-O Sxe4":{eco:"C65",name:"Obrona berlińska"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Gxc6":{eco:"C68",name:"Hiszpańska wymienna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Gxc6 dxc6":{eco:"C68",name:"Hiszpańska wymienna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 d6":{eco:"C70",name:"Hiszpańska, Steinitz odroczona"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Ge7":{eco:"C84",name:"Hiszpańska zamknięta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Sxe4":{eco:"C80",name:"Hiszpańska otwarta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Sxe4 6. d4":{eco:"C80",name:"Hiszpańska otwarta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Sxe4 6. d4 b5 7. Gb3 d5":{eco:"C80",name:"Hiszpańska otwarta, główna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Gc5":{eco:"C78",name:"Hiszpańska, obrona Moellera"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O b5 6. Gb3 Gc5":{eco:"C78",name:"Hiszpańska, wariant archanioła"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O b5 6. Gb3 Ge7":{eco:"C88",name:"Hiszpańska zamknięta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O b5 6. Gb3 d6":{eco:"C88",name:"Hiszpańska zamknięta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Ge7 6. We1 b5 7. Gb3":{eco:"C88",name:"Hiszpańska zamknięta"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Ge7 6. We1 b5 7. Gb3 d6 8. c3 O-O":{eco:"C92",name:"Hiszpańska zamknięta, główna"},
 "1. e4 e5 2. Sf3 Sc6 3. Gb5 a6 4. Ga4 Sf6 5. O-O Ge7 6. He2":{eco:"C86",name:"Hiszpańska, atak Worralla"},

 /* ---------- D00–D05: 1. d4 d5 nieregularne ---------- */
 "1. d4 d5":{eco:"D00",name:"Gra pionem hetmańskim"},
 "1. d4 d5 2. e4":{eco:"D00",name:"Gambit Blackmara-Diemera"},
 "1. d4 d5 2. Gf4":{eco:"D02",name:"System londyński"},
 "1. d4 d5 2. Sf3":{eco:"D02",name:"Gra pionem hetmańskim"},
 "1. d4 d5 2. Sf3 Sf6 3. Gf4":{eco:"D02",name:"System londyński"},
 "1. d4 d5 2. Sf3 Sf6 3. e3":{eco:"D05",name:"System Colle"},
 "1. d4 d5 2. Sf3 Sf6 3. e3 e6 4. Gd3":{eco:"D05",name:"System Colle"},
 "1. d4 d5 2. Sc3":{eco:"D01",name:"Atak Veresova"},
 "1. d4 d5 2. e3":{eco:"D00",name:"Gra pionem hetmańskim"},
 "1. d4 d5 2. Sf3 c5":{eco:"D02",name:"Gra pionem hetmańskim"},

 /* ---------- D06–D09: gambit hetmański nieregularny ---------- */
 "1. d4 d5 2. c4":{eco:"D06",name:"Gambit hetmański"},
 "1. d4 d5 2. c4 Sf6":{eco:"D06",name:"Gambit hetmański, obrona Marshalla"},
 "1. d4 d5 2. c4 Gf5":{eco:"D06",name:"Obrona bałtycka"},
 "1. d4 d5 2. c4 Sc6":{eco:"D07",name:"Obrona Czigorina"},
 "1. d4 d5 2. c4 e5":{eco:"D08",name:"Kontrgambit Albina"},

 /* ---------- D10–D19: słowiańska ---------- */
 "1. d4 d5 2. c4 c6":{eco:"D10",name:"Obrona słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sf3":{eco:"D11",name:"Obrona słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sf3 Sf6 4. Sc3":{eco:"D15",name:"Obrona słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sf3 Sf6 4. Sc3 dxc4":{eco:"D16",name:"Słowiańska przyjęta"},
 "1. d4 d5 2. c4 c6 3. Sf3 Sf6 4. Sc3 dxc4 5. a4 Gf5":{eco:"D17",name:"Słowiańska przyjęta"},
 "1. d4 d5 2. c4 c6 3. Sf3 Sf6 4. Sc3 e6":{eco:"D46",name:"Obrona pół-słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sf3 Sf6 4. Sc3 e6 5. e3 Sbd7":{eco:"D45",name:"Obrona pół-słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sc3 Sf6 4. e3":{eco:"D11",name:"Obrona słowiańska"},
 "1. d4 d5 2. c4 c6 3. Sc3 Sf6 4. Sf3 dxc4 5. a4":{eco:"D16",name:"Słowiańska przyjęta"},

 /* ---------- D20–D29: gambit hetmański przyjęty ---------- */
 "1. d4 d5 2. c4 dxc4":{eco:"D20",name:"Gambit hetmański przyjęty"},
 "1. d4 d5 2. c4 dxc4 3. Sf3 Sf6 4. e3":{eco:"D26",name:"Gambit hetmański przyjęty"},

 /* ---------- D30–D69: gambit hetmański odrzucony ---------- */
 "1. d4 d5 2. c4 e6":{eco:"D30",name:"Gambit hetmański odrzucony"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Gg5":{eco:"D30",name:"Gambit hetmański odrzucony"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Gg5 Ge7 5. e3 O-O 6. Sf3 Sbd7":{eco:"D63",name:"Odrzucony, obrona ortodoksyjna"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Gg5 Ge7 5. e3 O-O 6. Sf3 Sbd7 7. Wc1":{eco:"D63",name:"Odrzucony, ortodoksyjna"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Gg5 Sbd7":{eco:"D52",name:"Odrzucony, Cambridge Springs"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Gg5 Sbd7 5. e3 c6 6. Sf3 Ha5":{eco:"D52",name:"Odrzucony, Cambridge Springs"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Sf3 c5":{eco:"D32",name:"Odrzucony, obrona Tarrascha"},
 "1. d4 d5 2. c4 e6 3. Sf3 Sf6 4. Sc3 c5 5. cxd5 exd5":{eco:"D34",name:"Obrona Tarrascha"},
 "1. d4 d5 2. c4 e6 3. Sf3 Sf6 4. Sc3 c5 5. cxd5 Sxd5":{eco:"D41",name:"Obrona pół-Tarrascha"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. cxd5 exd5 5. Gg5":{eco:"D35",name:"Odrzucony, wariant wymienny"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. Sf3 Ge7":{eco:"D37",name:"Gambit hetmański odrzucony"},
 "1. d4 d5 2. c4 e6 3. Sc3 c5":{eco:"D32",name:"Odrzucony, Tarrasch"},
 "1. d4 d5 2. c4 e6 3. Sf3 Sf6 4. Sc3 c6":{eco:"D43",name:"Obrona pół-słowiańska"},
 "1. d4 d5 2. c4 e6 3. Sf3 Sf6 4. Sc3 c6 5. Gg5 dxc4":{eco:"D44",name:"Pół-słowiańska, Botwinnik"},
 "1. d4 d5 2. c4 e6 3. Sc3 Sf6 4. g3":{eco:"E01",name:"Otwarcie katalońskie"},

 /* ---------- D70–D99: Grünfeld ---------- */
 "1. d4 Sf6 2. c4 g6 3. Sc3 d5":{eco:"D80",name:"Obrona Grünfelda"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 d5 4. cxd5 Sxd5 5. e4":{eco:"D85",name:"Grünfeld, wariant wymienny"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 d5 4. cxd5 Sxd5 5. e4 Sxc3 6. bxc3 Gg7":{eco:"D85",name:"Grünfeld, wariant wymienny"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 d5 4. Sf3 Gg7":{eco:"D96",name:"Grünfeld, system rosyjski"},
 "1. d4 Sf6 2. c4 g6 3. f3":{eco:"D70",name:"Grünfeld, 3. f3"},
 "1. d4 Sf6 2. c4 g6 3. g3":{eco:"D71",name:"Grünfeld, fianchetto"},

 /* ---------- E00–E09: katalońska ---------- */
 "1. d4 Sf6 2. c4 e6 3. g3":{eco:"E01",name:"Otwarcie katalońskie"},
 "1. d4 Sf6 2. c4 e6 3. g3 d5":{eco:"E04",name:"Otwarcie katalońskie"},
 "1. d4 Sf6 2. c4 e6 3. g3 d5 4. Gg2":{eco:"E04",name:"Otwarcie katalońskie"},

 /* ---------- E10–E19: hetmańsko-indyjska ---------- */
 "1. d4 Sf6 2. c4 e6 3. Sf3 c5":{eco:"E10",name:"Obrona indyjska, c5"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 c5 4. d5 b5":{eco:"E10",name:"Gambit Blumenfelda"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 Gb4":{eco:"E11",name:"Obrona Bogoljubowa"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6":{eco:"E12",name:"Obrona hetmańsko-indyjska"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6 4. a3":{eco:"E12",name:"Hetmańsko-indyjska, Pietrosjan"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6 4. e3":{eco:"E12",name:"Obrona hetmańsko-indyjska"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6 4. g3":{eco:"E15",name:"Obrona hetmańsko-indyjska"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6 4. g3 Gb7":{eco:"E15",name:"Obrona hetmańsko-indyjska"},
 "1. d4 Sf6 2. c4 e6 3. Sf3 b6 4. g3 Ga6":{eco:"E15",name:"Obrona hetmańsko-indyjska"},
 "1. d4 Sf6 2. Sf3 e6 3. c4 b6":{eco:"E12",name:"Obrona hetmańsko-indyjska"},

 /* ---------- E20–E59: Nimzo-Indyjska ---------- */
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4":{eco:"E20",name:"Obrona Nimzowitscha"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. e3":{eco:"E41",name:"Nimzo, wariant Rubinsteina"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. e3 O-O":{eco:"E41",name:"Nimzo, wariant Rubinsteina"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. e3 c5":{eco:"E41",name:"Nimzo, wariant Rubinsteina"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. e3 b6":{eco:"E41",name:"Nimzo, wariant Hübnera"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. e3 O-O 5. Gd3 d5":{eco:"E47",name:"Nimzo, wariant Rubinsteina"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. Hc2":{eco:"E32",name:"Nimzo, wariant klasyczny"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. Hc2 c5":{eco:"E32",name:"Nimzo, wariant klasyczny"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. Hc2 d5":{eco:"E35",name:"Nimzo, wariant klasyczny"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. Hc2 O-O":{eco:"E32",name:"Nimzo, wariant klasyczny"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. f3":{eco:"E20",name:"Nimzo, wariant Kmocha"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. a3":{eco:"E24",name:"Nimzo, wariant Sämischa"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. g3":{eco:"E20",name:"Nimzo, wariant fianchetto"},
 "1. d4 Sf6 2. c4 e6 3. Sc3 Gb4 4. Gg5":{eco:"E30",name:"Nimzo, wariant leningradzki"},

 /* ---------- E60–E99: Królewsko-Indyjska ---------- */
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7":{eco:"E61",name:"Obrona królewsko-indyjska"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4":{eco:"E70",name:"Obrona królewsko-indyjska"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4 d6 5. f3":{eco:"E81",name:"KID, wariant Sämischa"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4 d6 5. Sf3 O-O 6. Ge2 e5":{eco:"E91",name:"KID, wariant klasyczny"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4 d6 5. Sf3 O-O 6. Ge2 e5 7. O-O Sc6 8. d5 Se7":{eco:"E97",name:"KID, Mar del Plata"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4 d6 5. f4":{eco:"E76",name:"KID, atak czterech pionków"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. e4 d6 5. h3":{eco:"E70",name:"KID, wariant Makogonowa"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. g3":{eco:"E62",name:"KID, wariant fianchetto"},
 "1. d4 Sf6 2. c4 g6 3. Sc3 Gg7 4. Sf3 d6":{eco:"E60",name:"Obrona królewsko-indyjska"}
};
window.ECO_OFFLINE=ECO;
})();
