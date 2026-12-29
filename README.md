# NEON CITY — Online 3D Open World

A starter browser game with a stylized 3D city, third-person movement, mobile touch controls, and real-time multiplayer using Socket.IO.

## Run locally
1. Install Node.js 18 or newer.
2. Open this folder in a terminal.
3. Run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000` in your browser.

## Deploy free on Render
1. Create a GitHub repository and upload the contents of this ZIP (not the ZIP itself).
2. In Render, choose **New + → Web Service** and connect the repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Select the free plan if available, then deploy.
5. Open the generated `https://....onrender.com` address.

The included `render.yaml` can also be used for a Blueprint deployment.

## Controls
- PC: W/A/S/D or arrow keys to move; Shift to sprint; mouse drag to rotate camera.
- Mobile: use the on-screen joystick and camera swipe area.
- Chat: enter a message in the chat box and press Send.

## Notes
- Multiplayer is server-authoritative for player positions only at a basic prototype level. It is a playable starter, not a production MMO.
- Render free services may sleep when idle, so the first visit after inactivity can take a little longer.
- Three.js and Socket.IO client libraries load from public CDNs; an internet connection is needed.
