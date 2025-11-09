import { Link } from 'expo-router';
import { UserPlus, Vote, BarChart3 } from 'lucide-react-native';
import { StyleSheet, Text, View, Pressable, Platform, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3a8a', '#3b82f6', '#60a5fa']}
        style={styles.gradient}
      >
        <View style={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.header}>
              {!imageError ? (
                <Image 
                  source={{ uri: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/nrxqeg9uzffr9hii4z5ul' }}
                  style={styles.logo}
                  resizeMode="contain"
                  onError={(e) => {
                    console.log('Logo failed to load:', e.nativeEvent.error);
                    setImageError(true);
                  }}
                  onLoad={() => console.log('Logo loaded successfully')}
                />
              ) : (
                <View style={[styles.logo, styles.logoPlaceholder]}>
                  <Text style={styles.logoText}>UN</Text>
                </View>
              )}
              <Text style={styles.title}>Ubuntu Nation VoteSecure</Text>
              <Text style={styles.subtitle}>Transparent Democratic Voting</Text>
            </View>

            <View style={styles.buttonsContainer}>
              <Link href="/register-candidate" asChild>
                <Pressable style={styles.button}>
                  {({ pressed }) => (
                    <View style={[styles.buttonContent, pressed && styles.buttonPressed]}>
                      <UserPlus color="#1e3a8a" size={32} />
                      <Text style={styles.buttonText}>Register as Candidate</Text>
                      <Text style={styles.buttonDescription}>
                        Create your profile and join the election
                      </Text>
                    </View>
                  )}
                </Pressable>
              </Link>

              <Link href="/vote" asChild>
                <Pressable style={styles.button}>
                  {({ pressed }) => (
                    <View style={[styles.buttonContent, pressed && styles.buttonPressed]}>
                      <Vote color="#1e3a8a" size={32} />
                      <Text style={styles.buttonText}>Cast Your Vote</Text>
                      <Text style={styles.buttonDescription}>
                        Vote for your preferred candidate
                      </Text>
                    </View>
                  )}
                </Pressable>
              </Link>

              <Link href="/results" asChild>
                <Pressable style={styles.button}>
                  {({ pressed }) => (
                    <View style={[styles.buttonContent, pressed && styles.buttonPressed]}>
                      <BarChart3 color="#1e3a8a" size={32} />
                      <Text style={styles.buttonText}>View Results</Text>
                      <Text style={styles.buttonDescription}>
                        Check live voting results and statistics
                      </Text>
                    </View>
                  )}
                </Pressable>
              </Link>
            </View>

          <Text style={styles.footer}>
            Care • Responsible • Respect
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 0,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  logoPlaceholder: {
    backgroundColor: '#ffffff',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#1e3a8a',
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#e0e7ff',
    marginTop: 4,
    fontWeight: '500' as const,
  },
  buttonsContainer: {
    gap: 12,
  },
  button: {
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  buttonContent: {
    backgroundColor: '#ffffff',
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1e3a8a',
    marginTop: 4,
  },
  buttonDescription: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    color: '#e0e7ff',
    fontSize: 14,
    fontWeight: '500' as const,
  },
});
