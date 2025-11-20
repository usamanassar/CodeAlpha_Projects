Task 4 — Real-time Communication (Express + Socket.io + WebRTC)

Overview
- Minimal starter that provides a Socket.io-based signaling server and a static client that demonstrates multi-user WebRTC connections.
- Server: `server.js` (Express + Socket.io)
- Client: `public/index.html` + `public/webrtc.js`

Quickstart
1. Install dependencies (Node.js required):
   - Open PowerShell in `Task4-RealTimeCommunication` folder
   - `npm install`

2. Run server
   - `npm start` (or `npm run dev` if you have `nodemon`)
   - Server listens on port 3000 by default (`http://localhost:3000`)

3. Test
   - Open `http://localhost:3000` in two separate browser tabs or two devices on the same network.
   - Use the same "Room ID" in both tabs and click "Join Room". The clients will exchange offers/answers and ICE candidates through Socket.io and establish direct peer connections.

Notes & limitations
- This demo uses a public STUN server; for production you should use TURN servers for reliable NAT traversal.
- The signaling is minimal: it emits `join-room` and `signal` messages. It is not optimized or secured — add authentication & room validation before using in production.
- The client uses `socket.io` client module served from the server; modern bundling or frameworks can be used to integrate this more cleanly.

Next steps I can do
- Add room membership tracking and cleanup on disconnect.
- Add text chat and file sharing over data channels.
- Add TLS support (HTTPS/WSS) and TURN server config.
