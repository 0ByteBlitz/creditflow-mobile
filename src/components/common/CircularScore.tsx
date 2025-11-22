import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

interface CircularScoreProps {
    score: number; // 0-100
    displayScore: number; // 300-850
    grade: string;
    size?: number;
    strokeWidth?: number;
}

export default function CircularScore({
    score,
    displayScore,
    grade,
    size = 200,
    strokeWidth = 15,
}: CircularScoreProps) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progress = score / 100;
    const strokeDashoffset = circumference - progress * circumference;

    // Color based on score
    const getColor = (s: number) => {
        if (s >= 80) return '#10B981'; // Green
        if (s >= 60) return '#3B82F6'; // Blue
        if (s >= 40) return '#F59E0B'; // Yellow
        if (s >= 20) return '#F97316'; // Orange
        return '#EF4444'; // Red
    };

    const color = getColor(score);

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                    {/* Background Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#E5E7EB"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    {/* Progress Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        fill="transparent"
                    />
                </G>
            </Svg>
            <View style={styles.textContainer}>
                <Text style={styles.label}>Open Score</Text>
                <Text style={[styles.score, { color }]}>{score}</Text>
                <Text style={styles.displayScore}>Standard Score: {displayScore}</Text>
                <View style={[styles.gradeBadge, { backgroundColor: color + '20' }]}>
                    <Text style={[styles.grade, { color }]}>{grade}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    score: {
        fontSize: 48,
        fontWeight: '700',
        lineHeight: 56,
    },
    displayScore: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 8,
    },
    gradeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    grade: {
        fontSize: 16,
        fontWeight: '600',
    },
});
