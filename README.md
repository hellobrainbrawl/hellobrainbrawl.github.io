# Brain Brawl public pages

Served by GitHub Pages at https://brainbrawl.app (custom domain; every https://hellobrainbrawl.github.io link redirects there,
and old app builds read app-status.json through that redirect, so keep the custom domain and keep the domain renewed):

- `/` home page: what Brain Brawl is, a 20-second round to play, the 18 games, questions, support, which emails we send
- `/site.css`, `/home.js`, `/fonts/`, `/images/` the look, the round, the lettering and the pictures
- `/google….html` Google's proof that we own the domain: keep it
- `CNAME` the custom domain (GitHub Pages reads it; the generator writes it too)
- `/privacy.html` Privacy Policy
- `/terms.html` Terms of Service
- `/delete-account.html` how to delete an account (Google Play's account deletion rule; the Data safety form links here)
- `/app-ads.txt` the ad companies allowed to sell the app's ads (AdMob and its partners check it)
- `/app-status.json` the app's force update: the oldest version still allowed (min_version) and the newest in the store (latest_version), per platform

These pages are generated from the app's in-app legal text and must stay identical to it.
Everything else is copied from the app repo (scripts/legal-site/).
Do not edit these files by hand: change them in the app repo, regenerate, and push.

app-status.json is the one file edited here by hand (the generator only creates it when it is missing).
Raise min_version only once that version has been live in its store for a day. See docs/force-update.md in the app repo.
