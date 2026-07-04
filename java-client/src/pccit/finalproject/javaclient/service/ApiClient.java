package pccit.finalproject.javaclient.service;

import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import pccit.finalproject.javaclient.model.api.ApiError;
import pccit.finalproject.javaclient.model.api.LoginResponse;
import pccit.finalproject.javaclient.model.User;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service class for making HTTP requests to the backend API
 */
public class ApiClient {

    private static final String BASE_URL = "http://localhost:3000/api";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private String authToken;

    public ApiClient() {
        this.httpClient = HttpClient.newBuilder().build();
        this.objectMapper = new ObjectMapper();
    }

    /*
     * Login with username and password
     * Author: Htin Kyaw Soe Win
     * @param username User's username
     * @param password User's password
     * @return LoginResponse containing token and user data
     * @throws ApiException if login fails
     */
    public LoginResponse login(String username, String password) throws ApiException {
        try {
            // Prepare request body
            Map<String, String> loginData = new HashMap<>();
            loginData.put("username", username);
            loginData.put("password", password);
            String requestBody = objectMapper.writeValueAsString(loginData);

            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/login"))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Handle response
            if (response.statusCode() == 200) {
                LoginResponse loginResponse = objectMapper.readValue(response.body(), LoginResponse.class);
                this.authToken = loginResponse.getToken();
                return loginResponse;
            } else {
                // Try to parse error message
                // Status 401
                // Status 403
                // Status 500
                try {
                    ApiError error = objectMapper.readValue(response.body(), ApiError.class);
                    throw new ApiException(error.getMessage(), response.statusCode());
                } catch (JacksonException e) {
                    throw new ApiException("Login failed with status: " + response.statusCode(), response.statusCode());
                }
            }
        } catch (IOException | InterruptedException e) {
            throw new ApiException("Network error: " + e.getMessage(), 0);
        }
    }

    /**
     * Logout the current user
     * Author: Htin Kyaw Soe Win
     *
     * @throws ApiException if logout fails
     */
    public void logout() throws ApiException {
        try {
            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/logout"))
                    .header("Authorization", "Bearer " + authToken)
                    .POST(HttpRequest.BodyPublishers.noBody())
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Clear token regardless of response
            this.authToken = null;

            if (response.statusCode() != 204) {
                System.err.println("Logout returned unexpected status: " + response.statusCode());
            }
        } catch (IOException | InterruptedException e) {
            // Clear token even if request fails
            this.authToken = null;
            throw new ApiException("Network error during logout: " + e.getMessage(), 0);
        }
    }

    /**
     * Get all users (admin only)
     * Author: Htin Kyaw Soe Win
     *
     * @return List of users with article counts
     * @throws ApiException if request fails
     */
    public List<User> getUsers() throws ApiException {
        try {
            if (authToken == null) {
                throw new ApiException("Not authenticated", 401);
            }

            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/users"))
                    .header("Authorization", "Bearer " + authToken)
                    .GET()
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Handle response
            if (response.statusCode() == 200) {
                User[] users = objectMapper.readValue(response.body(), User[].class);
                return Arrays.asList(users);
            } else {
                // Try to parse error message
                // Status 401
                // Status 403
                // Status 500
                try {
                    ApiError error = objectMapper.readValue(response.body(), ApiError.class);
                    throw new ApiException(error.getMessage(), response.statusCode());
                } catch (JacksonException e) {
                    throw new ApiException("Failed to get users: " + response.statusCode(), response.statusCode());
                }
            }
        } catch (IOException | InterruptedException e) {
            throw new ApiException("Network error: " + e.getMessage(), 0);
        }
    }

    /**
     * Delete a user by ID (admin only)
     *
     * @param userId ID of user to delete
     * @throws ApiException if deletion fails
     */
    /**
     * Set or remove admin status for a user (admin only)
     *
     * @param userId ID of user to update
     * @param isAdmin true to make admin, false to remove admin status
     * @throws ApiException if update fails
     */
    public void setUserAdmin(int userId, boolean isAdmin) throws ApiException {
        try {
            if (authToken == null) {
                throw new ApiException("Not authenticated", 401);
            }

            // Prepare request body
            Map<String, Object> updateData = new HashMap<>();
            updateData.put("isAdmin", isAdmin);
            String requestBody = objectMapper.writeValueAsString(updateData);

            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/users/" + userId + "/admin"))
                    .header("Authorization", "Bearer " + authToken)
                    .header("Content-Type", "application/json")
                    .PUT(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Handle response
            if (response.statusCode() != 200) {
                try {
                    ApiError error = objectMapper.readValue(response.body(), ApiError.class);
                    throw new ApiException(error.getMessage(), response.statusCode());
                } catch (JacksonException e) {
                    throw new ApiException("Failed to update user admin status: " + response.statusCode(), response.statusCode());
                }
            }
        } catch (IOException | InterruptedException e) {
            throw new ApiException("Network error: " + e.getMessage(), 0);
        }
    }

    public void deleteUser(int userId) throws ApiException {
        try {
            if (authToken == null) {
                throw new ApiException("Not authenticated", 401);
            }

            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASE_URL + "/users/" + userId))
                    .header("Authorization", "Bearer " + authToken)
                    .DELETE()
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            // Handle response
            if (response.statusCode() == 204) {
                // Success
            } else {
                // Try to parse error message
                // Status 401
                // Status 403
                // Status 500
                try {
                    ApiError error = objectMapper.readValue(response.body(), ApiError.class);
                    throw new ApiException(error.getMessage(), response.statusCode());
                } catch (JacksonException e) {
                    throw new ApiException("Failed to delete user: " + response.statusCode(), response.statusCode());
                }
            }
        } catch (IOException | InterruptedException e) {
            throw new ApiException("Network error: " + e.getMessage(), 0);
        }
    }

    /**
     * Load user avatar image
     *
     * @param avatarUrl URL of the avatar image
     * @return byte array of image data
     * @throws ApiException if image loading fails
     */
    public byte[] loadAvatar(String avatarUrl) throws ApiException {
        try {
            // If avatarUrl is a relative path, prepend base server URL
            String imageUrl = avatarUrl;
            if (avatarUrl.startsWith("/")) {
                // Remove /api from BASE_URL and use just the server base
                imageUrl = "http://localhost:3000" + avatarUrl;
            }

            // Build HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(imageUrl))
                    .GET()
                    .build();

            // Send request
            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());

            // Handle response
            if (response.statusCode() == 200) {
                return response.body();
            } else {
                throw new ApiException("Failed to load image: " + response.statusCode(), response.statusCode());
            }
        } catch (IOException | InterruptedException e) {
            throw new ApiException("Network error loading image: " + e.getMessage(), 0);
        }
    }

}
