# Prakhar Raj · Portfolio

Next.js App Router, strict TypeScript, Tailwind, GSAP ScrollTrigger and desktop Lenis. The portfolio is server-rendered. Space Grotesk and JetBrains Mono are Latin subsets served locally through next/font. The header, featured projects and contact links remain usable without scripting.

The compact web fonts are checked in. To rebuild them from the Fontsource packages, run `python scripts/fonts.py` with FontTools and Brotli installed.

## Local development

Use Node 24 (see `.nvmrc`) and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). To preview a production build, run `npm run build` followed by `npm start -- -p 3001`.

## Configuration

Copy `.env.example` to `.env.local` for local overrides. Restart the server after edits. Keep keys server-only and leave all four variables unset for a keyless demo.

| Variable       | Use                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN` | Optional read-only public GitHub access for higher limits.                                                      |
| `AI_API_KEY`   | Vercel AI Gateway key, or a provider key when overriding the endpoint.                                          |
| `AI_MODEL`     | Gateway model identifier such as `openai/gpt-4.1-mini`. Use the provider’s own model ID with a custom endpoint. |
| `AI_BASE_URL`  | Optional trusted OpenAI-compatible base URL ending in `/v1`. Leave blank for Gateway.                           |

The contact form opens the visitor's email app with a draft. Sending requires their confirmation. No mail service or message database is involved.

## Content and automatic refresh

- Edit `data/site-config.ts` for the profile, skills, social links and questions. Skill icons and colors are in `components/skills/Skills.tsx`.
- Edit `data/featured-projects.ts` to add or reorder highlights. Match the GitHub repository name, provide a custom title, description, tags and accent, and put the screenshot in `public/projects/`. Use WebP at roughly 1200 × 630 for landscape work. The VitalEdge frame uses a portrait aspect ratio.
- To include a public project in Latest from GitHub, open the repository's About settings, add the topic `portfolio` and save. No site edit or manual deploy is needed.
- The server requests the first 100 owned repositories sorted by update time. It filters out forks, archived or private repositories, PORTFOLIO and both profile names. Featured metadata is merged case-insensitively even without the topic. Live links appear only when a valid HTTP or HTTPS homepage is present.
- Production ISR and the GitHub fetch both use 3,600 seconds. The first visit after expiry can receive the previous version while regeneration runs. Later visits see the refreshed results. This is request-driven and has no webhook or background timer.
- A failed or invalid response retains the last good list in a warm process. A cold process can always render the curated six. The preview route checks local screenshots, a public homepage preview via thum.io, GitHub OpenGraph, then a locally generated WebP cover. The public preview services receive public URLs only. The checked-in VitalEdge and CampusChoice screenshots come from their repositories.

## Animated hero

The framed portrait plays an eight-second silent 4:5 loop from `public/tech-orbit.mp4`. Phones up to 720 CSS pixels wide use `public/tech-orbit-mobile.mp4`. Both files are H.264 at 30 fps with the metadata at the beginning for fast playback.

`public/tech-orbit.webp` supplies the first frame and remains visible if playback fails. Reduced motion and Save-Data keep the video unloaded until the visitor presses play. Automatic playback pauses outside the viewport and when the tab is hidden. The GitHub badge and playback controls are separate from the video.

## TENZ

The launcher loads React Three Fiber, Drei, Three.js and the model on interaction. The chat panel uses a native modal dialog with Escape, focus return, a keyboard loop and optional speech controls. Reduced motion, Save-Data, low reported memory and unavailable WebGL use `public/tenz.webp`. The 3D canvas unmounts when hidden or closed.

**Placeholder model** — `public/models/robot.glb` is a custom texture-free Draco mascot generated with `node scripts/robot.mjs`. Running that script overwrites the model. To replace it, export a self-contained, front-facing Y-up GLB. Keep it below 2 MB and use textures at most 1024 px per side. Run from the project root with your source in `robot-source.glb`.

```sh
npx @gltf-transform/cli optimize robot-source.glb public/models/robot.glb --compress draco --texture-compress webp --texture-size 1024
```

The renderer centers and scales the model. Use nodes named Head, Mouth, WaveArm and Eye-prefixed emissive meshes for detailed procedural movement. Generic models receive whole-body motion. The local decoder assets in `public/draco` come from Three.js. Replace the square static WebP as well if you change the character.

The agent assembles its knowledge from the profile, featured work and listed repositories at request time. Suggested answers are cached by content. With no credentials, TENZ streams local English answers to common portfolio questions. For free-form multilingual conversations, set both AI variables. The server uses AI SDK streamText for uncached questions and sends the last ten messages to the configured model. Generative replies should be checked before publication. The app keeps chat text in component memory and does not log messages or set cookies. Only badge dismissal is stored in sessionStorage. Browser voice services and AI providers may process inputs under their own policies.

Each request allows up to 10 messages of 500 characters. Responses from the provider are limited to 300 output tokens. The in-memory limit of 20 requests per IP per hour is per warm process. For a shared quota across instances, use a persistent limiter or configure a Vercel Firewall rule for `/api/chat` before opening a paid endpoint to heavy traffic.

### Agent voice

Open the sliders in the TENZ header to preview Transformer (pitch 0.55, speed 0.92), Friendly AI, Young Bot or Narrator. Select a preset by name, then adjust the system voice and sliders. Preferences stay in localStorage under `tenz.voice.v1`. The speaker button opts into spoken replies for this panel only. Previewing a preset leaves that choice unchanged.

The browser engine needs no API key. Automatic selection ranks known English voice names because the browser provides no reliable depth measurement. Available voices and pitch control vary by device. Short sequential utterances reduce Chrome cutoffs.

To provide a consistent cloud voice, implement the `SpeechEngine` interface in `components/chatbot/speech.ts` and assign it to `speechEngine`. Send the reply and preset to a same-origin Next.js POST handler. Validate input and rate-limit requests there, map presets to fixed ElevenLabs, OpenAI or Azure voice IDs, and keep provider credentials server-only. Play the returned audio with an HTMLAudioElement. Call `onSpeaking` on playing and pause/end, cancel the request and playback on abort, and release object URLs. Resolve when playback finishes. Disclose the transfer of reply text before enabling cloud speech. No cloud speech service is connected by default.

## Verification

```sh
npm run lint
npm run build
npm test
node --conditions=react-server scripts/check-data.mjs
node --conditions=react-server scripts/check-agent.mjs
```

Playwright uses Chrome and saves screenshots for 360, 390, 768 and 1440 px under `test-results`. Set `PW_CHANNEL=chromium` after `npx playwright install chromium` if Chrome is absent. Set `TEST_URL` to use a running preview. The Node checks use simulated data and streams, including deliberate API failures. These print expected fallback warnings.

For the client chunk report, set the environment variable `ANALYZE=true`, run `npm run build -- --webpack`, then `node scripts/check-bundle.mjs`. Clear the variable before a regular build. `npm run format` applies Prettier.

## Deploy later on Vercel

1. When ready to publish, push the local commit to your GitHub repository. In Vercel choose Add New → Project and import `paradox-prakhar/PORTFOLIO`. Keep the repository root and Next.js preset using Node 24.x.
2. Add the desired [environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables) for Production and any intended Preview builds. Choose Deploy. Redeploy if you change variables later.
3. Open the project's [Domains settings](https://vercel.com/docs/domains/working-with-domains/add-a-domain), add `prakharraj.me`, and enter the exact DNS records Vercel displays at the DNS provider. Verify ownership if prompted. Add `www.prakharraj.me` with a redirect to the apex if desired.
4. Check HTTPS, metadata, project links, chat, the email draft and mobile scrolling on the assigned domain. No GitHub webhook is required.
