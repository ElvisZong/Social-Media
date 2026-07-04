package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.LoginStateListener;
import pccit.finalproject.javaclient.model.api.LoginResponse;
import pccit.finalproject.javaclient.model.LoginState;
import pccit.finalproject.javaclient.service.ApiClient;
import pccit.finalproject.javaclient.service.ApiException;

import javax.swing.*;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import java.awt.*;

/*
 * Login Pannel
 * Author: Htin Kyaw Soe Win
  */

public class LoginPanel extends JPanel implements LoginStateListener
{
    // UI Components
    private final JTextField usernameField;
    private final JPasswordField passwordField;
    private final JButton loginButton;
    private final JButton logoutButton;

    // State
    private final LoginState loginState;

    // Services
    private final ApiClient apiClient;

    public LoginPanel(LoginState loginState, ApiClient apiClient) {
        loginState.addListener(this);
        this.loginState = loginState;
        this.apiClient = apiClient;

        setLayout(new FlowLayout(FlowLayout.LEFT, 10, 10));
        setBorder(BorderFactory.createTitledBorder("Authentication"));

        // Username
        add(new JLabel("Username:"));
        usernameField = new JTextField(15);
        add(usernameField);

        // Password
        add(new JLabel("Password:"));
        passwordField = new JPasswordField(15);
        add(passwordField);

//        // TODO: For debugging
//        usernameField.setText("admin");
//        passwordField.setText("password123");

        // Login button
        loginButton = new JButton("Login");
        loginButton.addActionListener(e -> handleLogin());
        add(loginButton);

        // Logout button
        logoutButton = new JButton("Logout");
        logoutButton.addActionListener(e -> handleLogout());
        add(logoutButton);

        // Add Enter key support for login
        usernameField.addActionListener(e -> passwordField.requestFocus());
        passwordField.addActionListener(e -> handleLogin());

        // Update button state when text fields change
        DocumentListener docListener = new DocumentListener() {
            private void changed() {
                updateButtonStates();
            }

            @Override
            public void insertUpdate(DocumentEvent e) {
                changed();
            }

            @Override
            public void removeUpdate(DocumentEvent e) {
                changed();
            }

            @Override
            public void changedUpdate(DocumentEvent e) {
                changed();
            }
        };
        usernameField.getDocument().addDocumentListener(docListener);
        passwordField.getDocument().addDocumentListener(docListener);

        // Initialize button states
        updateButtonStates();
    }

    private boolean canLogin() {
        boolean usernameIsEmpty = usernameField.getText().trim().isEmpty();
        boolean passwordIsEmpty = passwordField.getPassword().length == 0;
        return !loginState.isLoggedIn() && !usernameIsEmpty && !passwordIsEmpty;
    }

    private void updateButtonStates() {
        loginButton.setEnabled(canLogin());
        logoutButton.setEnabled(loginState.isLoggedIn());

    }

    private void handleLogin() {
        String username = usernameField.getText().trim();
        String password = new String(passwordField.getPassword());
        if (username.isEmpty() || password.isEmpty()) {
            JOptionPane.showMessageDialog(
                    AdminFrame.frame,
                    "Please enter both username and password",
                    "Validation Error",
                    JOptionPane.WARNING_MESSAGE
            );
            return;
        }

        // Disable login button during authentication
        loginButton.setEnabled(false);
        // Perform login in background thread
        SwingWorker<LoginResponse, Void> worker = new SwingWorker<>() {
            @Override
            protected LoginResponse doInBackground() throws Exception {
                return apiClient.login(username, password);
            }

            @Override
            protected void done() {
                try {
                    LoginResponse response = get();
                    // Check if user is admin
                    if (!response.getUser().isAdmin()) {
                        JOptionPane.showMessageDialog(
                                AdminFrame.frame,
                                "Access denied: Admin privileges required",
                                "Authorization Error",
                                JOptionPane.ERROR_MESSAGE
                        );
                        // Logout if not admin
                        performLogout();
                        return;
                    }
                    // Login successful
                    loginState.setLoggedIn(true, response.getUser());
                    passwordField.setText("");
                } catch (Exception e) {
                    String errorMessage = "Login failed: ";
                    if (e.getCause() instanceof ApiException) {
                        errorMessage += e.getCause().getMessage();
                    } else {
                        errorMessage += e.getMessage();
                    }
                    JOptionPane.showMessageDialog(
                            AdminFrame.frame,
                            errorMessage,
                            "Login Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                    loginButton.setEnabled(true);
                }
            }
        };
        worker.execute();
    }

    private void handleLogout() {
        performLogout();
    }

    private void performLogout() {
        loginState.setLoggedIn(false, null);

        // Call API logout
        SwingWorker<Void, Void> worker = new SwingWorker<>() {
            @Override
            protected Void doInBackground() {
                try {
                    apiClient.logout();
                } catch (ApiException e) {
                    System.err.println("Logout error: " + e.getMessage());
                }
                return null;
            }
        };
        worker.execute();
    }

    @Override
    public void changed(LoginState loginState) {
        updateButtonStates();
    }
}
