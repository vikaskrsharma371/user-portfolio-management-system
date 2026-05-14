package com.example.app.service;

import com.example.app.dto.*;
import com.example.app.exception.DuplicateResourceException;
import com.example.app.mapper.UserMapper;
import com.example.app.model.*;
import com.example.app.repository.UserRepository;
import com.example.app.security.JwtService;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private UserMapper userMapper;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @Mock private RefreshTokenService refreshTokenService;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private UserDetailsService userDetailsService;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;
    private User user;

    @BeforeEach
    void setUp() {
        registerRequest = RegisterRequest.builder()
                .fullName("Vikas Sharma")
                .email("vikas@example.com")
                .password("Password1!")
                .build();

        user = User.builder()
                .id("user-123")
                .fullName("Vikas Sharma")
                .email("vikas@example.com")
                .password("encoded-password")
                .role(User.Role.USER)
                .build();
    }

    @Test
    @DisplayName("register - should create user and return tokens")
    void register_Success() {
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(userMapper.toUser(any())).thenReturn(user);
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-password");
        when(userRepository.save(any())).thenReturn(user);

        UserDetails userDetails = mock(UserDetails.class);
        when(userDetailsService.loadUserByUsername(anyString())).thenReturn(userDetails);
        when(jwtService.generateToken(any())).thenReturn("jwt-token");
        when(jwtService.getExpirationTime()).thenReturn(86400000L);

        RefreshToken refreshToken = RefreshToken.builder().token("refresh-token").build();
        when(refreshTokenService.createRefreshToken(anyString())).thenReturn(refreshToken);
        when(userMapper.toUserResponse(any())).thenReturn(new UserResponse());

        AuthResponse response = authService.register(registerRequest);

        assertThat(response).isNotNull();
        assertThat(response.getAccessToken()).isEqualTo("jwt-token");
        assertThat(response.getRefreshToken()).isEqualTo("refresh-token");
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("register - should throw DuplicateResourceException for existing email")
    void register_DuplicateEmail() {
        when(userRepository.existsByEmail("vikas@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("vikas@example.com");

        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("login - should authenticate and return tokens")
    void login_Success() {
        LoginRequest loginRequest = new LoginRequest("vikas@example.com", "Password1!");

        when(authenticationManager.authenticate(any())).thenReturn(null);
        when(userRepository.findByEmail("vikas@example.com")).thenReturn(Optional.of(user));

        UserDetails userDetails = mock(UserDetails.class);
        when(userDetailsService.loadUserByUsername(anyString())).thenReturn(userDetails);
        when(jwtService.generateToken(any())).thenReturn("jwt-token");
        when(jwtService.getExpirationTime()).thenReturn(86400000L);

        RefreshToken refreshToken = RefreshToken.builder().token("refresh-token").build();
        when(refreshTokenService.createRefreshToken(anyString())).thenReturn(refreshToken);
        when(userMapper.toUserResponse(any())).thenReturn(new UserResponse());

        AuthResponse response = authService.login(loginRequest);

        assertThat(response.getAccessToken()).isEqualTo("jwt-token");
    }
}
