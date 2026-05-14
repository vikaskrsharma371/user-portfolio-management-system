package com.example.app.service;

import com.example.app.dto.*;
import com.example.app.exception.ResourceNotFoundException;
import com.example.app.mapper.PortfolioMapper;
import com.example.app.model.*;
import com.example.app.repository.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;

import java.math.BigDecimal;
import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PortfolioServiceTest {

    @Mock private PortfolioRepository portfolioRepository;
    @Mock private UserRepository userRepository;
    @Mock private PortfolioMapper portfolioMapper;

    @InjectMocks
    private PortfolioService portfolioService;

    private static final String USER_ID = "user-123";
    private static final String PORTFOLIO_ID = "port-456";

    private Portfolio portfolio;
    private PortfolioRequest request;

    @BeforeEach
    void setUp() {
        portfolio = Portfolio.builder()
                .id(PORTFOLIO_ID)
                .userId(USER_ID)
                .portfolioName("Tech Growth")
                .totalValue(BigDecimal.valueOf(10000))
                .assets(new ArrayList<>())
                .status(Portfolio.PortfolioStatus.ACTIVE)
                .build();

        request = PortfolioRequest.builder()
                .portfolioName("Tech Growth")
                .description("High-growth tech stocks")
                .build();
    }

    @Test
    @DisplayName("createPortfolio - should save and return portfolio")
    void createPortfolio_Success() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(new User()));
        when(portfolioMapper.toPortfolio(any())).thenReturn(portfolio);
        when(portfolioRepository.save(any())).thenReturn(portfolio);
        when(portfolioMapper.toPortfolioResponse(any())).thenReturn(new PortfolioResponse());

        PortfolioResponse result = portfolioService.createPortfolio(request, USER_ID);

        assertThat(result).isNotNull();
        verify(portfolioRepository).save(any(Portfolio.class));
    }

    @Test
    @DisplayName("createPortfolio - should throw when user not found")
    void createPortfolio_UserNotFound() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> portfolioService.createPortfolio(request, USER_ID))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("getPortfolioById - should return portfolio for owner")
    void getPortfolioById_Success() {
        when(portfolioRepository.findByIdAndUserId(PORTFOLIO_ID, USER_ID))
                .thenReturn(Optional.of(portfolio));
        when(portfolioMapper.toPortfolioResponse(any())).thenReturn(new PortfolioResponse());

        PortfolioResponse result = portfolioService.getPortfolioById(PORTFOLIO_ID, USER_ID);

        assertThat(result).isNotNull();
    }

    @Test
    @DisplayName("getPortfolioById - should throw for wrong user")
    void getPortfolioById_NotFound() {
        when(portfolioRepository.findByIdAndUserId(PORTFOLIO_ID, "wrong-user"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> portfolioService.getPortfolioById(PORTFOLIO_ID, "wrong-user"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("deletePortfolio - should delete existing portfolio")
    void deletePortfolio_Success() {
        when(portfolioRepository.findByIdAndUserId(PORTFOLIO_ID, USER_ID))
                .thenReturn(Optional.of(portfolio));

        portfolioService.deletePortfolio(PORTFOLIO_ID, USER_ID);

        verify(portfolioRepository).delete(portfolio);
    }

    @Test
    @DisplayName("getAllPortfoliosByUser - should return paged results")
    void getAllPortfoliosByUser_Success() {
        Page<Portfolio> page = new PageImpl<>(List.of(portfolio));
        when(portfolioRepository.findByUserId(eq(USER_ID), any(Pageable.class))).thenReturn(page);
        when(portfolioMapper.toPortfolioResponse(any())).thenReturn(new PortfolioResponse());

        PagedResponse<PortfolioResponse> result = portfolioService.getAllPortfoliosByUser(USER_ID, 0, 10, "createdAt", "desc");

        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(1);
    }
}
