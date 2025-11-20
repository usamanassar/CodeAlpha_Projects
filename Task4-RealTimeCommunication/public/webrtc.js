import { io } from '/socket.io/socket.io.js';

const joinBtn = document.getElementById('join-btn');
const roomInput = document.getElementById('room-id');
const userInput = document.getElementById('user-id');
const localVideo = document.getElementById('localVideo');
const remoteVideos = document.getElementById('remoteVideos');

let socket;
let localStream;
const peers = {}; // socketId -> RTCPeerConnection

joinBtn.onclick = async ()=>{
  const room = roomInput.value.trim();
  const userId = userInput.value.trim() || 'anon';
  if(!room) return alert('Enter room id');
  socket = io();

  socket.on('connect', ()=>{
    console.log('connected',socket.id);
    socket.emit('join-room', room, userId);
  });

  socket.on('user-joined', async ({socketId, userId})=>{
    console.log('user-joined', socketId, userId);
    await createOffer(socketId);
  });

  socket.on('signal', async ({from, data})=>{
    if(!peers[from]) await createPeer(from, false);
    const pc = peers[from];
    if(data.sdp){
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      if(data.sdp.type === 'offer'){
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('signal',{to: from, from: socket.id, data:{sdp: pc.localDescription}});
      }
    } else if(data.ice){
      try{ await pc.addIceCandidate(data.ice); }catch(e){ console.warn('ice add failed',e); }
    }
  });

  await startLocalStream();
};

async function startLocalStream(){
  try{
    localStream = await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    localVideo.srcObject = localStream;
  }catch(e){ alert('getUserMedia failed: '+e.message); }
}

async function createPeer(socketId, isInitiator=true){
  const pc = new RTCPeerConnection({
    iceServers:[{urls:'stun:stun.l.google.com:19302'}]
  });
  peers[socketId] = pc;

  // add local tracks
  localStream.getTracks().forEach(t=>pc.addTrack(t, localStream));

  pc.onicecandidate = (e)=>{
    if(e.candidate){
      socket.emit('signal',{to: socketId, from: socket.id, data:{ice: e.candidate}});
    }
  };

  pc.ontrack = (e)=>{
    attachRemoteStream(socketId, e.streams[0]);
  };

  return pc;
}

async function createOffer(socketId){
  const pc = await createPeer(socketId,true);
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit('signal',{to: socketId, from: socket.id, data:{sdp: pc.localDescription}});
}

function attachRemoteStream(id, stream){
  let el = document.getElementById('remote-'+id);
  if(!el){
    el = document.createElement('video'); el.id = 'remote-'+id; el.autoplay = true; el.playsInline = true; el.width = 320; el.height = 240;
    remoteVideos.appendChild(el);
  }
  el.srcObject = stream;
}

window._peers = peers; // debugging
