# Pong Cup

A multiplayer table tennis tournament in the browser. Someone creates a session and others join with a 4-character code or an invite link. Once players are ready, the host starts a random knockout bracket. Your mouse (or finger) is your bat, and the last player standing wins the cup. There's also a practice mode against the CPU.

It's a single static page (`public/index.html`) using **Firebase Hosting**, **Firebase Realtime Database** and **Anonymous Authentication**. There's no server to run.

## Set up Firebase (one time)

1. In the [Firebase console](https://console.firebase.google.com), create a project.
2. **Build → Realtime Database → Create database.** Pick a location and start in **locked mode** (the rules in this repo replace the defaults on deploy).
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
4. **Project settings → Your apps → Add app → Web (`</>`).** Copy the config object into `public/firebase-config.js`. Check it includes `databaseURL`.

## Deploy

```bash
npm i -g firebase-tools
firebase login
firebase use --add        # pick your project
firebase deploy           # deploys hosting + database rules
```

Your game will be at `https://<project-id>.web.app`.

## Run locally

```bash
firebase serve --only hosting   # or: npx serve public
```

Practice mode works without any config. Multiplayer needs `firebase-config.js` filled in.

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
