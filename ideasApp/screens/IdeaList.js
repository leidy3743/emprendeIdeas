import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, TouchableOpacity, Image, StyleSheet, StatusBar, SafeAreaView, Platform } from 'react-native';
import { supabase } from '../services/supabase';
import { exportIdeasCsv } from '../utils/exportCsv';
import { testSupabaseConnection, showTestResult } from '../utils/testSupabase';

// Componente de mini mapa que solo se renderiza en nativo
const MiniMapComponent = Platform.OS !== 'web' ? ({ lat, lng }) => {
  const MapView = require('react-native-maps').default;
  const { Marker } = require('react-native-maps');
  
  return (
    <MapView
      style={styles.mapPreview}
      initialRegion={{
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
      scrollEnabled={false}
      zoomEnabled={false}
      pitchEnabled={false}
      rotateEnabled={false}
    >
      <Marker
        coordinate={{
          latitude: lat,
          longitude: lng,
        }}
      />
    </MapView>
  );
} : null;

export default function IdeaList({ navigation }) {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadIdeas = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ideas')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setIdeas(data || []);
    } catch (e) {
      console.error('loadIdeas', e.message || e);
      alert(`Error cargando ideas: ${e.message || 'Error desconocido'}`);
    } finally {
      setLoading(false);
    }
  };

  const runTest = async () => {
    const result = await testSupabaseConnection();
    showTestResult(result);
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadIdeas);
    loadIdeas();
    return unsub;
  }, [navigation]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Detalle', { idea: item })}
      activeOpacity={0.7}
    >
      {item.image_url ? (
        <Image 
          source={{ uri: item.image_url }} 
          style={styles.cardImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.noImagePlaceholder}>
          <Text style={styles.noImageText}>Sin imagen</Text>
        </View>
      )}
      
      <View style={styles.cardContent}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        
        {item.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {item.description}
          </Text>
        ) : null}
        
        <View style={styles.metaContainer}>
          {(item.lat && item.lng) ? (
            <View style={styles.mapPreviewContainer}>
              {Platform.OS !== 'web' ? (
                <MiniMapComponent lat={item.lat} lng={item.lng} />
              ) : (
                <View style={styles.webMapPreview}>
                  <Text style={styles.webMapPreviewText}>📍 Mapa en app móvil</Text>
                </View>
              )}
              <View style={styles.locationBadge}>
                <Text style={styles.locationIcon}>📍</Text>
                <Text style={styles.locationText}>
                  {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                </Text>
              </View>
            </View>
          ) : null}
          
          <Text style={styles.dateText}>
            🕒 {formatDate(item.created_at)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis Ideas</Text>
        <Text style={styles.headerSubtitle}>
          {ideas.length} {ideas.length === 1 ? 'idea' : 'ideas'}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Nueva Idea')}
        >
          <Text style={styles.primaryButtonText}>+ Nueva Idea</Text>
        </TouchableOpacity>
        
        <View style={styles.secondaryButtons}>
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => exportIdeasCsv(ideas)}
          >
            <Text style={styles.secondaryButtonText}>Exportar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.secondaryButton, styles.testButton]}
            onPress={runTest}
          >
            <Text style={styles.secondaryButtonText}>Test</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={ideas}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={loadIdeas}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💭</Text>
            <Text style={styles.emptyText}>No hay ideas aún</Text>
            <Text style={styles.emptySubtext}>¡Crea tu primera idea emprendedora!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  buttonContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButton: {
    backgroundColor: '#E3F2FD',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
  },
  noImagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    fontSize: 64,
  },
  cardContent: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  metaContainer: {
    gap: 8,
  },
  mapPreviewContainer: {
    marginBottom: 8,
  },
  mapPreview: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
  },
  webMapPreview: {
    width: '100%',
    height: 150,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  webMapPreviewText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  locationIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#E65100',
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
});