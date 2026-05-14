package com.example.app.dto;

import com.example.app.model.User;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "User response payload")
public class UserResponse {

    @Schema(description = "User ID")
    private String id;

    @Schema(description = "Full name", example = "Vikas Kumar Sharma")
    private String fullName;

    @Schema(description = "Email address", example = "vikas@example.com")
    private String email;

    @Schema(description = "User role")
    private User.Role role;

    @Schema(description = "Account status")
    private boolean enabled;

    @Schema(description = "Created timestamp")
    private LocalDateTime createdAt;

    @Schema(description = "Last updated timestamp")
    private LocalDateTime updatedAt;
}
