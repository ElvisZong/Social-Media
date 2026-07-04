package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.User;
import pccit.finalproject.javaclient.model.UsersState;
import pccit.finalproject.javaclient.model.UsersStateListener;

import javax.swing.table.AbstractTableModel;

/**
 * Table model for displaying user data
 * Implements Observer pattern via AbstractTableModel
 */
public class UserTableAdapter extends AbstractTableModel implements UsersStateListener {

    private final String[] COLUMN_NAMES = {
            "ID", "Username", "Name", "Admin", "Articles", "Created At"
    };
    private final Class<?>[] COLUMN_CLASSES = {
            String.class, String.class, String.class, Boolean.class, String.class, String.class
    };

    // States
    private final UsersState usersState;

    public UserTableAdapter(UsersState usersState) {
        this.usersState = usersState;
        this.usersState.addListener(this);
    }

    @Override
    public int getRowCount() {
        return usersState.getUsers().size();
    }

    @Override
    public int getColumnCount() {
        return COLUMN_NAMES.length;
    }

    @Override
    public String getColumnName(int column) {
        return COLUMN_NAMES[column];
    }

    @Override
    public Class<?> getColumnClass(int columnIndex) {
        return COLUMN_CLASSES[columnIndex];
    }

    @Override
    public Object getValueAt(int rowIndex, int columnIndex) {
        User user = usersState.getUserAt(rowIndex);
        switch (columnIndex) {
            case 0:
                return "" + user.getId();
            case 1:
                return user.getUsername();
            case 2:
                return user.getName() != null ? user.getName() : "";
            case 3:
                return user.isAdmin();
            case 4:
                return "" + user.getArticlesCount();
            case 5:
                // Format the created at timestamp (just show date part)
                String createdAt = user.getCreatedAt();
                if (createdAt != null && createdAt.length() >= 10) {
                    return createdAt.substring(0, 10);
                }
                return createdAt != null ? createdAt : "";
            default:
                return null;
        }
    }

    @Override
    public boolean isCellEditable(int rowIndex, int columnIndex) {
        // Table is read-only
        return false;
    }

    @Override
    public void changed(UsersState model) {
        fireTableDataChanged();
    }

    @Override
    public void userSelected(UsersState usersState) {
        // Do nothing
    }

}
