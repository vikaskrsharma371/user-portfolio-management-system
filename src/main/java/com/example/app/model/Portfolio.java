package com.example.app.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "portfolios")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Portfolio {

    @Id
    private String id;

    @Indexed
    @NonNull
    private String userId;

    @NonNull
    private String portfolioName;

    private String description;

    @Builder.Default
    private BigDecimal totalValue = BigDecimal.ZERO;

    @Builder.Default
    private List<Asset> assets = new ArrayList<>();

    @Builder.Default
    private PortfolioStatus status = PortfolioStatus.ACTIVE;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Asset {
        private String symbol;
        private String name;
        private BigDecimal quantity;
        private BigDecimal purchasePrice;
        private BigDecimal currentPrice;
        private String assetType;  // STOCK, CRYPTO, BOND, ETF
    }

    public enum PortfolioStatus {
        ACTIVE, INACTIVE, ARCHIVED
    }
}
