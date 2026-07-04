package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.LoginState;
import pccit.finalproject.javaclient.model.UsersState;
import pccit.finalproject.javaclient.service.ApiClient;

import javax.swing.*;
import java.awt.*;

/**
 * Main application window for admin interface
 * Implements MVC pattern with proper state management
 */
public class AdminFrame extends JFrame {

    public static AdminFrame frame = new AdminFrame();

    // Services
    private final ApiClient apiClient = new ApiClient();

    // State
    private final UsersState usersState = new UsersState();
    private final LoginState loginState = new LoginState();

    public AdminFrame() {
        super("Admin Interface - User Management");

        setupUI();

        // Window configuration
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(900, 600);
        pack();
        setLocationRelativeTo(null);

        // Assign frame
        frame = this;
    }

    private void setupUI() {
        JPanel containerPanel = (JPanel) getContentPane();
        containerPanel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        containerPanel.setLayout(new BorderLayout());

        // Top panel - Login controls
        JPanel loginPanel = new LoginPanel(loginState, apiClient);
        containerPanel.add(loginPanel, BorderLayout.NORTH);

        // Center panel - Table and profile
        JPanel userTablePanel = new UserTablePanel(loginState, usersState, apiClient);
        containerPanel.add(userTablePanel, BorderLayout.CENTER);
    }

}
