// react-native-webrtc requires a dev build — guard for Expo Go compatibility
let mediaDevices: any = null;
let MediaStream: any = null;
let RTCIceCandidate: any = null;
let RTCPeerConnection: any = null;
let RTCSessionDescription: any = null;

try {
  const webrtc = require('react-native-webrtc');
  mediaDevices = webrtc.mediaDevices;
  MediaStream = webrtc.MediaStream;
  RTCIceCandidate = webrtc.RTCIceCandidate;
  RTCPeerConnection = webrtc.RTCPeerConnection;
  RTCSessionDescription = webrtc.RTCSessionDescription;
} catch {
  // Running in Expo Go — native WebRTC module unavailable
  // All WebRTC calls will be no-ops; connect a development build for full functionality
  console.warn('[WebRTC] Native module not available — use a dev build for live streaming');
}

import { apiClient } from './api-client';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private cameraId: string | null = null;
  private pollingInterval: ReturnType<typeof setInterval> | null = null;

  onRemoteStream: ((stream: MediaStream) => void) | null = null;
  onConnectionStateChange: ((state: string) => void) | null = null;

  private createPeerConnection() {
    if (!RTCPeerConnection) {
      throw new Error('WebRTC is not available in Expo Go — please use a development build');
    }
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Type assertion needed due to react-native-webrtc EventTarget types
    (pc as any).addEventListener('icecandidate', (event: any) => {
      if (event.candidate && this.cameraId) {
        apiClient.sendSignal({
          cameraId: this.cameraId,
          type: 'ice-candidate',
          payload: { candidate: event.candidate.toJSON() },
        });
      }
    });

    // Handle track event for receiving remote media
    (pc as any).addEventListener('track', (event: any) => {
      console.log('Track event received:', event);

      // Handle both event.streams (standard) and event.stream (some implementations)
      const streams = event.streams || (event.stream ? [event.stream] : null);

      if (streams && streams[0]) {
        console.log('Remote stream received:', streams[0]);
        this.remoteStream = streams[0];
        this.onRemoteStream?.(streams[0]);
      } else if (event.track) {
        // Fallback: manually create stream from track
        console.log('Creating stream from track:', event.track);
        if (!this.remoteStream) {
          this.remoteStream = new MediaStream([event.track]);
        } else {
          this.remoteStream.addTrack(event.track);
        }
        this.onRemoteStream?.(this.remoteStream!);
      }
    });

    (pc as any).addEventListener('connectionstatechange', () => {
      console.log('Connection state:', pc.connectionState);
      this.onConnectionStateChange?.(pc.connectionState);
    });

    (pc as any).addEventListener('iceconnectionstatechange', () => {
      console.log('ICE connection state:', pc.iceConnectionState);
    });

    this.peerConnection = pc;
    return pc;
  }

  async startBroadcasting(cameraId: string): Promise<MediaStream> {
    if (!mediaDevices || !RTCPeerConnection) {
      throw new Error('WebRTC is not available in Expo Go — please use a development build');
    }
    console.log('Starting broadcast for camera:', cameraId);
    this.cameraId = cameraId;
    const pc = this.createPeerConnection();

    const stream = await mediaDevices.getUserMedia({
      audio: true,
      video: { facingMode: 'environment', width: 1280, height: 720 },
    });

    console.log('Got local stream with tracks:', stream.getTracks().length);
    this.localStream = stream as MediaStream;

    stream.getTracks().forEach((track: any) => {
      console.log('Adding track:', track.kind);
      pc.addTrack(track, stream);
    });

    const offer = await pc.createOffer({});
    await pc.setLocalDescription(offer);
    console.log('Created and set local offer');

    await apiClient.sendSignal({
      cameraId,
      type: 'offer',
      payload: { sdp: offer.sdp, type: offer.type },
    });
    console.log('Sent offer to server');

    this.startPolling(cameraId);

    return this.localStream;
  }

  async connectToCamera(cameraId: string): Promise<void> {
    this.cameraId = cameraId;
    this.createPeerConnection();
    this.startPolling(cameraId);
  }

  private startPolling(cameraId: string) {
    this.pollingInterval = setInterval(async () => {
      try {
        const { data: messages } = await apiClient.pollSignals(cameraId);
        for (const msg of messages) {
          await this.handleSignalingMessage(msg);
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 1000);
  }

  private async handleSignalingMessage(msg: { type: string; payload: any }) {
    if (!this.peerConnection) {
      console.warn('No peer connection available for signaling message');
      return;
    }

    console.log('Handling signaling message:', msg.type);

    try {
      switch (msg.type) {
        case 'offer': {
          console.log('Processing offer');
          await this.peerConnection.setRemoteDescription(
            new RTCSessionDescription(msg.payload)
          );
          const answer = await this.peerConnection.createAnswer();
          await this.peerConnection.setLocalDescription(answer);
          console.log('Sending answer');
          await apiClient.sendSignal({
            cameraId: this.cameraId!,
            type: 'answer',
            payload: { sdp: answer.sdp, type: answer.type },
          });
          break;
        }
        case 'answer': {
          console.log('Processing answer');
          await this.peerConnection.setRemoteDescription(
            new RTCSessionDescription(msg.payload)
          );
          break;
        }
        case 'ice-candidate': {
          if (msg.payload.candidate) {
            console.log('Adding ICE candidate');
            await this.peerConnection.addIceCandidate(
              new RTCIceCandidate(msg.payload.candidate)
            );
          }
          break;
        }
      }
    } catch (error) {
      console.error('Error handling signaling message:', error);
    }
  }

  async disconnect() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach((track: any) => track.stop());
      this.localStream = null;
    }

    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
    this.cameraId = null;
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }
}

export const webRTCService = new WebRTCService();
