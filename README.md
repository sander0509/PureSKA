# PureSKA – nieuw ontwerp (eerste versie)

Een eerste ontwerp voor een vernieuwde **pureska.nl**: natuurlijk, puur, liefdevol, maar dan geanimeerd, speels en overzichtelijk.

## Bekijken
Open `index.html` in een browser, of draai lokaal een simpele server:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Wat zit erin
- **Scherm-voor-scherm in plaats van een lange scrollpagina.** Op desktop wissel je met scrollwiel, pijltjestoetsen, swipe of de stipjes rechts tussen 7 geanimeerde schermen. Op mobiel scroll je scherm voor scherm, elk scherm komt geanimeerd binnen.
- **Bewegende bubbels** op de achtergrond die van kleur veranderen per scherm, wegduiken voor je muis en die je kunt prikken.
- **Productkaarten**: bij hover een tweede productfoto en de belangrijkste ingrediënten/kenmerken (op touch via de i-knop).
- **Geurenbar**: alle shampoo bars in een carrousel, te filteren op echte etherische olie, zonder parfum, grijs & blond haar, gevoelige hoofdhuid en extra herstel.
- **Shop-paneel** met het complete assortiment (222 producten), zoeken op naam/geur/ingrediënt, categorie-tabs en sorteren.
- **Winkelwagen** met een balk die laat zien hoeveel je nog nodig hebt voor gratis verzending (vanaf € 70). Afrekenen is in dit ontwerp nog niet gekoppeld.

## Consumentenpsychologie (december 2026)
- Eén hoofdknop per scherm in een eigen contrastkleur, met een laagdrempelige tweede optie.
- Keuzehulp (2–3 vragen) met persoonlijk advies en "Welkom terug, [naam]".
- Drie pakketten met anker, lokkertje (los samenstellen) en een instap (proefpakket).
- Verzendkosten, betaalmethodes en "bestellen zonder account" overal zichtbaar; mandje met totaal en suggesties tot gratis verzending.
- FAQ, gratis overstapgids, echte klantreacties bij producten, voorbeeld-bevestiging na afrekenen.
- Uitleg per principe: `docs/consumentenpsychologie.md`.

## Inhoud
Alle teksten, productnamen, prijzen, foto's, reacties en contactgegevens komen van de huidige site pureska.nl (stand december 2026). Er is niets verzonnen. Productfoto's worden voorlopig rechtstreeks van de bestaande JouwWeb-afbeeldingsserver geladen.

## Bestanden
- `index.html` – structuur en teksten
- `css/style.css` – vormgeving en animaties
- `js/app.js` – interactie (schermen, bubbels, shop, winkelwagen)
- `js/products.js` – productdata van pureska.nl
