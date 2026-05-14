package com.example.app.repository;

import com.example.app.model.Portfolio;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PortfolioRepository extends MongoRepository<Portfolio, String> {

    Page<Portfolio> findByUserId(String userId, Pageable pageable);

    List<Portfolio> findByUserId(String userId);

    Optional<Portfolio> findByIdAndUserId(String id, String userId);

    boolean existsByIdAndUserId(String id, String userId);

    @Query("{ 'userId': ?0, '$or': [ { 'portfolioName': { '$regex': ?1, '$options': 'i' } }, { 'description': { '$regex': ?1, '$options': 'i' } } ] }")
    Page<Portfolio> searchByUserIdAndName(String userId, String searchTerm, Pageable pageable);

    long countByUserId(String userId);

    Page<Portfolio> findByUserIdAndStatus(String userId, Portfolio.PortfolioStatus status, Pageable pageable);
}
