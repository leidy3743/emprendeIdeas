import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  Alert, 
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Linking,
  Dimensions,
  Platform
} from 'react-native';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

// Componente de mapa que solo se renderiza en nativo
const MapComponent = Platform.OS !== 'web' ? ({ lat, lng, title }) => {
  const MapView = require('react-native-maps').default;
  const { Marker } = require('react-native-maps');
  
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
    >
      <Marker
        coordinate={{
          latitude: lat,
          longitude: lng,
        }}
        title={title}
        description="Ubicación de la idea"
      />
    </MapView>
  );
} : null;

export default function IdeaDetail({ route, navigation }) {
  const { idea } = route.params;

  const formatDate = (dateString) => {
    if (!dateString) return 'Sin fecha';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long',
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openMap = () => {
    if (idea.lat && idea.lng) {
      const url = `https://www.google.com/maps?q=${idea.lat},${idea.lng}`;
      Linking.openURL(url);
    }
  };

  const deleteIdea = async () => {
    Alert.alert(
      '⚠️ Confirmar eliminación', 
      '¿Estás seguro de que deseas eliminar esta idea? Esta acción no se puede deshacer.', 
      [
        { 
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              // borrar fila
              const { error } = await supabase.from('ideas').delete().eq('id', idea.id);
              if (error) throw error;
              
              // opción: borrar archivo en storage (si existe)
              if (idea.image_url) {
                try {
                  const url = idea.image_url;
                  const parts = url.split('/');
                  const filename = parts[parts.length - 1].split('?')[0];
                  await supabase.storage.from('ideas').remove([filename]);
                } catch (e) {
                  console.warn('No se pudo borrar la imagen en storage', e.message || e);
                }
              }
              
              Alert.alert('✅ Eliminada', 'La idea ha sido eliminada exitosamente');
              navigation.goBack();
            } catch (e) {
              console.error('deleteIdea', e.message || e);
              Alert.alert('❌ Error', 'No se pudo eliminar la idea');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        {idea.image_url ? (
          <Image 
            source={{ uri: idea.image_url }} 
            style={styles.headerImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.noImageHeader}>
            <Text style={styles.noImageText}>Sin imagen</Text>
          </View>
        )}

        <View style={styles.content}>
          
          <View style={styles.titleSection}>
            <Text style={styles.title}>{idea.title}</Text>
            <Text style={styles.date}>🕒 {formatDate(idea.created_at)}</Text>
          </View>

          {idea.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Descripción</Text>
              <Text style={styles.description}>{idea.description}</Text>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.noDescription}>Sin descripción</Text>
            </View>
          )}

          {(idea.lat && idea.lng) ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ubicación</Text>
              
              {Platform.OS !== 'web' ? (
                <View style={styles.mapContainer}>
                  <MapComponent lat={idea.lat} lng={idea.lng} title={idea.title} />
                </View>
              ) : (
                <View style={styles.webMapPlaceholder}>
                  <Text style={styles.webMapText}>📍 Mapa disponible en la app móvil</Text>
                  <Text style={styles.webMapSubtext}>
                    Lat: {idea.lat.toFixed(6)}, Lng: {idea.lng.toFixed(6)}
                  </Text>
                </View>
              )}
              
              <View style={styles.locationCard}>
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>Latitud:</Text>
                  <Text style={styles.locationValue}>{idea.lat.toFixed(6)}</Text>
                </View>
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>Longitud:</Text>
                  <Text style={styles.locationValue}>{idea.lng.toFixed(6)}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.mapButton}
                  onPress={openMap}
                >
                  <Text style={styles.mapButtonText}>Ver en Mapa</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ubicación</Text>
              <Text style={styles.noLocation}>Sin ubicación registrada</Text>
            </View>
          )}

          <View style={styles.dangerZone}>
            <Text style={styles.dangerTitle}>Zona de Peligro</Text>
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={deleteIdea}
            >
              <Text style={styles.deleteButtonText}>Eliminar Idea</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpace} />
        </View>
      </ScrollView>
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
  headerImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  noImageHeader: {
    width: '100%',
    height: 250,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageIcon: {
    fontSize: 80,
    marginBottom: 8,
  },
  noImageText: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 36,
  },
  date: {
    fontSize: 14,
    color: '#999',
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
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  noDescription: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  locationCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  locationInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  locationValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  mapButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  mapButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  noLocation: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  mapContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  webMapPlaceholder: {
    height: 250,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  webMapText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  webMapSubtext: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'monospace',
  },
  dangerZone: {
    marginTop: 12,
    padding: 16,
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#C62828',
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#F44336',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#F44336',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpace: {
    height: 40,
  },
});