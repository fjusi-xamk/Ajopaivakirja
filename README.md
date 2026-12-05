---
author: Iuliia Sivridi
program: Tietojenkäsittelyn koulutus
group: TKMI25SV
date: 5.12.2026
assignment: Oppimistehtävä 4 – Ajopäiväkirja MySQL-tietokannalla
evaluator: Henri Riissanen
course: Sovellusohjelmointi 2
---

| | |
|---|---|
| **Tekijä** | Iuliia Sivridi |
| **Koulutusohjelma** | Tietojenkäsittelyn koulutus |
| **Ryhmä** | TKMI25SV |
| **Päivämäärä** | 5.12.2026 |
| **Tehtävä** | Oppimistehtävä 4 – Ajopäiväkirja MySQL-tietokannalla |
| **Vastaanottaja** | Henri Riissanen |
| **Opintojakso** | Sovellusohjelmointi 2 |

### Tehtäväraportti

[Linkki GitHub-repositorioon](https://github.com/fjusi-xamk/Ajopaivakirja)

## 1. Johdanto

Tässä raportissa kuvaan, miten toteutin Oppimistehtävä 4:n eli ajopäiväkirjasovelluksen siirron SQLite-tietokannasta erilliselle MySQL-palvelimelle. Sovellus on Node/Express/TypeScript-pohjainen REST API (portti 3009), ja tietokantaa käytetään Prisma ORM:n versiolla 7. Lähtökohtana oli demo 9:n aloituspohja (`starter-using-prisma`), jonka tietokanta vaihdettiin demon 9 työnkulun mukaan XAMPPin MySQL/MariaDB-palvelimeen. Lisävaatimuksena tietokantaan lisättiin uusi `Ajaja`-taulu, jolle tehtiin seed-data ja omat reitit. Testasin rajapintaa Postmanilla ja tarkistin tietokannan sisällön phpMyAdminilla.

Tehtävä oli pitkälti demon 9 työnkulun toistamista: sovelluksen reitit, virheenkäsittely ja tietomalli pysyivät samoina, ja muutokset koskivat tietokantayhteyttä. Tehtävän tekeminen kesti minulta yhteensä 10 tuntia (2 päivää). Tehtävä oli mielestäni melko yksinkertainen, koska seurasin vain demon ohjeita.

## 2. Tekoälyn käyttö

Tässä tehtävässä en käyttänyt GitHub Copilotia enkä muuta tekoälyn koodiehdotuksia tai automaattista täydennystä. Koodi ja konfiguraatiomuutokset on tehty demon 9 ohjeiden mukaan itse.

Raportin kirjoittamisessa käytin Claude-tekoälyä (Claude Sonnet 5.5). Kirjoitin ensin toteutuspäiväkirjan itse. Tekoäly jäsenteli valmiin tekstini raportin osioihin raporttipohjan mukaisesti ja suomensi sen. Tarkistin, että sisältö ja muotoilut ovat omiani, ja tein tekstiin korjauksia (ks. tekoälyliite, Esimerkki ID-1).

## 3. Perusvaatimukset

### 3.1 Projektin pohja

Aloitin luomalla uuden projektikansion `Ajopaivakirja` ja kopioimalla siihen kaikki tiedostot demon 9 aloituspohjasta (`demo-09/starter-using-prisma`). Pohjassa on valmis Prisma + SQLite -versio ajopäiväkirjasta, joka tehtävänannon mukaan siirretään erilliselle MySQL-palvelimelle. Jatkoin demon 9 ohjeen mukaisessa järjestyksessä.

Avasin kansion VS Codessa ja vaihdoin `package.json`-tiedostossa projektin nimeksi `ajopäiväkirja`. Tarkistin riippuvuudet: `devDependencies`-osiossa oli `@types/better-sqlite3` ja `dependencies`-osiossa `@prisma/adapter-better-sqlite3`, joista luovuin seuraavassa vaiheessa. `tsconfig.json` ei vaatinut muutoksia. `.gitignore` jäi demon mukaiseksi, joten `node_modules`, `.env` ja `generated/prisma` pysyvät pois versionhallinnasta. Asensin riippuvuudet komennolla `npm ci`, joka asentaa täsmälleen `package-lock.json`-tiedostoon kirjatut versiot.

### 3.2 MySQL-palvelin XAMPPilla ja ajopaivakirja-tietokanta

Perusvaatimuksina oli asentaa MySQL-palvelin XAMPPilla ja luoda siihen `ajopaivakirja`-tietokanta. XAMPP oli koneellani jo asennettuna oletusasetuksilla, joten asennusvaihetta ei tarvittu. Käynnistin XAMPP Control Panelista Apache- ja MySQL-palvelut. Apache tarvitaan, koska phpMyAdmin toimii sen kautta (kuva 1).

![XAMPP Control Panel](img/04-xampp_control_panel.png)

Kuva 1. XAMPP Control Panel: Apache ja MySQL käynnissä.

Avasin phpMyAdminin osoitteessa `http://localhost/phpmyadmin`. Koska XAMPPin `root`-käyttäjällä ei ole oletuksena salasanaa, kirjautumista ei kysytty. Tietokannat-välilehdellä loin tyhjän tietokannan `ajopaivakirja` merkistöllä `utf8mb4_unicode_ci`. Tietokanta jätettiin tarkoituksella tyhjäksi, koska taulun luo Prisma migraation yhteydessä (kuva 2).

![Tyhjä ajopaivakirja-tietokanta phpMyAdminissa](img/05-ajopaivakirja_phpmyadmin.png)

Kuva 2. Luotu tyhjä tietokanta `ajopaivakirja` phpMyAdminissa.

### 3.3 Prisman vaihtaminen käyttämään MySQL-provideria

Tehtävänannon kohta 3 vaati Prisman asetusten vaihtamista MySQL:lle. Tein muutokset demon 9 ohjeen järjestyksessä.

**Paketit (3.2).** Poistin SQLite-adapterin ja sen tyypit ja asensin tilalle MariaDB-adapterin samassa versiossa kuin muut Prisma-paketit (koodiote 1). MariaDB-adapteri toimii sekä MySQL- että MariaDB-palvelimen kanssa, ja XAMPP asentaa nykyään MariaDB:n.

```bash
npm uninstall @prisma/adapter-better-sqlite3 @types/better-sqlite3
npm install --save-exact @prisma/adapter-mariadb@7.10.0
```
Koodiote 1. SQLite-adapterin poisto ja MariaDB-adapterin asennus.

Poistin lisäksi `package.json`-tiedoston `allowScripts`-osiosta rivin `"better-sqlite3@12.11.1": true`, koska pakettia ei enää käytetä (koodiote 2).

```json
{
  "name": "ajopäiväkirja",
  "version": "1.0.0",
  "description": "",
  "main": "index.ts",
  "engines": {
    "node": "^24.0.0"
  },
  "scripts": {...},
  "type": "module",
  "devDependencies": {...},
  "dependencies": {
    "@prisma/adapter-mariadb": "7.10.0",
    "@prisma/client": "7.10.0",
    "dotenv": "18.0.1",
    "express": "5.2.1"
  },
  "allowScripts": {
    "prisma@7.10.0": true,
    "@prisma/engines@7.10.0": true,
    "esbuild@0.28.2": true
  }
}
```

Koodiote 2. `package.json` paketinvaihdon jälkeen: `dependencies`-osiossa `@prisma/adapter-mariadb`, eikä `allowScripts`-osiossa ole enää `better-sqlite3`-riviä.

**Provider (3.1).** Vaihdoin `prisma/schema.prisma`-tiedostossa `datasource`-lohkon providerin arvosta `sqlite` arvoon `mysql` (koodiote 3). Tehtävänannossa mainittua `datasource`-lohkon url-osoitetta ei tarvinnut muuttaa schemassa, koska Prisma 7:ssä osoite ei ole schemassa vaan `prisma7.config.ts`-tiedostossa, joka lukee sen ympäristömuuttujasta `DATABASE_URL`. Tietomalli `Ajo` jäi ennalleen, koska se ei riipu tietokannan tyypistä.

```prisma
datasource db {
  provider = "mysql"
}
```
Koodiote 3. Tietokannan tyyppi `schema.prisma`-tiedostossa.

**Tietokannan osoite (3.3).** Loin `.env`-tiedoston, jossa osoite viittaa XAMPPin MySQL-palvelimeen (koodiote 4). Osoitteen muoto on `mysql://KÄYTTÄJÄ:SALASANA@PALVELIN:PORTTI/TIETOKANTA`. Oletusasetuksilla käyttäjä on `root`, salasanaa ei ole ja portti on 3306, joten salasana-osa jää pois. `.env` ei tallennu versionhallintaan, koska se on `.gitignore`-tiedostossa.

```bash
DATABASE_URL="mysql://root@localhost:3306/ajopaivakirja"
```
Koodiote 4. Tietokannan osoite `.env`-tiedostossa.

**Muut tiedostot (3.4).** `lib/prisma.ts`-tiedostossa korvasin `PrismaBetterSqlite3`-adapterin `PrismaMariaDb`-adapterilla (koodiote 5). `PrismaMariaDb` hyväksyy saman `mysql://`-osoitteen kuin Prisman komentorivityökalu, joten sekä sovellus että Prisma CLI lukevat yhteystiedot samasta `DATABASE_URL`-muuttujasta. Koska kaikki sovelluksen osat käyttävät tästä tiedostosta vietyä `prisma`-oliota, yhteyden vaihtaminen riittää yhdessä paikassa.

```ts
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaMariaDb(connectionString);
const prisma = new PrismaClient({ adapter });

export { prisma };
```
Koodiote 5. MariaDB-adapterin käyttöönotto `lib/prisma.ts`-tiedostossa.

Tiedoston `prisma7.config.ts` jätin ennalleen: se lukee tietokannan osoitteen jo `env("DATABASE_URL")`-kutsulla ja sisältää seed-komennon `tsx prisma/seed.ts`. Myös `index.ts`, `errors/virhekasittelija.ts` ja `routes/apiAjot.ts` jäivät demon mukaisiksi, koska ne vastaavat jo tehtävänantoa: portti on 3009, reititin on osoitteessa `/api/ajot` ja virheet käsittelee `Virhe`-luokka.

**SQLite-tiedostojen poisto ja Prisma Clientin generointi.** Poistin tiedoston `dev.db` ja koko kansion `prisma/migrations`. Vanhat migraatiot on kirjoitettu SQLiten syntaksilla, ja `migration_lock.toml` lukitsee ne SQLite-providerille, joten ne eivät sovi MySQL:lle. MySQL:lle luodaan uusi migraatio seuraavassa vaiheessa. Tämän jälkeen generoin Prisma Clientin uudelleen komennolla `npx prisma generate`, jolloin projektiin syntyi `generated/prisma`-kansio.

### 3.4 Migraatio ja seed

Loin `Ajo`-taulun MySQL-tietokantaan migraatiolla:

```bash
npx prisma migrate dev --name init
```

Komento loi tiedoston `prisma/migrations/20261204120846_init/migration.sql` ja ajoi sen tietokantaan. Syntynyt SQL on kirjoitettu MySQL:n syntaksilla (koodiote 6). phpMyAdminiin ilmestyi päivityksen (F5) jälkeen taulu `Ajo`.

```sql
CREATE TABLE `Ajo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `reitti` VARCHAR(191) NOT NULL,
    `km` INTEGER NOT NULL,
    `ajaja` VARCHAR(191) NOT NULL,
    `pvm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Koodiote 6. Prisman muodostama MySQL-migraatio `Ajo`-taululle.

Tehtävänannon kohta 4 vaati seed-tiedoston, joka lisää taulun viisi ajoa. Demossa 9 tiedosto `prisma/seed.ts` on jo valmiina, joten jätin sen sellaisenaan. Se tyhjentää taulun `deleteMany()`-kutsulla ja lisää sitten kaikki viisi ajoa yhdellä `createMany()`-kutsulla. Tämä tekee skriptistä uudelleenajettavan ilman tuplarivejä. Ajoin seedin komennolla:

```bash
npx prisma db seed
```

Terminaaliin tulostui "Tietokantaan lisättiin 5 ajoa." sekä Prisman ilmoitus seed-komennon suorittamisesta. Tarkistin tuloksen phpMyAdminin Selaa-välilehdeltä, jossa `Ajo`-taulussa on viisi riviä (kuva 3).

![Ajo-taulu phpMyAdminissa seedin jälkeen](img/06-ajopaivakirja_ajo.png)

Kuva 3. `Ajo`-taulu phpMyAdminissa seedin jälkeen: viisi riviä.

### 3.5 Rajapinnan testaus Postmanilla

Käynnistin palvelimen komennolla `npm run dev`, ja konsoliin tulostui "Palvelin käynnistettiin osoitteeseen: http://localhost:3009". Testasin tehtävänannon kohdan 6 mukaiset reitit Postmanilla. Reittien koodi oli jo valmiina demon `apiAjot.ts`-tiedostossa, joten testit osoittavat, että sama sovelluskoodi toimii nyt MySQL-tietokannan kanssa. Testasin onnistuneiden pyyntöjen lisäksi virhetilanteet.

**GET kaikki ajot.** Pyyntö `GET http://localhost:3009/api/ajot` palautti statuksen 200 ja JSON-taulukon, jossa on kaikki viisi ajoa (kuva 4).

![GET /api/ajot](img/07-get_ajot.png)

Kuva 4. Kaikkien ajojen haku: status 200 ja viisi ajoa.

**GET /:id.** Pyyntö `GET http://localhost:3009/api/ajot/1` palautti statuksen 200 ja yhden ajon (kuva 5). Olemattomalla id:llä `GET /api/ajot/999` palautui status 404 ja viesti `{"virhe": "Ajoa ei löytynyt"}` (kuva 6).

![GET /api/ajot/1](img/08-get_id_200.png)

Kuva 5. Yhden ajon haku: status 200.

![GET /api/ajot/999](img/09-get_id_404.png)

Kuva 6. Olematon id: status 404.

**POST.** Lisäsin uuden ajon pyynnöllä `POST http://localhost:3009/api/ajot`, jonka body oli seuraava (koodiote 7).

```json
{ "reitti": "Mikkeli - Kuopio", "km": 145, "ajaja": "Teppo Testaaja", "pvm": "2026-12-01" }
```
Koodiote 7. POST-pyynnön body.

Vastauksena oli status 200 ja päivitetty taulukko kaikista ajoista (kuva 7). Sovelluksen POST-reitti palauttaa siis koko ajolistan eikä vain luotua riviä, ja jätin tämän demon mukaisen toiminnan ennalleen. Epäonnistuneen pyynnön testasin jättämällä bodysta pois kentän `ajaja`, jolloin vastauksena oli status 400 ja viesti `{"virhe": "Virheellinen pyynnön body"}` (kuva 8). Reitti validoi bodyn ennen tietokantaan kirjoittamista.

![POST onnistui](img/10-post_200.png)

Kuva 7. Onnistunut POST-pyyntö: status 200 ja päivitetty ajolista.

![POST epäonnistui](img/11-post_400.png)

Kuva 8. Epäonnistunut POST-pyyntö: pakollinen kenttä puuttuu, status 400.

**PUT /:id.** Muokkasin POST-pyynnöllä lisättyä riviä, jonka id oli 6, pyynnöllä `PUT http://localhost:3009/api/ajot/6`. Bodyssa kilometrit vaihdettiin arvoon 150 ja päivämäärä arvoon 2.12.2026 (koodiote 8). Vastauksena oli status 200 ja taulukko, jossa muokattu rivi näkyy päivitettynä (kuva 9). Olemattomalle id:lle (`/api/ajot/999`) palautui status 404 (kuva 10).

```json
{ "reitti": "Mikkeli - Kuopio", "km": 150, "ajaja": "Teppo Testaaja", "pvm": "2026-12-02" }
```
Koodiote 8. PUT-pyynnön body.

![PUT onnistui](img/12-put_200.png)

Kuva 9. Onnistunut PUT-pyyntö: status 200.

![PUT tuntematon id](img/13-put_404.png)

Kuva 10. PUT olemattomalla id:llä: status 404.

**DELETE /:id.** Pyyntö `DELETE http://localhost:3009/api/ajot/6` poisti testiajon, ja vastauksena oli status 200 ja taulukko ilman poistettua riviä (kuva 11). Olemattomalla id:llä palautui status 404 (kuva 12).

![DELETE onnistui](img/14-delete_200.png)

Kuva 11. Onnistunut DELETE-pyyntö: status 200 ja jäljelle jääneet ajot.

![DELETE tuntematon id](img/15-delete_404.png)

Kuva 12. DELETE olemattomalla id:llä: status 404.

Kaikki CRUD-operaatiot toimivat odotetusti MySQL-tietokannan kanssa.

## 4. Lisävaatimukset

### 4.1 Ajaja-taulu, seed ja migraatio

Lisävaatimuksena tietokantaan luotiin uusi taulu `Ajaja`, jossa on ajajan id, nimi ja numerotunnus, sekä kolme riviä seed-dataa. Aloitin lisäämällä `schema.prisma`-tiedostoon uuden mallin (koodiote 9). Rakenne on sama kuin `Ajo`-mallissa: `id` kasvaa automaattisesti, ja `nimi` ja `numerotunnus` ovat pakollisia merkkijonoja. Numerotunnus on merkkijono eikä kokonaisluku, koska tunnukset ovat muotoa `AJ-001`.

```prisma
model Ajaja {
  id           Int    @id @default(autoincrement())
  nimi         String
  numerotunnus String
}
```
Koodiote 9. Ajaja-malli `schema.prisma`-tiedostossa.

Seuraavaksi lisäsin `prisma/seed.ts`-tiedostoon kolme ajajaa samalla rakenteella kuin `ajot`-taulukossa sekä `main`-funktioon taulun tyhjennyksen ja luonnin (koodiote 10). Ajajien nimet vastaavat `Ajo`-taulun seed-datan ajajia. Seed tyhjentää nyt molemmat taulut ennen lisäystä, joten se pysyy uudelleenajettavana.

```ts
const ajajat = [
    { nimi: "Matti Meikäläinen", numerotunnus: "AJ-001" },
    { nimi: "Maija Meikäläinen", numerotunnus: "AJ-002" },
    { nimi: "Teppo Testaaja", numerotunnus: "AJ-003" },
];

const main = async () => {
    await prisma.ajo.deleteMany();
    await prisma.ajo.createMany({ data: ajot });
    console.log(`Tietokantaan lisättiin ${ajot.length} ajoa.`);
    await prisma.ajaja.deleteMany();
    await prisma.ajaja.createMany({ data: ajajat });
    console.log(`Tietokantaan lisättiin ${ajajat.length} ajajaa.`);
};
```
Koodiote 10. Ajaja-taulun seed-data ja lisäys `seed.ts`-tiedostossa.

Ajoin muutokset tietokantaan Prisman komennoilla, kuten tehtävänannossa ensisijaisesti pyydettiin (koodiote 11). Ensimmäinen komento loi uuden migraation `20261204125119_add_ajaja` ja ajoi sen tietokantaan. Toinen päivitti Prisma Clientin, jotta koodissa on käytössä `prisma.ajaja`, ja kolmas ajoi seedin uudelleen. Käsin tehtävää muutosta phpMyAdminissa ei tarvittu.

```bash
npx prisma migrate dev --name add_ajaja
npx prisma generate
npx prisma db seed
```
Koodiote 11. Ajaja-taulun migraatio, Prisma Clientin generointi ja seedaus.

Migraatio lisäsi vain uuden taulun (koodiote 12).

```sql
CREATE TABLE `Ajaja` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nimi` VARCHAR(191) NOT NULL,
    `numerotunnus` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Koodiote 12. Migraation `add_ajaja` SQL.

Päivityksen jälkeen phpMyAdminiin ilmestyi taulu `Ajaja`, jossa on kolme riviä (kuva 13).

![Ajaja-taulu phpMyAdminissa](img/16-ajajat.png)

Kuva 13. `Ajaja`-taulu phpMyAdminissa: kolme riviä.

### 4.2 Reitit Ajaja-taululle ja testaus

Jotta `Ajaja`-taulun tietoja voi tarkistaa Postmanilla, loin uuden reitittimen `routes/apiAjajat.ts` `apiAjot.ts`-tiedoston mallin mukaan ja otin sen käyttöön `index.ts`-tiedostossa osoitteessa `/api/ajajat` (koodiote 13). Valitsin erillisen reitittimen, jotta ajajiin liittyvä koodi on omassa tiedostossaan eikä sekoitu ajojen reitteihin.

```ts
app.use("/api/ajot", apiAjotRouter);
app.use("/api/ajajat", apiAjajatRouter);
```
Koodiote 13. Ajajat-reitittimen liittäminen `index.ts`-tiedostossa.

Reitittimessä on kaksi avointa GET-reittiä (koodiote 14). Reitti `GET /api/ajajat` palauttaa kaikki rivit `findMany()`-metodilla. Reitti `GET /api/ajajat/:id` tarkistaa ensin `count`-kutsulla, että rivi on olemassa, ja heittää muuten `Virhe`-olion statuksella 404 ja viestillä "Ajajaa ei löytynyt". Näin virhe käsitellään samalla tavalla kuin `Ajo`-reiteissä. Muita reittejä (POST, PUT, DELETE) ei tarvittu, koska tehtävänanto vaati vain taulun sisällön tarkistamisen.

```ts
apiAjajatRouter.get("/:id", async (req: Request, res: Response) => {

    const valinta = await prisma.ajaja.count({
        where: { id: Number(req.params.id) }
    }) === 1;

    if (!valinta) {
        throw new Virhe(404, "Ajajaa ei löytynyt");
    }

    res.json(await prisma.ajaja.findUnique({
        where: {
            id: Number(req.params.id)
        }
    }));

});

apiAjajatRouter.get("/", async (req: Request, res: Response) => {

    res.json(await prisma.ajaja.findMany());

});
```
Koodiote 14. Ajajat-reitit `apiAjajat.ts`-tiedostossa.

Käynnistin palvelimen uudelleen ja testasin reitit Postmanilla. Pyyntö `GET http://localhost:3009/api/ajajat` palautti statuksen 200 ja kolme ajajaa (kuva 14). Pyyntö `GET /api/ajajat/1` palautti yhden ajajan (kuva 15), ja `GET /api/ajajat/999` palautti statuksen 404 (kuva 16).

![GET /api/ajajat](img/17-GET_ajajat.png)

Kuva 14. Kaikkien ajajien haku: status 200 ja kolme ajajaa.

![GET /api/ajajat/1](img/18-get_id_200.png)

Kuva 15. Yhden ajajan haku: status 200.

![GET /api/ajajat/999](img/19-get_id_404.png)

Kuva 16. Olematon id: status 404.

## 5. Pohdinta

Tehtävä eteni loogisesti demon 9 työnkulun mukaan: ensin tietokantapalvelin ja tietokanta, sitten paketit, asetukset ja yhteys, sen jälkeen migraatio ja seed ja lopuksi rajapinnan testaus. Tietokannan vaihto SQLitesta MySQL:ään vaati muutoksia vain tietokantayhteyteen liittyviin tiedostoihin (`package.json`, `schema.prisma`, `.env` ja `lib/prisma.ts`). Reitit, virheenkäsittely ja tietomalli toimivat sellaisinaan, mikä näyttää Prisma ORM:n idean: sovelluskoodi ei riipu tietokannan tyypistä.

Opin miksi vanhat SQLite-migraatiot piti poistaa ja luoda uusi migraatio MySQL:lle, ja miten uuden taulun lisääminen etenee järjestyksessä schema, migraatio, generointi ja seed. Lisävaatimus osoitti, että työnkulku toimii samoin myös myöhemmässä vaiheessa, kun tietokantaan lisätään uusia tauluja.

Kaksikymmentä vuotta sitten kirjoitin ilmoitustaulun erääseen peliprojektiin. Tietokantana käytettiin tekstitiedostoja. Siihen aikaan MySQL oli juuri alkanut yleistyä, ja päätimme siirtää tietokannan siihen. Migraatioskriptit veivät enemmän aikaa ja vaivaa kuin itse ilmoitustaulun koodi. Tiedän siis kokemuksesta, miten suuri ja monimutkainen työ sellainen voi olla.

Nykyään käytän pienissä projekteissani joskus SQLitea, jos olen varma, että tietokanta pysyy pienenä. Mutta suurissa projekteissa, joissa on paljon dataa, kannattaa heti suunnitella käyttävänsä kunnollista tietokantaa, jotta migraatioita ei tarvitse tehdä myöhemmin.

---
### Tekoälyliite

**Esimerkki ID-1**

- Raportin kohta, johon käyttö liittyy
	- Koko raportti
- Mihin tarkoitukseen tekoälyä käytettiin?
	- Valmiin toteutuspäiväkirjani jäsentelyyn raportin osioihin raporttipohjan mukaisesti sekä suomentamiseen (päiväkirja oli kirjoitettu venäjäksi).
- Käytetty tekoälytyökalu/-malli
	- Claude Sonnet 5.5
- Ensimmäinen kehote + jatkokehotteet
	- Liitin keskusteluun raporttipohjan, oman toteutuspäiväkirjani, palautettavan projektin koodin, ja pyysin laatimaan raportin pohjan mukaisesti.
- Miten tekoälyn tuotosta käytettiin?
	- Tekoäly jäsenteli valmiin tekstini raportin osioihin. Tarkistin, että sisältö ja muotoilut ovat omiani, ja tein tekstiin korjauksia ennen palautusta.
