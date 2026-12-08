# marcus allback forever — klubarkiv

En statisk, mobilvenlig klubside, der kan udgives direkte på GitHub Pages. Siden læser alle spilleroplysninger fra `data.js`, så indholdet kan udvides uden at ændre HTML eller CSS.

## Opdatér siden

1. Åbn `data.js` på GitHub.
2. Tilføj spilleren i `appearances` med navn, kampe og de statistikker, der kendes.
3. Hvis spilleren skal vises i egen-avl-sektionen, tilføj også en post i `homegrown`.
4. Tilføj en historikpost i `histories`, når der er transfer- eller kampdata.
5. Sæt `updatedAt` til den nye dato. GitHub Pages udgiver ændringen efter commit.

Manglende mål eller gennemsnit kan stå som `null`; siden viser en tankestreg. Truppen, vurderinger og markedsværdier ligger i `squad`. Billeder angives som en relativ sti i `photo`, fx `assets/photos/nyt-spillerportraet.jpg`. De medfølgende billeder er beskårne portrætter fra de delte screenshots.

## GitHub Pages

Upload indholdet i denne mappe til roden af et GitHub-repository, og vælg derefter **Settings → Pages → Deploy from a branch → main / root**.

## Datagrundlag

Spillerhistorikken og den aktuelle trupoversigt (41/42) er indtastet fra screenshots delt i chatten den 8. december 2026. Kampantal, vurderinger og markedsværdier kan ændre sig i Virtual Manager; opdatér `data.js`, når der kommer nye tal. Historikken viser kendte mål og gennemsnit, mens ukendte værdier står tomme.
