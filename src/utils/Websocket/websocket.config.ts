// websocket.config.ts

/**
 * This file contains the configuration for the WebSocket connection.
 * It defines which events to subscribe to on connection and how to process
 * the incoming messages before dispatching them to the application.
 */

import useStore from '../../store/useStore'
import { previewedVirtualId } from '../ownVirtual'

// A centralized list of all events to subscribe to when the WebSocket connects.
export const initialSubscriptions = [
  { event_type: 'devices_updated', id: 9002 },
  { event_type: 'device_created', id: 9001 },
  { event_type: 'scene_activated', id: 9003 },
  { event_type: 'effect_set', id: 9004 },
  { event_type: 'client_connected', id: 9005 },
  { event_type: 'client_disconnected', id: 9006 },
  { event_type: 'playlist_started', id: 9008 },
  { event_type: 'playlist_advanced', id: 9009 },
  { event_type: 'playlist_stopped', id: 9010 },
  { event_type: 'playlist_paused', id: 9011 },
  { event_type: 'playlist_resumed', id: 9012 },
  { event_type: 'colors_updated', id: 9013 },
  { event_type: 'song_detected', id: 9014 },
  { event_type: 'clients_updated', id: 9015 },
  { event_type: 'client_broadcast', id: 9016 },
  { event_type: 'audio_device_list_changed', id: 9017 },
  { event_type: 'now_playing_gradient_changed', id: 9018 },
  { event_type: 'silence_scene_entered', id: 9019 },
  { event_type: 'silence_scene_exited', id: 9020 }
]

// A declarative "recipe" for how to handle incoming events.
// This is used to build the final message handler map.
export const handlerConfig = {
  // Rule: The value is a function that transforms `data` into the `detail` payload.
  visualisation_update: (data: any) => {
    const { devices, virtuals } = useStore.getState()
    return {
      id: previewedVirtualId(data, devices, virtuals),
      pixels: data.pixels,
      shape: data.shape,
      ...(data.rid && { rid: data.id }),
      ...(data.timestamp && { timestamp: data.timestamp })
    }
  },
  // Rule: The value is static and will be used as the `detail` payload.
  devices_updated: 'devices_updated',
  device_created: (data: any) => ({
    id: 'device_created',
    device_name: data.device_name
  }),
  scene_activated: (data: any) => ({
    id: 'scene_activated',
    scene_id: data.scene_id
  }),
  virtual_diag: (data: any) => ({ data }),

  // Playlist events
  playlist_started: (data: any) => ({
    playlist_id: data.playlist_id,
    index: data.index,
    scene_id: data.scene_id,
    effective_duration_ms: data.effective_duration_ms
  }),
  playlist_advanced: (data: any) => ({
    playlist_id: data.playlist_id,
    index: data.index,
    scene_id: data.scene_id,
    effective_duration_ms: data.effective_duration_ms
  }),
  playlist_stopped: (data: any) => ({
    playlist_id: data.playlist_id,
    effective_duration_ms: data.effective_duration_ms,
    remaining_ms: data.remaining_ms
  }),
  playlist_paused: (data: any) => ({
    playlist_id: data.playlist_id,
    index: data.index,
    scene_id: data.scene_id,
    effective_duration_ms: data.effective_duration_ms,
    remaining_ms: data.remaining_ms
  }),
  playlist_resumed: (data: any) => ({
    playlist_id: data.playlist_id,
    index: data.index,
    scene_id: data.scene_id,
    effective_duration_ms: data.effective_duration_ms,
    remaining_ms: data.remaining_ms
  }),

  // Rule: `true` means pass the entire `data` object as the `detail` payload.
  graph_update: true,
  effect_set: true,
  colors_updated: 'colors_updated',
  clients_updated: 'clients_updated',
  song_detected: true,
  now_playing_gradient_changed: true,
  silence_scene_entered: true,
  silence_scene_exited: true,
  client_broadcast: (data: any) => ({
    type: data.type,
    event_type: data.event_type,
    broadcast_type: data.broadcast_type,
    // broadcast_id: data.broadcast_id,
    sender_uuid: data.sender_uuid,
    sender_id: data.sender_id,
    sender_name: data.sender_name,
    sender_type: data.sender_type,
    target_uuids: data.target_uuids,
    payload: data.payload
  })
}
