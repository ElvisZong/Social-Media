package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.LoginState;
import pccit.finalproject.javaclient.model.LoginStateListener;
import pccit.finalproject.javaclient.model.User;
import pccit.finalproject.javaclient.model.UsersState;
import pccit.finalproject.javaclient.service.ApiClient;
import pccit.finalproject.javaclient.service.ApiException;

import javax.swing.*;
import java.awt.*;
import java.util.List;

public class UserTablePanel extends JPanel implements LoginStateListener {

    // UI Components
    public JTable table;

    // States
    private final UsersState usersState;

    // Services
    private final ApiClient apiClient;

    public UserTablePanel(LoginState loginState, UsersState usersState, ApiClient apiClient) {
        loginState.addListener(this);
        this.usersState = usersState;
        this.apiClient = apiClient;

        setLayout(new BorderLayout(10, 10));

        // User table
        UserTableAdapter tableModel = new UserTableAdapter(usersState);
        table = new JTable(tableModel);
        table.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        table.setFillsViewportHeight(true);

        // Add selection listener to load user profile
        table.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) {
                handleTableSelection();
            }
        });

        // Users Table Scroll panel
        JScrollPane scrollPanel = new JScrollPane(table);
        scrollPanel.setBorder(BorderFactory.createTitledBorder("Users"));

        // Add table and profile panel to center
        add(scrollPanel, BorderLayout.CENTER);

        // Profile panel
        UserProfilePanel profilePanel = new UserProfilePanel(usersState, apiClient);
        add(profilePanel, BorderLayout.EAST);

        //Control panel - delete button
        JPanel controlPanel = new ControlPanel(loginState, usersState, apiClient);
        //add control panel to center
        add(controlPanel, BorderLayout.SOUTH);
    }

    public void loadUsers() {
        SwingWorker<List<User>, Void> worker = new SwingWorker<>() {
            @Override
            protected List<User> doInBackground() throws Exception {
                return apiClient.getUsers();
            }

            @Override
            protected void done() {
                try {
                    List<User> users = get();
                    usersState.setUsers(users);
                } catch (Exception e) {
                    String errorMessage = "Failed to load users: ";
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
                }
            }
        };
        worker.execute();
    }

    /**
     * Handle table row selection
     */
    private void handleTableSelection() {
        int selectedRow = table.getSelectedRow();
        if (selectedRow >= 0) {
            User user = usersState.getUserAt(selectedRow);
            usersState.setSelectedUser(user);
            return;
        }
        usersState.setSelectedUser(null);
    }


    @Override
    public void changed(LoginState loginState) {
        if (loginState.isLoggedIn()) {
            loadUsers();
            return;
        }
        usersState.clearAllUsers();
    }

}
