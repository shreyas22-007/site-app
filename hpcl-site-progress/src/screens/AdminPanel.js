import React, { useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, Image,
    StyleSheet, Alert, Modal, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getSubmissions, clearSubmissions } from '../utils/storage';

export default function AdminPanel({ navigation }) {
    const [submissions, setSubmissions] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    const loadData = async () => {
        const data = await getSubmissions();
        setSubmissions(data);
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const handleClear = () => {
        Alert.alert(
            'Clear All Data',
            'Are you sure you want to delete all submissions? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete All',
                    style: 'destructive',
                    onPress: async () => {
                        await clearSubmissions();
                        setSubmissions([]);
                    },
                },
            ]
        );
    };

    const formatDate = (isoString) => {
        const d = new Date(isoString);
        return d.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <View style={styles.container}>
            {/* Header Stats */}
            <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: '#1a237e' }]}>
                    <Text style={styles.statNumber}>{submissions.length}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#2e7d32' }]}>
                    <Text style={styles.statNumber}>
                        {submissions.filter(s => s.includeGPS).length}
                    </Text>
                    <Text style={styles.statLabel}>With GPS</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#e53935' }]}>
                    <Text style={styles.statNumber}>
                        {[...new Set(submissions.map(s => s.projectNumber))].length}
                    </Text>
                    <Text style={styles.statLabel}>Projects</Text>
                </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
                    <Text style={styles.refreshBtnText}>🔄 Refresh</Text>
                </TouchableOpacity>
                {submissions.length > 0 && (
                    <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
                        <Text style={styles.clearBtnText}>🗑️ Clear All</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Table */}
            <ScrollView
                style={styles.tableContainer}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {submissions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>📭</Text>
                        <Text style={styles.emptyTitle}>No Submissions Yet</Text>
                        <Text style={styles.emptySubtitle}>Submissions will appear here after being submitted</Text>
                        <TouchableOpacity
                            style={styles.newSubmitBtn}
                            onPress={() => navigation.navigate('SubmitForm')}
                        >
                            <Text style={styles.newSubmitBtnText}>+ New Submission</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Table Header */}
                        <View style={styles.tableHeader}>
                            <Text style={[styles.thText, { flex: 0.7 }]}>ID</Text>
                            <Text style={[styles.thText, { flex: 0.9 }]}>Project</Text>
                            <Text style={[styles.thText, { flex: 0.6 }]}>Period</Text>
                            <Text style={[styles.thText, { flex: 0.5 }]}>Photo</Text>
                            <Text style={[styles.thText, { flex: 0.4 }]}>GPS</Text>
                        </View>

                        {/* Table Rows */}
                        {submissions.map((item, index) => (
                            <View
                                key={item.id}
                                style={[styles.tableRow, index % 2 === 0 && styles.tableRowAlt]}
                            >
                                <View style={{ flex: 0.7 }}>
                                    <Text style={styles.cellId}>{item.id}</Text>
                                    <Text style={styles.cellDate}>{formatDate(item.timestamp)}</Text>
                                </View>
                                <Text style={[styles.cellText, { flex: 0.9, fontWeight: '700' }]}>
                                    {item.projectNumber}
                                </Text>
                                <Text style={[styles.cellText, { flex: 0.6 }]}>{item.yearMonth}</Text>
                                <TouchableOpacity
                                    style={{ flex: 0.5 }}
                                    onPress={() => setSelectedPhoto(item.photoUri)}
                                >
                                    <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />
                                </TouchableOpacity>
                                <View style={{ flex: 0.4, alignItems: 'center' }}>
                                    {item.includeGPS ? (
                                        <View style={styles.gpsBadge}>
                                            <Text style={styles.gpsBadgeText}>📍</Text>
                                        </View>
                                    ) : (
                                        <Text style={styles.noGps}>—</Text>
                                    )}
                                    {item.address ? (
                                        <Text style={styles.coordsSmall} numberOfLines={2}>
                                            {item.address.split(',')[0]}, {item.address.split(',')[1] || ''}
                                        </Text>
                                    ) : (
                                        item.latitude && (
                                            <Text style={styles.coordsSmall}>
                                                {item.latitude},{'\n'}{item.longitude}
                                            </Text>
                                        )
                                    )}
                                </View>
                            </View>
                        ))}
                    </>
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Photo Modal */}
            <Modal visible={!!selectedPhoto} transparent animationType="fade">
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setSelectedPhoto(null)}
                >
                    <View style={styles.modalContent}>
                        {selectedPhoto && (
                            <Image source={{ uri: selectedPhoto }} style={styles.modalImage} resizeMode="contain" />
                        )}
                        <TouchableOpacity style={styles.modalClose} onPress={() => setSelectedPhoto(null)}>
                            <Text style={styles.modalCloseText}>✕ Close</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    statsRow: {
        flexDirection: 'row',
        gap: 8,
        padding: 12,
        paddingBottom: 0,
    },
    statCard: {
        flex: 1,
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    statNumber: { fontSize: 24, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 12,
        gap: 8,
    },
    refreshBtn: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#1a237e',
    },
    refreshBtnText: { color: '#1a237e', fontWeight: '600', fontSize: 13 },
    clearBtn: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e53935',
    },
    clearBtnText: { color: '#e53935', fontWeight: '600', fontSize: 13 },
    tableContainer: { flex: 1, paddingHorizontal: 8 },
    emptyState: { alignItems: 'center', padding: 40 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: '#666' },
    emptySubtitle: { fontSize: 13, color: '#999', textAlign: 'center', marginTop: 4, marginBottom: 20 },
    newSubmitBtn: {
        backgroundColor: '#1a237e',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 10,
    },
    newSubmitBtnText: { color: '#fff', fontWeight: '700' },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#1a237e',
        padding: 10,
        borderRadius: 8,
        marginBottom: 4,
        alignItems: 'center',
    },
    thText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    tableRow: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 6,
        marginBottom: 3,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },
    tableRowAlt: { backgroundColor: '#fafafa' },
    cellId: { fontSize: 10, color: '#1a237e', fontWeight: '600' },
    cellDate: { fontSize: 9, color: '#999', marginTop: 2 },
    cellText: { fontSize: 13, color: '#333' },
    thumbnail: {
        width: 40,
        height: 40,
        borderRadius: 6,
        backgroundColor: '#eee',
    },
    gpsBadge: {
        backgroundColor: '#e8f5e9',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    gpsBadgeText: { fontSize: 14 },
    noGps: { fontSize: 16, color: '#ccc' },
    coordsSmall: { fontSize: 8, color: '#888', marginTop: 2, textAlign: 'center' },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: { width: '90%', alignItems: 'center' },
    modalImage: { width: '100%', height: 400, borderRadius: 10 },
    modalClose: {
        marginTop: 16,
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 20,
    },
    modalCloseText: { color: '#333', fontWeight: '700' },
});
