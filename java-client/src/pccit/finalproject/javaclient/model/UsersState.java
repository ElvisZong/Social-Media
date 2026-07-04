package pccit.finalproject.javaclient.model;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class UsersState {

    private final List<User> users = new ArrayList<>();
    private User selectedUser;
    private final Set<UsersStateListener> listeners = new HashSet<>();

    public List<User> getUsers() {
        return users;
    }

    public void setUsers(List<User> users) {
        this.users.clear();
        if (users != null) {
            this.users.addAll(users);
        }
        for (UsersStateListener l : listeners) {
            l.changed(this);
        }
    }

    public void clearAllUsers() {
        this.users.clear();
        for (UsersStateListener l : listeners) {
            l.changed(this);
        }
    }

    public User getUserAt(int row) {
        if (row >= 0 && row < users.size()) {
            return users.get(row);
        }
        return null;
    }

    public void removeUserAt(int row) {
        if (row >= 0 && row < users.size()) {
            users.remove(row);
            for (UsersStateListener l : listeners) {
                l.changed(this);
            }
        }
    }

    public void fireTableRowsUpdated(int firstRow, int lastRow) {
        for (UsersStateListener l : listeners) {
            l.changed(this);
        }
    }

    public int getUserRow(User user) {
        return users.indexOf(user);
    }

    public User getSelectedUser() {
        return selectedUser;
    }

    public void setSelectedUser(User user) {
        selectedUser = user;
        for (UsersStateListener l : listeners) {
            l.userSelected(this);
        }
    }

    public void addListener(UsersStateListener l) {
        listeners.add(l);
    }

}
