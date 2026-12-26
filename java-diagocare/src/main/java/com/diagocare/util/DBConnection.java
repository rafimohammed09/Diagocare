package com.diagocare.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Provides JDBC connections to MySQL (diagocare_db).
 * Credentials are read from environment variables to avoid hardcoding secrets.
 */
public final class DBConnection {

    private static final String DEFAULT_URL = "jdbc:mysql://localhost:3306/diagocare_db?useSSL=false&serverTimezone=UTC";

    private DBConnection() {
    }

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("MySQL JDBC Driver not found on classpath.", e);
        }
    }

    public static Connection getConnection() throws SQLException {
        String url = System.getenv().getOrDefault("DB_URL", DEFAULT_URL);
        String user = System.getenv("DB_USER");
        String password = System.getenv("DB_PASSWORD");
        if (user == null || user.isBlank() || password == null) {
            throw new SQLException("DB_USER and DB_PASSWORD environment variables must be configured.");
        }
        return DriverManager.getConnection(url, user, password);
    }
}
