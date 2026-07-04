package pccit.finalproject.javaclient.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * User model representing user data from the API
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class User {

    private int id;
    private String username;
    private String name;
    private String dob;
    private String bio;

    @JsonProperty("avatarImageId")
    private Integer avatarImageId;

    @JsonProperty("avatarUrl")
    private String avatarUrl;

    @JsonProperty("isAdmin")
    private boolean isAdmin;

    @JsonProperty("createdAt")
    private String createdAt;

    @JsonProperty("articlesCount")
    private int articlesCount;

    // Default constructor for Jackson
    public User() {
    }

    // Getters and setters
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDob() {
        return dob;
    }

    public void setDob(String dob) {
        this.dob = dob;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public Integer getAvatarImageId() {
        return avatarImageId;
    }

    public void setAvatarImageId(Integer avatarImageId) {
        this.avatarImageId = avatarImageId;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public boolean isAdmin() {
        return isAdmin;
    }

    public void setAdmin(boolean admin) {
        isAdmin = admin;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public int getArticlesCount() {
        return articlesCount;
    }

    public void setArticlesCount(int articlesCount) {
        this.articlesCount = articlesCount;
    }

    @Override
    public String toString() {
        return "User{" +
                "id=" + id +
                ", username='" + username + '\'' +
                ", name='" + name + '\'' +
                ", dob='" + dob + '\'' +
                ", bio='" + bio + '\'' +
                ", avatarImageId=" + avatarImageId +
                ", avatarUrl='" + avatarUrl + '\'' +
                ", isAdmin=" + isAdmin +
                ", createdAt='" + createdAt + '\'' +
                ", articlesCount=" + articlesCount +
                '}';
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || !(obj instanceof User)) return false;
        User other = (User) obj;
        return other.id == this.id;
    }

}
