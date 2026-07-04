package pccit.finalproject.javaclient.model.api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Model for API error responses
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class ApiError {
    
    private String error;
    private String message;

    public ApiError() {
    }

    public ApiError(String error, String message) {
        this.error = error;
        this.message = message;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    @Override
    public String toString() {
        return "ApiError{" +
                "error='" + error + '\'' +
                ", message='" + message + '\'' +
                '}';
    }

}
