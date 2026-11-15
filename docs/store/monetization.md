# Platená verzia: podmienky a možnosti

Stav: podklad na rozhodnutie. Platby zatiaľ nie sú implementované. Rozhodnutie zapíšte ako ADR.

> Poplatky a pravidlá sa menia. Pred rozhodnutím overte aktuálne podmienky na stránkach Google a poskytovateľa platieb.

## Hlavné obmedzenie

Chrome Web Store už nepredáva extensions. Google ukončil službu Chrome Web Store Payments v rokoch 2020–2021. V obchode nemožno nastaviť cenu ani platbu v aplikácii. Inštalácia z obchodu je vždy zadarmo.

Platenú verziu preto treba urobiť takto:

1. Používateľ nainštaluje extension zadarmo.
2. Extension ponúkne nákup cez externého poskytovateľa platieb.
3. Poskytovateľ vydá licenciu (účet alebo kľúč).
4. Extension overí licenciu a odomkne platené funkcie.

## Podmienky Chrome Web Store

| Podmienka | Čo to znamená pre SuperTab |
|---|---|
| Registrácia vývojára | Jednorazový poplatok 5 USD. |
| Status obchodníka (trader, EÚ DSA) | Kto zarába na extension, je obchodník. Musí uviesť a overiť meno alebo firmu, adresu, e-mail a telefón. Obchod tieto údaje zobrazí verejne. |
| Popis v obchode | Popis musí jasne povedať, ktoré funkcie sú platené a koľko stoja. Nesmie sľubovať platené funkcie ako zadarmo. |
| Bez vzdialeného kódu | Overenie licencie je len požiadavka na API. Kód platených funkcií musí byť v balíčku. |
| Oprávnenia | Overenie licencie potrebuje prístup k doméne poskytovateľa (napr. `https://extensionpay.com/*`). Nové oprávnenie zdôvodnite v ADR a v [listing.md](listing.md). Pri aktualizácii môže Chrome extension vypnúť, kým používateľ nové oprávnenie nepotvrdí. |
| Ochrana súkromia | Poskytovateľ platieb dostane e-mail a platobné údaje. Doplňte to do [privacy-policy.md](privacy-policy.md) a do formulára „Data usage“ (Personally identifiable information, Financial and payment information). |

## Dane a firma (Slovensko)

- Predaj je podnikanie. Potrebujete živnosť alebo firmu (napr. Softverse).
- Digitálna služba pre spotrebiteľa v EÚ: DPH podľa krajiny zákazníka (režim OSS). Na Slovensku je základná sadzba 23 %.
- Poskytovateľ typu **merchant of record** (Paddle, Lemon Squeezy) je predajca voči zákazníkovi. Sám vyberie a odvedie DPH vo všetkých krajinách a vystaví faktúru. Vy dostanete výplatu a fakturujete len jemu.
- Pri Stripe bez merchant of record riešite DPH a faktúry sami.

## Poskytovatelia platieb

| Poskytovateľ | Ako funguje | Poplatok (približne, overte) | Vhodné pre |
|---|---|---|---|
| ExtensionPay | Knižnica pre extensions nad Stripe. Licencia podľa e-mailu, bez vlastného servera. | cca 5 % + poplatok Stripe | Najrýchlejšie zavedenie. DPH riešite sami cez Stripe Tax. |
| Lemon Squeezy | Merchant of record. Licenčné kľúče a API na ich overenie. | cca 5 % + 0,50 USD za platbu | Jednorazová licencia, DPH vyrieši za vás. |
| Paddle | Merchant of record. | cca 5 % + 0,50 USD za platbu | Predplatné a väčší objem. |
| Stripe | Platobná brána. Licencie a server robíte sami. | cca 1,5 % + 0,25 € (karty z EÚ) | Len ak máte vlastný backend. |

## Cena 1,99 €: koľko zostane

Príklad: zákazník zo Slovenska, cena s DPH 1,99 €, merchant of record s poplatkom 5 % + 0,50 USD.

| Položka | Suma |
|---|---|
| Cena pre zákazníka | 1,99 € |
| DPH 23 % | −0,37 € |
| Poplatok poskytovateľa | cca −0,56 € |
| **Zostane pred daňou z príjmu** | **cca 1,06 €** |

Pevný poplatok za platbu zoberie pri nízkej cene veľkú časť. Pri cene 3,99 € zostane cca 2,58 €, pri 4,99 € cca 3,35 €.

## Model predaja

| Model | Výhody | Nevýhody |
|---|---|---|
| Celá extension platená (po inštalácii len platobná obrazovka) | Jednoduché. | Používateľ nevie vyskúšať. Prichádzajú zlé hodnotenia „nefunguje bez platby“. Obchod cenu neukáže. |
| Skúšobná doba (napr. 14 dní), potom platba | Používateľ vyskúša všetko. | Treba merať čas od inštalácie. Po skončení môžu prísť zlé hodnotenia. |
| **Freemium: základ zadarmo, Pro za jednorazovú platbu (odporúčané)** | Viac inštalácií a hodnotení. Obchod lepšie hodnotí extensions s mnohými používateľmi. | Treba určiť hranicu medzi Free a Pro. |

Návrh rozdelenia pre freemium:

- **Free:** nová karta, hodiny, hľadanie ⌘K, Top Sites, max. 3 skupiny bookmarkov, počasie, kalendár, úlohy.
- **Pro:** neobmedzené skupiny, náhľady stránok, Čas na webe, Stiahnuté súbory, vlastné rozloženie hlavičky, vlastný obrázok pozadia, synchronizácia nastavení.

## Odporúčaný postup

1. Zverejnite verziu 1.0 zadarmo. Získajte prvých používateľov a hodnotenia.
2. Rozhodnite model a poskytovateľa. Zapíšte ADR.
3. Implementujte licenciu: overenie pri štarte, cache výsledku v `chrome.storage`, funkčnosť offline (napr. 7 dní bez overenia).
4. Doplňte privacy policy, popis v obchode a status obchodníka.
5. Zverejnite verziu s Pro. Pôvodným používateľom môžete Pro dať zadarmo ako poďakovanie.

Licenciu overuje kód v prehliadači, preto ju skúsený používateľ obíde. Pri cene niekoľko eur to netreba riešiť.
