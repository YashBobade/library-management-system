package com.library.library_management.util;

import java.security.SecureRandom;

public class IdGenerator {
    private static final String LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String DIGITS = "0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    // Student code: TSB + 4 digits + 3 letters => e.g. TSB7816TNS
    public static String generateStudentCode() {
        StringBuilder sb = new StringBuilder("TSB");
        for (int i = 0; i < 4; i++) {
            sb.append(DIGITS.charAt(RANDOM.nextInt(DIGITS.length())));
        }
        for (int i = 0; i < 3; i++) {
            sb.append(LETTERS.charAt(RANDOM.nextInt(LETTERS.length())));
        }
        return sb.toString();
    }

    // Book code: BK + 6 digits
    public static String generateBookCode() {
        StringBuilder sb = new StringBuilder("BK");
        for (int i = 0; i < 6; i++) {
            sb.append(DIGITS.charAt(RANDOM.nextInt(DIGITS.length())));
        }
        return sb.toString();
    }
}
