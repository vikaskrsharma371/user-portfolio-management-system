package com.example.app.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Paginated response wrapper")
public class PagedResponse<T> {

    @Schema(description = "List of data items")
    private List<T> content;

    @Schema(description = "Current page number (0-based)")
    private int page;

    @Schema(description = "Page size")
    private int size;

    @Schema(description = "Total elements")
    private long totalElements;

    @Schema(description = "Total pages")
    private int totalPages;

    @Schema(description = "Is last page")
    private boolean last;
}
