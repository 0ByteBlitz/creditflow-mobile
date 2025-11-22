export const typography = {
    // Font Families
    fontFamily: {
        regular: 'System',  // Uses SF Pro on iOS, Roboto on Android
        medium: 'System',
        semiBold: 'System',
        bold: 'System',
    },

    // Font Sizes
    fontSize: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 28,
        '4xl': 32,
        '5xl': 36,
    },

    // Font Weights
    fontWeight: {
        regular: '400' as const,
        medium: '500' as const,
        semiBold: '600' as const,
        bold: '700' as const,
    },

    // Line Heights
    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },

    // Text Styles (pre-configured combinations)
    heading1: {
        fontSize: 32,
        fontWeight: '700' as const,
        lineHeight: 1.2,
    },
    heading2: {
        fontSize: 24,
        fontWeight: '600' as const,
        lineHeight: 1.3,
    },
    heading3: {
        fontSize: 20,
        fontWeight: '600' as const,
        lineHeight: 1.4,
    },
    body: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 1.5,
    },
    bodyBold: {
        fontSize: 16,
        fontWeight: '600' as const,
        lineHeight: 1.5,
    },
    caption: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 1.4,
    },
    small: {
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 1.3,
    },
};

// Spacing scale (8px base)
export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
};

// Border Radius
export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
};

// Shadows
export const shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
};
