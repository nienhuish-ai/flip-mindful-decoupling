
# Flip: iOS Opdrachten Installatiehandleiding

Maak van **Flip** een automatische barrière voor compulsief app-gebruik. Elke keer dat je een "verslavende app" opent, wordt je automatisch naar Flip geleid.

## Per app instellen

Herhaal deze stappen voor elke app die je wilt beschermen (Instagram, TikTok, etc.).

### 1. Open de Opdrachten-app
- Open **Opdrachten** (Shortcuts) op je iPhone
- Ga naar het tabblad **Automatisering** onderaan

### 2. Maak een nieuwe automatisering
- Tik op **+** rechtsboven
- Zoek en selecteer **App**
- Tik op **Kies** en selecteer de app (bijv. *Instagram*)
- Zorg dat **Wordt geopend** is aangevinkt
- Selecteer **Voer direct uit**
- Zet **Meld bij uitvoering** UIT
- Tik op **Volgende**

### 3. Voeg de acties toe
- Kies **Nieuwe lege automatisering**
- Tik op **Voeg actie toe**
- Zoek **URL** en voeg toe. Vul in:
  ```
  flipapp://open?from=instagram
  ```
  (vervang `instagram` door de app-id — gebruik kleine letters)
- Tik weer op **Voeg actie toe**
- Zoek **Open URL's** en voeg toe
- Tik op **Gereed**

### 4. Beschikbare app-id's

| App | Link |
|-----|------|
| Instagram | `flipapp://open?from=instagram` |
| TikTok | `flipapp://open?from=tiktok` |
| X / Twitter | `flipapp://open?from=twitter` |
| YouTube | `flipapp://open?from=youtube` |
| Reddit | `flipapp://open?from=reddit` |
| Snapchat | `flipapp://open?from=snapchat` |
| Facebook | `flipapp://open?from=facebook` |
| WhatsApp | `flipapp://open?from=whatsapp` |

### 5. Hoe het werkt

Wanneer je een beschermde app probeert te openen:
1. iOS opent automatisch **Flip** in plaats daarvan
2. Flip weet welke app je wilde openen en vraagt: **"Je opent Instagram — wat wil je daar doen?"**
3. Je kiest je intentie of een productief alternatief
4. Pas daarna ga je door (of kies je iets beters)

### 6. Tip: In-app instellen

Je kunt dit ook vanuit Flip zelf doen:
- Tik op het **tandwiel-icoon** rechtsboven
- Of tik op **"Stel app-bescherming in"** op het startscherm
- Flip toont je stap-voor-stap instructies en kopieert de juiste links voor je

---
*Bewustzijn is een keuze. Flip maakt het een gewoonte.*
