# Put HER BRANDS on the internet with Vercel

This is the click-by-click path for the owner. You do not need to write code. You do need a free Vercel account, a free database, and a copy of this project on GitHub. Vercel’s import screen lists GitHub, GitLab, and Bitbucket. It does not list Origin, so the project has to be on GitHub first.

The shop can then be opened on a phone and installed like an app. Payments, Shopify, and a courier stay unconnected.

## 1. Make a GitHub copy

1. Open [https://github.com](https://github.com) and sign in. Create a free account if you need one.
2. Click the **+** at the top right, then **New repository**.
3. Name it `her-brands`. Leave it empty: do not add a README, a licence, or a gitignore. Click **Create repository**.
4. Put that empty GitHub repository on your computer. You do not already have a HER BRANDS folder. The shop was built in this Cursor chat, so there is nothing to go and find.

   Do not run the grey command box GitHub shows on the new repository page. The lines that start with `echo` and `git init` create a blank project. They do not contain the shop.

   - Open [https://desktop.github.com](https://desktop.github.com) and install **GitHub Desktop**.
   - Open GitHub Desktop and sign in with the same GitHub account.
   - In the top menu, click **File**, then **Clone repository…**
   - Stay on the **GitHub.com** tab. Click **her-brands**. Leave the folder path as GitHub Desktop suggests. Click **Clone**.
   - When it finishes, click **Repository**, then **Show in Explorer** (Windows) or **Show in Finder** (Mac).

   You should see a folder named `her-brands` with almost no files in it. That is the right result. The folder is only the empty shelf you just made.

5. Come back to this Cursor chat and send your GitHub address, for example `https://github.com/YOURNAME/her-brands`. The shop files are in this chat, not in that folder yet. The next message will tell you the exact paste that fills the folder and uploads it. Do not type `git init`.

## 2. Make a free database

The copy on your computer uses a file called SQLite. Vercel cannot keep that file. Use Neon’s free Postgres instead.

1. Open [https://neon.tech](https://neon.tech) and sign up with the same GitHub account.
2. Click **New project**. Name it `her-brands`. Choose a region close to South Africa if one is offered, otherwise the default is fine. Click **Create**.
3. Neon shows a connection string that starts with `postgresql://`. Click **Copy**.
4. Keep that tab open. You will paste the string into Vercel in the next step.

## 3. Create the Vercel project

1. Open [https://vercel.com](https://vercel.com) and choose **Continue with GitHub**. Approve Vercel when GitHub asks.
2. On the Vercel dashboard, click **Add New…**, then **Project**.
3. Find `her-brands` in the list and click **Import**.
4. Leave the framework as Next.js. Do not change the build command. The project already switches itself to Postgres when `DATABASE_URL` starts with `postgres`, and it creates the tables on that first build.
5. Open **Environment Variables** and add these before you deploy:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | The Neon string you copied. It must start with `postgresql://`. |
| `SESSION_SECRET` | A long random password, at least 32 characters. Use a password manager’s generator. Do not use a sentence or the shop name. |
| `DEMO_MODE` | `false` when you do not want the demonstration passwords shown on the sign-in page. Use `true` only while you are still practising. |
| `NEXT_PUBLIC_ALLOW_INDEX` | `false` until the catalogue is real. |
| `COMMERCE_PROVIDER` | `mock` |

6. Click **Deploy**. Wait until the deployment is green. The first build can take a few minutes.
7. Vercel shows a link that ends in `.vercel.app`. Open it. You should see the HER BRANDS homepage.
8. Come back to **Settings → Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with that exact `.vercel.app` address, then open **Deployments** and click **Redeploy** on the latest one. That makes the share cards use the public address.

Do not put Shopify tokens or card details in these boxes. Leave the Shopify fields empty.

## 4. Open it on a phone and install it

1. On the phone, open the `.vercel.app` address in Chrome (Android) or Safari (iPhone).
2. Android or a computer: a bar says **Install app**. Tap it, then confirm. If you tapped **Not now** earlier, the bar stays hidden on that browser.
3. iPhone: the bar says to tap the **Share** button, then **Add to Home Screen**, then **Add**. Safari does not show an Install button. That is an Apple limit, not a fault in the shop.
4. Open the new HER BRANDS icon. It should fill the screen without the browser’s address bar. The blush colour shows behind the notch.

The basket, checkout, and account are not saved for offline use. If the phone has no signal, those pages show the offline notice instead of an old basket.

## If the deploy fails

- **Build failed on the database.** Check that `DATABASE_URL` is the Neon string and that it starts with `postgresql://`. Then redeploy.
- **The page opens but sign-in fails.** `SESSION_SECRET` was empty or shorter than 32 characters. Set it and redeploy.
- **Vercel cannot see the project.** The GitHub repository is empty or private and Vercel was not granted access. In GitHub, open **Settings → Applications → Vercel** and allow the `her-brands` repository.
