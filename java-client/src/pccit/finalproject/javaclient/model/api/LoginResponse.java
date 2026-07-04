package pccit.finalproject.javaclient.model.api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import pccit.finalproject.javaclient.model.User;

/**
 * Response model for login API call
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class LoginResponse {

    private String token;

    @JsonProperty("expires_in")
    private long expiresIn;

    private User user;

    // Default constructor for Jackson
    public LoginResponse() {
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public long getExpiresIn() {
        return expiresIn;
    }

    public void setExpiresIn(long expiresIn) {
        this.expiresIn = expiresIn;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    @Override
    public String toString() {
        return "LoginResponse{" +
                "token='" + token + '\'' +
                ", expiresIn=" + expiresIn +
                ", user=" + user +
                '}';
    }
    
}
