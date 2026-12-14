# Snow Duel for Telegram

A New Year snowball duel that opens right inside Telegram. One small Node.js program does three jobs at once:

- shows the game (a Telegram **Mini App**, made for phones first),
- runs your **bot** (`/start`, `/play`, `/daily`, `/duel`, `/top`, and inline challenges like `@yourbot` in any chat),
- connects two phones for **live online duels**.

Photos you put on a snowman stay on your phone. They are never uploaded.

---

## What's new in the Telegram version

- **Plays like a Telegram app:** full screen on phones, Telegram's own Back button, the big bottom button (Fight, Rematch, Post to story), the ⋮ Settings menu, gentle vibration on throws and hits, and your first name as your nickname.
- **Invite a friend in one tap:** "Invite a friend" opens Telegram's chat picker with a challenge card. Their tap drops them straight into your room.
- **Group duels and leaderboards:** type `/duel` in a group, anyone can join, and `/top` shows the group's winners.
- **Daily snow challenge:** one new rule and goal each day (strong wind, giant snowballs, headshots count double…), same for everyone. Finish it for +100 ❄ and a streak.
- **Snowflakes ❄ and a wardrobe:** earn ❄ from fights and spend them on new hats (ushanka, telpak, pom-pom beanie, ice crown, gold doppi, party cone), scarves (atlas, adras, candy cane, aurora, gold), coats (chapan, ice, gingerbread, golden) and snowball trails (sparkles, confetti, pomegranate seeds, aurora). Some only unlock with badges.
- **10 badges**, kept in Telegram's cloud so they follow you to your other phone.
- **New gift balloons:** a **plov pot** that melts snowballs flying at you, and on New Year's Eve a **firework rocket** snowball.
- **Combo streaks:** three hits in a row and every next one hits harder.
- **Slow-motion replay** of the winning hit (tap to skip).
- **Kind emotes only:** 👋 👏 😅 🍵 ❄️ 🎄 🤝 ❤️. No taunts. The bots answer back.
- **The arena lives with the clock:** a New Year countdown sign under the tree, a softer sky in the morning and evening, and fireworks for the first 20 minutes of January 1.
- **Story card:** post your win to your Telegram story (needs your server's https address).
- **Uzbek first**, plus English and Russian, picked from your Telegram language.

---

## What it costs

You can run all of this **for free**:

| Part | Where | Free? |
|---|---|---|
| Bot | Telegram @BotFather | Free |
| Server (game + bot + duels) | Render.com free instance | Free, with limits below |
| Code storage | GitHub | Free |
| Group leaderboards that survive restarts (optional) | Upstash Redis | Free tier |

**Limits of Render's free instance** (from Render's own docs):

- It **falls asleep after 15 minutes** with no visitors. The next person waits about **a minute** while it wakes up. The game says "The server is waking up…" so nobody thinks it's broken.
- About **750 free hours a month**, which is enough for one always-on service.
- Its disk is wiped when it restarts, so **group leaderboards reset** unless you add the free Upstash database (step 6). Your own progress, hats and badges are safe either way: they live on your phone and in Telegram's cloud.

If you later want no wake-up wait, Render's paid plan or any small server works the same way.

---

## Switch it on, step by step

**Already done:** your bot exists in @BotFather with inline mode and inline feedback on, you have a Render account, and you made the empty GitHub repository `snow-duel`. Everything below happens in your web browser. You don't need to install anything or type any commands.

### 1. Upload the files to your GitHub repository

1. Unzip `snow-duel-telegram.zip` on your computer (right-click it, then **Extract All**). You get a folder called `snow-duel-telegram`.
2. Open your repository in the browser: <https://github.com/aasilbek0212-max/snow-duel>
3. On the empty repository page, click the small link **uploading an existing file**.
4. Open the `snow-duel-telegram` folder on your computer. Press **Ctrl+A** to select everything **inside** it (the folders `server`, `shared`, `webapp` and the files `package.json`, `README.md` and the rest), then drag them all onto the GitHub page.
   - Drag what's *inside* the folder, not the folder itself. Render looks for `package.json` at the top of the repository.
   - Use Chrome or Edge, so the folders keep their files.
5. Wait until GitHub lists all the files (about 22), then click the green **Commit changes** button at the bottom.
6. Check the repository's main page: you should see `server`, `shared`, `webapp`, `package.json` and `README.md` at the top level.

Your repository is public, so anyone can read the code. That's fine, because there's nothing secret in these files. **Never upload a file that contains your bot token** (like a file called `.env`). The token only goes into Render, in the next step.

### 2. Put it online with Render (one free web service runs everything)

One Render service runs all three parts: the game page, the bot and the online duels.

1. Open <https://dashboard.render.com> and click **New → Web Service**.
2. Click the **Public Git Repository** tab, paste `https://github.com/aasilbek0212-max/snow-duel`, and click **Connect**.
3. Fill in:
   - **Name:** `snow-duel` (this becomes part of the web address)
   - **Language:** Node
   - **Branch:** `main`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free
4. Under **Environment Variables**, add two:
   - `BOT_TOKEN` = the token BotFather gave you
   - `BOT_USERNAME` = your bot's username without `@`
5. Click **Deploy Web Service**. The first build takes a few minutes. When it says **Live**, copy the address at the top, like `https://snow-duel-xxxx.onrender.com`.
6. Open **Environment** on the left, add `PUBLIC_URL` = that address (no slash at the end), and click **Save Changes**. Render restarts the service by itself.
7. Open `https://your-address.onrender.com/health` in your browser. If you see `"ok":true`, it's running.

If you change files on GitHub later, open the service in Render and click **Manual Deploy → Deploy latest commit** to put the new version online.

### 3. Connect the game to your bot

In @BotFather:

1. Send `/mybots`, pick your bot, then **Bot Settings → Configure Mini App → Enable Mini App**.
2. Send your Render address, for example `https://snow-duel-xxxx.onrender.com`.
3. Optional: in **Bot Settings → Menu Button**, set the same address and a title like `Play ❄️`, so a Play button sits next to the message box.

Optional: send `/newapp` to make a named Mini App with a short name (for example `play`), then add `APP_SHORT_NAME=play` in Render's Environment. Links then look like `t.me/yourbot/play`.

### 4. Try it

1. Open your bot in Telegram and send `/start`. Tap **Play**.
2. Fight a bot, then try the **daily challenge**.
3. Tap **Online duel → Open a room → Invite a friend** and send the card to a friend (or to your second account). When they tap it, they land in your room. Tap **Start the fight**.
4. In any chat, type `@yourbot` and a space to send a challenge card.
5. Add the bot to a group, type `/duel`, play, then `/top`.

### 5. If something doesn't work

- **"The server is waking up…" for a long time:** open your Render address in a browser once, wait a minute, then try again.
- **The bot doesn't answer `/start`:** check `BOT_TOKEN` in Render, then look at **Logs** in Render for a line starting `[bot]`.
- **Online duel says it can't check your Telegram account:** open the game from the bot's button (not from a browser link), and make sure `BOT_TOKEN` on Render is the same bot.
- **Story button missing:** stories need `PUBLIC_URL` set and a recent Telegram app on a phone.

### 6. Optional: keep group leaderboards after restarts

1. Sign up at <https://upstash.com> and create a **Redis** database (free tier).
2. Copy its **REST URL** and **REST token**.
3. In Render's Environment, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

---

## Run it on your own computer (optional, for testing)

1. Copy `.env.example` to a new file named `.env`, and fill in `BOT_TOKEN` and `BOT_USERNAME`. Leave `PUBLIC_URL` empty.
2. In the project folder: `npm install`, then `npm run dev`.
3. Your bot now answers from your computer. The game page is at <http://localhost:8080>. Telegram itself can only open the game from an https address, so the full Mini App test happens after step 2.

Run `npm test` to check the duel server (rooms, relays, sign-in checks).

If you change anything in `webapp/src`, rebuild the single game page with `python webapp/build.py`.

---

## What's inside

```
server/index.js     the web server, the bot and the live-duel rooms
server/auth.js      checks that a player really comes from Telegram
server/store.js     group leaderboards (file, or Upstash if set)
server/texts.js     the bot's messages in Uzbek, English and Russian
shared/daily.js     the daily challenge (same for the bot and the game)
webapp/index.html   the whole game in one file (built from webapp/src)
webapp/src/         the game's source: drawing, rules, Telegram bridge, wardrobe, online
```

Kindness rules built in: nicknames are filtered, only friendly emotes exist, chat links and phone numbers can't go in names, and photos never leave the phone.
