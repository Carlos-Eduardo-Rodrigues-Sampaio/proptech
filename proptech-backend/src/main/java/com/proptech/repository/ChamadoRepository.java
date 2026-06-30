package com.proptech.repository;

import com.proptech.entity.Chamado;
import com.proptech.enums.StatusChamado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChamadoRepository extends JpaRepository<Chamado, Long> {

    List<Chamado> findByMoradorIdOrderByCriadoEmDesc(Long moradorId);

    List<Chamado> findByCondominioIdOrderByCriadoEmDesc(Long condominioId);

    List<Chamado> findByStatusOrderByCriadoEmDesc(StatusChamado status);

    List<Chamado> findByMoradorIdAndStatusOrderByCriadoEmDesc(Long moradorId, StatusChamado status);

    List<Chamado> findAllByOrderByCriadoEmDesc();

    // Java 17: text blocks (""") disponiveis desde Java 15 — funciona normalmente.
    @Query("SELECT c FROM Chamado c " +
           "WHERE (:moradorId IS NULL OR c.morador.id = :moradorId) " +
           "AND (:status IS NULL OR c.status = :status) " +
           "AND (:condominioId IS NULL OR c.condominio.id = :condominioId) " +
           "ORDER BY c.criadoEm DESC")
    List<Chamado> findWithFilters(
            @Param("moradorId")    Long moradorId,
            @Param("status")       StatusChamado status,
            @Param("condominioId") Long condominioId
    );

    long countByStatus(StatusChamado status);
}
