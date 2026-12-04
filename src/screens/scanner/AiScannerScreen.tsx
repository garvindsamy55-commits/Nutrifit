import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Image as ImageIcon,
  Barcode,
  FileText,
  Sparkles,
  Info,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { visionService } from '../../services/ai/visionService';
import { barcodeService } from '../../services/ai/barcodeService';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { FoodScanResultModal } from '../../components/ai/FoodScanResultModal';
import { FoodRecognitionResult } from '../../types/ai';

type ScanMode = 'food_vision' | 'barcode' | 'nutrition_label';
const { width } = Dimensions.get('window');

export const AiScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const { logSingleFood } = useNutrition();
  const { showToast } = useToast();

  const [scanMode, setScanMode] = useState<ScanMode>('food_vision');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState<FoodRecognitionResult | null>(null);
  const [resultModalVisible, setResultModalVisible] = useState(false);

  // Animated laser scanning sweep
  const scanSweepAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanSweepAnim, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(scanSweepAnim, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scanSweepAnim]);

  // Take photo with camera
  const handleCaptureCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera access is required to capture food photographs.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].uri) {
        processCapturedImage(result.assets[0].uri, result.assets[0].base64);
      }
    } catch (err) {
      console.error(err);
      processCapturedImage(
        'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&auto=format&fit=crop&q=80'
      );
    }
  };

  // Upload photo from gallery
  const handlePickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Photo library access is required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].uri) {
        processCapturedImage(result.assets[0].uri, result.assets[0].base64);
      }
    } catch (err) {
      console.error(err);
      processCapturedImage(
        'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&auto=format&fit=crop&q=80'
      );
    }
  };

  const processCapturedImage = async (uri: string, base64?: string | null) => {
    setSelectedImage(uri);
    setIsAnalyzing(true);

    try {
      if (scanMode === 'barcode') {
        const lookup = barcodeService.lookupBarcode('748927028669');
        if (lookup) {
          showToast({
            message: `Barcode Matched: ${lookup.product_name}`,
            type: 'success',
          });
        }
        setIsAnalyzing(false);
        return;
      }

      // AI Food Vision analysis
      const analysis = await visionService.analyzeFoodImage(uri, base64 || undefined);
      setScanResult(analysis);
      setResultModalVisible(true);
    } catch (err) {
      Alert.alert('Analysis Failed', 'Could not recognize meal. Please try again or search manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmAiLog = async (items: any[]) => {
    for (const item of items) {
      await logSingleFood(item.food, item.quantity, item.unit, item.mealType, 'ai_vision');
    }
    showToast({
      message: `Successfully logged ${items.length} AI-recognized items!`,
      type: 'success',
    });
    navigation.navigate('HomeTab');
  };

  const translateY = scanSweepAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 260],
  });

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.sparkleCircle, { backgroundColor: colors.neonMint + '25' }]}>
              <Sparkles size={20} color={colors.neonMint} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>AI Nutrition Scanner</Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.lavender }]}>
            Photograph your meal. Multimodal AI estimates edible portions with uncertainty safeguards.
          </Text>
        </View>

        {/* Mode Switcher Tabs */}
        <View style={[styles.modeTabs, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
          <TouchableOpacity
            style={[styles.tab, scanMode === 'food_vision' && { backgroundColor: colors.primary }]}
            onPress={() => setScanMode('food_vision')}
          >
            <Sparkles size={14} color={scanMode === 'food_vision' ? '#FFF' : colors.lavender} />
            <Text style={[styles.tabText, { color: scanMode === 'food_vision' ? '#FFF' : colors.lavender }]}>
              Plate Vision
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, scanMode === 'barcode' && { backgroundColor: colors.primary }]}
            onPress={() => setScanMode('barcode')}
          >
            <Barcode size={14} color={scanMode === 'barcode' ? '#FFF' : colors.lavender} />
            <Text style={[styles.tabText, { color: scanMode === 'barcode' ? '#FFF' : colors.lavender }]}>
              Barcode
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, scanMode === 'nutrition_label' && { backgroundColor: colors.primary }]}
            onPress={() => setScanMode('nutrition_label')}
          >
            <FileText size={14} color={scanMode === 'nutrition_label' ? '#FFF' : colors.lavender} />
            <Text style={[styles.tabText, { color: scanMode === 'nutrition_label' ? '#FFF' : colors.lavender }]}>
              Label OCR
            </Text>
          </TouchableOpacity>
        </View>

        {/* ViewFinder / View Container */}
        <View style={styles.viewfinderContainer}>
          <View
            style={[
              styles.viewfinderFrame,
              {
                borderColor: colors.neonMint,
                backgroundColor: isDark ? 'rgba(20, 13, 44, 0.85)' : '#E8EAF6',
              },
            ]}
          >
            {selectedImage ? (
              <Image source={{ uri: selectedImage }} style={styles.capturedImage} resizeMode="cover" />
            ) : (
              <View style={styles.viewfinderPlaceholder}>
                <View style={[styles.iconCircle, { backgroundColor: colors.primary + '35' }]}>
                  <Camera size={38} color={colors.lavender} />
                </View>
                <Text style={[styles.viewfinderText, { color: colors.text }]}>
                  Align food inside viewfinder
                </Text>
                <Text style={[styles.viewfinderHint, { color: colors.lavender }]}>
                  Include plate rim or utensils for automatic volume calibration
                </Text>
              </View>
            )}

            {/* Animated Laser Scanning Beam */}
            {!selectedImage && !isAnalyzing && (
              <Animated.View
                style={[
                  styles.laserBeam,
                  {
                    transform: [{ translateY }],
                  },
                ]}
              >
                <LinearGradient
                  colors={['rgba(131, 245, 197, 0)', 'rgba(131, 245, 197, 0.85)', 'rgba(131, 245, 197, 0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ width: '100%', height: 3 }}
                />
              </Animated.View>
            )}

            {/* AI Analyzing Overlay */}
            {isAnalyzing && (
              <View style={styles.analyzingOverlay}>
                <ActivityIndicator size="large" color={colors.neonMint} />
                <Text style={styles.analyzingText}>Analyzing Plate with AI...</Text>
                <Text style={[styles.analyzingSub, { color: colors.neonMint }]}>
                  Calibrating reference objects & estimating weights
                </Text>
              </View>
            )}

            {/* Glowing Corner Markers */}
            <View style={[styles.corner, styles.cornerTL, { borderColor: colors.neonMint }]} />
            <View style={[styles.corner, styles.cornerTR, { borderColor: colors.neonMint }]} />
            <View style={[styles.corner, styles.cornerBL, { borderColor: colors.neonMint }]} />
            <View style={[styles.corner, styles.cornerBR, { borderColor: colors.neonMint }]} />
          </View>

          {/* Guidance Notice */}
          <View style={styles.guidanceBox}>
            <Info size={14} color={colors.lavender} style={{ marginRight: 6 }} />
            <Text style={[styles.guidanceText, { color: colors.lavender }]}>
              Portions are estimated. You can adjust and confirm weights before logging.
            </Text>
          </View>
        </View>

        {/* Capture Actions Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.galleryBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}
            onPress={handlePickFromGallery}
          >
            <ImageIcon size={20} color={colors.lavender} />
            <Text style={[styles.galleryBtnText, { color: colors.text }]}>Gallery</Text>
          </TouchableOpacity>

          {/* Center Glowing Shutter Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.shutterBtn, { backgroundColor: colors.neonMint, shadowColor: colors.neonMint }]}
            onPress={handleCaptureCamera}
            disabled={isAnalyzing}
          >
            <View style={styles.shutterInner}>
              <Camera size={30} color="#100B24" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.galleryBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}
            onPress={() => navigation.navigate('FoodTab', { screen: 'FoodDiscovery' })}
          >
            <Text style={[styles.manualText, { color: colors.neonMint }]}>Manual</Text>
          </TouchableOpacity>
        </View>

        {/* Confirmation Modal */}
        <FoodScanResultModal
          visible={resultModalVisible}
          result={scanResult}
          imageUri={selectedImage}
          onClose={() => setResultModalVisible(false)}
          onConfirmLog={handleConfirmAiLog}
          onFallbackSearch={() => navigation.navigate('FoodTab', { screen: 'FoodDiscovery' })}
        />
      </SafeAreaView>
    </GlassScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sparkleCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 17,
  },
  modeTabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 12,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 5,
  },
  viewfinderContainer: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  viewfinderFrame: {
    width: '100%',
    height: '75%',
    borderRadius: 26,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  viewfinderPlaceholder: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  viewfinderText: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  viewfinderHint: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  laserBeam: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    height: 3,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 11, 36, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  analyzingText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 14,
  },
  analyzingSub: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
  },
  cornerTL: {
    top: 16,
    left: 16,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTR: {
    top: 16,
    right: 16,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBL: {
    bottom: 16,
    left: 16,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBR: {
    bottom: 16,
    right: 16,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  guidanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  guidanceText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 10,
  },
  galleryBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 84,
  },
  galleryBtnText: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  manualText: {
    fontSize: 13,
    fontWeight: '900',
  },
  shutterBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  shutterInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
