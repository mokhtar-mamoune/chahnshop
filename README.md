# ChahnShop — Import Chine → Mauritanie

Site e-commerce bilingue (Français / العربية RTL), mobile-first, PWA.
Stack : **Next.js 14 (App Router) + Tailwind CSS + PostgreSQL (Prisma)**.

## Fonctionnalités

**Boutique**
- Catalogue avec recherche, catégories, tri prix, pagination
- Fiche produit : prix par paliers (CNY → MRU), MOQ, quantité
- Panier persistant (cookie), commande avec acompte (30 % par défaut)
- Paiement manuel : Bankily / Masrvi / Sedad / Virement + envoi de la capture d'écran
- Demande de sourcing sur mesure avec devis
- Suivi de commande par étapes (attente paiement → livré)
- Connexion par téléphone + code OTP (WhatsApp/SMS — provider à brancher)
- Bouton WhatsApp flottant, facture imprimable/PDF

**Admin** (`/admin`, rôle ADMIN)
- Tableau de bord, produits (avec paliers de prix), commandes
- Validation/rejet des paiements par capture
- Taux de change CNY/USD → MRU modifiables
- Devis sourcing, coordonnées de paiement, rôles utilisateurs

## Démarrage

```bash
# 1. Démarrer PostgreSQL (Docker)
docker compose up -d db

# 2. Configurer l'environnement
cp .env.example .env   # puis ajuster DATABASE_URL / SESSION_SECRET

# 3. Installer et préparer la base
npm install
npx prisma generate
npx prisma db push
npm run db:seed        # données de démo + admin (ADMIN_PHONE dans .env)

# 4. Lancer
npm run dev
```

- Boutique : http://localhost:3000
- Admin : http://localhost:3000/admin — connectez-vous par téléphone (compte seedé = `ADMIN_PHONE`, OTP en mode dev affiché à l'écran).

## Paiement OTP réel

`OTP_DEV_MODE=true` affiche le code dans la réponse et les logs. Pour la prod :
mettre `OTP_DEV_MODE=false` et implémenter l'envoi dans `src/lib/auth.ts` → `requestOtp()` (Meta WhatsApp Cloud API, Twilio, etc.).

## Taux de change

Table `ExchangeRate` (seed : 1 CNY = 36 MRU, 1 USD = 40 MRU), modifiable dans `/admin/taux`. Tous les prix produits sont saisis en **CNY** et convertis en MRU à l'affichage et à la commande.

## PWA

`public/manifest.json` + `public/sw.js` (network-first pages, cache-first assets). Actif en production.
