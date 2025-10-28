import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Store, Scissors, Calendar, DollarSign } from 'lucide-react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { Salon, Service, Booking } from '@/types/models';
import Colors from '@/constants/colors';

export default function OwnerDashboardScreen() {
  const insets = useSafeAreaInsets();
  const { userProfile } = useAuth();
  const [salon, setSalon] = useState<Salon | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (userProfile) {
      loadDashboardData();
    }
  }, [userProfile]);

  const loadDashboardData = async () => {
    if (!userProfile) return;

    try {
      const salonsQuery = query(
        collection(db, 'salons'),
        where('ownerId', '==', userProfile.uid)
      );
      const salonsSnapshot = await getDocs(salonsQuery);

      if (!salonsSnapshot.empty) {
        const salonData = {
          id: salonsSnapshot.docs[0].id,
          ...salonsSnapshot.docs[0].data(),
        } as Salon;
        setSalon(salonData);

        const servicesQuery = query(
          collection(db, 'services'),
          where('salonId', '==', salonData.id)
        );
        const servicesSnapshot = await getDocs(servicesQuery);
        const servicesData = servicesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Service[];
        setServices(servicesData);

        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('salonId', '==', salonData.id)
        );
        const bookingsSnapshot = await getDocs(bookingsQuery);
        const bookingsData = bookingsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Booking[];
        setBookings(bookingsData);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>{salon?.name || 'Your Salon'}</Text>
        </View>
        {!salon && (
          <TouchableOpacity style={styles.addButton}>
            <Plus size={24} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!salon ? (
          <View style={styles.emptyState}>
            <Store size={64} color={Colors.gray[300]} />
            <Text style={styles.emptyTitle}>No Salon Yet</Text>
            <Text style={styles.emptyText}>Create your salon to start receiving bookings</Text>
            <TouchableOpacity style={styles.createButton}>
              <Text style={styles.createButtonText}>Create Salon</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: Colors.primary }]}>
                <Calendar size={24} color={Colors.white} />
                <Text style={styles.statValue}>{bookings.length}</Text>
                <Text style={styles.statLabel}>Total Bookings</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: Colors.secondary }]}>
                <Scissors size={24} color={Colors.white} />
                <Text style={styles.statValue}>{services.length}</Text>
                <Text style={styles.statLabel}>Services</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: Colors.warning }]}>
                <DollarSign size={24} color={Colors.white} />
                <Text style={styles.statValue}>{pendingBookings}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: Colors.success }]}>
                <Calendar size={24} color={Colors.white} />
                <Text style={styles.statValue}>{confirmedBookings}</Text>
                <Text style={styles.statLabel}>Confirmed</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <TouchableOpacity style={styles.actionCard}>
                <View style={styles.actionLeft}>
                  <View style={[styles.actionIcon, { backgroundColor: Colors.primary + '20' }]}>
                    <Calendar size={20} color={Colors.primary} />
                  </View>
                  <Text style={styles.actionText}>View All Bookings</Text>
                </View>
                <Text style={styles.actionCount}>{bookings.length}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionCard}>
                <View style={styles.actionLeft}>
                  <View style={[styles.actionIcon, { backgroundColor: Colors.secondary + '20' }]}>
                    <Scissors size={20} color={Colors.secondary} />
                  </View>
                  <Text style={styles.actionText}>Manage Services</Text>
                </View>
                <Text style={styles.actionCount}>{services.length}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    color: Colors.black,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray[600],
    marginTop: 4,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 24,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.black,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.gray[600],
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    padding: 20,
    borderRadius: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: Colors.white,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: Colors.black,
    marginBottom: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.black,
  },
  actionCount: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: Colors.gray[400],
  },
});
