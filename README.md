# Brain Brawl public pages

Served by GitHub Pages at https://brainbrawl.app (custom domain; every https://hellobrainbrawl.github.io link redirects there,
and old app builds read app-status.json through that redirect, so keep the custom domain and keep the domain renewed):

- `/` home page: what Brain Brawl is, screenshots, support, which emails we send, links
- `/images/` the banner and screenshots on the home page
- `CNAME` the custom domain (GitHub Pages reads it; the generator writes it too)
- `/privacy.html` Privacy Policy
- `/terms.html` Terms of Service
- `/delete-account.html` how to delete an account (Google Play's account deletion rule; the Data safety form links here)
- `/app-ads.txt` the ad companies allowed to sell the app's ads (AdMob and its partners check it)
- `/app-status.json` the app's force update: the oldest version still allowed (min_version) and the newest in the store (latest_version), per platform

These pages are generated from the app's in-app legal text and must stay identical to it.
app-ads.txt and images/ are copied from the app repo (scripts/legal-site/).
Do not edit the HTML by hand: change the text in the app, regenerate, and push.

app-status.json is the one file edited here by hand (the generator only creates it when it is missing).
Raise min_version only once that version has been live in its store for a day. See docs/force-update.md in the app repo.
