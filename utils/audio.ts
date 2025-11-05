// This function decodes a base64 string into a Uint8Array.
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// This function decodes raw PCM audio data into an AudioBuffer that can be played by the Web Audio API.
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  // The API returns raw 16-bit PCM data. We need to interpret it as such.
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  
  // Create an AudioBuffer with the correct dimensions.
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  // Fill the buffer with the audio data, converting from 16-bit integer to 32-bit float.
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // The samples are interleaved, so we extract them for each channel.
      // We also normalize the values from the range [-32768, 32767] to [-1.0, 1.0].
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
