import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, MapPin, Star } from 'lucide-react-native';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Salon } from '@/types/models';
import Colors from '@/constants/colors';

export default function CustomerHomeScreen() {
  const router = useRouter();
  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadSalons();
  }, []);

  const loadSalons = async () => {
    try {
      const q = query(collection(db, 'salons'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const salonsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Salon[];
      setSalons(salonsData);
    } catch (error) {
      console.error('Error loading salons:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSalons = salons.filter((salon) =>
    salon.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderSalon = ({ item }: { item: Salon }) => (
    <TouchableOpacity style={styles.salonCard}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.salonImage} />
      ) : (
        <View style={styles.salonImagePlaceholder}>
          <Text style={styles.placeholderText}>{item.name.charAt(0)}</Text>
        </View>
      )}
      <View style={styles.salonInfo}>
        <Text style={styles.salonName}>{item.name}</Text>
        <View style={styles.locationRow}>
          <MapPin size={14} color={Colors.gray[500]} />
          <Text style={styles.salonAddress}>{item.address}</Text>
        </View>
        <View style={styles.ratingRow}>
          <Star size={14} color={Colors.secondary} fill={Colors.secondary} />
          <Text style={styles.ratingText}>4.8</Text>
          <Text style={styles.hoursText}>
            {item.openTime} - {item.closeTime}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Find Your Salon</Text>
        <Text style={styles.subtitle}>Discover the best salons near you</Text>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color={Colors.gray[400]} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search salons..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={Colors.gray[400]}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : filteredSalons.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No salons found</Text>
          <Text style={styles.emptySubtext}>Check back later for new listings</Text>
        </View>
      ) : (
        <FlatList
          data={filteredSalons}
          renderItem={renderSalon}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray[50],
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    color: Colors.black,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray[600],
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 24,
    marginBottom: 24,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.gray[700],
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.gray[500],
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  salonCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  salonImage: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.gray[200],
  },
  salonImagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
    fontWeight: 'bold' as const,
    color: Colors.white,
  },
  salonInfo: {
    padding: 16,
  },
  salonName: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: Colors.black,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  salonAddress: {
    fontSize: 14,
    color: Colors.gray[600],
    marginLeft: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.gray[700],
    marginLeft: 4,
    marginRight: 12,
  },
  hoursText: {
    fontSize: 14,
    color: Colors.gray[500],
  },
});
