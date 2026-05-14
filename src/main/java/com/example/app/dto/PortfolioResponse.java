package com.example.app.dto;

import com.example.app.model.Portfolio;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Portfolio response payload")
public class PortfolioResponse {

    @Schema(description = "Portfolio ID")
    private String id;

    @Schema(description = "Owner user ID")
    private String userId;

    @Schema(description = "Portfolio name")
    private String portfolioName;

    @Schema(description = "Description")
    private String description;

    @Schema(description = "Total portfolio value")
    private BigDecimal totalValue;

    @Schema(description = "Total gain/loss")
    private BigDecimal totalGainLoss;

    @Schema(description = "List of assets")
    private List<Portfolio.Asset> assets;

    @Schema(description = "Portfolio status")
    private Portfolio.PortfolioStatus status;

    @Schema(description = "Created at timestamp")
    private LocalDateTime createdAt;

    @Schema(description = "Updated at timestamp")
    private LocalDateTime updatedAt;
}
