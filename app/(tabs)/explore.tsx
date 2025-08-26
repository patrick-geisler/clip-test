import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useRef, useState } from 'react';
import { Button, StyleSheet, TouchableOpacity, View } from 'react-native';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';

const TEST_VIDEO_URI = 'https://www.w3schools.com/html/mov_bbb.mp4';

export default function TabTwoScreen() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [showTestVideo, setShowTestVideo] = useState(false);

  // Create a video player instance for expo-video
  const player = useVideoPlayer(videoUri ?? '', React.useCallback((p: any) => {
    if (videoUri) {
      p.loop = true;
    }
  }, [videoUri]));

  const testPlayer = useVideoPlayer(TEST_VIDEO_URI, React.useCallback((p: any) => { p.loop = true; }, []));

  if (!permission) {
    // Camera permissions are still loading.
    return (
      <ParallaxScrollView
        headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
        headerImage={
          <IconSymbol
            size={310}
            color="#808080"
            name="chevron.left.forwardslash.chevron.right"
            style={styles.headerImage}
          />
        }>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Explore</ThemedText>
        </ThemedView>
        <ThemedText>Loading camera permissions...</ThemedText>
      </ParallaxScrollView>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <ParallaxScrollView
        headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
        headerImage={
          <IconSymbol
            size={310}
            color="#808080"
            name="chevron.left.forwardslash.chevron.right"
            style={styles.headerImage}
          />
        }>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Explore</ThemedText>
        </ThemedView>
        <ThemedText style={styles.message}>We need your permission to show the camera</ThemedText>
        <Button onPress={requestPermission} title="Grant Permission" />
      </ParallaxScrollView>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  async function handleRecord() {
    if (isRecording) {
      // Stop recording
      if (cameraRef.current) {
        cameraRef.current.stopRecording();
      }
      console.log('stop recording');
      setIsRecording(false);
    } else {
      // Start recording
      setVideoUri(null);
      setShowVideo(false);
      setIsRecording(true);
      try {
        if (cameraRef.current) {
          const video = await cameraRef.current.recordAsync();
          setVideoUri(video.uri);
        }
      } catch (e) {
        // handle error
      }
      setIsRecording(false);
    }
  }

  function handleReplay() {
    setShowVideo(true);
  }

  function handleCloseVideo() {
    setShowVideo(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.toggleContainer}>
        <TouchableOpacity onPress={() => setShowTestVideo((v) => !v)} style={styles.toggleButton}>
          <ThemedText style={styles.toggleButtonText}>{showTestVideo ? 'Show Camera' : 'Show Test Video'}</ThemedText>
        </TouchableOpacity>
      </View>
      {showTestVideo ? (
        <View style={styles.videoContainer}>
          <VideoView
            player={testPlayer}
            style={styles.video}
            nativeControls
            contentFit="contain"
          />
        </View>
      ) : showVideo && videoUri && player ? (
        <View style={styles.videoContainer}>
          <VideoView
            player={player}
            style={styles.video}
            nativeControls
            contentFit="contain"
          />
          <Button title="Close Video" onPress={handleCloseVideo} />
        </View>
      ) : (
        <>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            mode="video"
          />
          <View style={styles.buttonContainer} pointerEvents="box-none">
            <TouchableOpacity style={styles.button} onPress={toggleCameraFacing} disabled={isRecording}>
              <ThemedText style={styles.buttonText}>Flip Camera</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, isRecording && styles.recordingButton]}
              onPress={handleRecord}
            >
              <ThemedText style={styles.buttonText}>
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </ThemedText>
            </TouchableOpacity>
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.redDot} />
                <ThemedText style={styles.recordingText}>Recording...</ThemedText>
              </View>
            )}
            {videoUri && !isRecording && (
              <TouchableOpacity style={styles.button} onPress={handleReplay}>
                <ThemedText style={styles.buttonText}>Replay Video</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  button: {
    flex: 1,
    alignSelf: 'flex-end',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  recordingButton: {
    backgroundColor: 'rgba(255,0,0,0.2)',
    borderRadius: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  redDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'red',
    marginRight: 6,
  },
  recordingText: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 16,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  video: {
    width: '100%',
    height: 400,
    backgroundColor: 'black',
  },
  toggleContainer: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 20,
  },
  toggleButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  toggleButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
