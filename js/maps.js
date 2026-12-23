// De shows op het keuzescherm. Feiten gecheckt op agenda's en videotitels; de rigs zijn op het oog nagebouwd.
window.AL = window.AL || {};
AL.MAPS = [
  { p: 'Kantelwerk', n: 'Verknipt ADE 2026', d: '24 okt 2026', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'V-vormen van truss met LED-panelen. Opgemeten uit de Angerfist x Karah-set, met zeven nagemaakte momenten.', mo: 1 },
  { p: 'Protocol', n: 'Protocol x Verknipt', d: '6 dec 2025', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Bijna alles donker, met portalen van licht. Het ritme van de show komt uit de Klofama-set.' },
  { p: 'Onderwereld', n: 'Unreal ADE 2026', d: '23 okt 2026', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Bogen van muur tot muur en roze laserdoeken door de haze.' },
  { p: 'Kantelkaders', n: 'Unreal x FYM', d: '24 okt 2025', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Kantelende kaders. De witte bundels vormen dozen boven het publiek.' },
  { p: 'Totems', n: 'Teletech x FYM NYE', d: '31 dec 2025', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Hoge hangende LED-zuilen boven de vloer.' },
  { p: 'Stralenkooi', n: 'Verknipt Easter 2023', d: '8 apr 2023', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Dubbele LED-lijnen die op het podium samenkomen.' },
  { p: 'Buizenwand', n: 'Verknipt 11 Years', d: '9 dec 2023', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Pixelbuizen langs de wanden en lange rails naar het podium.' },
  { p: 'Portaalster', n: 'X-Qlusive Rebelion', d: '28 jan 2023', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Een portaal met driehoeken en een brede V door het dak.' },
  { p: 'Onweer', n: 'Verknipt Hard Special', d: '26 nov 2022', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Bliksem van LED aan beide kanten van het dak.' },
  { p: 'M-poort', n: 'Verknipt ADE 2022', d: 'okt 2022', g: 'afas', z: 'afas', v: 'AFAS Live', x: 'Trusspoorten met een diepe V-inkeping.' },
  { p: 'Arena 360', n: 'Verknipt ArenA', d: '19 jul 2025', g: 'elders', v: 'Johan Cruijff ArenA', x: 'Podium in het midden, publiek eromheen. Teruggebracht naar AFAS-formaat.' },
  { p: 'Andere wereld', n: 'Outworld Amsterdam', d: 'okt 2025', g: 'elders', z: 'ziggo', v: 'Ziggo Dome', x: 'Drie stations met ringen die tegen elkaar in kantelen. Alleen wit licht.' },
  { p: 'Vleugelslag', n: 'Verknipt Ziggo Dome', d: '2025', g: 'elders', z: 'ziggo', v: 'Ziggo Dome', x: 'Trussparen die als vleugels vouwen.' },
  { p: 'Ruitenlaan', n: 'Verknipt ADE 2024', d: 'okt 2024', g: 'elders', v: 'Zaal niet bevestigd', x: 'Lange rijen LED-ruiten richting het podium.' },
  ...['Kruisvuur', 'Sterrenpodium', 'Lichtkooi', 'Kathedraal', 'Driehoekstelling', 'Regen', 'Keldergang'].map(p => ({ p, n: p, d: '', g: 'eigen' }))
];
