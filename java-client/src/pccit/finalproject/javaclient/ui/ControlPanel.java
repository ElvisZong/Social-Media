package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.*;
import pccit.finalproject.javaclient.service.ApiClient;
import pccit.finalproject.javaclient.service.ApiException;

import javax.swing.*;
import java.awt.*;

public class ControlPanel extends JPanel implements UsersStateListener, LoginStateListener {

    // UI Components
    final public JButton deleteButton;
    final private JButton toggleAdminButton;

    // States
    final private LoginState loginState;
    final private UsersState usersState;

    // Services
    final private ApiClient apiClient;

    public ControlPanel(LoginState loginState, UsersState usersState, ApiClient apiClient) {
        loginState.addListener(this);
        this.loginState = loginState;
        usersState.addListener(this);
        this.usersState = usersState;
        this.apiClient = apiClient;

        setLayout(new FlowLayout(FlowLayout.LEFT, 10, 10));
        setBorder(BorderFactory.createTitledBorder("Controls"));

        // Delete button
        deleteButton = new JButton("Delete Selected User");
        deleteButton.addActionListener(e -> handleDeleteUser());
        deleteButton.setEnabled(false);
        add(deleteButton);

        // Toggle admin button
        toggleAdminButton = new JButton("Set Admin");
        toggleAdminButton.addActionListener(e -> handleToggleAdmin());
        toggleAdminButton.setEnabled(false);
        add(toggleAdminButton);
    }

    private void handleDeleteUser() {
        User selectedUser = usersState.getSelectedUser();
        if (selectedUser == null) {
            return;
        }

        // Confirm deletion
        int confirm = JOptionPane.showConfirmDialog(
                AdminFrame.frame,
                "Are you sure you want to delete user '" + selectedUser.getUsername() + "'?\n" +
                        "This will also delete all their articles and comments.",
                "Confirm Deletion",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.WARNING_MESSAGE
        );
        if (confirm != JOptionPane.YES_OPTION) {
            return;
        }

        // Disable delete button during operation
        deleteButton.setEnabled(false);
        // Perform deletion in background
        SwingWorker<Void, Void> worker = new SwingWorker<>() {
            @Override
            protected Void doInBackground() throws Exception {
                apiClient.deleteUser(selectedUser.getId());
                return null;
            }

            @Override
            protected void done() {
                try {
                    get(); // Check for exceptions
                    usersState.removeUserAt(usersState.getUserRow(selectedUser)); // Remove from table
                    JOptionPane.showMessageDialog(
                            AdminFrame.frame,
                            "User deleted successfully",
                            "Success",
                            JOptionPane.INFORMATION_MESSAGE
                    );
                } catch (Exception e) {
                    String errorMessage = "Failed to delete user: ";
                    if (e.getCause() instanceof ApiException) {
                        errorMessage += e.getCause().getMessage();
                    } else {
                        errorMessage += e.getMessage();
                    }
                    JOptionPane.showMessageDialog(
                            AdminFrame.frame,
                            errorMessage,
                            "Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                } finally {
                    deleteButton.setEnabled(true);
                }
            }
        };

        worker.execute();
    }

    private void handleToggleAdmin() {
        User selectedUser = usersState.getSelectedUser();
        if (selectedUser == null) return;

        boolean newAdminStatus = !selectedUser.isAdmin();
        String action = newAdminStatus ? "make" : "remove";
        
        if (JOptionPane.showConfirmDialog(
                AdminFrame.frame,
                "Are you sure you want to " + action + " admin privileges for '" + selectedUser.getUsername() + "'?",
                "Confirm Change",
                JOptionPane.YES_NO_OPTION,
                JOptionPane.WARNING_MESSAGE
        ) != JOptionPane.YES_OPTION) {
            return;
        }

        // Disable both buttons to prevent further actions
        toggleAdminButton.setEnabled(false);
        deleteButton.setEnabled(false);

        new SwingWorker<Void, Void>() {
            @Override
            protected Void doInBackground() throws Exception {
                apiClient.setUserAdmin(selectedUser.getId(), newAdminStatus);
                return null;
            }

            @Override
            protected void done() {
                try {
                    get();
                    selectedUser.setAdmin(newAdminStatus);
                    // Update UI state first
                    toggleAdminButton.setText(newAdminStatus ? "Remove Admin" : "Make Admin");
                    // Then notify table of changes
                    usersState.fireTableRowsUpdated(
                        usersState.getUserRow(selectedUser), 
                        usersState.getUserRow(selectedUser)
                    );
                    JOptionPane.showMessageDialog(AdminFrame.frame, "Admin status updated successfully");
                } catch (Exception e) {
                    String error = e.getCause() instanceof ApiException ? 
                        e.getCause().getMessage() : e.getMessage();
                    JOptionPane.showMessageDialog(AdminFrame.frame, 
                        "Failed to update admin status: " + error, 
                        "Error", 
                        JOptionPane.ERROR_MESSAGE);
                } finally {
                    // Use updateEnabled to properly set button states
                    updateEnabled();
                }
            }
        }.execute();
    }

    @Override
    public void changed(UsersState usersState) {
        updateEnabled();
    }

    @Override
    public void userSelected(UsersState usersState) {
        updateEnabled();
    }

    @Override
    public void changed(LoginState loginState) {
        updateEnabled();
    }

    private void updateEnabled() {
        boolean canModify = loginState.isLoggedIn() &&
                          loginState.getUser() != null &&
                          loginState.getUser().isAdmin() &&
                          usersState.getSelectedUser() != null;

        deleteButton.setEnabled(canModify);
        toggleAdminButton.setEnabled(canModify);

        // Update toggle button text based on current admin status
        if (usersState.getSelectedUser() != null) {
            toggleAdminButton.setText(usersState.getSelectedUser().isAdmin() ? "Remove Admin" : "Make Admin");
        }
    }
}

