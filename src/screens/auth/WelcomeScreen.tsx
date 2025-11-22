import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/common/Button';

type WelcomeScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
    return (
        <LinearGradient
            colors={['#7C3AED', '#1E40AF']}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.logo}>CreditFlow</Text>
                <Text style={styles.tagline}>Your Financial Health, Simplified</Text>

                <View style={styles.buttonContainer}>
                    <Button
                        title="Get Started"
                        onPress={() => navigation.navigate('Signup')}
                        variant="secondary"
                    />
                    <Button
                        title="Sign In"
                        onPress={() => navigation.navigate('Login')}
                        variant="outline"
                        style={styles.signInButton}
                    />
                </View>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    logo: {
        fontSize: 48,
        fontWeight: '700',
        color: '#F59E0B',
        marginBottom: 16,
    },
    tagline: {
        fontSize: 18,
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 64,
    },
    buttonContainer: {
        width: '100%',
    },
    signInButton: {
        backgroundColor: 'transparent',
        borderColor: '#FFFFFF',
        marginTop: 16,
    },
});
