package pccit.finalproject.javaclient.model;

import java.util.HashSet;
import java.util.Set;

public class LoginState {

    private boolean isLoggedIn = false;
    private User currentUser = null;
    private final Set<LoginStateListener> listeners = new HashSet<>();

    public boolean isLoggedIn() {
        return isLoggedIn;
    }

    public void setLoggedIn(boolean loggedIn, User user) {
        isLoggedIn = loggedIn;
        currentUser = user;

        for (LoginStateListener l : listeners) {
            l.changed(this);
        }
    }

    public User getUser() {
        return currentUser;
    }

    public void addListener(LoginStateListener listener) {
        listeners.add(listener);
    }

}
