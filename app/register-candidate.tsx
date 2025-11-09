import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, Alert, ScrollView, Platform, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera, Upload, X } from 'lucide-react-native';
import { useVoting } from '@/contexts/VotingContext';
import { router } from 'expo-router';

export default function RegisterCandidateScreen() {
  const { registerCandidate } = useVoting();
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const handleTakePhoto = async () => {
    if (!cameraPermission) {
      return;
    }

    if (!cameraPermission.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) {
        Alert.alert('Permission Required', 'Camera permission is required to take photos.');
        return;
      }
    }

    setShowCamera(true);
  };

  const handleCapturePhoto = async (camera: CameraView | null) => {
    if (!camera) return;

    try {
      const photo = await camera.takePictureAsync();
      if (photo) {
        setPhotoUri(photo.uri);
        setShowCamera(false);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter candidate name.');
      return;
    }

    if (!area.trim()) {
      Alert.alert('Validation Error', 'Please enter area/region.');
      return;
    }

    if (!photoUri) {
      Alert.alert('Validation Error', 'Please add a profile photo.');
      return;
    }

    setIsSubmitting(true);
    try {
      const candidate = await registerCandidate(name.trim(), area.trim(), photoUri);
      setName('');
      setArea('');
      setPhotoUri('');
      Alert.alert(
        '✅ Registration Successful',
        `${candidate.name} has been successfully registered as a candidate for ${candidate.area}!`,
        [
          { 
            text: 'Register Another', 
            style: 'default',
          },
          { 
            text: 'Done', 
            onPress: () => router.back(),
            style: 'cancel',
          }
        ]
      );
    } catch (error) {
      console.error('Error registering candidate:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to register candidate. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showCamera) {
    let cameraRef: CameraView | null = null;

    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={(ref) => { cameraRef = ref; }}
          style={styles.camera}
          facing="front"
        />
        <View style={styles.cameraControls}>
          <Pressable
            style={styles.cameraCancelButton}
            onPress={() => setShowCamera(false)}
          >
            <X color="#ffffff" size={24} />
            <Text style={styles.cameraButtonText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={styles.cameraCaptureButton}
            onPress={() => handleCapturePhoto(cameraRef)}
          >
            <View style={styles.captureButtonInner} />
          </Pressable>
          <View style={styles.cameraPlaceholder} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Photo</Text>
        {photoUri ? (
          <View style={styles.photoContainer}>
            <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
            <Pressable
              style={styles.removePhotoButton}
              onPress={() => setPhotoUri('')}
            >
              <X color="#ffffff" size={20} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.photoPlaceholder}>
            <Camera color="#94a3b8" size={48} />
            <Text style={styles.photoPlaceholderText}>No photo added</Text>
          </View>
        )}

        <View style={styles.photoButtons}>
          <Pressable
            style={[styles.photoButton, styles.photoButtonPrimary]}
            onPress={handleTakePhoto}
          >
            <Camera color="#ffffff" size={20} />
            <Text style={styles.photoButtonTextPrimary}>Take Photo</Text>
          </Pressable>
          <Pressable
            style={[styles.photoButton, styles.photoButtonSecondary]}
            onPress={handlePickImage}
          >
            <Upload color="#1e3a8a" size={20} />
            <Text style={styles.photoButtonTextSecondary}>Upload</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter candidate name"
          placeholderTextColor="#94a3b8"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Area / Region</Text>
        <TextInput
          style={styles.input}
          value={area}
          onChangeText={setArea}
          placeholder="e.g., District A, Region North"
          placeholderTextColor="#94a3b8"
        />
      </View>

      <Pressable
        style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.submitButtonText}>Register Candidate</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 16,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  photo: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#e2e8f0',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 8,
    right: '50%' as any,
    transform: [{ translateX: 88 }],
    backgroundColor: '#ef4444',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  photoPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  photoPlaceholderText: {
    marginTop: 8,
    color: '#94a3b8',
    fontSize: 14,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  photoButtonPrimary: {
    backgroundColor: '#1e3a8a',
  },
  photoButtonSecondary: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#1e3a8a',
  },
  photoButtonTextPrimary: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  photoButtonTextSecondary: {
    color: '#1e3a8a',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#334155',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1e293b',
  },
  submitButton: {
    backgroundColor: '#1e3a8a',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700' as const,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 48,
    paddingTop: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  cameraCancelButton: {
    alignItems: 'center',
    gap: 4,
  },
  cameraButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  cameraCaptureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderColor: '#1e3a8a',
  },
  cameraPlaceholder: {
    width: 50,
  },
});
