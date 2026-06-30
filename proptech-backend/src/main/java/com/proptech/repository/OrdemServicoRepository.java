package com.proptech.repository;

import com.proptech.entity.OrdemServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrdemServicoRepository extends JpaRepository<OrdemServico, Long> {
    List<OrdemServico> findAllByOrderByCriadoEmDesc();
    Optional<OrdemServico> findByChamadoId(Long chamadoId);
    boolean existsByChamadoId(Long chamadoId);
}
