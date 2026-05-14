package com.example.app.mapper;

import com.example.app.dto.*;
import com.example.app.model.Portfolio;
import org.mapstruct.*;

import java.math.BigDecimal;
import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PortfolioMapper {

    @Mapping(target = "totalGainLoss", expression = "java(calculateGainLoss(portfolio))")
    PortfolioResponse toPortfolioResponse(Portfolio portfolio);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "totalValue", expression = "java(calculateTotalValue(request.getAssets()))")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "status", defaultExpression = "java(com.example.app.model.Portfolio.PortfolioStatus.ACTIVE)")
    Portfolio toPortfolio(PortfolioRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updatePortfolioFromRequest(PortfolioRequest request, @MappingTarget Portfolio portfolio);

    Portfolio.Asset toAsset(PortfolioRequest.AssetRequest request);

    List<Portfolio.Asset> toAssets(List<PortfolioRequest.AssetRequest> requests);

    default BigDecimal calculateTotalValue(List<PortfolioRequest.AssetRequest> assets) {
        if (assets == null || assets.isEmpty()) return BigDecimal.ZERO;
        return assets.stream()
                .map(a -> {
                    BigDecimal price = a.getCurrentPrice() != null ? a.getCurrentPrice() : a.getPurchasePrice();
                    return price.multiply(a.getQuantity());
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    default BigDecimal calculateGainLoss(Portfolio portfolio) {
        if (portfolio.getAssets() == null || portfolio.getAssets().isEmpty()) return BigDecimal.ZERO;
        BigDecimal costBasis = portfolio.getAssets().stream()
                .map(a -> a.getPurchasePrice().multiply(a.getQuantity()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return portfolio.getTotalValue().subtract(costBasis);
    }
}
