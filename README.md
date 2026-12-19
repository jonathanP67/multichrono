# MultiChrono

Chronomètre multiple gratuit : **React + TypeScript + Vite + Capacitor**, PWA iPhone et APK Android, un seul dépôt.

## Fonctionnement
- Participants configurables avant le départ ; départ commun.
- TOUR clôt un tour et démarre le suivant pour le participant seulement.
- STOP clôt le dernier tour et arrête ce participant seulement.
- Horloge commune continue ; tours, dernier tour, temps en cours et cumulé.
- « Terminer et sauvegarder » arrête la course, clôt les derniers tours et enregistre localement.
- Historique local et export CSV (séparateur point-virgule, UTF-8 BOM pour Excel).
- Hors ligne après première installation/chargement réussi de la PWA.

**Important :** chronométrage d'entraînement, non homologué. Garder l'app au premier plan et l'écran allumé. Ne pas recharger la page pendant une course : l'état actif n'est pas conservé. L'historique sauvegardé est local au navigateur/appareil et peut disparaître si les données du site sont effacées. Sauvegarder les CSV régulièrement. La version APK et la PWA ont des stockages distincts.

## 1. Démarrer sur Windows
Prérequis : Node.js 22+, npm et Git. Ouvrir PowerShell **dans le dossier multichrono**.

```powershell
npm install
npm run dev
```

Ouvrir l'adresse locale indiquée par Vite (habituellement http://localhost:5173). `npm run build` vérifie TypeScript et crée `dist/`.

## 2. Publier la PWA sur GitHub Pages (gratuit)
1. Créer un dépôt **public** GitHub, par exemple `multichrono`.
2. Initialiser Git dans ce dossier, faire le premier commit et pousser sur la branche `main` :

```powershell
git init
git add .
git commit -m "Initial MultiChrono"
git branch -M main
git remote add origin https://github.com/VOTRE_UTILISATEUR/multichrono.git
git push -u origin main
```

3. Sur GitHub : **Settings > Pages > Build and deployment > Source : GitHub Actions**.
4. Dans **Actions**, attendre que « Publier PWA » soit vert. Le site sera à `https://VOTRE_UTILISATEUR.github.io/multichrono/`.
5. Sur iPhone, ouvrir l'adresse dans **Safari** > Partager > **Sur l'écran d'accueil** > Ajouter. Ouvrir l'application une fois en ligne avant d'essayer le mode hors ligne.

Le workflow utilise automatiquement le nom du dépôt pour configurer le chemin de base Vite. Le dépôt doit être public pour GitHub Pages gratuit.

## 3. Construire l'APK Android
Prérequis : Android Studio + Android SDK + JDK configurés. Depuis **le dossier multichrono** :

```powershell
npm run build
npx cap add android
npm run android:sync
npm run android:open
```

`cap add android` ne se fait **qu'une seule fois**. Ensuite, pour les changements : `npm run android:sync`.

Dans Android Studio : attendre Gradle, puis **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Le fichier debug est généralement `android/app/build/outputs/apk/debug/app-debug.apk`. Pour distribution, produire un APK release signé et conserver la clé de signature.

## 4. Dépannage
- `npm ci` sur GitHub Actions nécessite `package-lock.json` : **ne pas oublier de le committer** après `npm install`.
- Si l'APK ne contient pas les dernières modifications, refaire `npm run android:sync` puis reconstruire.
- Si la PWA ne s'installe pas : vérifier HTTPS, icônes/manifest et le service worker ; sur iOS, utiliser Safari.
- L'icône SVG convient à certains navigateurs, mais pour une meilleure compatibilité d'installation iOS/Android, ajouter ultérieurement des icônes PNG 192/512 et une icône Apple touch 180.

## Sécurité et confidentialité
Aucun serveur ni compte. Les résultats sont stockés dans localStorage sur chaque appareil. Les données ne sont pas synchronisées entre appareils.
