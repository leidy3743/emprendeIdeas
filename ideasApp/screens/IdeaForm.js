import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Image, 
  ActivityIndicator, 
  ScrollView, 
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { supabase } from '../services/supabase';

export default function IdeaForm({ navigation }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState(null); // local uri
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return alert('Permiso de galería denegado');
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.6 });
      if (!result.canceled && result.assets && result.assets[0]) {
        setImage(result.assets[0].uri);
      }
    } catch (e) {
      console.error('pickImage', e);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return alert('Permiso de cámara denegado');
      const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
      if (!result.canceled && result.assets && result.assets[0]) {
        setImage(result.assets[0].uri);
      }
    } catch (e) {
      console.error('takePhoto', e);
    }
  };

  const getLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permiso de ubicación denegado');
        setLoadingLocation(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      alert(`✅ Ubicación obtenida:\n${loc.coords.latitude.toFixed(6)}, ${loc.coords.longitude.toFixed(6)}`);
    } catch (e) {
      console.error('getLocation', e);
      alert('Error obteniendo ubicación');
    } finally {
      setLoadingLocation(false);
    }
  };

  const uploadImage = async (uri) => {
    try {
      console.log('Iniciando subida de imagen:', uri);
      
      // obtener extensión
      const parts = uri.split('.');
      const ext = parts[parts.length - 1].split('?')[0]; // Remover query params si existen
      const fileName = `${Date.now()}.${ext}`;
      
      console.log('Nombre del archivo:', fileName);
      
      // Para React Native, necesitamos usar FormData o ArrayBuffer
      const response = await fetch(uri);
      
      if (!response.ok) {
        throw new Error('No se pudo leer la imagen local');
      }
      
      const blob = await response.blob();
      console.log('Blob creado, tamaño:', blob.size);
      
      const { data, error } = await supabase.storage
        .from('ideas')
        .upload(fileName, blob, {
          contentType: `image/${ext}`,
          cacheControl: '3600',
          upsert: false,
        });
      
      if (error) {
        console.error('Error de Supabase Storage:', error);
        throw new Error(`Error al subir: ${error.message}`);
      }
      
      console.log('Archivo subido:', data);
      
      const { data: urlData } = supabase.storage.from('ideas').getPublicUrl(fileName);
      console.log('URL pública:', urlData.publicUrl);
      
      return urlData.publicUrl;
    } catch (e) {
      console.error('uploadImage error:', e);
      throw new Error(`Error al subir imagen: ${e.message}`);
    }
  };

  const saveIdea = async () => {
    if (!title) return alert('El título es obligatorio');
    setLoading(true);
    try {
      let imageUrl = null;
      if (image) {
        console.log('Subiendo imagen...');
        try {
          imageUrl = await uploadImage(image);
          console.log('Imagen subida:', imageUrl);
        } catch (imgError) {
          console.error('Error subiendo imagen:', imgError);
          alert('Error al subir la imagen. ¿Deseas continuar sin imagen?');
          // Continuamos sin imagen si falla
        }
      }
      
      const payload = {
        title,
        description: desc || '',
        image_url: imageUrl,
        lat: location?.lat || null,
        lng: location?.lng || null,
      };
      
      console.log('Guardando en Supabase:', payload);
      const { data, error } = await supabase.from('ideas').insert([payload]).select();
      
      if (error) {
        console.error('Error de Supabase:', error);
        throw new Error(`Error de base de datos: ${error.message}`);
      }
      
      console.log('Idea guardada exitosamente:', data);
      alert('Idea guardada exitosamente');
      navigation.goBack();
    } catch (e) {
      console.error('saveIdea Error completo:', e);
      const errorMsg = e.message || 'Error desconocido al guardar';
      alert(`Error guardando la idea: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          
          <View style={styles.section}>
            <Text style={styles.label}>Título *</Text>
            <TextInput 
              value={title} 
              onChangeText={setTitle} 
              style={styles.input}
              placeholder="Escribe el título de tu idea..."
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Descripción</Text>
            <TextInput 
              value={desc} 
              onChangeText={setDesc} 
              style={[styles.input, styles.textArea]} 
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              placeholder="Describe tu idea en detalle..."
              placeholderTextColor="#999"
            />
          </View>

          {image ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.imagePreview} />
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={() => setImage(null)}
              >
                <Text style={styles.removeImageText}>✕ Quitar imagen</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Imagen</Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={takePhoto}
              >
                <Text style={styles.actionButtonText}>Tomar Foto</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={pickImage}
              >
                <Text style={styles.actionButtonText}>Galería</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ubicación</Text>
            {location ? (
              <View style={styles.locationInfo}>
                <Text style={styles.locationLabel}>Ubicación guardada</Text>
                <Text style={styles.locationCoords}>
                  Lat: {location.lat.toFixed(6)}{'\n'}
                  Lng: {location.lng.toFixed(6)}
                </Text>
                <TouchableOpacity 
                  style={styles.clearLocationButton}
                  onPress={() => setLocation(null)}
                >
                  <Text style={styles.clearLocationText}>Limpiar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={[styles.actionButton, styles.locationButton]}
                onPress={getLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? (
                  <ActivityIndicator color="#4CAF50" />
                ) : (
                  <Text style={styles.actionButtonText}>Obtener Ubicación</Text>
                )}
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.bottomSpace} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Guardando idea...</Text>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={saveIdea}
          >
            <Text style={styles.saveButtonText}>Guardar Idea</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 120,
    paddingTop: 16,
  },
  imageContainer: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imagePreview: {
    width: '100%',
    height: 250,
    backgroundColor: '#f0f0f0',
  },
  removeImageButton: {
    backgroundColor: '#ff5252',
    padding: 12,
    alignItems: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  locationButton: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  locationInfo: {
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 8,
  },
  locationCoords: {
    fontSize: 13,
    color: '#1B5E20',
    fontFamily: 'monospace',
    marginBottom: 12,
  },
  clearLocationButton: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  clearLocationText: {
    color: '#4CAF50',
    fontWeight: '600',
    fontSize: 12,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContainer: {
    padding: 18,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  bottomSpace: {
    height: 20,
  },
});
