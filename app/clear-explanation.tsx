// Clear Explanation Screen
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Button } from '../components/Button';

const primaryBlue = '#0066FF';
const darkNavy = '#001F3F';
const gray = '#777777';

export default function ClearExplanationScreen() {
  const router = useRouter();
  const [showLegal, setShowLegal] = useState(false);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <AntDesign name="arrowleft" size={24} color={darkNavy} />
        </TouchableOpacity>
        <Text style={styles.title}>EXPLANATION</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => { /* share */ }}>
            <Feather name="share-2" size={20} color={darkNavy} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => { /* more */ }}>
            <Feather name="more-vertical" size={20} color={darkNavy} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionLabel}>Plain English Summary</Text>
        <Text style={styles.heading}>How the legal text is simplified</Text>
        <Text style={styles.paragraph}>The legal language is transformed into clear, concise wording that is easy to understand without losing its original meaning.</Text>

        {/* Numbered sections */}
        {[1, 2, 3].map((num) => (
          <View key={num} style={styles.numberedSection}>
            <View style={styles.circle}>
              <Text style={styles.circleText}>{num}</Text>
            </View>
            <View style={styles.sectionBody}>
              <Text style={styles.sectionTitle}>Explanation {num}</Text>
              <Text style={styles.sectionText}>Lorem ipsum dolor sit amet, consectetur adipiscing elit. {num}</Text>
            </View>
          </View>
        ))}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Preserved Terms & Facts card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preserved Terms & Facts</Text>
          <Text style={styles.cardContent}>Key terms and factual statements are kept unchanged to retain legal certainty.</Text>
        </View>

        {/* New Simplification button */}
        <Button title="New Simplification" onPress={() => router.push('/clear-explanation')} />

        {/* Expandable Legal Text */}
        <Pressable onPress={() => setShowLegal(!showLegal)} style={styles.expandBtn}>
          <Text style={styles.expandBtnText}>View original legal text</Text>
          <Feather name={showLegal ? 'chevron-up' : 'chevron-down'} size={20} color={primaryBlue} />
        </Pressable>
        {showLegal && (
          <View style={styles.legalBox}>
            <Text style={styles.legalText}>[Original legal text would appear here...]</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e0e0e0' },
  iconBtn: { padding: 4 },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '600', color: darkNavy },
  headerRight: { flexDirection: 'row' },
  content: { padding: 16 },
  sectionLabel: { color: primaryBlue, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  heading: { fontSize: 22, fontWeight: '700', color: darkNavy, marginBottom: 8 },
  paragraph: { fontSize: 16, color: '#333', lineHeight: 22, marginBottom: 16 },
  numberedSection: { flexDirection: 'row', marginBottom: 12 },
  circle: { width: 28, height: 28, borderRadius: 14, backgroundColor: primaryBlue, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  circleText: { color: '#fff', fontWeight: '600' },
  sectionBody: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: darkNavy },
  sectionText: { fontSize: 14, color: '#555', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 16 },
  card: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 6, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: darkNavy },
  cardContent: { fontSize: 14, color: '#555', marginTop: 4 },
  expandBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  expandBtnText: { color: primaryBlue, fontWeight: '600' },
  legalBox: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 6, marginTop: 8 },
  legalText: { fontSize: 13, color: '#333' },
});

import { View, Text, ScrollView, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Button } from '../components/Button';

const primaryBlue = '#0066FF';
const darkNavy = '#001F3F';
const gray = '#777777';

export default function ClearExplanationScreen() {
  const router = useRouter();
  const [showLegal, setShowLegal] = useState(false);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <AntDesign name="arrowleft" size={24} color={darkNavy} />
        </TouchableOpacity>
        <Text style={styles.title}>EXPLANATION</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => { /* share */ }}>
            <Feather name="share-2" size={20} color={darkNavy} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => { /* more */ }}>
            <Feather name="more-vertical" size={20} color={darkNavy} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionLabel}>Plain English Summary</Text>
        <Text style={styles.heading}>How the legal text is simplified</Text>
        <Text style={styles.paragraph}>The legal language is transformed into clear, concise wording that is easy to understand without losing its original meaning.</Text>

        {/* Numbered sections */}
        {[1, 2, 3].map((num) => (
          <View key={num} style={styles.numberedSection}>
            <View style={styles.circle}>
              <Text style={styles.circleText}>{num}</Text>
            </View>
            <View style={styles.sectionBody}>
              <Text style={styles.sectionTitle}>Explanation {num}</Text>
              <Text style={styles.sectionText}>Lorem ipsum dolor sit amet, consectetur adipiscing elit. {num}</Text>
            </View>
          </View>
        ))}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Preserved Terms & Facts card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preserved Terms & Facts</Text>
          <Text style={styles.cardContent}>Key terms and factual statements are kept unchanged to retain legal certainty.</Text>
        </View>

        {/* New Simplification button */}
        <Button title="New Simplification" onPress={() => router.push('/clear-explanation')} />

        {/* Expandable Legal Text */}
        <Pressable onPress={() => setShowLegal(!showLegal)} style={styles.expandBtn}>
          <Text style={styles.expandBtnText}>View original legal text</Text>
          <Feather name={showLegal ? 'chevron-up' : 'chevron-down'} size={20} color={primaryBlue} />
        </Pressable>
        {showLegal && (
          <View style={styles.legalBox}>
            <Text style={styles.legalText}>[Original legal text would appear here...]</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e0e0e0' },
  iconBtn: { padding: 4 },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '600', color: darkNavy },
  headerRight: { flexDirection: 'row' },
  content: { padding: 16 },
  sectionLabel: { color: primaryBlue, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  heading: { fontSize: 22, fontWeight: '700', color: darkNavy, marginBottom: 8 },
  paragraph: { fontSize: 16, color: '#333', lineHeight: 22, marginBottom: 16 },
  numberedSection: { flexDirection: 'row', marginBottom: 12 },
  circle: { width: 28, height: 28, borderRadius: 14, backgroundColor: primaryBlue, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  circleText: { color: '#fff', fontWeight: '600' },
  sectionBody: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: darkNavy },
  sectionText: { fontSize: 14, color: '#555', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 16 },
  card: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 6, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: darkNavy },
  cardContent: { fontSize: 14, color: '#555', marginTop: 4 },
  expandBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  expandBtnText: { color: primaryBlue, fontWeight: '600' },
  legalBox: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 6, marginTop: 8 },
  legalText: { fontSize: 13, color: '#333' },
});
