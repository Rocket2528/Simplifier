import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Button } from '../components/Button';

const colors = {
  background: '#FFFFFF',
  primary: '#0066FF',
  textDark: '#0A0A23', // dark navy approximation
  grey: '#F5F5F5',
};

export default function ClearExplanationScreen() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => setExpanded(!expanded);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
            <AntDesign name="arrowleft" size={24} color={colors.textDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>EXPLANATION</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerIcon} onPress={() => { /* share placeholder */ }}>
              <Feather name="share-2" size={20} color={colors.textDark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIcon} onPress={() => { /* more placeholder */ }}>
              <Feather name="more-vertical" size={20} color={colors.textDark} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionLabel}>Plain English Summary</Text>
          <Text style={styles.heading}>Large Explanation Heading</Text>
          <Text style={styles.paragraph}>
            This is a placeholder paragraph that explains the concept in plain English. It should be concise and easy to read.
          </Text>

          {/* Numbered sections */}
          {[1, 2, 3].map((num) => (
            <View key={num} style={styles.numberedSection}>
              <View style={styles.numberCircle}>
                <Text style={styles.numberText}>{num}</Text>
              </View>
              <View style={styles.sectionContent}>
                <Text style={styles.sectionTitle}>Section {num} Title</Text>
                <Text style={styles.sectionBody}>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Text>
              </View>
            </View>
          ))}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Preserved Terms & Facts card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Preserved Terms & Facts</Text>
            <Text style={styles.cardBody}>Important terms and facts are displayed here in a concise form.</Text>
          </View>

          {/* New Simplification button */}
          <Button title="New Simplification" onPress={() => { /* placeholder action */ }} />

          {/* Expandable original legal text */}
          <TouchableOpacity onPress={toggleExpand} style={styles.expandToggle}>
            <Text style={styles.expandToggleText}>
              {expanded ? 'Hide' : 'View original legal text'}
            </Text>
            <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textDark} />
          </TouchableOpacity>
          {expanded && (
            <View style={styles.expandedBox}>
              <Text style={styles.expandedText}>[Original legal text would appear here...]</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.grey },
  headerIcon: { padding: 4 },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600', color: colors.textDark },
  headerActions: { flexDirection: 'row' },
  scrollContent: { padding: 16 },
  sectionLabel: { color: colors.textDark, fontSize: 12, marginBottom: 4 },
  heading: { fontSize: 24, fontWeight: '700', color: colors.textDark, marginBottom: 8 },
  paragraph: { fontSize: 16, lineHeight: 22, color: colors.textDark, marginBottom: 16 },
  numberedSection: { flexDirection: 'row', marginBottom: 12 },
  numberCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  numberText: { color: '#fff', fontWeight: '600' },
  sectionContent: { flex: 1, marginLeft: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.textDark },
  sectionBody: { fontSize: 14, color: colors.textDark, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.grey, marginVertical: 16 },
  card: { backgroundColor: colors.grey, padding: 12, borderRadius: 8, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.textDark, marginBottom: 4 },
  cardBody: { fontSize: 14, color: colors.textDark },
  expandToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  expandToggleText: { fontSize: 14, color: colors.primary },
  expandedBox: { backgroundColor: colors.grey, padding: 12, borderRadius: 8, marginTop: 8 },
  expandedText: { fontSize: 14, color: colors.textDark },
});
