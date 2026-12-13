# marcus allback forever — klubarkiv

En statisk, mobilvenlig klubside, der kan udgives direkte på GitHub Pages. Siden læser alle spilleroplysninger fra `data.js`, så indholdet kan udvides uden at ændre HTML eller CSS.

## Opdatér siden

1. Åbn `data.js` på GitHub.
2. Tilføj spilleren i `appearances` med navn, kampe og de statistikker, der kendes.
3. Hvis spilleren skal vises i egen-avl-sektionen, tilføj også en post i `homegrown`.
4. Tilføj en historikpost i `histories`, når der er transfer- eller kampdata.
5. Sæt `updatedAt` til den nye dato. GitHub Pages udgiver ændringen efter commit.

Manglende mål eller gennemsnit kan stå som `null`; siden viser en tankestreg. Truppen, vurderinger og markedsværdier ligger i `squad`. Billeder angives som en relativ sti i `photo`, fx `assets/photos/nyt-spillerportraet.jpg`. De medfølgende billeder er beskårne portrætter fra de delte screenshots.

Ugeregnskaber og de tilhørende posteringer ligger i `finance-data.js`. Siden viser de seneste ti uger med ugevalg, kategorier og søgbare posteringer. Regnskabstallene vises offentligt på GitHub Pages.

Klubbens sæsonplaceringer fra 2007 og frem ligger i `club-history-data.js`. Opdatér den fil med nye sæsonrækker, når klubhistorikken indsamles igen. Siden beregner graf, bedste placering og tabel ud fra datasættet.

Vifarank-punkterne ligger i `vifarank-data.js`. Den seneste import havde 366 SVG-koordinater fra grafen, ikke de oprindelige rangtal. Rang er derfor tilnærmet lineært ud fra grafens akse, og dato er fordelt dagligt fra 9. december 2025 til 9. december 2026. Grafen markerer tallene som omtrentlige og indeholder et link til kildescreenshot’et `assets/vifarank-udvikling-2026.png`. Erstat estimaterne, hvis en senere eksport giver rå rang og dato.

Historiske klubnedslag fra 2023 og træningsoversigten fra 22. september 2023 til 18. oktober 2024 ligger i `club-archive-data.js`. Her er snapshots og rangtal kun med, når de kan læses direkte af daterede spilskærmbilleder.

## GitHub Pages

Upload indholdet i denne mappe til roden af et GitHub-repository, og vælg derefter **Settings → Pages → Deploy from a branch → main / root**.

## Datagrundlag

Spillerhistorikken og den aktuelle trupoversigt (41/42) er indtastet fra screenshots delt i chatten den 8. december 2026. Sven Blicher Asps historik er tilføjet fra screenshot delt 11. december 2026. Kampantal, vurderinger og markedsværdier kan ændre sig i Virtual Manager; opdatér `data.js`, når der kommer nye tal. Historikken viser kendte mål og gennemsnit, mens ukendte værdier står tomme. Regnskabsdata og posteringer er hentet fra managerens eksport for uge 2026-41–2026-50; uge 50 er et delvist regnskab pr. 8. december.

Sæsonhistorikken indeholder 337 rækker fra klubside 165607, indsamlet den 8. december 2026. Den indeholder sæson, liga, placering, målforskel og point samt klubbens viste kamprekorder.
