import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function SuccessScreen({ navigation, route }) {
    const { submissionId } = route.params;

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.checkCircle}>
                    <Text style={styles.checkMark}>✓</Text>
                </View>

                <Text style={styles.title}>Submission Successful!</Text>
                <Text style={styles.subtitle}>Your site progress update has been recorded.</Text>

                <View style={styles.idBox}>
                    <Text style={styles.idLabel}>Submission ID</Text>
                    <Text style={styles.idValue}>{submissionId}</Text>
                </View>

                <TouchableOpacity
                    style={styles.newBtn}
                    onPress={() => navigation.navigate('SubmitForm', { clear: true })}
                >
                    <Text style={styles.newBtnText}>+ New Submission</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.adminBtn}
                    onPress={() => navigation.navigate('AdminPanel')}
                >
                    <Text style={styles.adminBtnText}>📋 View Admin Panel</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f2f5',
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    checkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#e8f5e9',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    checkMark: { fontSize: 40, color: '#2e7d32', fontWeight: 'bold' },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: '#2e7d32',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
    },
    idBox: {
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        padding: 16,
        width: '100%',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderStyle: 'dashed',
    },
    idLabel: { fontSize: 12, color: '#888', marginBottom: 4 },
    idValue: { fontSize: 18, fontWeight: '800', color: '#1a237e' },
    newBtn: {
        backgroundColor: '#1a237e',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
        marginBottom: 12,
    },
    newBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    adminBtn: {
        paddingVertical: 12,
    },
    adminBtnText: { color: '#1a237e', fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' },
});
