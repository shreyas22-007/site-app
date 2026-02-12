import React, { useState } from 'react';
import {
    View, Text, Image, ScrollView, TouchableOpacity,
    StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { saveSubmission } from '../utils/storage';

export default function Preview({ navigation, route }) {
    const { projectNumber, yearMonth, photoUri, includeGPS, latitude, longitude, address } = route.params;
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const submission = await saveSubmission({
                projectNumber,
                yearMonth,
                photoUri,
                includeGPS,
                latitude,
                longitude,
                address,
            });
            navigation.replace('Success', { submissionId: submission.id });
        } catch (e) {
            Alert.alert('Error', 'Failed to save submission. Please try again.');
        }
        setSubmitting(false);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.headerCard}>
                <Text style={styles.headerTitle}>📋 Review Your Submission</Text>
                <Text style={styles.headerSubtitle}>Please verify all details before submitting</Text>
            </View>

            {/* Photo */}
            <View style={styles.card}>
                <Text style={styles.label}>Site Photo</Text>
                <Image source={{ uri: photoUri }} style={styles.photo} />
            </View>

            {/* Details */}
            <View style={styles.card}>
                <Text style={styles.label}>Submission Details</Text>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Project Number</Text>
                    <Text style={styles.detailValue}>{projectNumber}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Year - Month</Text>
                    <Text style={styles.detailValue}>{yearMonth}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>GPS Included</Text>
                    <Text style={[styles.detailValue, { color: includeGPS ? '#2e7d32' : '#999' }]}>
                        {includeGPS ? '✓ Yes' : '✕ No'}
                    </Text>
                </View>

                {includeGPS && latitude && longitude && (
                    <>
                        <View style={styles.divider} />
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Location</Text>
                            <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                <Text style={styles.detailValue}>{address || `${latitude}, ${longitude}`}</Text>
                                {address && <Text style={styles.detailSubValue}>({latitude}, {longitude})</Text>}
                            </View>
                        </View>
                    </>
                )}
            </View>

            {/* Actions */}
            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.goBack()}
                    disabled={submitting}
                >
                    <Text style={styles.backBtnText}>← Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                    onPress={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Text style={styles.submitBtnText}>✓ Confirm & Submit</Text>
                    )}
                </TouchableOpacity>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { padding: 16 },
    headerCard: {
        backgroundColor: '#1a237e',
        borderRadius: 12,
        padding: 20,
        marginBottom: 12,
    },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    label: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a237e',
        marginBottom: 12,
    },
    photo: {
        width: '100%',
        height: 250,
        borderRadius: 10,
        backgroundColor: '#eee',
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    detailLabel: { fontSize: 14, color: '#666' },
    detailValue: { fontSize: 15, fontWeight: '700', color: '#333', textAlign: 'right' },
    detailSubValue: { fontSize: 11, color: '#888', textAlign: 'right', marginTop: 2 },
    divider: { height: 1, backgroundColor: '#f0f0f0' },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 4,
    },
    backBtn: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#1a237e',
    },
    backBtnText: { color: '#1a237e', fontSize: 16, fontWeight: '700' },
    submitBtn: {
        flex: 2,
        backgroundColor: '#2e7d32',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#2e7d32',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    submitBtnDisabled: { opacity: 0.6 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
