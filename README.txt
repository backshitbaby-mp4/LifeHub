LIFEHUB – STARTA HÄR

Innehåll:
- index.html: appens struktur
- style.css: designen
- app.js: funktionerna
- manifest.json + icon.svg: installation som webbapp
- sw.js: enkel offline-cache

TESTA PÅ DATORN:
1. Packa upp ZIP-filen.
2. Öppna index.html i webbläsaren för att testa funktionerna.
   Obs: installation och offline-läge kräver att appen körs via HTTPS eller localhost.

INSTALLERA PÅ TELEFONEN:
För att installera som en riktig PWA behöver filerna publiceras på en HTTPS-webbplats.
Ett enkelt sätt är GitHub Pages:
1. Skapa ett GitHub-repository.
2. Ladda upp alla filer i ZIP-paketet (inte själva ZIP-filen).
3. Aktivera GitHub Pages i repositoryts Settings > Pages.
4. Öppna den publicerade HTTPS-adressen på mobilen.
5. Android/Chrome: välj "Installera app" eller "Lägg till på startskärmen".
   iPhone/Safari: tryck Dela > Lägg till på hemskärmen.

DATA OCH INTEGRITET:
- Uppgifter, vanor, utgifter och anteckningar sparas lokalt i webbläsarens localStorage på enheten.
- Datan synkas inte automatiskt mellan olika enheter.
- Rensa inte webbplatsdata om du vill behålla dina uppgifter.
- Det här är en första version utan konto, molnsynk eller krypterad backup.

TIPS:
- Lägg till fler funktioner genom att ändra app.js och index.html.
- Google Fonts används som ett extra designelement när internet finns; appen fungerar även utan det.
