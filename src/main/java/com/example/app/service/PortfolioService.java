package com.example.app.service;

import com.example.app.dto.*;
import com.example.app.exception.*;
import com.example.app.mapper.PortfolioMapper;
import com.example.app.model.Portfolio;
import com.example.app.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;
    private final PortfolioMapper portfolioMapper;

    public PortfolioResponse createPortfolio(PortfolioRequest request, String userId) {
        // Verify user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Portfolio portfolio = portfolioMapper.toPortfolio(request);
        portfolio.setUserId(userId);

        if (request.getAssets() != null) {
            portfolio.setAssets(portfolioMapper.toAssets(request.getAssets()));
            portfolio.setTotalValue(calculateTotalValue(portfolio));
        }

        Portfolio saved = portfolioRepository.save(portfolio);
        log.info("Portfolio created: {} for user: {}", saved.getId(), userId);
        return portfolioMapper.toPortfolioResponse(saved);
    }

    public PortfolioResponse getPortfolioById(String id, String userId) {
        Portfolio portfolio = portfolioRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", id));
        return portfolioMapper.toPortfolioResponse(portfolio);
    }

    public PagedResponse<PortfolioResponse> getAllPortfoliosByUser(String userId, int page, int size,
                                                                    String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Portfolio> portfolioPage = portfolioRepository.findByUserId(userId, pageable);
        return buildPagedResponse(portfolioPage);
    }

    public PortfolioResponse updatePortfolio(String id, PortfolioRequest request, String userId) {
        Portfolio portfolio = portfolioRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", id));

        portfolioMapper.updatePortfolioFromRequest(request, portfolio);

        if (request.getAssets() != null) {
            portfolio.setAssets(portfolioMapper.toAssets(request.getAssets()));
            portfolio.setTotalValue(calculateTotalValue(portfolio));
        }

        Portfolio updated = portfolioRepository.save(portfolio);
        log.info("Portfolio updated: {} for user: {}", updated.getId(), userId);
        return portfolioMapper.toPortfolioResponse(updated);
    }

    public void deletePortfolio(String id, String userId) {
        Portfolio portfolio = portfolioRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", id));
        portfolioRepository.delete(portfolio);
        log.info("Portfolio deleted: {} for user: {}", id, userId);
    }

    public PortfolioResponse addAsset(String portfolioId, PortfolioRequest.AssetRequest assetRequest, String userId) {
        Portfolio portfolio = portfolioRepository.findByIdAndUserId(portfolioId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        // Check for duplicate symbol
        boolean symbolExists = portfolio.getAssets().stream()
                .anyMatch(a -> a.getSymbol().equalsIgnoreCase(assetRequest.getSymbol()));
        if (symbolExists) {
            throw new BusinessException("Asset with symbol '" + assetRequest.getSymbol() + "' already exists in portfolio");
        }

        portfolio.getAssets().add(portfolioMapper.toAsset(assetRequest));
        portfolio.setTotalValue(calculateTotalValue(portfolio));

        Portfolio updated = portfolioRepository.save(portfolio);
        log.info("Asset {} added to portfolio: {}", assetRequest.getSymbol(), portfolioId);
        return portfolioMapper.toPortfolioResponse(updated);
    }

    public PortfolioResponse updatePortfolioValue(String portfolioId, String userId) {
        Portfolio portfolio = portfolioRepository.findByIdAndUserId(portfolioId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio", "id", portfolioId));

        portfolio.setTotalValue(calculateTotalValue(portfolio));
        Portfolio updated = portfolioRepository.save(portfolio);
        return portfolioMapper.toPortfolioResponse(updated);
    }

    public List<PortfolioResponse> getAllPortfoliosByUserAsList(String userId) {
        return portfolioRepository.findByUserId(userId).stream()
                .map(portfolioMapper::toPortfolioResponse)
                .toList();
    }

    private BigDecimal calculateTotalValue(Portfolio portfolio) {
        return portfolio.getAssets().stream()
                .map(a -> {
                    BigDecimal price = a.getCurrentPrice() != null ? a.getCurrentPrice() : a.getPurchasePrice();
                    return price.multiply(a.getQuantity());
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private PagedResponse<PortfolioResponse> buildPagedResponse(Page<Portfolio> page) {
        return PagedResponse.<PortfolioResponse>builder()
                .content(page.getContent().stream().map(portfolioMapper::toPortfolioResponse).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }
}
