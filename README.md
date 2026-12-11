# Pong Cup

A multiplayer **ping pong** or **padel (singles)** tournament in the browser. Someone creates a session and others join with a 4-character code or an invite link. Once players are ready, the host starts a random knockout bracket. Your mouse (or finger) is your bat, and the last player standing wins the cup. There's also a practice mode against the CPU.

It's a single static page (`public/index.html`) using **Firebase Hosting**, **Firebase Realtime Database** and **Anonymous Authentication**. There's no server to run.

## Set up Firebase (one time)

1. In the [Firebase console](https://console.firebase.google.com), create a project.
2. **Build → Realtime Database → Create database.** Pick a location and start in **locked mode** (the rules in this repo replace the defaults on deploy).
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
4. **Project settings → Your apps → Add app → Web (`</>`).** Register a web app. You don't need to copy the config anywhere (see below).

## Deploy

```bash
npm i -g firebase-tools
firebase login
firebase use --add        # pick your project
firebase deploy           # deploys hosting + database rules
```

Your game will be at `https://<project-id>.web.app`.

## Game modes

The host picks the game in the lobby, and practice mode offers both.

**Ping pong**: your bat moves up and down. The first player to the chosen points (3, 5, 7 or 11) wins the match.

**Padel (singles)**: a top-down padel court with glass walls.
- Your racket moves anywhere in your half, so you can come in to the net or drop back to the glass.
- Serves are underarm and diagonal, alternating sides each point. The serve changes hands each game.
- Once your opponent has hit, the ball can come off **your back glass once** and you can still play it. You lose the point if it hits your back glass a second time, or comes back over the net without you touching it. The side glass is always in play.
- Scoring is 15/30/40 with **golden point** at 40–40. A set is first to the chosen number of games, won by 2. At games level (e.g. 4–4), one deciding game takes the set.
- Match lengths: 1 set to 2, 4 or 6 games, or best of 3 sets to 4 games.

## Configuration

No Firebase config is stored in this repo. The page looks for it at runtime in two places:

1. `/__/firebase/init.json`, a reserved URL that Firebase Hosting serves for whichever project the site is deployed to.
2. `/firebase-config.json`, written from environment variables at build time on other hosts such as Netlify (see **Deploy to Netlify instead**).

On Firebase Hosting:

- Deploying to a different project (for example a staging one with `firebase use staging`) picks up that project's config automatically.
- If the database was created after the web app, check that `databaseURL` appears at `https://<project-id>.web.app/__/firebase/init.json`.

## Run locally

```bash
firebase serve --only hosting
```

Use `firebase serve` rather than a plain static server, because it also serves `/__/firebase/init.json` for your selected project. Practice mode works anywhere, with no config.

## Deploy to Netlify instead

The game is a static page, so Netlify can host it. Firebase still provides the database and sign-in.

1. Do the **Set up Firebase** steps above.
2. Deploy the database rules once from your machine (Netlify doesn't do this): `firebase deploy --only database`.
3. In Netlify, import the GitHub repo. `netlify.toml` sets the publish folder (`public`) and the build command.
4. In Netlify, go to **Site configuration → Environment variables** and add these values from your Firebase web app config:

   | Variable | Firebase config field |
   |---|---|
   | `FIREBASE_API_KEY` | `apiKey` |
   | `FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `FIREBASE_DATABASE_URL` | `databaseURL` |
   | `FIREBASE_PROJECT_ID` | `projectId` |
   | `FIREBASE_APP_ID` | `appId` |

   `FIREBASE_STORAGE_BUCKET` and `FIREBASE_MESSAGING_SENDER_ID` are optional.
5. Deploy. The build writes `public/firebase-config.json` from those variables. That file is git-ignored, so the values never land in the repo. A missing variable fails the build with a message naming it.

If anonymous sign-in is refused on the Netlify domain, add the domain under **Firebase → Authentication → Settings → Authorized domains**.

To run the Netlify build locally: `FIREBASE_PROJECT_ID=... (etc) node scripts/write-firebase-config.mjs && npx serve public`.

## How it works

| Path | What's there | Who writes it |
|---|---|---|
| `lobby/{code}` | Open sessions shown on the home screen | The session's host |
| `sessions/{code}/players/{uid}` | Name, join time, ready flag, colour | Each player (removed when they disconnect) |
| `sessions/{code}/g/{uid}` | Live bat position and, for the match owner, ball and score (~25 updates/s) | Each player |
| `sessions/{code}/T` | Tournament bracket | The host |

- The host is the session's creator. If they leave, the next earliest player takes over and the bracket carries on.
- In each match, the first-drawn player's browser runs the ball physics. The other player sends their bat position, and the ball is extrapolated between updates.
- A player who disconnects mid-match forfeits after 5 seconds.
- Up to 16 players per tournament. Odd numbers get byes.

## Notes

- Old session data stays in the database. To tidy it up, delete `sessions/` in the console from time to time.
- The Spark (free) plan is plenty for casual groups. Each live match uses roughly 25 small writes a second per player.
