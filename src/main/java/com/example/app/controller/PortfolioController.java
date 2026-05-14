package com.example.app.controller;

import com.example.app.dto.*;
import com.example.app.service.PortfolioService;
import com.example.app.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/portfolios")
@RequiredArgsConstructor
@Slf4j
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Portfolio Management", description = "APIs for creating and managing investment portfolios")
public class PortfolioController {

    private final PortfolioService portfolioService;
    private final SecurityUtils securityUtils;

    // ─── Create Portfolio ────────────────────────────────────────────────────────

    @PostMapping
    @Operation(summary = "Create a new portfolio", description = "Creates a portfolio for the currently authenticated user.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Portfolio created",
            content = @Content(schema = @Schema(implementation = PortfolioResponse.class))),
        @ApiResponse(responseCode = "400", description = "Validation error"),
        @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    public ResponseEntity<ApiResponse<PortfolioResponse>> createPortfolio(
            @Valid @RequestBody PortfolioRequest request
    ) {
        String userId = securityUtils.getCurrentUserId();
        PortfolioResponse response = portfolioService.createPortfolio(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Portfolio created successfully"));
    }

    // ─── Get All Portfolios (current user) ───────────────────────────────────────

    @GetMapping
    @Operation(summary = "Get all portfolios", description = "Returns all portfolios of the current authenticated user.")
    public ResponseEntity<ApiResponse<PagedResponse<PortfolioResponse>>> getAllPortfolios(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir
    ) {
        String userId = securityUtils.getCurrentUserId();
        PagedResponse<PortfolioResponse> result = portfolioService.getAllPortfoliosByUser(userId, page, size, sortBy, sortDir);
        return ResponseEntity.ok(ApiResponse.success(result, "Portfolios retrieved successfully"));
    }

    // ─── Get Portfolio by ID ─────────────────────────────────────────────────────

    @GetMapping("/{id}")
    @Operation(summary = "Get portfolio by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Portfolio found"),
        @ApiResponse(responseCode = "404", description = "Portfolio not found")
    })
    public ResponseEntity<ApiResponse<PortfolioResponse>> getPortfolioById(@PathVariable String id) {
        String userId = securityUtils.getCurrentUserId();
        PortfolioResponse response = portfolioService.getPortfolioById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Portfolio retrieved successfully"));
    }

    // ─── Update Portfolio ────────────────────────────────────────────────────────

    @PutMapping("/{id}")
    @Operation(summary = "Update portfolio", description = "Updates portfolio details. Assets list replaces existing assets.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Portfolio updated"),
        @ApiResponse(responseCode = "400", description = "Validation error"),
        @ApiResponse(responseCode = "404", description = "Portfolio not found")
    })
    public ResponseEntity<ApiResponse<PortfolioResponse>> updatePortfolio(
            @PathVariable String id,
            @Valid @RequestBody PortfolioRequest request
    ) {
        String userId = securityUtils.getCurrentUserId();
        PortfolioResponse response = portfolioService.updatePortfolio(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Portfolio updated successfully"));
    }

    // ─── Delete Portfolio ────────────────────────────────────────────────────────

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete portfolio")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Portfolio deleted"),
        @ApiResponse(responseCode = "404", description = "Portfolio not found")
    })
    public ResponseEntity<ApiResponse<Void>> deletePortfolio(@PathVariable String id) {
        String userId = securityUtils.getCurrentUserId();
        portfolioService.deletePortfolio(id, userId);
        return ResponseEntity.ok(ApiResponse.success(null, "Portfolio deleted successfully"));
    }

    // ─── Add Asset to Portfolio ──────────────────────────────────────────────────

    @PostMapping("/{id}/assets")
    @Operation(summary = "Add asset to portfolio", description = "Appends a new stock/crypto/bond/ETF asset to the portfolio.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Asset added"),
        @ApiResponse(responseCode = "400", description = "Duplicate symbol or validation error"),
        @ApiResponse(responseCode = "404", description = "Portfolio not found")
    })
    public ResponseEntity<ApiResponse<PortfolioResponse>> addAsset(
            @PathVariable String id,
            @Valid @RequestBody PortfolioRequest.AssetRequest assetRequest
    ) {
        String userId = securityUtils.getCurrentUserId();
        PortfolioResponse response = portfolioService.addAsset(id, assetRequest, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Asset added to portfolio successfully"));
    }

    // ─── Recalculate Portfolio Value ─────────────────────────────────────────────

    @PatchMapping("/{id}/recalculate")
    @Operation(summary = "Recalculate portfolio total value", description = "Recalculates total value based on current asset prices.")
    public ResponseEntity<ApiResponse<PortfolioResponse>> recalculateValue(@PathVariable String id) {
        String userId = securityUtils.getCurrentUserId();
        PortfolioResponse response = portfolioService.updatePortfolioValue(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Portfolio value recalculated successfully"));
    }
}
