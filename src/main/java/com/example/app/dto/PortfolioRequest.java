package com.example.app.dto;

import com.example.app.model.Portfolio;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Portfolio create/update request")
public class PortfolioRequest {

    @NotBlank(message = "Portfolio name is required")
    @Size(min = 2, max = 100, message = "Portfolio name must be between 2 and 100 characters")
    @Schema(description = "Portfolio name", example = "Tech Growth Portfolio")
    private String portfolioName;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    @Schema(description = "Portfolio description", example = "High-growth technology stocks")
    private String description;

    @Schema(description = "Portfolio status")
    private Portfolio.PortfolioStatus status;

    @Schema(description = "List of assets in the portfolio")
    private List<AssetRequest> assets;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "Asset details")
    public static class AssetRequest {

        @NotBlank(message = "Symbol is required")
        @Schema(description = "Stock/Crypto symbol", example = "AAPL")
        private String symbol;

        @NotBlank(message = "Asset name is required")
        @Schema(description = "Asset name", example = "Apple Inc.")
        private String name;

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.0001", message = "Quantity must be positive")
        @Schema(description = "Number of units", example = "10.5")
        private BigDecimal quantity;

        @NotNull(message = "Purchase price is required")
        @DecimalMin(value = "0.01", message = "Purchase price must be positive")
        @Schema(description = "Price at purchase", example = "150.00")
        private BigDecimal purchasePrice;

        @Schema(description = "Current market price", example = "175.50")
        private BigDecimal currentPrice;

        @Schema(description = "Asset type: STOCK, CRYPTO, BOND, ETF", example = "STOCK")
        private String assetType;
    }
}
