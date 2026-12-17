# Aproape

**Autor / Author:** Hunys with Claude AI · Licență / License: [MIT](../LICENSE)

<p>
<img src="screenshots/start.png" width="190" alt="Alegerea rolului">
<img src="screenshots/varstnic.png" width="190" alt="Ecranul pentru vârstnici">
<img src="screenshots/cerere.png" width="190" alt="O cerere nouă">
<img src="screenshots/familie.png" width="190" alt="Ecranul pentru familie">
<img src="screenshots/ajutor.png" width="190" alt="Ecranul pentru cei care ajută">
</p>

## Română

Aproape leagă oamenii care au nevoie de ajutor, mai ales vârstnicii, de oameni din apropiere care vor să câștige bani în timpul liber ajutând: cumpărături, drum la doctor, companie, ajutor cu telefonul, treburi prin casă și farmacie. Aplicația e în română și engleză.

La prima pornire alegi cum folosești aplicația:

- **Am nevoie de ajutor** (vârstnici): litere și butoane mari, un buton pentru fiecare serviciu, următoarea vizită sus și un buton mare „Sunați-ne direct”, care formează numărul ales în Setări.
- **Am grijă de cineva drag** (familie): adaugi părinții sau bunicii, programezi vizite pentru ei, vezi cine vine, raportul de după vizită și calendarul săptămânii.
- **Vreau să ajut**: vezi cererile din apropiere, le accepți, le finalizezi cu un scurt raport pentru familie și vezi cât ai câștigat săptămâna asta.

**Aplicația Android:** descarcă `Aproape.apk` de la [Releases](https://github.com/cosminpaulet41-beep/Hunys-with-Claude-AI/releases) (caută „Aproape”) și instalează-l. Versiunile noi se instalează peste cea veche, fără să pierzi datele. APK-ul îl construiește GitHub automat din folderul `android/` de fiecare dată când aplicația se schimbă. Ca să-l trimiți altui telefon prin Bluetooth, trimite `Aproape-bluetooth.zip` de la aceeași pagină.

**În browser:** deschide `index.html` în orice browser. Merge fără internet.

**Versiune de probă (v0.1).** Deocamdată datele rămân doar pe telefonul tău, deci poți încerca tot drumul unei cereri pe un singur telefon: o trimiți ca vârstnic sau familie, apoi schimbi rolul din Setări / Cont în „Vreau să ajut” și o accepți. Maria, Andrei, Elena, Ion și Ana sunt date de exemplu, pe care le ștergi din Setări. Prețurile sunt orientative (tariful pe oră se schimbă din Setări). Urmează: legătura dintre telefoane printr-un server, conturi, verificarea buletinului și a cazierului pentru cei care ajută, notificări și plata prin aplicație.

## English

Aproape connects people who need help, especially older people, with people nearby who want to earn money in their free time by helping: shopping, trips to the doctor, company, help with the phone, help around the house and the pharmacy. The app is in Romanian and English.

On first start you choose how you use the app:

- **I need help** (older people): large text and buttons, one button per service, the next visit at the top and a big "Call us directly" button that dials the number set in Settings.
- **I look after someone I love** (family): add your parents or grandparents, book visits for them, see who is coming, the report after each visit and the week's calendar.
- **I want to help**: see requests nearby, accept them, finish them with a short report for the family and see what you earned this week.

**Android app:** download `Aproape.apk` from [Releases](https://github.com/cosminpaulet41-beep/Hunys-with-Claude-AI/releases) (look for "Aproape") and install it. New versions install over the old one and keep your data. GitHub builds the APK automatically from the `android/` folder whenever the app changes. To send it to another phone by Bluetooth, send `Aproape-bluetooth.zip` from the same page.

**In a browser:** open `index.html` in any browser. It works offline.

**Trial version (v0.1).** For now the data stays on your phone only, so you can try a request's whole journey on one phone: send it as an older person or family member, then switch the role in Settings / Account to "I want to help" and accept it. Maria, Andrei, Elena, Ion and Ana are example data that you can delete in Settings. Prices are rough (the hourly rate can be changed in Settings). Coming next: linking phones through a server, accounts, ID and criminal-record checks for helpers, notifications and in-app payment.

## Pentru dezvoltatori / For developers

- `index.html`: toată aplicația (HTML, CSS și JavaScript), fără biblioteci externe · the whole app (HTML, CSS and JavaScript), no external libraries.
- `android/`: aplicația Android, un WebView care încarcă `index.html` din APK; adaugă culoarea barei de stare, formarea numărului și tasta Înapoi · the Android app, a WebView that loads `index.html` from the APK; it adds the status bar colour, dialing and the Back key.
- `.github/workflows/aproape-apk.yml`: construiește APK-ul și îl publică la Releases · builds the APK and publishes it to Releases.
