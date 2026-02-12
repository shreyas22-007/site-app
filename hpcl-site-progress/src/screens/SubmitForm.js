import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, Image, ScrollView,
    StyleSheet, Alert, Switch, ActivityIndicator, Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SubmitForm({ navigation, route }) {
    const [projectNumber, setProjectNumber] = useState('');
    const [year, setYear] = useState('');
    const [selectedMonth, setSelectedMonth] = useState('');
    const [photo, setPhoto] = useState(null);
    const [includeGPS, setIncludeGPS] = useState(false);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(false);

    // Auto-fill current year-month
    useEffect(() => {
        const resetForm = () => {
            const now = new Date();
            setYear(String(now.getFullYear()));
            setSelectedMonth(MONTHS[now.getMonth()]);
            setProjectNumber('');
            setPhoto(null);
            setIncludeGPS(false);
            setLocation(null);
            setAddress(null);
        };

        if (route.params?.clear) {
            resetForm();
            navigation.setParams({ clear: undefined });
        } else if (!year) {
            // Initial load
            const now = new Date();
            setYear(String(now.getFullYear()));
            setSelectedMonth(MONTHS[now.getMonth()]);
        }
    }, [route.params?.clear]);

    const handleGPSToggle = async (value) => {
        setIncludeGPS(value);
        if (value) {
            setLoadingLocation(true);
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('Permission Denied', 'Location permission is required to include GPS data.');
                    setIncludeGPS(false);
                    setLoadingLocation(false);
                    return;
                }
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
                setLocation({
                    latitude: loc.coords.latitude.toFixed(6),
                    longitude: loc.coords.longitude.toFixed(6),
                });

                // Reverse Geocoding
                const reverseGeocode = await Location.reverseGeocodeAsync({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude
                });

                if (reverseGeocode.length > 0) {
                    const addr = reverseGeocode[0];
                    const formattedAddress = `${addr.name || ''} ${addr.street || ''}, ${addr.city || ''}, ${addr.region || ''} ${addr.postalCode || ''}`;
                    setAddress(formattedAddress.replace(/^ , /, '').trim() || 'Unknown Location');
                }
            } catch (e) {
                Alert.alert('GPS Error', 'Unable to fetch location. Please try again.');
                setIncludeGPS(false);
            }
            setLoadingLocation(false);
        } else {
            setLocation(null);
            setAddress(null);
        }
    };

    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Camera permission is needed to take photos.');
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            allowsEditing: false,
        });
        if (!result.canceled) {
            setPhoto(result.assets[0]);
        }
    };

    const chooseFromGallery = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Gallery permission is needed to choose photos.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            allowsEditing: false,
        });
        if (!result.canceled) {
            setPhoto(result.assets[0]);
        }
    };

    const handlePreview = () => {
        if (!projectNumber || projectNumber.length < 3) {
            Alert.alert('Invalid Project Number', 'Please enter a valid project number (e.g., ABC-123098).');
            return;
        }
        if (!year || year.length !== 4 || !selectedMonth) {
            Alert.alert('Missing Date', 'Please enter a valid 4-digit year and select a month.');
            return;
        }
        if (!photo) {
            Alert.alert('No Photo', 'Please take a photo or choose one from gallery.');
            return;
        }

        navigation.navigate('Preview', {
            projectNumber,
            yearMonth: year + '-' + selectedMonth,
            photoUri: photo.uri,
            includeGPS,
            latitude: location?.latitude || null,
            longitude: location?.longitude || null,
            address: address || null,
        });
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Logo */}
            <View style={styles.logoContainer}>
                <Image source={require('../../assets/hp-logo-transparent.png')} style={styles.logo} resizeMode="contain" />
            </View>

            <Text style={styles.title}>Site Progress Update</Text>
            <Text style={styles.subtitle}>Capture and submit site progress photos</Text>

            {/* Project Number */}
            <View style={styles.card}>
                <Text style={styles.label}>Project Number</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. ABC-123098"
                    placeholderTextColor="#999"
                    value={projectNumber}
                    onChangeText={(text) => setProjectNumber(text.replace(/[^a-zA-Z0-9\-\/]/g, '').toUpperCase().slice(0, 15))}
                    autoCapitalize="characters"
                    maxLength={15}
                />
                {projectNumber.length > 0 && projectNumber.length < 3 && (
                    <Text style={styles.hint}>Too short</Text>
                )}
                {projectNumber.length >= 3 && (
                    <Text style={styles.hintSuccess}>✓ Valid format</Text>
                )}
            </View>

            {/* Year-Month */}
            <View style={styles.card}>
                <Text style={styles.label}>Year - Month</Text>
                <View style={styles.dateRow}>
                    <View style={styles.yearInput}>
                        <Text style={styles.dateLabel}>Year (YYYY)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="2025"
                            placeholderTextColor="#999"
                            value={year}
                            onChangeText={(text) => setYear(text.replace(/[^0-9]/g, '').slice(0, 4))}
                            keyboardType="numeric"
                            maxLength={4}
                        />
                    </View>
                </View>
                <Text style={styles.dateLabel}>Month</Text>
                <View style={styles.monthGrid}>
                    {MONTHS.map((m) => (
                        <TouchableOpacity
                            key={m}
                            style={[styles.monthBtn, selectedMonth === m && styles.monthBtnActive]}
                            onPress={() => setSelectedMonth(m)}
                        >
                            <Text style={[styles.monthText, selectedMonth === m && styles.monthTextActive]}>{m}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Photo */}
            <View style={styles.card}>
                <Text style={styles.label}>Site Photo</Text>
                <View style={styles.photoButtons}>
                    <TouchableOpacity style={styles.cameraBtn} onPress={openCamera}>
                        <Text style={styles.cameraBtnText}>📷 Open Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.galleryBtn} onPress={chooseFromGallery}>
                        <Text style={styles.galleryBtnText}>🖼️ Choose from Gallery</Text>
                    </TouchableOpacity>
                </View>
                {photo && (
                    <View style={styles.photoPreview}>
                        <Image source={{ uri: photo.uri }} style={styles.previewImage} />
                        <TouchableOpacity style={styles.removePhoto} onPress={() => setPhoto(null)}>
                            <Text style={styles.removePhotoText}>✕ Remove</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* GPS */}
            <View style={styles.card}>
                <View style={styles.gpsRow}>
                    <View style={styles.gpsTextWrapper}>
                        <Text style={styles.label}>Include GPS Location</Text>
                        <Text style={styles.gpsHint}>Attach coordinates to this submission</Text>
                    </View>
                    <Switch
                        value={includeGPS}
                        onValueChange={handleGPSToggle}
                        trackColor={{ false: '#ddd', true: '#1a237e' }}
                        thumbColor={includeGPS ? '#fff' : '#ccc'}
                    />
                </View>
                {loadingLocation && (
                    <View style={styles.gpsLoading}>
                        <ActivityIndicator size="small" color="#1a237e" />
                        <Text style={styles.gpsLoadingText}>Fetching GPS coordinates...</Text>
                    </View>
                )}
                {location && (
                    <View style={styles.gpsResult}>
                        <Text style={styles.gpsCoords}>📍 {address || `${location.latitude}, ${location.longitude}`}</Text>
                        {address && <Text style={styles.gpsCoordsSmall}>({location.latitude}, {location.longitude})</Text>}
                    </View>
                )}
            </View>

            {/* Admin Link */}
            <TouchableOpacity style={styles.adminLink} onPress={() => navigation.navigate('AdminPanel')}>
                <Text style={styles.adminLinkText}>📋 View Admin Panel</Text>
            </TouchableOpacity>

            {/* Preview Button */}
            <TouchableOpacity style={styles.previewBtn} onPress={handlePreview}>
                <Text style={styles.previewBtnText}>Preview Submission →</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { padding: 16, paddingTop: 0 },
    logoContainer: {
        alignItems: 'center',
        marginTop: -30,
        marginBottom: 0,
    },
    logo: { width: 140, height: 140 },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1a237e',
        textAlign: 'center',
        marginBottom: 0,
        marginTop: -20,
    },
    subtitle: {
        fontSize: 13,
        color: '#666',
        textAlign: 'center',
        marginBottom: 6,
    },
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
        marginBottom: 8,
    },
    input: {
        borderWidth: 1.5,
        borderColor: '#e0e0e0',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fafafa',
        color: '#333',
    },
    hint: { fontSize: 12, color: '#e53935', marginTop: 4 },
    hintSuccess: { fontSize: 12, color: '#2e7d32', marginTop: 4 },
    dateRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    yearInput: { flex: 1 },
    dateLabel: { fontSize: 13, color: '#666', marginBottom: 6, fontWeight: '500' },
    monthGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    monthBtn: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    monthBtnActive: {
        backgroundColor: '#1a237e',
        borderColor: '#1a237e',
    },
    monthText: { fontSize: 13, color: '#555', fontWeight: '600' },
    monthTextActive: { color: '#fff' },
    photoButtons: { flexDirection: 'row', gap: 10 },
    cameraBtn: {
        flex: 1,
        backgroundColor: '#1a237e',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    cameraBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    galleryBtn: {
        flex: 1,
        backgroundColor: '#fff',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#1a237e',
    },
    galleryBtnText: { color: '#1a237e', fontWeight: '700', fontSize: 14 },
    photoPreview: { marginTop: 12, alignItems: 'center' },
    previewImage: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        backgroundColor: '#eee',
    },
    removePhoto: { marginTop: 8 },
    removePhotoText: { color: '#e53935', fontWeight: '600', fontSize: 13 },
    gpsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    gpsTextWrapper: { flex: 1 },
    gpsHint: { fontSize: 12, color: '#888', marginTop: -4 },
    gpsLoading: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        gap: 8,
    },
    gpsLoadingText: { fontSize: 13, color: '#666' },
    gpsResult: {
        marginTop: 10,
        backgroundColor: '#e8f5e9',
        padding: 10,
        borderRadius: 8,
    },
    gpsCoords: { fontSize: 13, color: '#2e7d32', fontWeight: '600' },
    adminLink: {
        alignItems: 'center',
        paddingVertical: 12,
        marginBottom: 8,
    },
    adminLinkText: { fontSize: 14, color: '#1a237e', fontWeight: '600', textDecorationLine: 'underline' },
    previewBtn: {
        backgroundColor: '#e53935',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#e53935',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    previewBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
    gpsCoordsSmall: { fontSize: 11, color: '#666', marginTop: 2 },
});
